package com.hospital.dto;

public class DoctorDashboardResponse {

    private long appointments;
    private long availableSlots;
    private long prescriptions;
    private long medicalFiles;
    private double averageRating;

    public DoctorDashboardResponse() {
    }

    public long getAppointments() {
        return appointments;
    }

    public void setAppointments(long appointments) {
        this.appointments = appointments;
    }

    public long getAvailableSlots() {
        return availableSlots;
    }

    public void setAvailableSlots(long availableSlots) {
        this.availableSlots = availableSlots;
    }

    public long getPrescriptions() {
        return prescriptions;
    }

    public void setPrescriptions(long prescriptions) {
        this.prescriptions = prescriptions;
    }

    public long getMedicalFiles() {
        return medicalFiles;
    }

    public void setMedicalFiles(long medicalFiles) {
        this.medicalFiles = medicalFiles;
    }

    public double getAverageRating() {
        return averageRating;
    }

    public void setAverageRating(double averageRating) {
        this.averageRating = averageRating;
    }

}