package com.hospital.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.hospital.entity.Prescription;
import com.hospital.entity.Patient;
import com.hospital.entity.Doctor;
import com.hospital.repository.PatientRepository;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.PrescriptionRepository;
import com.hospital.repository.AppointmentRepository;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.service.PrescriptionService;

@RestController
@RequestMapping("/prescriptions")
@CrossOrigin(origins = "http://localhost:3000")
public class PrescriptionController {

    @Autowired
    private PrescriptionService prescriptionService;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private PrescriptionRepository prescriptionRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @PreAuthorize("hasRole('DOCTOR')")
    @PostMapping("/{patientId}/{doctorId}")
    public Prescription createPrescription(
            @PathVariable Long patientId,
            @PathVariable Long doctorId,
            @RequestBody Prescription prescription) {

        return prescriptionService.createPrescription(
                patientId,
                doctorId,
                prescription);
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    @GetMapping
    public List<Prescription> getAllPrescriptions() {

        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        boolean isDoctor = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_DOCTOR"));
        if (isDoctor) {
            String username = auth.getName();
            Doctor doctor = doctorRepository.findByEmailIgnoreCase(username)
                    .orElseThrow(() -> new RuntimeException("Doctor profile not found"));
            return prescriptionRepository.findByDoctorId(doctor.getId());
        }

        return prescriptionService.getAllPrescriptions();
    }

    @PreAuthorize("hasRole('PATIENT')")
    @GetMapping("/my")
    public List<Prescription> getMyPrescriptions() {
        String username = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getName();
        Patient patient = patientRepository.findByEmailIgnoreCase(username)
                .orElseThrow(() -> new RuntimeException("Patient profile not found"));
        return prescriptionService.getPrescriptionsByPatient(patient.getId());
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    @GetMapping("/patient/{patientId}")
    public List<Prescription> getPatientPrescriptions(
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

        return prescriptionService.getPrescriptionsByPatient(patientId);
    }

    @PreAuthorize("hasAnyRole('DOCTOR','PATIENT','ADMIN')")
    @GetMapping("/pdf/{id}")
    public ResponseEntity<byte[]> downloadPrescription(
            @PathVariable Long id)
            throws Exception {

        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        boolean isPatient = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_PATIENT"));
        boolean isDoctor = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_DOCTOR"));
        if (isPatient) {
            String username = auth.getName();
            Patient patient = patientRepository.findByEmailIgnoreCase(username)
                    .orElseThrow(() -> new RuntimeException("Patient profile not found"));
            Prescription prescription = prescriptionRepository.findById(id)
                    .orElseThrow(() -> new ResourceNotFoundException("Prescription not found"));
            if (!prescription.getPatient().getId().equals(patient.getId())) {
                throw new RuntimeException("Unauthorized: Cannot access this prescription.");
            }
        } else if (isDoctor) {
            String username = auth.getName();
            Doctor doctor = doctorRepository.findByEmailIgnoreCase(username)
                    .orElseThrow(() -> new RuntimeException("Doctor profile not found"));
            Prescription prescription = prescriptionRepository.findById(id)
                    .orElseThrow(() -> new ResourceNotFoundException("Prescription not found"));
            if (!prescription.getDoctor().getId().equals(doctor.getId())) {
                throw new RuntimeException("Unauthorized: Cannot access this prescription.");
            }
        }

        return prescriptionService.generatePdf(id);
    }
}