package com.rainbowforest.orderservice.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.Map;

/**
 * Returns the actual exception message in 500 responses so you can see
 * e.g. Redis "Connection refused" or Feign "product-catalog-service not available".
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleException(Exception ex) {
        String message = ex.getMessage();
        Throwable cause = ex.getCause();
        while (cause != null) {
            message = cause.getMessage();
            cause = cause.getCause();
        }
        if (message == null) {
            message = ex.getClass().getSimpleName();
        }
        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                        "error", "Internal Server Error",
                        "message", message,
                        "hint", "Check: 1) Redis running on localhost:6379, 2) product-catalog-service running (productId exists)"
                ));
    }
}
