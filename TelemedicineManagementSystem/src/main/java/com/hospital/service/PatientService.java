package com.hospital.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.hospital.dto.PatientRequest;
import com.hospital.entity.Patient;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.PatientRepository;

@Service
public class PatientService {

    @Autowired
    private PatientRepository patientRepository;

    // Create Patient
    public Patient savePatient(PatientRequest request) {

        Patient patient = new Patient();

        patient.setName(request.getName());
        patient.setDob(request.getDob());
        patient.setPhone(request.getPhone());
        patient.setAddress(request.getAddress());
        patient.setEmail(request.getEmail());

        return patientRepository.save(patient);
    }

    // Get All Patients
    public List<Patient> getAllPatients() {

        return patientRepository.findAll();
    }

    // Get Patient By Id
    public Patient getPatientById(Long id) {

        return patientRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Patient not found with id " + id));
    }

    // Update Patient
    public Patient updatePatient(
            Long id,
            PatientRequest request) {

        Patient patient =
                patientRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Patient not found with id " + id));

        patient.setName(request.getName());
        patient.setDob(request.getDob());
        patient.setPhone(request.getPhone());
        patient.setAddress(request.getAddress());
        patient.setEmail(request.getEmail());

        return patientRepository.save(patient);
    }

    // Delete Patient
    public void deletePatient(Long id) {

        Patient patient =
                patientRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Patient not found with id " + id));

        patientRepository.delete(patient);
    }
}