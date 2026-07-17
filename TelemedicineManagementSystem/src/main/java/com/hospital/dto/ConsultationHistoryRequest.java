package com.hospital.dto;

public class ConsultationHistoryRequest {

    private String doctorNotes;

    private String patientFeedback;

    private String status;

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
}