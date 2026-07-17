package com.hospital.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.hospital.dto.AnalyticsResponse;
import com.hospital.entity.Bill;
import com.hospital.repository.*;

@RestController
@RequestMapping("/analytics")
@CrossOrigin(origins = "http://localhost:3000")
public class AnalyticsController {

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private BillRepository billRepository;

    @org.springframework.security.access.prepost.PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public AnalyticsResponse getAnalytics() {

        AnalyticsResponse response =
                new AnalyticsResponse();

        response.setTotalPatients(
                patientRepository.count());

        response.setTotalDoctors(
                doctorRepository.count());

        response.setTotalAppointments(
                appointmentRepository.count());

        response.setTotalBills(
                billRepository.count());

        List<Bill> bills =
                billRepository.findAll();

        double revenue = bills.stream()
                .filter(b ->
                        "PAID".equalsIgnoreCase(
                                b.getPaymentStatus()))
                .mapToDouble(
                        Bill::getAmount)
                .sum();

        response.setTotalRevenue(
                revenue);

        return response;
    }
}