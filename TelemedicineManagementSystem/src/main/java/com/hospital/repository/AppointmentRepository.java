package com.hospital.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.hospital.entity.Appointment;

public interface AppointmentRepository
        extends JpaRepository<Appointment, Long> {

    long countByPatientId(Long patientId);
    long countByDoctorId(Long doctorId);

    List<Appointment> findByPatientId(Long patientId);
    List<Appointment> findByDoctorId(Long doctorId);

    boolean existsByPatientIdAndDoctorId(Long patientId, Long doctorId);

    List<Appointment> findByAppointmentDateBetweenAndReminderSentFalseAndStatusNotIgnoreCase(
            java.time.LocalDateTime start, java.time.LocalDateTime end, String status);
}