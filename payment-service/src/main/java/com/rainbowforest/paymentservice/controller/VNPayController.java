package com.rainbowforest.paymentservice.controller;

import com.rainbowforest.paymentservice.dto.VNPayRequest;
import com.rainbowforest.paymentservice.dto.VNPayResponse;
import com.rainbowforest.paymentservice.service.VNPayService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/payments/vnpay")
public class VNPayController {

    private final VNPayService vnPayService;

    public VNPayController(VNPayService vnPayService) {
        this.vnPayService = vnPayService;
    }

    @PostMapping("/create")
    public ResponseEntity<VNPayResponse> createPayment(
            @Valid @RequestBody VNPayRequest request,
            HttpServletRequest httpRequest) {

        if (request.getIpAddress() == null || request.getIpAddress().isBlank()) {
            request.setIpAddress(getClientIp(httpRequest));
        }

        String paymentUrl = vnPayService.createPaymentUrl(request);
        return ResponseEntity.ok(new VNPayResponse(paymentUrl, "OK"));
    }

    /**
     * IPN (Instant Payment Notification) - VNPay server calls this endpoint
     * to confirm payment result (server-to-server).
     */
    @GetMapping("/ipn")
    public ResponseEntity<Map<String, String>> ipnHandler(HttpServletRequest request) {
        Map<String, String> vnpParams = extractVnpParams(request);
        Map<String, String> result = new HashMap<>();

        boolean isValid = vnPayService.verifyPayment(vnpParams);
        if (!isValid) {
            result.put("RspCode", "97");
            result.put("Message", "Invalid Checksum");
            return ResponseEntity.ok(result);
        }

        String responseCode = vnpParams.get("vnp_ResponseCode");
        String txnRef = vnpParams.get("vnp_TxnRef");

        if ("00".equals(responseCode)) {
            try {
                Long orderId = Long.parseLong(txnRef);
                vnPayService.markOrderPaid(orderId);
                result.put("RspCode", "00");
                result.put("Message", "Confirm Success");
            } catch (Exception e) {
                result.put("RspCode", "99");
                result.put("Message", "Unknown error: " + e.getMessage());
            }
        } else {
            result.put("RspCode", "00");
            result.put("Message", "Confirm Success");
        }

        return ResponseEntity.ok(result);
    }

    /**
     * Return URL - verifies payment result for the frontend to query.
     */
    @GetMapping("/return")
    public ResponseEntity<Map<String, Object>> paymentReturn(HttpServletRequest request) {
        Map<String, String> vnpParams = extractVnpParams(request);
        Map<String, Object> result = new HashMap<>();

        boolean isValid = vnPayService.verifyPayment(vnpParams);
        result.put("isValid", isValid);
        result.put("vnp_ResponseCode", vnpParams.getOrDefault("vnp_ResponseCode", ""));
        result.put("vnp_TxnRef", vnpParams.getOrDefault("vnp_TxnRef", ""));
        result.put("vnp_Amount", vnpParams.getOrDefault("vnp_Amount", ""));
        result.put("vnp_OrderInfo", vnpParams.getOrDefault("vnp_OrderInfo", ""));
        result.put("vnp_TransactionNo", vnpParams.getOrDefault("vnp_TransactionNo", ""));
        result.put("vnp_BankCode", vnpParams.getOrDefault("vnp_BankCode", ""));
        result.put("vnp_PayDate", vnpParams.getOrDefault("vnp_PayDate", ""));

        if (isValid && "00".equals(vnpParams.get("vnp_ResponseCode"))) {
            result.put("success", true);
            result.put("message", "Thanh toán thành công");
            try {
                Long orderId = Long.parseLong(vnpParams.get("vnp_TxnRef"));
                vnPayService.markOrderPaid(orderId);
            } catch (Exception ignored) {}
        } else {
            result.put("success", false);
            result.put("message", "Thanh toán thất bại");
        }

        return ResponseEntity.ok(result);
    }

    private Map<String, String> extractVnpParams(HttpServletRequest request) {
        Map<String, String> params = new HashMap<>();
        request.getParameterMap().forEach((key, values) -> {
            if (key.startsWith("vnp_") && values.length > 0) {
                params.put(key, values[0]);
            }
        });
        return params;
    }

    private String getClientIp(HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getRemoteAddr();
        }
        if (ip != null && ip.contains(",")) {
            ip = ip.split(",")[0].trim();
        }
        return ip != null ? ip : "127.0.0.1";
    }
}
