package com.hospital.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.hospital.entity.Notification;
import com.hospital.repository.NotificationRepository;

@Service
public class NotificationService {

    private static final Logger logger = LoggerFactory.getLogger(NotificationService.class);

    private final ExecutorService executor =
            Executors.newFixedThreadPool(2);

    @Autowired
    private EmailService emailService;

    @Autowired
    private NotificationRepository notificationRepository;

    // ==========================
    // EMAIL NOTIFICATION
    // ==========================

    public void sendAppointmentNotification(
            String patientName,
            String doctorName,
            String email) {

        executor.submit(() -> {

            try {

                logger.debug("Asynchronously preparing to send appointment confirmation email to: {}", email);

                String subject =
                        "Appointment Confirmation";

                String message =
                        "Hello " + patientName +
                        ",\n\n" +
                        "Your appointment with " +
                        doctorName +
                        " has been booked successfully.\n\n" +
                        "Thank you.\n" +
                        "Hospital Management System";

                emailService.sendEmail(
                        email,
                        subject,
                        message);

                logger.info("Appointment confirmation email sent successfully to: {}", email);

            } catch (Exception e) {

                logger.error("Failed to send appointment confirmation email to: {}", email);

                logger.error("Error occurred during asynchronous email notification delivery", e);

            }

        });

    }

    // ==========================
    // IN-APP NOTIFICATIONS
    // ==========================

    public Notification createNotification(
            String title,
            String message,
            String role) {

        Notification notification =
                new Notification();

        notification.setTitle(title);

        notification.setMessage(message);

        notification.setRole(role);

        notification.setReadStatus(false);

        notification.setCreatedAt(
                LocalDateTime.now());

        return notificationRepository.save(
                notification);

    }

    public List<Notification> getNotifications(
            String role) {

        return notificationRepository
                .findByRoleOrderByCreatedAtDesc(
                        role);

    }

    public Notification markAsRead(
            Long id) {

        Notification notification =
                notificationRepository
                        .findById(id)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Notification Not Found"));

        notification.setReadStatus(true);

        return notificationRepository.save(
                notification);

    }

    public void deleteNotification(
            Long id) {

        notificationRepository.deleteById(id);

    }

}