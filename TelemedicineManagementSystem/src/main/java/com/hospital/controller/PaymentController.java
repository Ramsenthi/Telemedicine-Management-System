package com.hospital.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.hospital.dto.PaymentResponse;
import com.hospital.service.PaymentService;

@RestController
@RequestMapping("/payment")
@CrossOrigin(origins = "http://localhost:3000")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @PreAuthorize("hasRole('PATIENT')")
    @PostMapping("/pay/{billId}")
    public PaymentResponse payBill(
            @PathVariable Long billId) {

        return paymentService.payBill(billId);
    }

}