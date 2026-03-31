package com.rainbowforest.paymentservice.feignclient;

import com.rainbowforest.paymentservice.dto.OrderDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;

@FeignClient(name = "order-service", url = "http://localhost:8813")
public interface OrderClient {

    @PostMapping(value = "/payment/{orderId}")
    OrderDTO payOrder(@PathVariable("orderId") Long orderId);
}

