package com.hospital.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.hospital.dto.BillRequest;
import com.hospital.entity.Bill;
import com.hospital.entity.Patient;
import com.hospital.repository.PatientRepository;
import com.hospital.service.BillService;

@RestController
@RequestMapping("/bills")
@CrossOrigin(origins = "http://localhost:3000")
public class BillController {

    @Autowired
    private BillService billService;

    @Autowired
    private PatientRepository patientRepository;

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/{patientId}")
    public Bill createBill(
            @PathVariable Long patientId,
            @RequestBody BillRequest request) {

        return billService.createBill(
                patientId,
                request);
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    @GetMapping
    public List<Bill> getAllBills() {

        return billService.getAllBills();
    }

    @PreAuthorize("hasRole('PATIENT')")
    @GetMapping("/my")
    public List<Bill> getMyBills() {
        String username = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getName();
        Patient patient = patientRepository.findByEmailIgnoreCase(username)
                .orElseThrow(() -> new RuntimeException("Patient profile not found"));
        return billService.getBillsByPatient(patient.getId());
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    @GetMapping("/patient/{patientId}")
    public List<Bill> getPatientBills(
            @PathVariable Long patientId) {

        return billService.getBillsByPatient(patientId);

    }
}