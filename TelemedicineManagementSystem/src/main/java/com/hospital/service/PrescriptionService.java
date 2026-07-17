package com.hospital.service;

import java.io.ByteArrayOutputStream;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.stereotype.Service;

import com.hospital.entity.*;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.*;
import com.itextpdf.text.Document;
import com.itextpdf.text.Paragraph;
import com.itextpdf.text.pdf.PdfWriter;

@Service
public class PrescriptionService {

    @Autowired
    private PrescriptionRepository prescriptionRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private EmailService emailService;

    public Prescription createPrescription(
            Long patientId,
            Long doctorId,
            Prescription prescription) {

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

        prescription.setPatient(patient);
        prescription.setDoctor(doctor);

        Prescription saved = prescriptionRepository.save(
                prescription);

        try {
            if (patient.getEmail() != null) {
                emailService.sendPrescriptionGeneratedEmail(
                    patient.getEmail(),
                    patient.getName(),
                    doctor.getName(),
                    saved.getMedicine(),
                    saved.getDosage(),
                    saved.getInstructions()
                );
            }
        } catch (Exception e) {
            // Log warning or ignore email failure so we don't break the transaction
        }

        return saved;
    }

    public List<Prescription>
    getAllPrescriptions() {

        return prescriptionRepository.findAll();
    }

    public List<Prescription>
    getPrescriptionsByPatient(Long patientId) {

        return prescriptionRepository
                .findByPatientId(patientId);
    }

    public ResponseEntity<byte[]>
    generatePdf(Long id)
            throws Exception {

        Prescription prescription =
                prescriptionRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Prescription not found"));

        Document document =
                new Document();

        ByteArrayOutputStream out =
                new ByteArrayOutputStream();

        PdfWriter.getInstance(document, out);

        document.open();

        document.add(new Paragraph(
                "PRESCRIPTION"));

        document.add(new Paragraph(
                "Patient : "
                        + prescription.getPatient().getName()));

        document.add(new Paragraph(
                "Doctor : "
                        + prescription.getDoctor().getName()));

        document.add(new Paragraph(
                "Medicine : "
                        + prescription.getMedicine()));

        document.add(new Paragraph(
                "Dosage : "
                        + prescription.getDosage()));

        document.add(new Paragraph(
                "Instructions : "
                        + prescription.getInstructions()));

        document.close();

        HttpHeaders headers =
                new HttpHeaders();

        headers.add(
                "Content-Disposition",
                "attachment; filename=prescription.pdf");

        return ResponseEntity.ok()
                .headers(headers)
                .contentType(
                        MediaType.APPLICATION_PDF)
                .body(out.toByteArray());
    }
}