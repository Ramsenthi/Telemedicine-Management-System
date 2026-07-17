package com.hospital.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.hospital.dto.DashboardResponse;
import com.hospital.dto.DoctorDashboardResponse;
import com.hospital.dto.PatientDashboardResponse;
import com.hospital.repository.AppointmentRepository;
import com.hospital.repository.AvailabilityRepository;
import com.hospital.repository.BillRepository;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.FeedbackRepository;
import com.hospital.repository.MedicalFileRepository;
import com.hospital.repository.PatientRepository;
import com.hospital.repository.PrescriptionRepository;

@Service
public class DashboardService {

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private PrescriptionRepository prescriptionRepository;

    @Autowired
    private MedicalFileRepository medicalFileRepository;

    @Autowired
    private BillRepository billRepository;

    @Autowired
    private AvailabilityRepository availabilityRepository;

    @Autowired
    private FeedbackRepository feedbackRepository;

    // ==========================================
    // ADMIN DASHBOARD
    // ==========================================

    public DashboardResponse getDashboard() {

        DashboardResponse response = new DashboardResponse();

        response.setTotalPatients(patientRepository.count());

        response.setTotalDoctors(doctorRepository.count());

        response.setTotalAppointments(appointmentRepository.count());

        return response;
    }

    // ==========================================
    // PATIENT DASHBOARD
    // ==========================================

    public PatientDashboardResponse getPatientDashboard(Long patientId) {

        PatientDashboardResponse response =
                new PatientDashboardResponse();

        response.setAppointments(
                appointmentRepository.countByPatientId(patientId));

        response.setPrescriptions(
                prescriptionRepository.countByPatientId(patientId));

        response.setMedicalFiles(
                medicalFileRepository.countByPatientId(patientId));

        response.setBills(
                billRepository.countByPatientId(patientId));

        return response;
    }

    // ==========================================
    // DOCTOR DASHBOARD
    // ==========================================

    public DoctorDashboardResponse getDoctorDashboard(Long doctorId) {

        DoctorDashboardResponse response =
                new DoctorDashboardResponse();

        // Total Appointments
        response.setAppointments(
                appointmentRepository.countByDoctorId(doctorId));

        // Available Slots
        response.setAvailableSlots(
                availabilityRepository.countByDoctorIdAndStatus(
                        doctorId,
                        "AVAILABLE"));

        // Prescriptions Written
        response.setPrescriptions(
                prescriptionRepository.countByDoctorId(doctorId));

        // Medical Files Uploaded
        response.setMedicalFiles(
                medicalFileRepository.countByDoctorId(doctorId));

        // Average Rating
        double average = 0;

        if (!feedbackRepository.findByDoctorId(doctorId).isEmpty()) {

            average =
                    feedbackRepository
                            .findByDoctorId(doctorId)
                            .stream()
                            .mapToInt(f -> f.getRating())
                            .average()
                            .orElse(0);

        }

        response.setAverageRating(average);

        return response;
    }

}