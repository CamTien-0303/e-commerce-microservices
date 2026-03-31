package com.rainbowforest.paymentservice.service;

import com.rainbowforest.paymentservice.dto.PaymentRequest;
import com.rainbowforest.paymentservice.dto.PaymentResponse;

public interface PaymentService {
    PaymentResponse pay(Long orderId, PaymentRequest paymentRequest);
}

