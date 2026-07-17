package com.hospital.service;

import java.util.List;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.hospital.dto.BillRequest;
import com.hospital.entity.Bill;
import com.hospital.entity.Patient;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.BillRepository;
import com.hospital.repository.PatientRepository;

@Service
public class BillService {

    private static final Logger logger = LoggerFactory.getLogger(BillService.class);

    @Autowired
    private BillRepository billRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private EmailService emailService;

    public Bill createBill(
            Long patientId,
            BillRequest request) {

        logger.debug("Bill creation request received. PatientId: {}, Amount: {}, Status: {}", patientId, request.getAmount(), request.getPaymentStatus());

        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> {
                    logger.warn("Bill creation failed: Patient with ID {} not found", patientId);
                    return new ResourceNotFoundException("Patient Not Found");
                });

        Bill bill = new Bill();

        bill.setAmount(
                request.getAmount());

        bill.setPaymentStatus(
                request.getPaymentStatus());

        bill.setTransactionId(
                UUID.randomUUID().toString());

        bill.setPatient(patient);

        logger.debug("Saving new bill in repository for patient ID: {}", patientId);
        Bill savedBill = billRepository.save(bill);

        logger.info("Bill created successfully. Bill ID: {}, PatientId: {}, Amount: {}, Status: {}", 
                savedBill.getId(), patientId, savedBill.getAmount(), savedBill.getPaymentStatus());

        try {
            if (patient.getEmail() != null) {
                emailService.sendBillGeneratedEmail(
                    patient.getEmail(),
                    patient.getName(),
                    savedBill.getAmount(),
                    savedBill.getPaymentStatus(),
                    savedBill.getTransactionId()
                );
            }
        } catch (Exception e) {
            logger.error("Failed to send bill generated email: {}", savedBill.getId(), e);
        }

        return savedBill;
    }

    public List<Bill> getAllBills() {
        logger.debug("Request received to fetch all bills");
        return billRepository.findAll();
    }

    public List<Bill> getBillsByPatient(Long patientId) {
        logger.debug("Request received to fetch bills for patient ID: {}", patientId);
        return billRepository.findByPatientId(patientId);
    }
}