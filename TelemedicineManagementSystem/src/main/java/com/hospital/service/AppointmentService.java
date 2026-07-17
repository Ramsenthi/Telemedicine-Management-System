package com.hospital.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.hospital.entity.Appointment;
import com.hospital.entity.Availability;
import com.hospital.entity.Doctor;
import com.hospital.entity.Patient;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.AppointmentRepository;
import com.hospital.repository.AvailabilityRepository;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.PatientRepository;

@Service
public class AppointmentService {

    private static final Logger logger = LoggerFactory.getLogger(AppointmentService.class);

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private AvailabilityRepository availabilityRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private EmailService emailService;

    // ==========================================
    // OLD METHOD
    // ==========================================

    public Appointment createAppointment(
            Long patientId,
            Long doctorId,
            Appointment appointment) {

        logger.debug("Received request to create appointment for patientId: {}, doctorId: {}", patientId, doctorId);

        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> {
                    logger.warn("Appointment creation failed: Patient ID {} not found", patientId);
                    return new ResourceNotFoundException("Patient not found");
                });

        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> {
                    logger.warn("Appointment creation failed: Doctor ID {} not found", doctorId);
                    return new ResourceNotFoundException("Doctor not found");
                });

        appointment.setPatient(patient);

        appointment.setDoctor(doctor);

        appointment.setMeetingLink(

                "https://meet.google.com/"

                        + UUID.randomUUID()

                        .toString()

                        .substring(0,10)

        );

        appointment.setNotes(

                "Consultation not started"

        );

        logger.debug("Saving new appointment to repository");
        Appointment saved =
                appointmentRepository.save(
                        appointment);

        try {
            if (patient.getEmail() != null) {
                emailService.sendAppointmentBookingEmail(
                        patient.getEmail(),
                        patient.getName(),
                        doctor.getName(),
                        saved.getAppointmentDate(),
                        saved.getMeetingLink()
                );
            }
        } catch (Exception e) {
            logger.error("Failed to send booking email to: {}", patient.getEmail(), e);
        }

        notificationService.createNotification(

                "Appointment Booked",

                "Your appointment with Dr. "

                        + doctor.getName()

                        + " has been booked.",

                "PATIENT"

        );

        notificationService.createNotification(

                "New Appointment",

                patient.getName()

                        + " booked an appointment.",

                "DOCTOR"

        );

        logger.info("Appointment created successfully. AppointmentId: {}, PatientId: {}, DoctorId: {}, Date: {}", 
                saved.getId(), patientId, doctorId, saved.getAppointmentDate());

        return saved;

    }

    // ==========================================
    // NEW METHOD USING AVAILABILITY
    // ==========================================

    public Appointment createAppointmentUsingAvailability(

            Long patientId,

            Long availabilityId) {

        logger.debug("Received request to create appointment using availability. PatientId: {}, AvailabilityId: {}", patientId, availabilityId);

        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> {
                    logger.warn("Appointment creation failed: Patient ID {} not found", patientId);
                    return new ResourceNotFoundException("Patient not found");
                });

        Availability availability = availabilityRepository.findById(availabilityId)
                .orElseThrow(() -> {
                    logger.warn("Appointment creation failed: Availability ID {} not found", availabilityId);
                    return new ResourceNotFoundException("Availability not found");
                });

        if(

                !"AVAILABLE".equals(

                        availability.getStatus())

        ) {

            logger.warn("Appointment creation failed: Slot status is {} for availability ID {}", availability.getStatus(), availabilityId);
            throw new RuntimeException(

                    "Slot already booked");

        }

        Appointment appointment =

                new Appointment();

        appointment.setPatient(

                patient);

        appointment.setDoctor(

                availability.getDoctor());

        appointment.setAvailability(

                availability);

        LocalDateTime appointmentDate =

                LocalDateTime.of(

                        availability.getAvailableDate(),

                        availability.getStartTime()

                );

        appointment.setAppointmentDate(

                appointmentDate);

        appointment.setMeetingLink(

                "https://meet.google.com/"

                        + UUID.randomUUID()

                        .toString()

                        .substring(0,10)

        );

        appointment.setNotes(

                "Consultation not started"

        );

        availability.setStatus(

                "BOOKED");

        logger.debug("Updating slot status to BOOKED in availability repository");
        availabilityRepository.save(

                availability);

        logger.debug("Saving new appointment to repository");
        Appointment saved =

                appointmentRepository.save(

                        appointment);

        try {
            if (patient.getEmail() != null) {
                emailService.sendAppointmentBookingEmail(
                        patient.getEmail(),
                        patient.getName(),
                        availability.getDoctor().getName(),
                        saved.getAppointmentDate(),
                        saved.getMeetingLink()
                );
            }
        } catch (Exception e) {
            logger.error("Failed to send booking email to: {}", patient.getEmail(), e);
        }

        notificationService.createNotification(

                "Appointment Booked",

                "Your appointment with Dr. "

                        + availability.getDoctor().getName()

                        + " has been booked.",

                "PATIENT"

        );

        notificationService.createNotification(

                "New Appointment",

                patient.getName()

                        + " booked an appointment.",

                "DOCTOR"

        );

        logger.info("Appointment created successfully using availability slot. AppointmentId: {}, PatientId: {}, DoctorId: {}, Date: {}", 
                saved.getId(), patientId, availability.getDoctor().getId(), saved.getAppointmentDate());

        return saved;

    }

    // ==========================================

    public List<Appointment> getAllAppointments() {

        logger.debug("Request received to fetch all appointments");
        return appointmentRepository.findAll();

    }

    // ==========================================

    public Appointment updateNotes(

            Long appointmentId,

            String notes) {

        logger.debug("Received request to update notes for appointment ID: {}", appointmentId);

        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> {
                    logger.warn("Update notes failed: Appointment ID {} not found", appointmentId);
                    return new ResourceNotFoundException("Appointment not found");
                });

        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        boolean isDoctor = auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_DOCTOR"));
        if (isDoctor) {
            String username = auth.getName();
            Doctor doctor = doctorRepository.findByEmailIgnoreCase(username)
                    .orElseThrow(() -> new RuntimeException("Doctor profile not found"));
            if (!appointment.getDoctor().getId().equals(doctor.getId())) {
                logger.warn("Unauthorized notes update attempt: Doctor ID {} tried updating notes for appointment ID {} belonging to doctor ID {}", 
                        doctor.getId(), appointmentId, appointment.getDoctor().getId());
                throw new RuntimeException("Unauthorized: Cannot update notes for another doctor's appointment");
            }
        }

        appointment.setNotes(notes);

        logger.debug("Saving updated notes for appointment ID: {}", appointmentId);
        Appointment saved = appointmentRepository.save(
                appointment);

        logger.info("Notes updated successfully for appointment ID: {}", appointmentId);
        return saved;
    }

    // ==========================================

    public Appointment updateAppointment(Long id, Appointment updated) {
        logger.debug("Received request to update appointment ID: {}", id);

        Appointment existing = appointmentRepository.findById(id)
                .orElseThrow(() -> {
                    logger.warn("Update appointment failed: Appointment ID {} not found", id);
                    return new ResourceNotFoundException("Appointment not found");
                });

        String previousStatus = existing.getStatus();

        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        boolean isPatient = auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_PATIENT"));
        boolean isDoctor = auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_DOCTOR"));

        if (isPatient) {
            String username = auth.getName();
            Patient patient = patientRepository.findByEmailIgnoreCase(username)
                    .orElseThrow(() -> new RuntimeException("Patient profile not found"));
            if (!existing.getPatient().getId().equals(patient.getId())) {
                logger.warn("Unauthorized appointment update attempt: Patient ID {} tried to update appointment ID {} belonging to patient ID {}", 
                        patient.getId(), existing.getId(), existing.getPatient().getId());
                throw new RuntimeException("Unauthorized: Cannot update another patient's appointment");
            }
            if ("COMPLETED".equalsIgnoreCase(existing.getStatus())) {
                logger.warn("Update appointment failed: Cannot modify completed appointment ID: {}", existing.getId());
                throw new RuntimeException("Cannot modify completed appointments");
            }
            if (updated.getAppointmentDate() != null) {
                existing.setAppointmentDate(updated.getAppointmentDate());
            }
            if (updated.getReason() != null) {
                existing.setReason(updated.getReason());
            }
            if (updated.getStatus() != null) {
                existing.setStatus(updated.getStatus());
            }
        } else if (isDoctor) {
            String username = auth.getName();
            Doctor doctor = doctorRepository.findByEmailIgnoreCase(username)
                    .orElseThrow(() -> new RuntimeException("Doctor profile not found"));
            if (!existing.getDoctor().getId().equals(doctor.getId())) {
                logger.warn("Unauthorized appointment update attempt: Doctor ID {} tried to update appointment ID {} belonging to doctor ID {}", 
                        doctor.getId(), existing.getId(), existing.getDoctor().getId());
                throw new RuntimeException("Unauthorized: Cannot update another doctor's appointment");
            }
            if (updated.getNotes() != null) {
                existing.setNotes(updated.getNotes());
            }
            if (updated.getStatus() != null) {
                existing.setStatus(updated.getStatus());
            }
        } else {
            if (updated.getAppointmentDate() != null) {
                existing.setAppointmentDate(updated.getAppointmentDate());
            }
            if (updated.getReason() != null) {
                existing.setReason(updated.getReason());
            }
            if (updated.getNotes() != null) {
                existing.setNotes(updated.getNotes());
            }
            if (updated.getStatus() != null) {
                existing.setStatus(updated.getStatus());
            }
        }

        logger.debug("Saving updated appointment ID: {}", id);
        Appointment saved = appointmentRepository.save(existing);
        logger.info("Appointment updated successfully. AppointmentId: {}, PatientId: {}, DoctorId: {}, PreviousStatus: {}, NewStatus: {}",
                saved.getId(), saved.getPatient().getId(), saved.getDoctor().getId(), previousStatus, saved.getStatus());

        if ("CANCELLED".equalsIgnoreCase(saved.getStatus()) && !"CANCELLED".equalsIgnoreCase(previousStatus)) {
            try {
                if (saved.getPatient() != null && saved.getPatient().getEmail() != null) {
                    emailService.sendAppointmentCancellationEmail(
                        saved.getPatient().getEmail(),
                        saved.getPatient().getName(),
                        saved.getDoctor() != null ? saved.getDoctor().getName() : "Doctor",
                        saved.getAppointmentDate()
                    );
                }
            } catch (Exception e) {
                logger.error("Failed to send cancellation email for updated appointment ID: {}", saved.getId(), e);
            }
        }

        return saved;
    }

    // ==========================================

    public void deleteAppointment(

            Long id) {

        logger.debug("Received request to delete appointment ID: {}", id);

        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> {
                    logger.warn("Delete appointment failed: Appointment ID {} not found", id);
                    return new ResourceNotFoundException("Appointment not found");
                });

        try {
            if (appointment.getPatient() != null && appointment.getPatient().getEmail() != null) {
                emailService.sendAppointmentCancellationEmail(
                    appointment.getPatient().getEmail(),
                    appointment.getPatient().getName(),
                    appointment.getDoctor() != null ? appointment.getDoctor().getName() : "Doctor",
                    appointment.getAppointmentDate()
                );
            }
        } catch (Exception e) {
            logger.error("Failed to send cancellation email for deleted appointment ID: {}", id, e);
        }

        appointmentRepository.delete(

                appointment);

        logger.info("Appointment ID {} deleted successfully", id);
    }

}