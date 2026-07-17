package com.hospital.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.hospital.entity.Feedback;
import com.hospital.entity.Patient;
import com.hospital.repository.PatientRepository;
import com.hospital.repository.DoctorRepository;
import com.hospital.service.FeedbackService;

@RestController
@RequestMapping("/feedback")
@CrossOrigin(origins = "http://localhost:3000")
public class FeedbackController {

    @Autowired
    private FeedbackService feedbackService;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    // ==========================================
    // Patient Gives Feedback
    // ==========================================

    @PreAuthorize("hasRole('PATIENT')")
    @PostMapping("/{patientId}/{doctorId}")
    public Feedback saveFeedback(

            @PathVariable Long patientId,

            @PathVariable Long doctorId,

            @RequestBody Feedback feedback) {

        String username = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getName();
        Patient patient = patientRepository.findByEmailIgnoreCase(username)
                .orElseThrow(() -> new RuntimeException("Patient profile not found"));
        if (!patientId.equals(patient.getId())) {
            throw new RuntimeException("Unauthorized: Cannot submit feedback on behalf of another patient.");
        }

        return feedbackService.saveFeedback(

                patientId,

                doctorId,

                feedback);

    }

    // ==========================================
    // Doctor Views Own Feedback
    // ==========================================

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    @GetMapping("/doctor/{doctorId}")
    public List<Feedback> getDoctorFeedback(

            @PathVariable Long doctorId) {

        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        boolean isDoctor = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_DOCTOR"));
        if (isDoctor) {
            String username = auth.getName();
            com.hospital.entity.Doctor doctor = doctorRepository.findByEmailIgnoreCase(username)
                    .orElseThrow(() -> new RuntimeException("Doctor profile not found"));
            if (!doctorId.equals(doctor.getId())) {
                throw new RuntimeException("Unauthorized: Cannot view another doctor's feedback.");
            }
        }

        return feedbackService.getDoctorFeedback(

                doctorId);

    }

    // ==========================================
    // Patient Views Own Feedback
    // ==========================================

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/patient/{patientId}")
    public List<Feedback> getPatientFeedback(

            @PathVariable Long patientId) {

        return feedbackService.getPatientFeedback(

                patientId);

    }

    // ==========================================
    // Patient Views Own Feedback (Secure)
    // ==========================================

    @PreAuthorize("hasRole('PATIENT')")
    @GetMapping("/my")
    public List<Feedback> getMyFeedback() {
        String username = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getName();
        Patient patient = patientRepository.findByEmailIgnoreCase(username)
                .orElseThrow(() -> new RuntimeException("Patient profile not found"));
        return feedbackService.getPatientFeedback(patient.getId());
    }

    // ==========================================
    // Admin Views All Feedback
    // ==========================================

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public List<Feedback> getAllFeedback() {

        return feedbackService.getAllFeedback();

    }

    // ==========================================
    // Delete Feedback
    // ==========================================

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public String deleteFeedback(

            @PathVariable Long id) {

        feedbackService.deleteFeedback(id);

        return "Feedback Deleted Successfully";

    }

    // ==========================================
    // Average Rating
    // ==========================================

    @GetMapping("/doctor/{doctorId}/average")
    public double getAverageRating(

            @PathVariable Long doctorId) {

        return feedbackService.getAverageRating(

                doctorId);

    }

}