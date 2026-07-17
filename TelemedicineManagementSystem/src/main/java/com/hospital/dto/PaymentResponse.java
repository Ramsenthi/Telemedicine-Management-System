package com.hospital.dto;

public class PaymentResponse {

    private String message;

    private String transactionId;

    private String paymentStatus;

    public PaymentResponse() {
    }

    public PaymentResponse(
            String message,
            String transactionId,
            String paymentStatus) {

        this.message = message;
        this.transactionId = transactionId;
        this.paymentStatus = paymentStatus;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(
            String message) {
        this.message = message;
    }

    public String getTransactionId() {
        return transactionId;
    }

    public void setTransactionId(
            String transactionId) {
        this.transactionId = transactionId;
    }

    public String getPaymentStatus() {
        return paymentStatus;
    }

    public void setPaymentStatus(
            String paymentStatus) {
        this.paymentStatus = paymentStatus;
    }

}