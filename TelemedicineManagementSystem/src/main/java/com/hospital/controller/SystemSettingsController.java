package com.hospital.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.hospital.entity.SystemSettings;
import com.hospital.service.SystemSettingsService;

@RestController
@RequestMapping("/settings")
@CrossOrigin(origins = "http://localhost:3000")
public class SystemSettingsController {

    @Autowired
    private SystemSettingsService systemSettingsService;

    // =============================
    // ADMIN - Save / Update Settings
    // =============================
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public SystemSettings saveSettings(
            @RequestBody SystemSettings settings) {

        return systemSettingsService.saveSettings(
                settings);

    }

    // =============================
    // Everyone can View Settings
    // =============================
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR','PATIENT')")
    @GetMapping
    public List<SystemSettings> getAllSettings() {

        return systemSettingsService.getAllSettings();

    }

    // =============================
    // Get One Setting
    // =============================
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR','PATIENT')")
    @GetMapping("/{id}")
    public SystemSettings getSettings(
            @PathVariable Long id) {

        return systemSettingsService.getSettings(
                id);

    }

    // =============================
    // ADMIN Delete
    // =============================
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public String deleteSettings(
            @PathVariable Long id) {

        systemSettingsService.deleteSettings(id);

        return "System Settings Deleted Successfully";

    }

}