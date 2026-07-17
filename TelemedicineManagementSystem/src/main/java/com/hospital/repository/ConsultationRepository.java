package com.hospital.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.hospital.entity.Consultation;

public interface ConsultationRepository
        extends JpaRepository<Consultation, Long> {

}