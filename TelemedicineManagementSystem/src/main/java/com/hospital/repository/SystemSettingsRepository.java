package com.hospital.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.hospital.entity.SystemSettings;

public interface SystemSettingsRepository
        extends JpaRepository<SystemSettings, Long> {

}