package com.rainbowforest.orderservice.service;

import com.rainbowforest.orderservice.domain.Order;
import com.rainbowforest.orderservice.domain.User;
import com.rainbowforest.orderservice.repository.OrderRepository;
import com.rainbowforest.orderservice.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class OrderServiceImpl implements OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private UserRepository userRepository;

    @Override
    public Order saveOrder(Order order) {
        if (order.getId() == null && order.getUser() != null) {
            User payloadUser = order.getUser();
            Optional<User> existing = Optional.empty();

            if (payloadUser.getUserName() != null && !payloadUser.getUserName().isBlank()) {
                existing = userRepository.findByUserName(payloadUser.getUserName());
            }
            if (existing.isEmpty() && payloadUser.getId() != null) {
                existing = userRepository.findById(payloadUser.getId());
            }

            if (existing.isPresent()) {
                order.setUser(existing.get());
            } else {
                payloadUser.setId(null);
                order.setUser(userRepository.save(payloadUser));
            }
        }
        return orderRepository.save(order);
    }

    @Override
    public Optional<Order> getOrderById(Long orderId) {
        return orderRepository.findById(orderId);
    }
    
    @Override
    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }
    
    @Override
    public void deleteOrder(Long orderId) {
        orderRepository.deleteById(orderId);
    }

    @Override
    public List<Order> getOrdersByUserName(String userName) {
        return orderRepository.findByUserUserName(userName);
    }
}
