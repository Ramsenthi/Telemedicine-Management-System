package com.hospital.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.hospital.entity.Consultation;
import com.hospital.entity.Patient;
import com.hospital.entity.Doctor;
import com.hospital.repository.PatientRepository;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.ConsultationRepository;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.service.ConsultationService;

@RestController
@RequestMapping("/consultations")
@CrossOrigin(origins = "http://localhost:3000")
public class ConsultationController {

    @Autowired
    private ConsultationService consultationService;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private ConsultationRepository consultationRepository;

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    @PostMapping("/{appointmentId}")
    public Consultation createConsultation(
            @PathVariable Long appointmentId) {

        return consultationService.createConsultation(appointmentId);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public List<Consultation> getAllConsultations() {

        return consultationService.getAllConsultations();
    }

    @PreAuthorize("hasAnyRole('DOCTOR','PATIENT','ADMIN')")
    @GetMapping("/{id}")
    public Consultation getConsultation(
            @PathVariable Long id) {

        Consultation consultation = consultationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Consultation not found"));

        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        boolean isPatient = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_PATIENT"));
        boolean isDoctor = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_DOCTOR"));

        if (isPatient) {
            String username = auth.getName();
            Patient patient = patientRepository.findByEmailIgnoreCase(username)
                    .orElseThrow(() -> new RuntimeException("Patient profile not found"));
            if (!consultation.getAppointment().getPatient().getId().equals(patient.getId())) {
                throw new RuntimeException("Unauthorized: You are not the patient for this consultation.");
            }
        } else if (isDoctor) {
            String username = auth.getName();
            Doctor doctor = doctorRepository.findByEmailIgnoreCase(username)
                    .orElseThrow(() -> new RuntimeException("Doctor profile not found"));
            if (!consultation.getAppointment().getDoctor().getId().equals(doctor.getId())) {
                throw new RuntimeException("Unauthorized: You are not the doctor for this consultation.");
            }
        }

        return consultation;
    }
}