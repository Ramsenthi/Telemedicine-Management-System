package com.hospital.dto;

public class MedicalRecordRequest {

    private String bloodGroup;

    private String allergies;

    private String diagnosis;

    private String treatmentNotes;

    public String getBloodGroup() {
        return bloodGroup;
    }

    public void setBloodGroup(
            String bloodGroup) {
        this.bloodGroup = bloodGroup;
    }

    public String getAllergies() {
        return allergies;
    }

    public void setAllergies(
            String allergies) {
        this.allergies = allergies;
    }

    public String getDiagnosis() {
        return diagnosis;
    }

    public void setDiagnosis(
            String diagnosis) {
        this.diagnosis = diagnosis;
    }

    public String getTreatmentNotes() {
        return treatmentNotes;
    }

    public void setTreatmentNotes(
            String treatmentNotes) {
        this.treatmentNotes = treatmentNotes;
    }
}