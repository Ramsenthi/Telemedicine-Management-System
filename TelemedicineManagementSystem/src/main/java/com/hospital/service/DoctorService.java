package com.hospital.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.hospital.dto.DoctorRequest;
import com.hospital.entity.Doctor;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.DoctorRepository;

@Service
public class DoctorService {

    @Autowired
    private DoctorRepository doctorRepository;

    // Create Doctor
    public Doctor saveDoctor(DoctorRequest request) {

        Doctor doctor = new Doctor();

        doctor.setName(request.getName());
        doctor.setSpecialization(
                request.getSpecialization());
        doctor.setPhone(request.getPhone());

        return doctorRepository.save(doctor);
    }

    // Get All Doctors
    public List<Doctor> getAllDoctors() {

        return doctorRepository.findAll();
    }

    // Get Doctor By Id
    public Doctor getDoctorById(Long id) {

        return doctorRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Doctor not found with id " + id));
    }

    // Update Doctor
    public Doctor updateDoctor(
            Long id,
            DoctorRequest request) {

        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Doctor not found with id " + id));

        doctor.setName(request.getName());
        doctor.setSpecialization(
                request.getSpecialization());
        doctor.setPhone(request.getPhone());

        return doctorRepository.save(doctor);
    }

    // Delete Doctor
    public void deleteDoctor(Long id) {

        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Doctor not found with id " + id));

        doctorRepository.delete(doctor);
    }
}