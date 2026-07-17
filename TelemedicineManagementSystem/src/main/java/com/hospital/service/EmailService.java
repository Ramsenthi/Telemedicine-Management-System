package com.hospital.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.internet.MimeMessage;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);

    @Autowired
    private JavaMailSender mailSender;

    private static final DateTimeFormatter DATE_TIME_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    /**
     * Send simple text email (backward compatibility)
     */
    @org.springframework.scheduling.annotation.Async
    public void sendEmail(String to, String subject, String message) {
        logger.debug("Preparing plain text email to send. Recipient: {}, Subject: '{}'", to, subject);
        try {
            org.springframework.mail.SimpleMailMessage mail = new org.springframework.mail.SimpleMailMessage();
            mail.setTo(to);
            mail.setSubject(subject);
            mail.setText(message);
            mailSender.send(mail);
            logger.info("Plain text email sent successfully to: {}", to);
        } catch (Exception e) {
            logger.error("Failed to send plain text email to: {}", to, e);
        }
    }

    /**
     * Send HTML email using MimeMessage and MimeMessageHelper.
     */
    @org.springframework.scheduling.annotation.Async
    public void sendHtmlEmail(String to, String subject, String htmlContent) {
        logger.debug("Preparing HTML email for recipient: {}, Subject: '{}'", to, subject);
        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlContent, true);

            logger.debug("Sending HTML email...");
            mailSender.send(mimeMessage);
            logger.info("HTML Email sent successfully to: {}", to);
        } catch (Exception e) {
            logger.error("Failed to send HTML email to: {}", to, e);
        }
    }

    /**
     * Common layout for beautiful responsive email notifications.
     */
    private String buildHtmlTemplate(String title, String heading, String bodyContent) {
        return "<!DOCTYPE html>" +
               "<html>" +
               "<head>" +
               "  <meta charset='utf-8'>" +
               "  <meta name='viewport' content='width=device-width, initial-scale=1.0'>" +
               "  <style>" +
               "    body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8fafc; color: #334155; margin: 0; padding: 0; -webkit-font-smoothing: antialiased; }" +
               "    .email-container { max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 16px; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -2px rgba(0, 0, 0, 0.02); overflow: hidden; border: 1px solid #e2e8f0; }" +
               "    .email-header { background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%); padding: 32px; text-align: center; color: #ffffff; }" +
               "    .email-header h1 { margin: 0; font-size: 24px; font-weight: 700; letter-spacing: -0.025em; }" +
               "    .email-body { padding: 40px 32px; line-height: 1.6; }" +
               "    .email-body h2 { color: #1e3a8a; margin-top: 0; font-size: 20px; font-weight: 600; margin-bottom: 16px; }" +
               "    .welcome-text { font-size: 16px; color: #475569; margin-bottom: 24px; }" +
               "    .detail-card { background: #f8fafc; border-radius: 12px; padding: 24px; margin: 24px 0; border: 1px solid #e2e8f0; }" +
               "    .detail-row { display: flex; justify-content: space-between; margin-bottom: 12px; border-bottom: 1px solid #f1f5f9; padding-bottom: 10px; }" +
               "    .detail-row:last-child { margin-bottom: 0; border-bottom: none; padding-bottom: 0; }" +
               "    .detail-label { font-weight: 600; color: #475569; font-size: 14px; }" +
               "    .detail-value { color: #0f172a; font-size: 14px; font-weight: 500; text-align: right; }" +
               "    .email-footer { background: #f8fafc; padding: 24px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0; }" +
               "    .email-footer p { margin: 4px 0; }" +
               "    .btn-container { text-align: center; margin-top: 28px; }" +
               "    .btn { display: inline-block; padding: 12px 28px; background-color: #2563eb; color: #ffffff !important; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 15px; box-shadow: 0 4px 6px -1px rgba(37, 99, 235, 0.2); }" +
               "    @media (max-width: 600px) {" +
               "      .email-container { margin: 20px 10px; }" +
               "      .email-body { padding: 24px 20px; }" +
               "      .detail-row { flex-direction: column; align-items: flex-start; }" +
               "      .detail-value { text-align: left; margin-top: 4px; }" +
               "    }" +
               "  </style>" +
               "</head>" +
               "<body>" +
               "  <div class='email-container'>" +
               "    <div class='email-header'>" +
               "      <h1>🏥 " + title + "</h1>" +
               "    </div>" +
               "    <div class='email-body'>" +
               "      <h2>" + heading + "</h2>" +
               "      " + bodyContent + "" +
               "    </div>" +
               "    <div class='email-footer'>" +
               "      <p>© 2026 Telemedicine Management System. All rights reserved.</p>" +
               "      <p>This is an automated system notification. Please do not reply directly to this email.</p>" +
               "    </div>" +
               "  </div>" +
               "</body>" +
               "</html>";
    }

    /**
     * 1. Send Doctor Registration Welcome Email.
     */
    public void sendDoctorRegistrationEmail(String to, String name, String specialization) {
        String spec = specialization != null ? specialization : "General Medicine";
        String body = "<p class='welcome-text'>Hello " + name + ",</p>" +
                      "<p>Welcome to our network! Your doctor profile has been successfully set up and is now active on the Telemedicine Portal.</p>" +
                      "<div class='detail-card'>" +
                      "  <div class='detail-row'><span class='detail-label'>Full Name</span><span class='detail-value'>" + name + "</span></div>" +
                      "  <div class='detail-row'><span class='detail-label'>Specialization</span><span class='detail-value'>" + spec + "</span></div>" +
                      "  <div class='detail-row'><span class='detail-label'>Registered Email</span><span class='detail-value'>" + to + "</span></div>" +
                      "</div>" +
                      "<p>You can now log in to set your availability slots, access consultations, and manage patients.</p>" +
                      "<div class='btn-container'><a href='http://localhost:3000' class='btn'>Access Portal</a></div>";

        String html = buildHtmlTemplate("Doctor Registration", "Welcome to the Medical Team!", body);
        sendHtmlEmail(to, "Welcome to Telemedicine Portal - Account Activated", html);
    }

    /**
     * 2. Send Patient Registration Welcome Email.
     */
    public void sendPatientRegistrationEmail(String to, String name) {
        String body = "<p class='welcome-text'>Hello " + name + ",</p>" +
                      "<p>Thank you for registering with us! Your patient portal account has been successfully created. You can now search for doctors, book appointments online, and review medical files.</p>" +
                      "<div class='detail-card'>" +
                      "  <div class='detail-row'><span class='detail-label'>Patient Name</span><span class='detail-value'>" + name + "</span></div>" +
                      "  <div class='detail-row'><span class='detail-label'>Registered Email</span><span class='detail-value'>" + to + "</span></div>" +
                      "</div>" +
                      "<p>We are dedicated to providing premium digital healthcare services right to your screen.</p>" +
                      "<div class='btn-container'><a href='http://localhost:3000' class='btn'>Book Appointment</a></div>";

        String html = buildHtmlTemplate("Patient Registration", "Welcome to Telemedicine!", body);
        sendHtmlEmail(to, "Welcome to Telemedicine Portal - Registration Successful", html);
    }

    /**
     * 3. Send Appointment Booking Email.
     */
    public void sendAppointmentBookingEmail(String to, String patientName, String doctorName, LocalDateTime dateTime, String meetingLink) {
        String formattedDateTime = dateTime != null ? dateTime.format(DATE_TIME_FORMATTER) : "Scheduled Date/Time";
        String body = "<p class='welcome-text'>Hello " + patientName + ",</p>" +
                      "<p>Your consultation booking is confirmed. Below are the details for your upcoming appointment:</p>" +
                      "<div class='detail-card'>" +
                      "  <div class='detail-row'><span class='detail-label'>Doctor Name</span><span class='detail-value'>" + doctorName + "</span></div>" +
                      "  <div class='detail-row'><span class='detail-label'>Date & Time</span><span class='detail-value'>" + formattedDateTime + "</span></div>" +
                      "  <div class='detail-row'><span class='detail-label'>Consultation Type</span><span class='detail-value'>Video Consultation</span></div>" +
                      "</div>" +
                      "<p>Please click the button below to join the video session at your scheduled time.</p>" +
                      "<div class='btn-container'><a href='" + meetingLink + "' class='btn'>Join Video Call</a></div>";

        String html = buildHtmlTemplate("Appointment Confirmed", "Your Booking is Confirmed!", body);
        sendHtmlEmail(to, "Appointment Confirmed - Dr. " + doctorName, html);
    }

    /**
     * 4. Send Appointment Reminder Email.
     */
    public void sendAppointmentReminderEmail(String to, String patientName, String doctorName, LocalDateTime dateTime, String meetingLink) {
        String formattedDateTime = dateTime != null ? dateTime.format(DATE_TIME_FORMATTER) : "Scheduled Date/Time";
        String body = "<p class='welcome-text'>Hello " + patientName + ",</p>" +
                      "<p>This is a friendly reminder that you have an upcoming online consultation in less than 24 hours:</p>" +
                      "<div class='detail-card'>" +
                      "  <div class='detail-row'><span class='detail-label'>Doctor Name</span><span class='detail-value'>" + doctorName + "</span></div>" +
                      "  <div class='detail-row'><span class='detail-label'>Date & Time</span><span class='detail-value'>" + formattedDateTime + "</span></div>" +
                      "</div>" +
                      "<p>Please prepare any medical records or symptoms you wish to discuss and join via the link below.</p>" +
                      "<div class='btn-container'><a href='" + meetingLink + "' class='btn'>Join Consultation</a></div>";

        String html = buildHtmlTemplate("Appointment Reminder", "Upcoming Appointment Reminder", body);
        sendHtmlEmail(to, "Reminder: Upcoming Appointment with Dr. " + doctorName, html);
    }

    /**
     * 5. Send Appointment Cancellation Email.
     */
    public void sendAppointmentCancellationEmail(String to, String patientName, String doctorName, LocalDateTime dateTime) {
        String formattedDateTime = dateTime != null ? dateTime.format(DATE_TIME_FORMATTER) : "Scheduled Date/Time";
        String body = "<p class='welcome-text'>Hello " + patientName + ",</p>" +
                      "<p>Please be informed that your consultation appointment has been cancelled:</p>" +
                      "<div class='detail-card'>" +
                      "  <div class='detail-row'><span class='detail-label'>Doctor Name</span><span class='detail-value'>" + doctorName + "</span></div>" +
                      "  <div class='detail-row'><span class='detail-label'>Original Date & Time</span><span class='detail-value'>" + formattedDateTime + "</span></div>" +
                      "  <div class='detail-row'><span class='detail-label'>Status</span><span class='detail-value' style='color:#ef4444;'>CANCELLED</span></div>" +
                      "</div>" +
                      "<p>If you did not request this cancellation or would like to schedule a new time, please visit the Doctor Directory on the portal.</p>" +
                      "<div class='btn-container'><a href='http://localhost:3000' class='btn'>Rebook Consultation</a></div>";

        String html = buildHtmlTemplate("Appointment Cancelled", "Appointment Has Been Cancelled", body);
        sendHtmlEmail(to, "Appointment Cancelled - Dr. " + doctorName, html);
    }

    /**
     * 6. Send Prescription Generated Email.
     */
    public void sendPrescriptionGeneratedEmail(String to, String patientName, String doctorName, String medicine, String dosage, String instructions) {
        String med = medicine != null ? medicine : "N/A";
        String dose = dosage != null ? dosage : "N/A";
        String inst = instructions != null ? instructions : "N/A";
        String body = "<p class='welcome-text'>Hello " + patientName + ",</p>" +
                      "<p>Dr. " + doctorName + " has generated a new digital prescription for your recent consultation:</p>" +
                      "<div class='detail-card'>" +
                      "  <div class='detail-row'><span class='detail-label'>Prescribing Doctor</span><span class='detail-value'>Dr. " + doctorName + "</span></div>" +
                      "  <div class='detail-row'><span class='detail-label'>Prescribed Medicine</span><span class='detail-value'>" + med + "</span></div>" +
                      "  <div class='detail-row'><span class='detail-label'>Dosage & Intake</span><span class='detail-value'>" + dose + "</span></div>" +
                      "  <div class='detail-row'><span class='detail-label'>Instructions</span><span class='detail-value'>" + inst + "</span></div>" +
                      "</div>" +
                      "<p>You can access and download your prescription in PDF format from your patient portal profile under 'Prescriptions'.</p>" +
                      "<div class='btn-container'><a href='http://localhost:3000' class='btn'>View Prescriptions</a></div>";

        String html = buildHtmlTemplate("Prescription Generated", "New Prescription Available", body);
        sendHtmlEmail(to, "New Prescription Issued - Dr. " + doctorName, html);
    }

    /**
     * 7. Send Bill Generated Email.
     */
    public void sendBillGeneratedEmail(String to, String patientName, Double amount, String status, String transactionId) {
        String amt = amount != null ? String.format("$%.2f", amount) : "$0.00";
        String stat = status != null ? status.toUpperCase() : "PENDING";
        String body = "<p class='welcome-text'>Hello " + patientName + ",</p>" +
                      "<p>A new billing statement has been generated for your healthcare services:</p>" +
                      "<div class='detail-card'>" +
                      "  <div class='detail-row'><span class='detail-label'>Total Amount</span><span class='detail-value' style='font-size:16px; font-weight:700; color:#1e3a8a;'>" + amt + "</span></div>" +
                      "  <div class='detail-row'><span class='detail-label'>Billing Status</span><span class='detail-value'>" + stat + "</span></div>" +
                      "  <div class='detail-row'><span class='detail-label'>Transaction ID</span><span class='detail-value'>" + transactionId + "</span></div>" +
                      "</div>" +
                      "<p>If the bill is pending, you can make a secure online payment directly from the 'Bills' panel on your dashboard.</p>" +
                      "<div class='btn-container'><a href='http://localhost:3000' class='btn'>Pay Bills</a></div>";

        String html = buildHtmlTemplate("Invoice Issued", "New Invoice Generated", body);
        sendHtmlEmail(to, "New Invoice Issued - Billing ID: " + transactionId, html);
    }

    /**
     * Send OTP Verification Email.
     */
    public void sendOtpEmail(String to, String otp) {
        String body = "<p class='welcome-text'>Hello,</p>" +
                      "<p>Your security verification code is requested for login. Please enter the One-Time Password (OTP) displayed below to authenticate your session:</p>" +
                      "<div style='text-align: center; margin: 30px 0;'>" +
                      "  <span style='display: inline-block; font-size: 32px; font-weight: 700; letter-spacing: 6px; color: #1e3a8a; background: #f1f5f9; padding: 14px 28px; border-radius: 12px; border: 1px solid #e2e8f0; font-family: monospace;'>" + otp + "</span>" +
                      "</div>" +
                      "<p style='color: #ef4444; font-weight: 600; font-size: 14px;'>This OTP is temporary and will expire in 5 minutes.</p>" +
                      "<p>If you did not request this login attempt, please secure your account credentials immediately.</p>";

        String html = buildHtmlTemplate("Security Verification", "Login One-Time Password", body);
        sendHtmlEmail(to, "Login Verification Code: " + otp, html);
    }
}