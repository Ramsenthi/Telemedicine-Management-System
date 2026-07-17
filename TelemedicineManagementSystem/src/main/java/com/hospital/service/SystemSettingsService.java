package com.hospital.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.hospital.entity.SystemSettings;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.SystemSettingsRepository;

@Service
public class SystemSettingsService {

    @Autowired
    private SystemSettingsRepository systemSettingsRepository;

    // ==========================
    // Save / Update Settings
    // ==========================
    public SystemSettings saveSettings(
            SystemSettings settings) {

        return systemSettingsRepository.save(settings);

    }

    // ==========================
    // Get All Settings
    // ==========================
    public List<SystemSettings> getAllSettings() {

        return systemSettingsRepository.findAll();

    }

    // ==========================
    // Get Settings By Id
    // ==========================
    public SystemSettings getSettings(
            Long id) {

        return systemSettingsRepository
                .findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Settings not found"));

    }

    // ==========================
    // Delete Settings
    // ==========================
    public void deleteSettings(
            Long id) {

        SystemSettings settings =
                getSettings(id);

        systemSettingsRepository.delete(settings);

    }

}