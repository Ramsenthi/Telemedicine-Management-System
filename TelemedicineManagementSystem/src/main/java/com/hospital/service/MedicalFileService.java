package com.hospital.service;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.hospital.entity.Doctor;
import com.hospital.entity.MedicalFile;
import com.hospital.entity.Patient;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.MedicalFileRepository;
import com.hospital.repository.PatientRepository;

@Service
public class MedicalFileService {

    private static final Logger logger = LoggerFactory.getLogger(MedicalFileService.class);
    private static final String UPLOAD_DIR = "uploads";

    @Autowired
    private MedicalFileRepository medicalFileRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private DoctorRepository doctorRepository;
    
    @Autowired
    private PDFService pdfService;

    @Autowired
    private AIService aiService;

    public String summarizeReport(Long fileId)
            throws IOException {

        MedicalFile medicalFile =
                getFileById(fileId);

        String filePath =
                medicalFile.getFilePath();

        if (!filePath.toLowerCase().endsWith(".pdf")) {
            logger.warn("AI summary requested for non-PDF file: {}", filePath);
            return "Currently AI summary supports PDF files only.";
        }

        String reportText =
                pdfService.extractText(filePath);

        return aiService
                .summarizeMedicalReport(reportText);

    }
    
    // Upload File
    public MedicalFile uploadFile(
            Long patientId,
            Long doctorId,
            MultipartFile file)
            throws IOException {

        logger.debug("Upload request received. Original filename: {}, contentType: {}, size: {} bytes, patientId: {}, doctorId: {}",
                file.getOriginalFilename(), file.getContentType(), file.getSize(), patientId, doctorId);

        if (file.isEmpty()) {
            logger.warn("Upload rejected: empty file received from patientId: {}", patientId);
            throw new IllegalArgumentException("Cannot upload empty file");
        }

        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> {
                    logger.warn("Upload failed: Patient with ID {} not found", patientId);
                    return new ResourceNotFoundException("Patient not found");
                });

        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> {
                    logger.warn("Upload failed: Doctor with ID {} not found", doctorId);
                    return new ResourceNotFoundException("Doctor not found");
                });

        File folder = new File(UPLOAD_DIR);

        if (!folder.exists()) {
            logger.debug("Preparing storage folder location: {}", UPLOAD_DIR);
            folder.mkdirs();
        }

        String fileName =
                System.currentTimeMillis()
                        + "_"
                        + file.getOriginalFilename();

        Path path =
                Paths.get(
                        UPLOAD_DIR,
                        fileName);

        try {
            logger.debug("Saving file bytes to storage path: {}", path);
            Files.copy(
                    file.getInputStream(),
                    path);
        } catch (IOException e) {
            logger.error("Storage IOException occurred during file upload for patientId {} and doctorId {}", patientId, doctorId, e);
            throw e;
        }

        MedicalFile medicalFile =
                new MedicalFile();

        medicalFile.setFileName(fileName);

        medicalFile.setFileType(
                file.getContentType());

        medicalFile.setFilePath(
                path.toString());

        medicalFile.setUploadDate(
                LocalDateTime.now());

        medicalFile.setPatient(patient);

        medicalFile.setDoctor(doctor);

        MedicalFile savedFile = medicalFileRepository.save(medicalFile);
        logger.info("File uploaded successfully. ID: {}, originalName: {}, contentType: {}, size: {} bytes, patientId: {}, doctorId: {}",
                savedFile.getId(), file.getOriginalFilename(), file.getContentType(), file.getSize(), patientId, doctorId);

        return savedFile;
    }

    // Get All Files
    public List<MedicalFile> getAllFiles() {
        return medicalFileRepository.findAll();
    }

    // Get Files By Patient
    public List<MedicalFile> getFilesByPatient(
            Long patientId) {
        return medicalFileRepository
                .findByPatientId(patientId);
    }

    // Get File By Id
    public MedicalFile getFileById(
            Long id) {

        logger.debug("Download/Retrieval request received for file ID: {}", id);

        return medicalFileRepository
                .findById(id)
                .orElseThrow(() -> {
                    logger.warn("File retrieval failed: file with ID {} not found", id);
                    return new ResourceNotFoundException("File not found");
                });
    }

    // Delete File
    public void deleteFile(
            Long id)
            throws IOException {

        logger.debug("Delete request received for file ID: {}", id);

        MedicalFile file =
                getFileById(id);

        Path path =
                Paths.get(
                        file.getFilePath());

        try {
            logger.debug("Deleting file from storage path: {}", path);
            Files.deleteIfExists(path);
        } catch (IOException e) {
            logger.error("Storage IOException occurred during deletion of file ID {}", id, e);
            throw e;
        }

        medicalFileRepository.delete(file);
        logger.info("File with ID {} deleted successfully from storage and repository", id);
    }

}