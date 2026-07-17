package com.hospital.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.hospital.entity.Availability;

public interface AvailabilityRepository
        extends JpaRepository<Availability, Long> {

    List<Availability> findByDoctorId(
            Long doctorId);

    List<Availability> findByDoctorIdAndStatus(
            Long doctorId,
            String status);
    long countByDoctorIdAndStatus(
            Long doctorId,
            String status);
} 