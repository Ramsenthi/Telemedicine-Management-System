package com.hospital.entity;

import java.time.LocalDateTime;

import jakarta.persistence.*;

@Entity
@Table(name = "video_meeting", indexes = {
    @Index(name = "idx_video_meeting_appt_id", columnList = "appointment_id")
})
public class VideoMeeting {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String roomName;

    private LocalDateTime createdAt;

    @OneToOne
    private Appointment appointment;

    public VideoMeeting() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getRoomName() {
        return roomName;
    }

    public void setRoomName(String roomName) {
        this.roomName = roomName;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public Appointment getAppointment() {
        return appointment;
    }

    public void setAppointment(Appointment appointment) {
        this.appointment = appointment;
    }
}