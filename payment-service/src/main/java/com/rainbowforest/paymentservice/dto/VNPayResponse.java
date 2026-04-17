package com.rainbowforest.paymentservice.dto;

public class VNPayResponse {

    private String paymentUrl;
    private String message;

    public VNPayResponse() {}

    public VNPayResponse(String paymentUrl, String message) {
        this.paymentUrl = paymentUrl;
        this.message = message;
    }

    public String getPaymentUrl() { return paymentUrl; }
    public void setPaymentUrl(String paymentUrl) { this.paymentUrl = paymentUrl; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}
