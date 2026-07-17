package com.hospital.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.hospital.entity.ChatMessage;
import com.hospital.repository.ChatRepository;

@Service
public class ChatService {

    @Autowired
    private ChatRepository chatRepository;

    public ChatMessage saveMessage(
            ChatMessage message) {

        message.setSentAt(
                LocalDateTime.now());

        return chatRepository.save(
                message);
    }

    public List<ChatMessage> getChatHistory(
            Long appointmentId) {

        return chatRepository
                .findByAppointmentIdOrderBySentAtAsc(
                        appointmentId);
    }

}