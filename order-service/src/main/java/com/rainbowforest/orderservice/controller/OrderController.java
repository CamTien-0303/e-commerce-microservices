package com.rainbowforest.orderservice.controller;

import com.rainbowforest.orderservice.domain.Item;
import com.rainbowforest.orderservice.domain.Order;
import com.rainbowforest.orderservice.domain.User;
import com.rainbowforest.orderservice.feignclient.UserClient;
import com.rainbowforest.orderservice.http.header.HeaderGenerator;
import com.rainbowforest.orderservice.service.CartService;
import com.rainbowforest.orderservice.service.OrderService;
import com.rainbowforest.orderservice.utilities.OrderUtilities;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import jakarta.servlet.http.HttpServletRequest;

@RestController
public class OrderController {

    @Autowired
    private UserClient userClient;

    @Autowired
    private OrderService orderService;

    @Autowired
    private CartService cartService;

    @Autowired
    private HeaderGenerator headerGenerator;
    
    @PostMapping(value = "/order/{userId}")
    public ResponseEntity<Order> saveOrder(
    		@PathVariable("userId") Long userId,
    		@RequestHeader(value = "X-Cart-Id", required = false) String xCartId,
    		@RequestHeader(value = "Cookie", required = false) String cookieCartId,
    		HttpServletRequest request){
    	
        String rawCartId = resolveRawCartId(xCartId, cookieCartId);
        if (rawCartId == null || rawCartId.isBlank()) {
            return new ResponseEntity<Order>(
                    headerGenerator.getHeadersForError(),
                    HttpStatus.NOT_FOUND);
        }

        String cartKey = extractCartKey(rawCartId);
        List<Item> cart = cartService.getAllItemsFromCart(cartKey);
        User user = userClient.getUserById(userId);   
        if(cart != null && user != null) {
        	Order order = this.createOrder(cart, user);
        	try{
                orderService.saveOrder(order);
                cartService.deleteCart(cartKey);
                return new ResponseEntity<Order>(
                		order, 
                		headerGenerator.getHeadersForSuccessPostMethod(request, order.getId()),
                		HttpStatus.CREATED);
            }catch (Exception ex){
                ex.printStackTrace();
                return new ResponseEntity<Order>(
                		headerGenerator.getHeadersForError(),
                		HttpStatus.INTERNAL_SERVER_ERROR);
            }
        }
  
        return new ResponseEntity<Order>(
        		headerGenerator.getHeadersForError(),
        		HttpStatus.NOT_FOUND);
    }

    @PostMapping(value = "/payment/{orderId}")
    public ResponseEntity<Order> payOrder(@PathVariable("orderId") Long orderId) {
        Optional<Order> optionalOrder = orderService.getOrderById(orderId);
        if (optionalOrder.isEmpty()) {
            return new ResponseEntity<Order>(
                    headerGenerator.getHeadersForError(),
                    HttpStatus.NOT_FOUND);
        }

        Order order = optionalOrder.get();
        if ("PAID".equalsIgnoreCase(order.getStatus())) {
            return new ResponseEntity<Order>(
                    order,
                    headerGenerator.getHeadersForSuccessGetMethod(),
                    HttpStatus.OK);
        }

        order.setStatus("PAID");
        Order updatedOrder = orderService.saveOrder(order);
        return new ResponseEntity<Order>(
                updatedOrder,
                headerGenerator.getHeadersForSuccessGetMethod(),
                HttpStatus.OK);
    }
    
    private Order createOrder(List<Item> cart, User user) {
        Order order = new Order();
        order.setItems(cart);
        order.setUser(user);
        order.setTotal(OrderUtilities.countTotalPrice(cart));
        order.setOrderedDate(LocalDate.now());
        order.setStatus("PAYMENT_EXPECTED");
        return order;
    }

    @PostMapping(value = "/orders")
    public ResponseEntity<Order> createOrderFromBody(
            @RequestBody Order orderPayload,
            HttpServletRequest request) {
        try {
            if (orderPayload.getOrderedDate() == null) {
                orderPayload.setOrderedDate(LocalDate.now());
            }
            if (orderPayload.getStatus() == null || orderPayload.getStatus().isBlank()) {
                orderPayload.setStatus("PAYMENT_EXPECTED");
            }
            if (orderPayload.getItems() != null) {
                for (Item item : orderPayload.getItems()) {
                    if (item.getSubTotal() == null && item.getProduct() != null) {
                        item.setSubTotal(
                            item.getProduct().getPrice()
                                .multiply(BigDecimal.valueOf(item.getQuantity()))
                        );
                    }
                }
            }
            if (orderPayload.getTotal() == null && orderPayload.getItems() != null) {
                orderPayload.setTotal(OrderUtilities.countTotalPrice(orderPayload.getItems()));
            }
            Order saved = orderService.saveOrder(orderPayload);
            return new ResponseEntity<>(saved,
                    headerGenerator.getHeadersForSuccessPostMethod(request, saved.getId()),
                    HttpStatus.CREATED);
        } catch (Exception ex) {
            ex.printStackTrace();
            return new ResponseEntity<>(headerGenerator.getHeadersForError(),
                    HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping(value = "/orders")
    public ResponseEntity<List<Order>> getAllOrders(
            @RequestParam(value = "userName", required = false) String userName) {
        List<Order> orders;
        if (userName != null && !userName.isBlank()) {
            orders = orderService.getOrdersByUserName(userName);
        } else {
            orders = orderService.getAllOrders();
        }
        if(!orders.isEmpty()) {
            return new ResponseEntity<List<Order>>(
                    orders,
                    headerGenerator.getHeadersForSuccessGetMethod(),
                    HttpStatus.OK);
        }
        return new ResponseEntity<List<Order>>(
                headerGenerator.getHeadersForError(),
                HttpStatus.NOT_FOUND);
    }

    @GetMapping(value = "/orders/{id}")
    public ResponseEntity<Order> getOrderById(@PathVariable("id") Long id) {
        Optional<Order> order = orderService.getOrderById(id);
        if(order.isPresent()) {
            return new ResponseEntity<Order>(
                    order.get(),
                    headerGenerator.getHeadersForSuccessGetMethod(),
                    HttpStatus.OK);
        }
        return new ResponseEntity<Order>(
                headerGenerator.getHeadersForError(),
                HttpStatus.NOT_FOUND);
    }

    @PutMapping(value = "/orders/{id}")
    public ResponseEntity<Order> updateOrder(@PathVariable("id") Long id, @RequestBody Order orderDetails) {
        Optional<Order> optionalOrder = orderService.getOrderById(id);
        if(optionalOrder.isPresent()) {
            Order order = optionalOrder.get();
            if(orderDetails.getStatus() != null) {
                order.setStatus(orderDetails.getStatus());
            }
            Order updatedOrder = orderService.saveOrder(order);
            return new ResponseEntity<Order>(
                    updatedOrder,
                    headerGenerator.getHeadersForSuccessGetMethod(),
                    HttpStatus.OK);
        }
        return new ResponseEntity<Order>(
                headerGenerator.getHeadersForError(),
                HttpStatus.NOT_FOUND);
    }

    @DeleteMapping(value = "/orders/{id}")
    public ResponseEntity<Void> deleteOrder(@PathVariable("id") Long id) {
        Optional<Order> optionalOrder = orderService.getOrderById(id);
        if(optionalOrder.isPresent()) {
            orderService.deleteOrder(id);
            return new ResponseEntity<Void>(
                    headerGenerator.getHeadersForSuccessGetMethod(),
                    HttpStatus.OK);
        }
        return new ResponseEntity<Void>(
                headerGenerator.getHeadersForError(),
                HttpStatus.NOT_FOUND);
    }

    /**
     * Prefer X-Cart-Id for browser UI, fallback to Cookie for Postman compatibility.
     */
    private String resolveRawCartId(String xCartId, String cookieCartId) {
        if (xCartId != null && !xCartId.isBlank()) {
            return xCartId;
        }
        if (cookieCartId != null && !cookieCartId.isBlank()) {
            return cookieCartId;
        }
        return null;
    }

    /**
     * Extract digits portion as cart key (Redis key).
     * Header might be merged with session cookie, e.g. "SESSION=xxx; 3".
     */
    private String extractCartKey(String raw) {
        if (raw == null) return null;
        String trimmed = raw.trim();
        if (trimmed.matches("\\d+")) {
            return trimmed;
        }
        for (String part : trimmed.split(";")) {
            String t = part.trim();
            if (t.matches("\\d+")) {
                return t;
            }
        }
        return trimmed;
    }
}
