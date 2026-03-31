package com.rainbowforest.orderservice.controller;

import com.rainbowforest.orderservice.http.header.HeaderGenerator;
import com.rainbowforest.orderservice.service.CartService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import jakarta.servlet.http.HttpServletRequest;

@RestController
public class CartController {

    @Autowired
    CartService cartService;
    
    @Autowired
    private HeaderGenerator headerGenerator;

    @GetMapping (value = "/cart")
    public ResponseEntity<List<Object>> getCart(
            @RequestHeader(value = "X-Cart-Id", required = false) String xCartId,
            @RequestHeader(value = "Cookie", required = false) String cookieCartId) {

        String rawCartId = resolveRawCartId(xCartId, cookieCartId);
        if (rawCartId == null || rawCartId.isBlank()) {
            return new ResponseEntity<>(
                    headerGenerator.getHeadersForError(),
                    HttpStatus.NOT_FOUND);
        }

        String cartKey = extractCartKey(rawCartId);
        List<Object> cart = cartService.getCart(cartKey);
        if(!cart.isEmpty()) {
        	return new ResponseEntity<List<Object>>(
        			cart,
        			headerGenerator.getHeadersForSuccessGetMethod(),
        			HttpStatus.OK);
        }
    	return new ResponseEntity<List<Object>>(
    			headerGenerator.getHeadersForError(),
    			HttpStatus.NOT_FOUND);  
    }

    @PostMapping(value = "/cart", params = {"productId", "quantity"})
    public ResponseEntity<List<Object>> addItemToCart(
            @RequestParam("productId") Long productId,
            @RequestParam("quantity") Integer quantity,
            @RequestHeader(value = "X-Cart-Id", required = false) String xCartId,
            @RequestHeader(value = "Cookie", required = false) String cookieCartId,
            HttpServletRequest request) {

        String rawCartId = resolveRawCartId(xCartId, cookieCartId);
        if (rawCartId == null || rawCartId.isBlank()) {
            return new ResponseEntity<>(
                    headerGenerator.getHeadersForError(),
                    HttpStatus.BAD_REQUEST);
        }

        String cartKey = extractCartKey(rawCartId);
        List<Object> cart = cartService.getCart(cartKey);
        if(cart != null) {
        	if(cart.isEmpty()){
        		cartService.addItemToCart(cartKey, productId, quantity);
        	}else{
        		if(cartService.checkIfItemIsExist(cartKey, productId)){
        			cartService.changeItemQuantity(cartKey, productId, quantity);
        		}else {
        			cartService.addItemToCart(cartKey, productId, quantity);
        		}
        	}
        	long cartIdNum = parseCartId(cartKey);
        	return new ResponseEntity<List<Object>>(
        			cartService.getCart(cartKey),
        			headerGenerator.getHeadersForSuccessPostMethod(request, cartIdNum),
        			HttpStatus.CREATED);
        }
        return new ResponseEntity<List<Object>>(
        		headerGenerator.getHeadersForError(),
        		HttpStatus.BAD_REQUEST);
    }

    @DeleteMapping(value = "/cart", params = "productId")
    public ResponseEntity<Void> removeItemFromCart(
            @RequestParam("productId") Long productId,
            @RequestHeader(value = "X-Cart-Id", required = false) String xCartId,
            @RequestHeader(value = "Cookie", required = false) String cookieCartId) {

        String rawCartId = resolveRawCartId(xCartId, cookieCartId);
        if (rawCartId == null || rawCartId.isBlank()) {
            return new ResponseEntity<Void>(
                    headerGenerator.getHeadersForError(),
                    HttpStatus.NOT_FOUND);
        }

        String cartKey = extractCartKey(rawCartId);
    	List<Object> cart = cartService.getCart(cartKey);
    	if(cart != null) {
    		cartService.deleteItemFromCart(cartKey, productId);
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
        // try to extract the first digits segment
        for (String part : trimmed.split(";")) {
            String t = part.trim();
            if (t.matches("\\d+")) {
                return t;
            }
        }
        return trimmed;
    }

    private long parseCartId(String cartKeyDigits) {
        if (cartKeyDigits == null) return 0L;
        String trimmed = cartKeyDigits.trim();
        try {
            return Long.parseLong(trimmed);
        } catch (NumberFormatException e) {
            // If something weird reaches here, fallback to 0 (header location only).
            return 0L;
        }
    }
}
