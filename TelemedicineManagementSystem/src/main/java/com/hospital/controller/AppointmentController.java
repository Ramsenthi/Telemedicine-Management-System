package com.hospital.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.hospital.entity.Appointment;
import com.hospital.entity.Patient;
import com.hospital.entity.Doctor;
import com.hospital.repository.AppointmentRepository;
import com.hospital.repository.PatientRepository;
import com.hospital.repository.DoctorRepository;
import com.hospital.service.AppointmentService;

@RestController
@RequestMapping("/appointments")
@CrossOrigin(origins = "http://localhost:3000")
public class AppointmentController {

    @Autowired
    private AppointmentService appointmentService;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    // ===========================================
    // OLD BOOK APPOINTMENT
    // (Patient + Doctor)
    // ===========================================

    @PreAuthorize("hasAnyRole('PATIENT','ADMIN')")
    @PostMapping("/{patientId}/{doctorId}")
    public Appointment createAppointment(

            @PathVariable Long patientId,

            @PathVariable Long doctorId,

            @RequestBody Appointment appointment) {

        return appointmentService.createAppointment(

                patientId,

                doctorId,

                appointment);

    }

    // ===========================================
    // NEW BOOK APPOINTMENT USING AVAILABILITY
    // ===========================================

    @PreAuthorize("hasAnyRole('PATIENT','ADMIN')")
    @PostMapping("/book/{patientId}/{availabilityId}")
    public Appointment createAppointmentUsingAvailability(

            @PathVariable Long patientId,

            @PathVariable Long availabilityId) {

        return appointmentService.createAppointmentUsingAvailability(

                patientId,

                availabilityId);

    }

    // ===========================================
    // GET ALL APPOINTMENTS
    // ===========================================

    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR')")
    @GetMapping
    public List<Appointment> getAllAppointments() {

        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        boolean isDoctor = auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_DOCTOR"));

        if (isDoctor) {
            String username = auth.getName();
            Doctor doctor = doctorRepository.findByEmailIgnoreCase(username)
                    .orElseThrow(() -> new RuntimeException("Doctor profile not found"));
            return appointmentRepository.findByDoctorId(doctor.getId());
        }

        return appointmentService.getAllAppointments();

    }

    // ===========================================
    // PATIENT APPOINTMENTS
    // ===========================================

    @PreAuthorize("hasRole('PATIENT')")
    @GetMapping("/my")
    public List<Appointment> getMyAppointments() {

        String username = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getName();
        Patient patient = patientRepository.findByEmailIgnoreCase(username)
                .orElseThrow(() -> new RuntimeException("Patient profile not found"));
        return appointmentRepository.findByPatientId(patient.getId());

    }

    // ===========================================
    // UPDATE CONSULTATION NOTES
    // ===========================================

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    @PutMapping("/{id}/notes")
    public Appointment updateNotes(

            @PathVariable Long id,

            @RequestBody String notes) {

        return appointmentService.updateNotes(

                id,

                notes);

    }

    // ===========================================
    // UPDATE APPOINTMENT
    // ===========================================

    @PreAuthorize("hasAnyRole('PATIENT','DOCTOR','ADMIN')")
    @PutMapping("/{id}")
    public Appointment updateAppointment(
            @PathVariable Long id,
            @RequestBody Appointment appointment) {
        return appointmentService.updateAppointment(id, appointment);
    }

    // ===========================================
    // DELETE APPOINTMENT
    // ===========================================

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public String deleteAppointment(

            @PathVariable Long id) {

        appointmentService.deleteAppointment(id);

        return "Appointment Deleted Successfully";

    }

}