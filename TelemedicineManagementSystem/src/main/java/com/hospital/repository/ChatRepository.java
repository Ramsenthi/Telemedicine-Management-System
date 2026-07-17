package com.hospital.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.hospital.entity.ChatMessage;

public interface ChatRepository
        extends JpaRepository<
        ChatMessage,
        Long> {

    List<ChatMessage>
    findByAppointmentIdOrderBySentAtAsc(
            Long appointmentId);

}