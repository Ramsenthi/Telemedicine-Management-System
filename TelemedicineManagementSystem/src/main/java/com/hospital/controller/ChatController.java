package com.hospital.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import com.hospital.entity.Appointment;
import com.hospital.entity.ChatMessage;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.AppointmentRepository;
import com.hospital.service.ChatService;

@RestController
@RequestMapping("/chat")
@CrossOrigin(origins = "http://localhost:3000")
public class ChatController {

    @Autowired
    private ChatService chatService;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @MessageMapping("/chat")
    @SendTo("/topic/messages")
    public ChatMessage sendMessage(
            ChatMessage message) {

        return chatService.saveMessage(
                message);
    }

    @PreAuthorize(
            "hasAnyRole('DOCTOR','PATIENT','ADMIN')")
    @GetMapping("/{appointmentId}")
    public List<ChatMessage> getChatHistory(
            @PathVariable Long appointmentId) {

        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        boolean isAdmin = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        if (!isAdmin) {
            boolean isPatient = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_PATIENT"));
            boolean isDoctor = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_DOCTOR"));

            if (isPatient) {
                String username = auth.getName();
                if (!appointment.getPatient().getEmail().equalsIgnoreCase(username)) {
                    throw new org.springframework.security.access.AccessDeniedException("Unauthorized: Cannot access this chat history");
                }
            } else if (isDoctor) {
                String username = auth.getName();
                if (!appointment.getDoctor().getEmail().equalsIgnoreCase(username)) {
                    throw new org.springframework.security.access.AccessDeniedException("Unauthorized: Cannot access this chat history");
                }
            }
        }

        return chatService.getChatHistory(
                appointmentId);
    }

}