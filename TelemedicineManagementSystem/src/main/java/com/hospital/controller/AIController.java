package com.hospital.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.hospital.dto.AIRequest;
import com.hospital.dto.AIResponse;
import com.hospital.service.AIService;

@RestController
@RequestMapping("/ai")
@CrossOrigin(origins = "http://localhost:3000")
public class AIController {

    @Autowired
    private AIService aiService;

    @PostMapping("/chat")
    public AIResponse chat(
            @RequestBody AIRequest request) {

        return new AIResponse(
                aiService.askAI(
                        request.getMessage()));
    }

    @PostMapping("/prescription")
    public AIResponse explainPrescription(
            @RequestBody AIRequest request) {

        return new AIResponse(
                aiService.explainPrescription(
                        request.getMessage()));
    }
    
    @PostMapping("/report")
    public AIResponse summarizeReport(
            @RequestBody AIRequest request) {

        return new AIResponse(

                aiService
                        .summarizeMedicalReport(
                                request.getMessage())

        );

    }
    
    @PostMapping("/dashboard")
    public AIResponse dashboard(
            @RequestBody AIRequest request) {

        return new AIResponse(

                aiService.generateHealthDashboard(

                        request.getMessage())

        );

    }
    
    @PostMapping("/symptoms")
    public AIResponse checkSymptoms(
            @RequestBody AIRequest request) {

        return new AIResponse(

                aiService.checkSymptoms(
                        request.getMessage())

        );

    }

    @PostMapping("/diet")
    public AIResponse recommendDiet(
            @RequestBody AIRequest request) {

        return new AIResponse(

                aiService.recommendDiet(
                        request.getMessage())

        );

    }
}