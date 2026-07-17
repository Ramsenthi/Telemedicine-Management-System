package com.hospital.controller;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.hospital.entity.MedicalFile;
import com.hospital.entity.Patient;
import com.hospital.entity.Doctor;
import com.hospital.repository.PatientRepository;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.MedicalFileRepository;
import com.hospital.repository.AppointmentRepository;
import com.hospital.service.MedicalFileService;

@RestController
@RequestMapping("/files")
@CrossOrigin(origins = "http://localhost:3000")
public class MedicalFileController {

    @Autowired
    private MedicalFileService medicalFileService;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private MedicalFileRepository medicalFileRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    // Upload File
    @PreAuthorize("hasRole('DOCTOR')")
    @PostMapping("/upload/{patientId}/{doctorId}")
    public MedicalFile uploadFile(

            @PathVariable Long patientId,

            @PathVariable Long doctorId,

            @RequestParam("file")
            MultipartFile file)

            throws IOException {

        return medicalFileService.uploadFile(

                patientId,

                doctorId,

                file);
    }

    // Get All Files
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR')")
    @GetMapping
    public List<MedicalFile> getAllFiles() {

        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        boolean isDoctor = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_DOCTOR"));
        if (isDoctor) {
            String username = auth.getName();
            Doctor doctor = doctorRepository.findByEmailIgnoreCase(username)
                    .orElseThrow(() -> new RuntimeException("Doctor profile not found"));
            return medicalFileRepository.findByDoctorId(doctor.getId());
        }

        return medicalFileService.getAllFiles();
    }

    // Get Patient Files
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR')")
    @GetMapping("/patient/{patientId}")
    public List<MedicalFile> getPatientFiles(

            @PathVariable Long patientId) {

        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        boolean isDoctor = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_DOCTOR"));
        if (isDoctor) {
            String username = auth.getName();
            Doctor doctor = doctorRepository.findByEmailIgnoreCase(username)
                    .orElseThrow(() -> new RuntimeException("Doctor profile not found"));
            boolean exists = appointmentRepository.existsByPatientIdAndDoctorId(patientId, doctor.getId());
            if (!exists) {
                throw new RuntimeException("Unauthorized: This patient is not assigned to you.");
            }
        }

        return medicalFileService.getFilesByPatient(

                patientId);
    }

    // Get My Files
    @PreAuthorize("hasRole('PATIENT')")
    @GetMapping("/my")
    public List<MedicalFile> getMyFiles() {
        String username = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getName();
        Patient patient = patientRepository.findByEmailIgnoreCase(username)
                .orElseThrow(() -> new RuntimeException("Patient profile not found"));
        return medicalFileService.getFilesByPatient(patient.getId());
    }

    // Download File
    @PreAuthorize("hasAnyRole('PATIENT','ADMIN','DOCTOR')")
    @GetMapping("/download/{id}")
    public ResponseEntity<Resource> downloadFile(

            @PathVariable Long id)

            throws IOException {

        MedicalFile file =

                medicalFileService.getFileById(id);

        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        boolean isPatient = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_PATIENT"));
        boolean isDoctor = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_DOCTOR"));
        if (isPatient) {
            String username = auth.getName();
            Patient patient = patientRepository.findByEmailIgnoreCase(username)
                    .orElseThrow(() -> new RuntimeException("Patient profile not found"));
            if (!file.getPatient().getId().equals(patient.getId())) {
                throw new RuntimeException("Unauthorized: Cannot access this medical file.");
            }
        } else if (isDoctor) {
            String username = auth.getName();
            Doctor doctor = doctorRepository.findByEmailIgnoreCase(username)
                    .orElseThrow(() -> new RuntimeException("Doctor profile not found"));
            if (!file.getDoctor().getId().equals(doctor.getId())) {
                throw new RuntimeException("Unauthorized: Cannot access this medical file.");
            }
        }

        Resource resource =

                new FileSystemResource(

                        file.getFilePath());

        return ResponseEntity.ok()

                .header(

                        HttpHeaders.CONTENT_DISPOSITION,

                        "attachment; filename="

                                + file.getFileName())

                .contentType(

                        MediaType.parseMediaType(

                                Files.probeContentType(

                                        Paths.get(

                                                file.getFilePath()))))

                .body(resource);
    }

    // Delete File
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public String deleteFile(

            @PathVariable Long id)

            throws IOException {

        medicalFileService.deleteFile(id);

        return "File Deleted Successfully";
    }
    
    @PreAuthorize("hasAnyRole('PATIENT','DOCTOR','ADMIN')")
    @GetMapping("/summary/{id}")
    public String summarizeMedicalReport(

            @PathVariable Long id)

            throws IOException {

        MedicalFile file = medicalFileService.getFileById(id);
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        boolean isPatient = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_PATIENT"));
        boolean isDoctor = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_DOCTOR"));
        if (isPatient) {
            String username = auth.getName();
            Patient patient = patientRepository.findByEmailIgnoreCase(username)
                    .orElseThrow(() -> new RuntimeException("Patient profile not found"));
            if (!file.getPatient().getId().equals(patient.getId())) {
                throw new RuntimeException("Unauthorized: Cannot summarize this medical file.");
            }
        } else if (isDoctor) {
            String username = auth.getName();
            Doctor doctor = doctorRepository.findByEmailIgnoreCase(username)
                    .orElseThrow(() -> new RuntimeException("Doctor profile not found"));
            if (!file.getDoctor().getId().equals(doctor.getId())) {
                throw new RuntimeException("Unauthorized: Cannot summarize this medical file.");
            }
        }

        return medicalFileService
                .summarizeReport(id);

    }
    
    

}