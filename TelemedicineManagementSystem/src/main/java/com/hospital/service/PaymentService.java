package com.hospital.service;

import java.time.LocalDateTime;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.hospital.dto.PaymentResponse;
import com.hospital.entity.Bill;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.BillRepository;

@Service
public class PaymentService {

    @Autowired
    private BillRepository billRepository;

    public PaymentResponse payBill(Long billId) {

        Bill bill =
                billRepository.findById(billId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Bill not found"));

        // Already Paid
        if ("PAID".equalsIgnoreCase(
                bill.getPaymentStatus())) {

            return new PaymentResponse(
                    "Bill already paid",
                    bill.getTransactionId(),
                    bill.getPaymentStatus());
        }

        // Generate Fake Transaction ID
        String transactionId =
                "TXN" + System.currentTimeMillis();

        bill.setTransactionId(transactionId);

        bill.setPaymentStatus("PAID");

        bill.setPaymentDate(
                LocalDateTime.now());

        billRepository.save(bill);

        return new PaymentResponse(
                "Payment Successful",
                transactionId,
                "PAID");
    }

}