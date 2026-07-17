package com.hospital.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.hospital.entity.Notification;
import com.hospital.service.NotificationService;

@RestController
@RequestMapping("/notifications")
@CrossOrigin(origins = "http://localhost:3000")
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    // ==========================
    // Create Notification
    // ==========================

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public Notification createNotification(
            @RequestParam String title,
            @RequestParam String message,
            @RequestParam String role) {

        return notificationService.createNotification(
                title,
                message,
                role);
    }

    // ==========================
    // Get Notifications by Role
    // ==========================

    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR','PATIENT')")
    @GetMapping("/{role}")
    public List<Notification> getNotifications(
            @PathVariable String role) {

        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        boolean hasRequestedRole = auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_" + role.toUpperCase()));
        if (!hasRequestedRole) {
            throw new RuntimeException("Unauthorized: Cannot access notifications for role " + role);
        }

        return notificationService.getNotifications(role);
    }

    // ==========================
    // Mark Notification as Read
    // ==========================

    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR','PATIENT')")
    @PutMapping("/read/{id}")
    public Notification markAsRead(
            @PathVariable Long id) {

        return notificationService.markAsRead(id);
    }

    // ==========================
    // Delete Notification
    // ==========================

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public String deleteNotification(
            @PathVariable Long id) {

        notificationService.deleteNotification(id);

        return "Notification Deleted Successfully";
    }

}