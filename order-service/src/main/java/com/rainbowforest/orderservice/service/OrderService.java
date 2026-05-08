package com.rainbowforest.orderservice.service;

import com.rainbowforest.orderservice.domain.Order;
import java.util.List;
import java.util.Optional;

public interface OrderService {
    public Order saveOrder(Order order);
    Optional<Order> getOrderById(Long orderId);
    List<Order> getAllOrders();
    void deleteOrder(Long orderId);
    List<Order> getOrdersByUserName(String userName);
}
