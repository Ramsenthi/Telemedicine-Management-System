package com.hospital.controller;

import java.util.List;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.core.io.Resource;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.ResponseEntity;
import org.springframework.http.MediaType;

import com.hospital.dto.PatientRequest;
import com.hospital.entity.Patient;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.PatientRepository;
import com.hospital.repository.AppointmentRepository;
import com.hospital.service.PatientService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/patients")
public class PatientController {

    @Autowired
    private PatientService patientService;

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    // Create Patient
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public Patient addPatient(
            @Valid @RequestBody PatientRequest request) {

        return patientService.savePatient(request);
    }

    // Get All Patients
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR')")
    @GetMapping
    public List<Patient> getAllPatients() {

        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        boolean isDoctor = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_DOCTOR"));
        if (isDoctor) {
            String username = auth.getName();
            com.hospital.entity.Doctor doctor = doctorRepository.findByEmailIgnoreCase(username)
                    .orElseThrow(() -> new RuntimeException("Doctor profile not found"));
            return patientRepository.findPatientsByDoctorId(doctor.getId());
        }

        return patientService.getAllPatients();
    }

    // Get Patient By Id
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR','PATIENT')")
    @GetMapping("/{id}")
    public Patient getPatientById(
            @PathVariable Long id) {

        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        boolean isDoctor = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_DOCTOR"));
        if (isDoctor) {
            String username = auth.getName();
            com.hospital.entity.Doctor doctor = doctorRepository.findByEmailIgnoreCase(username)
                    .orElseThrow(() -> new RuntimeException("Doctor profile not found"));
            boolean exists = appointmentRepository.existsByPatientIdAndDoctorId(id, doctor.getId());
            if (!exists) {
                throw new RuntimeException("Unauthorized: This patient is not assigned to you.");
            }
        }

        boolean isPatient = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_PATIENT"));
        if (isPatient) {
            String username = auth.getName();
            Patient patient = patientRepository.findByEmailIgnoreCase(username)
                    .orElseThrow(() -> new RuntimeException("Patient profile not found"));
            if (!id.equals(patient.getId())) {
                throw new org.springframework.security.access.AccessDeniedException("Unauthorized: Cannot fetch another patient's profile");
            }
        }

        return patientService.getPatientById(id);
    }

    // Update Patient
    @PreAuthorize("hasAnyRole('ADMIN','PATIENT')")
    @PutMapping("/{id}")
    public Patient updatePatient(
            @PathVariable Long id,
            @Valid @RequestBody PatientRequest request) {

        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        boolean isPatient = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_PATIENT"));
        if (isPatient) {
            String username = auth.getName();
            Patient patient = patientRepository.findByEmailIgnoreCase(username)
                    .orElseThrow(() -> new RuntimeException("Patient profile not found"));
            if (!id.equals(patient.getId())) {
                throw new org.springframework.security.access.AccessDeniedException("Unauthorized: Cannot update another patient's profile");
            }
        }

        return patientService.updatePatient(id, request);
    }

    // Delete Patient
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public String deletePatient(
            @PathVariable Long id) {

        patientService.deletePatient(id);

        return "Patient Deleted Successfully";
    }

    // Upload Patient Photo
    @PreAuthorize("hasAnyRole('ADMIN','PATIENT')")
    @PostMapping("/{id}/upload-photo")
    public Patient uploadPhoto(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file) throws IOException {

        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        boolean isPatient = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_PATIENT"));
        if (isPatient) {
            String username = auth.getName();
            Patient patient = patientRepository.findByEmailIgnoreCase(username)
                    .orElseThrow(() -> new RuntimeException("Patient profile not found"));
            if (!id.equals(patient.getId())) {
                throw new org.springframework.security.access.AccessDeniedException("Unauthorized: Cannot update another patient's profile");
            }
        }

        Patient patient = patientRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Patient not found"));

        if (file.isEmpty()) {
            throw new IllegalArgumentException("Cannot upload empty file");
        }

        String uploadDir = "uploads/profile";
        File folder = new File(uploadDir);
        if (!folder.exists()) {
            folder.mkdirs();
        }

        String fileName = System.currentTimeMillis() + "_" + file.getOriginalFilename();
        Path path = Paths.get(uploadDir, fileName);
        Files.write(path, file.getBytes());

        patient.setProfilePicture(path.toString().replace("\\", "/"));
        return patientRepository.save(patient);
    }

    // Get Patient Photo
    @GetMapping("/{id}/photo")
    public ResponseEntity<Resource> getPhoto(@PathVariable Long id) throws IOException {
        Patient patient = patientRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Patient not found"));

        String filePath = patient.getProfilePicture();
        if (filePath == null || !Files.exists(Paths.get(filePath))) {
            return ResponseEntity.notFound().build();
        }

        Resource resource = new FileSystemResource(filePath);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(Files.probeContentType(Paths.get(filePath))))
                .body(resource);
    }
}