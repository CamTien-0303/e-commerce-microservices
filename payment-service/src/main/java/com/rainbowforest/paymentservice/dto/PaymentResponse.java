package com.rainbowforest.paymentservice.dto;

import java.time.Instant;

public class PaymentResponse {

    private Long orderId;
    private String newStatus;
    private String paymentMethod;
    private Instant timestamp = Instant.now();

    public Long getOrderId() {
        return orderId;
    }

    public void setOrderId(Long orderId) {
        this.orderId = orderId;
    }

    public String getNewStatus() {
        return newStatus;
    }

    public void setNewStatus(String newStatus) {
        this.newStatus = newStatus;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public Instant getTimestamp() {
        return timestamp;
    }
}

