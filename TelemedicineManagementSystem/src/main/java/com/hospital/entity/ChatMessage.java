package com.hospital.entity;

import java.time.LocalDateTime;

import jakarta.persistence.*;

@Entity
@Table(name = "chat_message", indexes = {
    @Index(name = "idx_chat_msg_appt_sent", columnList = "appointment_id, sent_at")
})
public class ChatMessage {

    @Id
    @GeneratedValue(
            strategy = GenerationType.IDENTITY)
    private Long id;

    private Long appointmentId;

    private String sender;

    private String receiver;

    @Column(length = 2000)
    private String message;

    private LocalDateTime sentAt;

    public ChatMessage() {

        this.sentAt = LocalDateTime.now();

    }

    public Long getId() {

        return id;

    }

    public void setId(Long id) {

        this.id = id;

    }

    public Long getAppointmentId() {

        return appointmentId;

    }

    public void setAppointmentId(Long appointmentId) {

        this.appointmentId = appointmentId;

    }

    public String getSender() {

        return sender;

    }

    public void setSender(String sender) {

        this.sender = sender;

    }

    public String getReceiver() {

        return receiver;

    }

    public void setReceiver(String receiver) {

        this.receiver = receiver;

    }

    public String getMessage() {

        return message;

    }

    public void setMessage(String message) {

        this.message = message;

    }

    public LocalDateTime getSentAt() {

        return sentAt;

    }

    public void setSentAt(LocalDateTime sentAt) {

        this.sentAt = sentAt;

    }

}