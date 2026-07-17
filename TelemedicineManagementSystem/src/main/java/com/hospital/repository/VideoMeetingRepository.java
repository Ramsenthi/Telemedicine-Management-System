package com.hospital.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.hospital.entity.VideoMeeting;

public interface VideoMeetingRepository
        extends JpaRepository<
        VideoMeeting,
        Long> {

    Optional<VideoMeeting>
    findByAppointmentId(Long appointmentId);

}