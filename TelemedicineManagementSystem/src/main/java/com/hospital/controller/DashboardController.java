package com.hospital.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.hospital.dto.DashboardResponse;
import com.hospital.dto.DoctorDashboardResponse;
import com.hospital.dto.PatientDashboardResponse;
import com.hospital.entity.Patient;
import com.hospital.entity.Doctor;
import com.hospital.repository.PatientRepository;
import com.hospital.repository.DoctorRepository;
import com.hospital.service.DashboardService;

@RestController
@RequestMapping("/dashboard")
@CrossOrigin(origins = "http://localhost:3000")
public class DashboardController {

    @Autowired
    private DashboardService dashboardService;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    // ==========================================
    // ADMIN DASHBOARD
    // ==========================================

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public DashboardResponse getDashboard() {

        return dashboardService.getDashboard();

    }

    // ==========================================
    // PATIENT DASHBOARD
    // ==========================================

    @PreAuthorize("hasRole('PATIENT')")
    @GetMapping("/patient/{patientId}")
    public PatientDashboardResponse getPatientDashboard(

            @PathVariable Long patientId) {

        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        Patient patient = patientRepository.findByEmailIgnoreCase(username)
                .orElseThrow(() -> new RuntimeException("Patient profile not found"));
        if (!patientId.equals(patient.getId())) {
            throw new RuntimeException("Unauthorized: Cannot view another patient's dashboard");
        }

        return dashboardService.getPatientDashboard(
                patientId);

    }

    // ==========================================
    // DOCTOR DASHBOARD
    // ==========================================

    @PreAuthorize("hasRole('DOCTOR')")
    @GetMapping("/doctor/{doctorId}")
    public DoctorDashboardResponse getDoctorDashboard(

            @PathVariable Long doctorId) {

        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        Doctor doctor = doctorRepository.findByEmailIgnoreCase(username)
                .orElseThrow(() -> new RuntimeException("Doctor profile not found"));
        if (!doctorId.equals(doctor.getId())) {
            throw new RuntimeException("Unauthorized: Cannot view another doctor's dashboard");
        }

        return dashboardService.getDoctorDashboard(
                doctorId);

    }

}