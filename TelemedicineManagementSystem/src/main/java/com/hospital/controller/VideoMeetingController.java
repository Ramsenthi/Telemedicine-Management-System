package com.hospital.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import com.hospital.entity.Appointment;
import com.hospital.entity.VideoMeeting;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.AppointmentRepository;
import com.hospital.service.VideoMeetingService;

@RestController
@RequestMapping("/video")
@CrossOrigin(origins = "http://localhost:3000")
public class VideoMeetingController {

    @Autowired
    private VideoMeetingService videoMeetingService;

    @Autowired
    private AppointmentRepository appointmentRepository;

    // Doctor creates meeting
    @PreAuthorize("hasRole('DOCTOR')")
    @PostMapping("/{appointmentId}")
    public VideoMeeting createMeeting(
            @PathVariable Long appointmentId) {

        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        boolean isAdmin = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        String username = auth.getName();

        if (!isAdmin && !appointment.getDoctor().getEmail().equalsIgnoreCase(username)) {
            throw new org.springframework.security.access.AccessDeniedException("Unauthorized: Cannot create a video meeting for another doctor's appointment");
        }

        return videoMeetingService.createMeeting(
                appointmentId);
    }

    // Doctor & Patient get meeting
    @PreAuthorize(
            "hasAnyRole('DOCTOR','PATIENT')")
    @GetMapping("/{appointmentId}")
    public VideoMeeting getMeeting(
            @PathVariable Long appointmentId) {

        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        boolean isAdmin = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        String username = auth.getName();

        if (!isAdmin) {
            boolean isPatient = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_PATIENT"));
            boolean isDoctor = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_DOCTOR"));

            if (isPatient && !appointment.getPatient().getEmail().equalsIgnoreCase(username)) {
                throw new org.springframework.security.access.AccessDeniedException("Unauthorized: Cannot access this video meeting");
            }
            if (isDoctor && !appointment.getDoctor().getEmail().equalsIgnoreCase(username)) {
                throw new org.springframework.security.access.AccessDeniedException("Unauthorized: Cannot access this video meeting");
            }
        }

        return videoMeetingService.getMeeting(
                appointmentId);
    }

    // Delete meeting
    @PreAuthorize(
            "hasAnyRole('DOCTOR','ADMIN')")
    @DeleteMapping("/{id}")
    public String deleteMeeting(
            @PathVariable Long id) {

        return videoMeetingService.deleteMeeting(
                id);
    }

}