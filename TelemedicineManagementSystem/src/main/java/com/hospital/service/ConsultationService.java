package com.hospital.service;

import java.util.List;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.hospital.entity.Appointment;
import com.hospital.entity.Consultation;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.AppointmentRepository;
import com.hospital.repository.ConsultationRepository;

@Service
public class ConsultationService {

    @Autowired
    private ConsultationRepository consultationRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    // Create Consultation
    public Consultation createConsultation(
            Long appointmentId) {

        Appointment appointment =
                appointmentRepository.findById(
                        appointmentId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Appointment not found"));

        Consultation consultation =
                new Consultation();

        consultation.setAppointment(
                appointment);

        // Generate Meeting Link

        String meetingLink =
                "https://meet.google.com/"
                + UUID.randomUUID()
                .toString()
                .substring(0, 10);

        consultation.setMeetingLink(
                meetingLink);

        consultation.setNotes(
                "Consultation Scheduled");

        return consultationRepository.save(
                consultation);
    }

    // Get All Consultations

    public List<Consultation> getAllConsultations() {

        return consultationRepository.findAll();
    }

    // Get By Id

    public Consultation getConsultation(
            Long id) {

        return consultationRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Consultation Not Found"));
    }
}