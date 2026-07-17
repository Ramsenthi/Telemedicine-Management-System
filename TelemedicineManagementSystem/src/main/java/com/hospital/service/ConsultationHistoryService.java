package com.hospital.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.hospital.dto.ConsultationHistoryRequest;
import com.hospital.entity.*;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.*;

@Service
public class ConsultationHistoryService {

    @Autowired
    private ConsultationHistoryRepository historyRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    public ConsultationHistory saveHistory(
            Long patientId,
            Long doctorId,
            String meetingLink,
            ConsultationHistoryRequest request) {

        Patient patient =
                patientRepository.findById(patientId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Patient Not Found"));

        Doctor doctor =
                doctorRepository.findById(doctorId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Doctor Not Found"));

        ConsultationHistory history =
                new ConsultationHistory();

        history.setConsultationDate(
                LocalDateTime.now());

        history.setMeetingLink(
                meetingLink);

        history.setDoctorNotes(
                request.getDoctorNotes());

        history.setPatientFeedback(
                request.getPatientFeedback());

        history.setStatus(
                request.getStatus());

        history.setPatient(patient);
        history.setDoctor(doctor);

        return historyRepository.save(history);
    }

    public List<ConsultationHistory>
    getAllHistory() {

        return historyRepository.findAll();
    }
}