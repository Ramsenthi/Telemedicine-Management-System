package com.hospital.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.hospital.entity.ConsultationHistory;

public interface ConsultationHistoryRepository
        extends JpaRepository<
        ConsultationHistory,
        Long> {

}