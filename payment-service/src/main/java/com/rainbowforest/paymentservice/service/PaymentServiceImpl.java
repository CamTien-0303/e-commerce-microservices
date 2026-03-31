package com.rainbowforest.paymentservice.service;

import com.rainbowforest.paymentservice.dto.OrderDTO;
import com.rainbowforest.paymentservice.dto.PaymentRequest;
import com.rainbowforest.paymentservice.dto.PaymentResponse;
import com.rainbowforest.paymentservice.feignclient.OrderClient;
import org.springframework.stereotype.Service;

@Service
public class PaymentServiceImpl implements PaymentService {

    private final OrderClient orderClient;

    public PaymentServiceImpl(OrderClient orderClient) {
        this.orderClient = orderClient;
    }

    @Override
    public PaymentResponse pay(Long orderId, PaymentRequest paymentRequest) {
        OrderDTO updatedOrder = orderClient.payOrder(orderId);

        PaymentResponse response = new PaymentResponse();
        response.setOrderId(orderId);
        response.setNewStatus(updatedOrder.getStatus());
        response.setPaymentMethod(paymentRequest.getPaymentMethod());
        return response;
    }
}

