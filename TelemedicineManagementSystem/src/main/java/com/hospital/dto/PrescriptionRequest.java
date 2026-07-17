package com.hospital.dto;

public class PrescriptionRequest {

    private String medicine;

    private String dosage;

    private String instructions;

    public PrescriptionRequest() {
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
        this.instructions = instructions;
    }
}