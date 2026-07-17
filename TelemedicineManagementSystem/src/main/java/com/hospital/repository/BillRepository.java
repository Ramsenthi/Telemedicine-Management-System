package com.hospital.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.hospital.entity.Bill;

public interface BillRepository
        extends JpaRepository<Bill, Long> {

    List<Bill> findByPatientId(Long patientId);

    long countByPatientId(Long patientId);

    @Query("SELECT COALESCE(SUM(b.amount),0) FROM Bill b")
    Double getTotalRevenue();

}