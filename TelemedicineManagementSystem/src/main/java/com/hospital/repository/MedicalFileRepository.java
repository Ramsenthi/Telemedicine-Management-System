package com.hospital.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.hospital.entity.MedicalFile;

public interface MedicalFileRepository
        extends JpaRepository<MedicalFile, Long> {

    List<MedicalFile> findByPatientId(Long patientId);

    List<MedicalFile> findByDoctorId(Long doctorId);

    long countByPatientId(Long patientId);
    long countByDoctorId(Long doctorId);
}