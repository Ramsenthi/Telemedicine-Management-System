package com.hospital.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "medical_record", indexes = {
    @Index(name = "idx_medical_record_patient_id", columnList = "patient_id"),
    @Index(name = "idx_medical_record_doctor_id", columnList = "doctor_id")
})
public class MedicalRecord {

    @Id
    @GeneratedValue(
        strategy =
        GenerationType.IDENTITY)
    private Long id;

    private String bloodGroup;

    private String allergies;

    private String diagnosis;

    private String treatment;

    private String remarks;

    private Double height;

    private Double weight;

    @ManyToOne
    private Patient patient;

    @ManyToOne
    private Doctor doctor;

    // ID

    public Long getId() {
        return id;
    }

    public void setId(
            Long id) {
        this.id = id;
    }

    // Blood Group

    public String getBloodGroup() {
        return bloodGroup;
    }

    public void setBloodGroup(
            String bloodGroup) {
        this.bloodGroup = bloodGroup;
    }

    // Allergies

    public String getAllergies() {
        return allergies;
    }

    public void setAllergies(
            String allergies) {
        this.allergies = allergies;
    }

    // Diagnosis

    public String getDiagnosis() {
        return diagnosis;
    }

    public void setDiagnosis(
            String diagnosis) {
        this.diagnosis = diagnosis;
    }

    // Treatment

    public String getTreatment() {
        return treatment;
    }

    public void setTreatment(
            String treatment) {
        this.treatment = treatment;
    }

    // Remarks

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(
            String remarks) {
        this.remarks = remarks;
    }

    // Height

    public Double getHeight() {
        return height;
    }

    public void setHeight(
            Double height) {
        this.height = height;
    }

    // Weight

    public Double getWeight() {
        return weight;
    }

    public void setWeight(
            Double weight) {
        this.weight = weight;
    }

    // Patient

    public Patient getPatient() {
        return patient;
    }

    public void setPatient(
            Patient patient) {
        this.patient = patient;
    }

    // Doctor

    public Doctor getDoctor() {
        return doctor;
    }

    public void setDoctor(
            Doctor doctor) {
        this.doctor = doctor;
    }
}