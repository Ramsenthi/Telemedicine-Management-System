package com.hospital.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.hospital.entity.*;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.*;

@Service
public class MedicalRecordService {

    @Autowired
    private MedicalRecordRepository medicalRecordRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    public MedicalRecord createRecord(
            Long patientId,
            Long doctorId,
            MedicalRecord record) {

        Patient patient =
                patientRepository.findById(patientId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Patient not found"));

        Doctor doctor =
                doctorRepository.findById(doctorId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Doctor not found"));

        record.setPatient(patient);
        record.setDoctor(doctor);

        return medicalRecordRepository.save(record);
    }

    public List<MedicalRecord> getAllRecords() {

        return medicalRecordRepository.findAll();
    }

    public List<MedicalRecord> getRecordsByPatient(
            Long patientId) {

        return medicalRecordRepository
                .findByPatientId(patientId);
    }
}