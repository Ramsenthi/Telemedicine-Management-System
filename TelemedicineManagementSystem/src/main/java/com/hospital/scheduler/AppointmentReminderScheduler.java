package com.hospital.scheduler;

import java.time.LocalDateTime;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.hospital.entity.Appointment;
import com.hospital.repository.AppointmentRepository;
import com.hospital.service.EmailService;

@Component
public class AppointmentReminderScheduler {

    private static final Logger logger = LoggerFactory.getLogger(AppointmentReminderScheduler.class);

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private EmailService emailService;

    /**
     * Run every 5 minutes to find upcoming appointments in the next 24 hours that haven't received reminders.
     */
    @Scheduled(cron = "0 */5 * * * *")
    public void sendAppointmentReminders() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime oneDayFromNow = now.plusDays(1);

        logger.debug("Checking for upcoming appointments scheduled between {} and {}...", now, oneDayFromNow);

        List<Appointment> upcoming = appointmentRepository
                .findByAppointmentDateBetweenAndReminderSentFalseAndStatusNotIgnoreCase(
                        now, oneDayFromNow, "CANCELLED");

        if (upcoming.isEmpty()) {
            logger.debug("No upcoming appointments requiring reminders found.");
            return;
        }

        logger.info("Found {} upcoming appointment(s) requiring reminders.", upcoming.size());

        for (Appointment appointment : upcoming) {
            try {
                if (appointment.getPatient() != null && appointment.getPatient().getEmail() != null) {
                    emailService.sendAppointmentReminderEmail(
                            appointment.getPatient().getEmail(),
                            appointment.getPatient().getName(),
                            appointment.getDoctor() != null ? appointment.getDoctor().getName() : "Doctor",
                            appointment.getAppointmentDate(),
                            appointment.getMeetingLink()
                    );
                    appointment.setReminderSent(true);
                    appointmentRepository.save(appointment);
                    logger.info("Successfully sent reminder for appointment ID: {}", appointment.getId());
                }
            } catch (Exception e) {
                logger.error("Failed to send reminder for appointment ID: {}", appointment.getId(), e);
            }
        }
    }
}
