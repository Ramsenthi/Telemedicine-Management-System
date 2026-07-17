package com.hospital.dto;

public class PatientDashboardResponse {

    private long appointments;
    private long prescriptions;
    private long medicalFiles;
    private long bills;

    public PatientDashboardResponse() {
    }

    public long getAppointments() {
        return appointments;
    }

    public void setAppointments(long appointments) {
        this.appointments = appointments;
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

    public long getBills() {
        return bills;
    }

    public void setBills(long bills) {
        this.bills = bills;
    }

}