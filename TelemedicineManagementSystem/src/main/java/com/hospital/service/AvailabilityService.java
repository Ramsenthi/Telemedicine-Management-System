package com.hospital.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.hospital.entity.Availability;
import com.hospital.entity.Doctor;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.AvailabilityRepository;
import com.hospital.repository.DoctorRepository;

@Service
public class AvailabilityService {

    @Autowired
    private AvailabilityRepository availabilityRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    // =============================
    // Add Availability
    // =============================
    public Availability addAvailability(
            Long doctorId,
            Availability availability) {

        Doctor doctor =
                doctorRepository.findById(doctorId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Doctor not found"));

        availability.setDoctor(doctor);

        availability.setStatus("AVAILABLE");

        return availabilityRepository.save(
                availability);
    }

    // =============================
    // Doctor Availability
    // =============================
    public List<Availability> getDoctorAvailability(
            Long doctorId) {

        return availabilityRepository
                .findByDoctorId(doctorId);
    }


    // =============================
    // Mark Slot as Booked
    // =============================
    public Availability markAsBooked(
            Long availabilityId) {

        Availability availability =
                availabilityRepository
                        .findById(availabilityId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Availability not found"));

        availability.setStatus("BOOKED");

        return availabilityRepository.save(
                availability);
    }

    // =============================
    // Delete Slot
    // =============================
    public void deleteAvailability(
            Long id) {

        availabilityRepository.deleteById(id);
    }
    public List<Availability> getAvailableSlots(
            Long doctorId) {

        return availabilityRepository
                .findByDoctorIdAndStatus(
                        doctorId,
                        "AVAILABLE");

    }
}