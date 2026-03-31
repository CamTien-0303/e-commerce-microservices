package com.rainbowforest.orderservice.service;

import com.rainbowforest.orderservice.domain.Order;
import java.util.Optional;

public interface OrderService {
    public Order saveOrder(Order order);
    Optional<Order> getOrderById(Long orderId);
}
