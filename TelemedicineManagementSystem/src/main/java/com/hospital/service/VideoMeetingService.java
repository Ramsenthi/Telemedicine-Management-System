package com.hospital.service;

import java.time.LocalDateTime;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.hospital.entity.Appointment;
import com.hospital.entity.VideoMeeting;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.AppointmentRepository;
import com.hospital.repository.VideoMeetingRepository;

@Service
public class VideoMeetingService {

    @Autowired
    private VideoMeetingRepository videoMeetingRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    // Create Meeting
    public VideoMeeting createMeeting(
            Long appointmentId) {

        Appointment appointment =
                appointmentRepository.findById(
                        appointmentId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Appointment Not Found"));

        // Check if meeting already exists
        VideoMeeting existing =
                videoMeetingRepository
                        .findByAppointmentId(
                                appointmentId)
                        .orElse(null);

        if (existing != null) {

            return existing;
        }

        VideoMeeting meeting =
                new VideoMeeting();

        meeting.setAppointment(
                appointment);

        meeting.setCreatedAt(
                LocalDateTime.now());

        meeting.setRoomName(
                "hospital-room-"
                        + appointmentId);

        return videoMeetingRepository.save(
                meeting);
    }

    // Get Meeting
    public VideoMeeting getMeeting(
            Long appointmentId) {

        return videoMeetingRepository
                .findByAppointmentId(
                        appointmentId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Meeting Not Found"));
    }

    // Delete Meeting
    public String deleteMeeting(
            Long id) {

        videoMeetingRepository.deleteById(
                id);

        return "Meeting Deleted Successfully";
    }

}