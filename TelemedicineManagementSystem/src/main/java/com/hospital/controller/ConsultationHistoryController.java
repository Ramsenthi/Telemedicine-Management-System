package com.hospital.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.hospital.dto.ConsultationHistoryRequest;
import com.hospital.entity.ConsultationHistory;
import com.hospital.service.ConsultationHistoryService;

@RestController
@RequestMapping("/history")
@CrossOrigin(origins = "http://localhost:3000")
public class ConsultationHistoryController {

    @Autowired
    private ConsultationHistoryService historyService;

    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    @PostMapping(
            "/{patientId}/{doctorId}")
    public ConsultationHistory saveHistory(
            @PathVariable Long patientId,
            @PathVariable Long doctorId,
            @RequestParam String meetingLink,
            @RequestBody ConsultationHistoryRequest request) {

        return historyService.saveHistory(
                patientId,
                doctorId,
                meetingLink,
                request);
    }

    @org.springframework.security.access.prepost.PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public List<ConsultationHistory>
    getAllHistory() {

        return historyService.getAllHistory();
    }
}