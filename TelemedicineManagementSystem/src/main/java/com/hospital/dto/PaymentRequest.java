package com.hospital.dto;

public class PaymentRequest {

    private Long billId;

    public PaymentRequest() {
    }

    public Long getBillId() {
        return billId;
    }

    public void setBillId(Long billId) {
        this.billId = billId;
    }

}