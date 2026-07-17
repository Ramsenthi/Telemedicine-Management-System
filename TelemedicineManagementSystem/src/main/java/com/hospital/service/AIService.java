package com.hospital.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;

@Service
public class AIService {

    private static final Logger logger = LoggerFactory.getLogger(AIService.class);
    private final ChatClient chatClient;

    public AIService(ChatClient.Builder builder) {
        this.chatClient = builder.build();
    }

    public String askAI(String question) {
        logger.debug("AI Request received for category: 'Chat'");
        long start = System.currentTimeMillis();
        try {
            String prompt = """
                    You are an AI Medical Assistant.

                    Answer politely.

                    Never prescribe medicines.

                    Always advise consulting a doctor.

                    Question:

                    """ + question;

            logger.debug("Sending request to Ollama/Spring AI");
            String result = chatClient
                    .prompt(prompt)
                    .call()
                    .content();
            logger.debug("AI response received for category: 'Chat'");
            logger.info("AI 'Chat' completed successfully in {} ms", System.currentTimeMillis() - start);
            return result;
        } catch (Exception e) {
            logger.error("AI generation failed for category: 'Chat' after {} ms", System.currentTimeMillis() - start, e);
            throw e;
        }
    }

    public String explainPrescription(String prescription) {
        logger.debug("AI Request received for category: 'Prescription'");
        long start = System.currentTimeMillis();
        try {
            String prompt = """
                    Explain the following medical prescription
                    in simple language that any patient can understand.

                    Mention:

                    1. Purpose of the medicine
                    2. How to take it
                    3. Precautions
                    4. Reminder that this is not medical advice

                    Prescription:

                    """ + prescription;

            logger.debug("Sending request to Ollama/Spring AI");
            String result = chatClient
                    .prompt(prompt)
                    .call()
                    .content();
            logger.debug("AI response received for category: 'Prescription'");
            logger.info("AI 'Prescription' completed successfully in {} ms", System.currentTimeMillis() - start);
            return result;
        } catch (Exception e) {
            logger.error("AI generation failed for category: 'Prescription' after {} ms", System.currentTimeMillis() - start, e);
            throw e;
        }
    }

    public String summarizeMedicalReport(String report) {
        logger.debug("AI Request received for category: 'Report'");
        long start = System.currentTimeMillis();
        try {
            String prompt = """
                    You are an AI Medical Assistant.

                    Summarize this medical report in simple language.

                    Mention:

                    1. Important findings
                    2. Normal values
                    3. Abnormal values
                    4. Suggestions
                    5. Mention this is not a diagnosis.

                    Report:

                    """ + report;

            logger.debug("Sending request to Ollama/Spring AI");
            String result = chatClient
                    .prompt(prompt)
                    .call()
                    .content();
            logger.debug("AI response received for category: 'Report'");
            logger.info("AI 'Report' completed successfully in {} ms", System.currentTimeMillis() - start);
            return result;
        } catch (Exception e) {
            logger.error("AI generation failed for category: 'Report' after {} ms", System.currentTimeMillis() - start, e);
            throw e;
        }
    }
    
    public String generateHealthDashboard(String patientData) {
        logger.debug("AI Request received for category: 'Dashboard'");
        long start = System.currentTimeMillis();
        try {
            String prompt = """
                    You are an AI Health Assistant.

                    Based on the patient's data,
                    generate a friendly health dashboard.

                    Mention:

                    1. Greeting
                    2. Appointment reminder
                    3. Prescription reminder
                    4. Bill reminder
                    5. Health tip
                    6. Wellness recommendation
                    7. Mention this is not medical advice.

                    Patient Data:

                    """ + patientData;

            logger.debug("Sending request to Ollama/Spring AI");
            String result = chatClient
                    .prompt(prompt)
                    .call()
                    .content();
            logger.debug("AI response received for category: 'Dashboard'");
            logger.info("AI 'Dashboard' completed successfully in {} ms", System.currentTimeMillis() - start);
            return result;
        } catch (Exception e) {
            logger.error("AI generation failed for category: 'Dashboard' after {} ms", System.currentTimeMillis() - start, e);
            throw e;
        }
    }
    
    public String checkSymptoms(String symptoms) {
        logger.debug("AI Request received for category: 'Symptoms'");
        long start = System.currentTimeMillis();
        try {
            String prompt = """
                    You are an AI Medical Assistant.

                    A patient has entered the following symptoms.

                    Based on these symptoms:

                    1. Suggest possible conditions.
                    2. Mention common home care tips.
                    3. Mention warning signs that require immediate medical attention.
                    4. Clearly state that this is NOT a medical diagnosis.
                    5. Advise the patient to consult a qualified doctor.

                    Symptoms:

                    """ + symptoms;

            logger.debug("Sending request to Ollama/Spring AI");
            String result = chatClient
                    .prompt(prompt)
                    .call()
                    .content();
            logger.debug("AI response received for category: 'Symptoms'");
            logger.info("AI 'Symptoms' completed successfully in {} ms", System.currentTimeMillis() - start);
            return result;
        } catch (Exception e) {
            logger.error("AI generation failed for category: 'Symptoms' after {} ms", System.currentTimeMillis() - start, e);
            throw e;
        }
    }
    
    public String recommendDiet(String details) {
        logger.debug("AI Request received for category: 'Diet'");
        long start = System.currentTimeMillis();
        try {
            String prompt = """
                    You are an AI Dietician.

                    Based on the patient's information,
                    recommend a healthy diet.

                    Mention:

                    1. Recommended foods
                    2. Foods to avoid
                    3. Water intake
                    4. Exercise suggestion
                    5. Lifestyle tips
                    6. Mention this is not medical advice.

                    Patient Details:

                    """ + details;

            logger.debug("Sending request to Ollama/Spring AI");
            String result = chatClient
                    .prompt(prompt)
                    .call()
                    .content();
            logger.debug("AI response received for category: 'Diet'");
            logger.info("AI 'Diet' completed successfully in {} ms", System.currentTimeMillis() - start);
            return result;
        } catch (Exception e) {
            logger.error("AI generation failed for category: 'Diet' after {} ms", System.currentTimeMillis() - start, e);
            throw e;
        }
    }
}