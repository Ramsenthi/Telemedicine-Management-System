package com.hospital.entity;

import java.time.LocalDateTime;

import jakarta.persistence.*;

@Entity
public class ConsultationHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDateTime consultationDate;

    private String meetingLink;

    private String doctorNotes;

    private String patientFeedback;

    private String status;

    @ManyToOne
    private Patient patient;

    @ManyToOne
    private Doctor doctor;

    public ConsultationHistory() {
    }

    public Long getId() {
        return id;
    }

    public LocalDateTime getConsultationDate() {
        return consultationDate;
    }

    public void setConsultationDate(
            LocalDateTime consultationDate) {
        this.consultationDate = consultationDate;
    }

    public String getMeetingLink() {
        return meetingLink;
    }

    public void setMeetingLink(
            String meetingLink) {
        this.meetingLink = meetingLink;
    }

    public String getDoctorNotes() {
        return doctorNotes;
    }

    public void setDoctorNotes(
            String doctorNotes) {
        this.doctorNotes = doctorNotes;
    }

    public String getPatientFeedback() {
        return patientFeedback;
    }

    public void setPatientFeedback(
            String patientFeedback) {
        this.patientFeedback = patientFeedback;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(
            String status) {
        this.status = status;
    }

    public Patient getPatient() {
        return patient;
    }

    public void setPatient(
            Patient patient) {
        this.patient = patient;
    }

    public Doctor getDoctor() {
        return doctor;
    }

    public void setDoctor(
            Doctor doctor) {
        this.doctor = doctor;
    }
}