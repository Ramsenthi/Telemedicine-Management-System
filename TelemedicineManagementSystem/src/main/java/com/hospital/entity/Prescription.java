package com.hospital.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "prescription", indexes = {
    @Index(name = "idx_prescription_patient_id", columnList = "patient_id"),
    @Index(name = "idx_prescription_doctor_id", columnList = "doctor_id")
})
public class Prescription {

    @Id
    @GeneratedValue(strategy =
            GenerationType.IDENTITY)
    private Long id;

    private String medicine;

    private String dosage;

    private String instructions;

    @ManyToOne
    private Patient patient;

    @ManyToOne
    private Doctor doctor;

    public Prescription() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getMedicine() {
        return medicine;
    }

    public void setMedicine(
            String medicine) {
        this.medicine = medicine;
    }

    public String getDosage() {
        return dosage;
    }

    public void setDosage(
            String dosage) {
        this.dosage = dosage;
    }

    public String getInstructions() {
        return instructions;
    }

    public void setInstructions(
            String instructions) {
        this.instructions =
                instructions;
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