package com.hospital.dto;

public class LoginResponse {

    private String token;

    private String role;

    private Long patientId;

    private Long doctorId;

    private boolean requiresOtp = false;

    public LoginResponse() {
    }

    public LoginResponse(boolean requiresOtp) {
        this.requiresOtp = requiresOtp;
    }

    public LoginResponse(
            String token,
            String role,
            Long patientId,
            Long doctorId) {

        this.token = token;
        this.role = role;
        this.patientId = patientId;
        this.doctorId = doctorId;
        this.requiresOtp = false;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public Long getPatientId() {
        return patientId;
    }

    public void setPatientId(Long patientId) {
        this.patientId = patientId;
    }

    public Long getDoctorId() {
        return doctorId;
    }

    public void setDoctorId(Long doctorId) {
        this.doctorId = doctorId;
    }

    public boolean isRequiresOtp() {
        return requiresOtp;
    }

    public void setRequiresOtp(boolean requiresOtp) {
        this.requiresOtp = requiresOtp;
    }

}