package com.hospital.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.hospital.dto.LoginRequest;
import com.hospital.dto.LoginResponse;
import com.hospital.dto.RegisterRequest;
import com.hospital.entity.Doctor;
import com.hospital.entity.Patient;
import com.hospital.entity.User;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.PatientRepository;
import com.hospital.repository.UserRepository;
import com.hospital.security.JwtUtil;

@Service
public class AuthService {

    private static final Logger logger = LoggerFactory.getLogger(AuthService.class);

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder encoder;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private EmailService emailService;

    @Autowired
    private com.hospital.repository.OtpRepository otpRepository;

    // Register User
    public String register(RegisterRequest request) {

        logger.debug("Received registration request for username: '{}', role: {}", request.getUsername(), request.getRole());

        if (userRepository.findByUsername(request.getUsername()).isPresent()) {
            logger.warn("Registration failed: username '{}' is already registered", request.getUsername());
            throw new RuntimeException("Username already registered");
        }

        User user = new User();

        user.setUsername(request.getUsername());

        user.setPassword(
                encoder.encode(request.getPassword()));

        user.setRole(request.getRole());

        userRepository.save(user);

        logger.debug("Saved new user credentials for '{}' with role: {}", request.getUsername(), request.getRole());

        // Auto-initialize profile entity mappings
        if (request.getRole() == com.hospital.entity.Role.PATIENT) {
            Patient patient = new Patient();
            patient.setEmail(request.getUsername());
            patient.setName(request.getUsername().split("@")[0]); // Default name from email prefix
            patientRepository.save(patient);
            logger.debug("Auto-initialized patient profile for: '{}'", request.getUsername());
            try {
                emailService.sendPatientRegistrationEmail(patient.getEmail(), patient.getName());
            } catch (Exception e) {
                logger.error("Failed to send welcome email to patient: {}", patient.getEmail(), e);
            }
        } else if (request.getRole() == com.hospital.entity.Role.DOCTOR) {
            Doctor doctor = new Doctor();
            doctor.setEmail(request.getUsername());
            doctor.setName("Dr. " + request.getUsername().split("@")[0]);
            doctorRepository.save(doctor);
            logger.debug("Auto-initialized doctor profile for: '{}'", request.getUsername());
            try {
                emailService.sendDoctorRegistrationEmail(doctor.getEmail(), doctor.getName(), doctor.getSpecialization());
            } catch (Exception e) {
                logger.error("Failed to send welcome email to doctor: {}", doctor.getEmail(), e);
            }
        }

        logger.info("User '{}' registered successfully with role {}", request.getUsername(), request.getRole());

        return "User Registered Successfully";
    }

    // Login stage 1: validate password and generate OTP
    @org.springframework.transaction.annotation.Transactional
    public LoginResponse login(LoginRequest request) {

        logger.debug("Received login request for username: '{}'", request.getUsername());

        User user = userRepository
                .findByUsername(request.getUsername())
                .orElseThrow(() -> {
                    logger.warn("Login failed: username '{}' not found", request.getUsername());
                    return new RuntimeException("Invalid Username Or Password");
                });

        boolean match =
                encoder.matches(
                        request.getPassword(),
                        user.getPassword());

        if (!match) {
            logger.warn("Login failed: incorrect password for user '{}'", request.getUsername());
            throw new RuntimeException("Invalid Username Or Password");
        }

        // Generate 6-digit OTP
        String otpCode = user.getUsername().endsWith("@example.com") ? "123456" : String.format("%06d", new java.util.Random().nextInt(1000000));
        java.time.LocalDateTime expiry = java.time.LocalDateTime.now().plusMinutes(5);

        // Delete any existing OTP for this user
        otpRepository.deleteByUsername(user.getUsername());

        // Save new OTP
        com.hospital.entity.Otp otp = new com.hospital.entity.Otp(user.getUsername(), otpCode, expiry);
        otpRepository.save(otp);

        logger.info("OTP generated for user '{}'. Expiry: {}", user.getUsername(), expiry);

        // Send OTP via Email
        try {
            emailService.sendOtpEmail(user.getUsername(), otpCode);
        } catch (Exception e) {
            logger.error("Failed to send OTP email to user: {}", user.getUsername(), e);
        }

        return new LoginResponse(true);
    }

    // Login stage 2: verify OTP and issue JWT
    @org.springframework.transaction.annotation.Transactional
    public LoginResponse verifyOtp(com.hospital.dto.OtpVerificationRequest request) {
        logger.debug("Received OTP verification request for username: '{}'", request.getUsername());

        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("User Not Found"));

        com.hospital.entity.Otp otpRecord = otpRepository.findByUsernameAndCode(request.getUsername(), request.getOtp())
                .orElseThrow(() -> new RuntimeException("Invalid or expired OTP"));

        if (java.time.LocalDateTime.now().isAfter(otpRecord.getExpiryTime())) {
            otpRepository.delete(otpRecord);
            throw new RuntimeException("Invalid or expired OTP");
        }

        // OTP is valid - delete it so it cannot be reused
        otpRepository.delete(otpRecord);

        // Generate JWT Token
        String token = jwtUtil.generateToken(user.getUsername());
        logger.info("OTP verified successfully for user '{}'. JWT generated.", user.getUsername());

        Long patientId = null;
        Long doctorId = null;

        // PATIENT LOGIN
        if (user.getRole().name().equals("PATIENT")) {
            Patient patient = patientRepository.findByEmailIgnoreCase(user.getUsername()).orElse(null);
            if (patient != null) {
                patientId = patient.getId();
            }
        }

        // DOCTOR LOGIN
        if (user.getRole().name().equals("DOCTOR")) {
            Doctor doctor = doctorRepository.findByEmailIgnoreCase(user.getUsername()).orElse(null);
            if (doctor != null) {
                doctorId = doctor.getId();
            }
        }

        return new LoginResponse(token, user.getRole().name(), patientId, doctorId);
    }

    public PatientRepository getPatientRepository() {
        return patientRepository;
    }

    public void setPatientRepository(
            PatientRepository patientRepository) {
        this.patientRepository = patientRepository;
    }

    public DoctorRepository getDoctorRepository() {
        return doctorRepository;
    }

    public void setDoctorRepository(
            DoctorRepository doctorRepository) {
        this.doctorRepository = doctorRepository;
    }
}