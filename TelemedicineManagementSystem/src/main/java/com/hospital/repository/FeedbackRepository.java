package com.hospital.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.hospital.entity.Feedback;

public interface FeedbackRepository
        extends JpaRepository<Feedback, Long> {

    List<Feedback> findByDoctorId(
            Long doctorId);

    List<Feedback> findByPatientId(
            Long patientId);

}