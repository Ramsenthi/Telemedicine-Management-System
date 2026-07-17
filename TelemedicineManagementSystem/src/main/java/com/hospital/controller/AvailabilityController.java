package com.hospital.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.hospital.entity.Availability;
import com.hospital.entity.Doctor;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.AvailabilityRepository;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.service.AvailabilityService;

@RestController
@RequestMapping("/availability")
@CrossOrigin(origins = "http://localhost:3000")
public class AvailabilityController {

    @Autowired
    private AvailabilityService availabilityService;

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private AvailabilityRepository availabilityRepository;

    // ==========================================
    // Doctor Adds Availability
    // ==========================================

    @PreAuthorize("hasRole('DOCTOR')")
    @PostMapping("/{doctorId}")
    public Availability addAvailability(

            @PathVariable Long doctorId,

            @RequestBody Availability availability) {

        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        Doctor doctor = doctorRepository.findByEmailIgnoreCase(username)
                .orElseThrow(() -> new RuntimeException("Doctor profile not found"));
        if (!doctorId.equals(doctor.getId())) {
            throw new RuntimeException("Unauthorized: Cannot add availability for another doctor");
        }

        return availabilityService.addAvailability(

                doctorId,

                availability);

    }

    // ==========================================
    // Doctor Views ALL Own Slots
    // ==========================================

    @PreAuthorize("hasRole('DOCTOR')")
    @GetMapping("/doctor/{doctorId}/all")
    public List<Availability> getDoctorAvailability(

            @PathVariable Long doctorId) {

        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        Doctor doctor = doctorRepository.findByEmailIgnoreCase(username)
                .orElseThrow(() -> new RuntimeException("Doctor profile not found"));
        if (!doctorId.equals(doctor.getId())) {
            throw new RuntimeException("Unauthorized: Cannot view another doctor's availability");
        }

        return availabilityService.getDoctorAvailability(

                doctorId);

    }

    // ==========================================
    // Patient Views AVAILABLE Slots
    // ==========================================

    @PreAuthorize("hasAnyRole('PATIENT','ADMIN')")
    @GetMapping("/doctor/{doctorId}")
    public List<Availability> getAvailableSlots(

            @PathVariable Long doctorId) {

        return availabilityService.getAvailableSlots(

                doctorId);

    }

    // ==========================================
    // Mark Slot as Booked
    // ==========================================

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/book/{id}")
    public Availability markAsBooked(

            @PathVariable Long id) {

        return availabilityService.markAsBooked(

                id);

    }

    // ==========================================
    // Delete Slot
    // ==========================================

    @PreAuthorize("hasRole('DOCTOR')")
    @DeleteMapping("/{id}")
    public String deleteAvailability(

            @PathVariable Long id) {

        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        Doctor doctor = doctorRepository.findByEmailIgnoreCase(username)
                .orElseThrow(() -> new RuntimeException("Doctor profile not found"));
        Availability availability = availabilityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Availability slot not found"));
        if (!availability.getDoctor().getId().equals(doctor.getId())) {
            throw new RuntimeException("Unauthorized: Cannot delete availability slot of another doctor");
        }

        availabilityService.deleteAvailability(

                id);

        return "Availability Deleted Successfully";

    }

}