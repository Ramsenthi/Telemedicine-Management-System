package com.hospital.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.hospital.entity.MedicalRecord;
import com.hospital.entity.Patient;
import com.hospital.entity.Doctor;
import com.hospital.repository.PatientRepository;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.MedicalRecordRepository;
import com.hospital.repository.AppointmentRepository;
import com.hospital.service.MedicalRecordService;

@RestController
@RequestMapping("/records")
@CrossOrigin(origins = "http://localhost:3000")
public class MedicalRecordController {

    @Autowired
    private MedicalRecordService medicalRecordService;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private MedicalRecordRepository medicalRecordRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @PreAuthorize("hasRole('DOCTOR')")
    @PostMapping("/{patientId}/{doctorId}")
    public MedicalRecord createRecord(
            @PathVariable Long patientId,
            @PathVariable Long doctorId,
            @RequestBody MedicalRecord record) {

        return medicalRecordService.createRecord(
                patientId,
                doctorId,
                record);
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    @GetMapping
    public List<MedicalRecord> getAllRecords() {

        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        boolean isDoctor = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_DOCTOR"));
        if (isDoctor) {
            String username = auth.getName();
            Doctor doctor = doctorRepository.findByEmailIgnoreCase(username)
                    .orElseThrow(() -> new RuntimeException("Doctor profile not found"));
            return medicalRecordRepository.findByDoctorId(doctor.getId());
        }

        return medicalRecordService.getAllRecords();
    }

    @PreAuthorize("hasRole('PATIENT')")
    @GetMapping("/my")
    public List<MedicalRecord> getMyRecords() {
        String username = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getName();
        Patient patient = patientRepository.findByEmailIgnoreCase(username)
                .orElseThrow(() -> new RuntimeException("Patient profile not found"));
        return medicalRecordService.getRecordsByPatient(patient.getId());
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    @GetMapping("/patient/{patientId}")
    public List<MedicalRecord> getPatientRecords(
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

        return medicalRecordService.getRecordsByPatient(patientId);
    }
}