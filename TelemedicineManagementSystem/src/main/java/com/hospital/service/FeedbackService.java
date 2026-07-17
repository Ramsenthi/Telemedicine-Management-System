package com.hospital.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.hospital.entity.Doctor;
import com.hospital.entity.Feedback;
import com.hospital.entity.Patient;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.FeedbackRepository;
import com.hospital.repository.PatientRepository;

@Service
public class FeedbackService {

    @Autowired
    private FeedbackRepository feedbackRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    // =====================================
    // Save Feedback
    // =====================================

    public Feedback saveFeedback(
            Long patientId,
            Long doctorId,
            Feedback feedback) {

        Patient patient =
                patientRepository.findById(patientId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Patient not found"));

        Doctor doctor =
                doctorRepository.findById(doctorId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Doctor not found"));

        feedback.setPatient(patient);
        feedback.setDoctor(doctor);

        return feedbackRepository.save(feedback);
    }

    // =====================================
    // Get Doctor Feedback
    // =====================================

    public List<Feedback> getDoctorFeedback(
            Long doctorId) {

        return feedbackRepository
                .findByDoctorId(doctorId);

    }

    // =====================================
    // Get Patient Feedback
    // =====================================

    public List<Feedback> getPatientFeedback(
            Long patientId) {

        return feedbackRepository
                .findByPatientId(patientId);

    }

    // =====================================
    // Admin - Get All Feedback
    // =====================================

    public List<Feedback> getAllFeedback() {

        return feedbackRepository.findAll();

    }

    // =====================================
    // Delete Feedback
    // =====================================

    public void deleteFeedback(
            Long id) {

        feedbackRepository.deleteById(id);

    }

    // =====================================
    // Doctor Average Rating
    // =====================================

    public double getAverageRating(
            Long doctorId) {

        List<Feedback> feedbacks =
                feedbackRepository
                        .findByDoctorId(doctorId);

        if (feedbacks.isEmpty()) {

            return 0;

        }

        double total = 0;

        for (Feedback feedback : feedbacks) {

            total += feedback.getRating();

        }

        return total / feedbacks.size();

    }

}