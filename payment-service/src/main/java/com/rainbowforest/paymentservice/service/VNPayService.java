package com.rainbowforest.paymentservice.service;

import com.rainbowforest.paymentservice.config.VNPayConfig;
import com.rainbowforest.paymentservice.dto.VNPayRequest;
import com.rainbowforest.paymentservice.feignclient.OrderClient;
import com.rainbowforest.paymentservice.util.VNPayUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.*;

@Service
public class VNPayService {

    private static final Logger log = LoggerFactory.getLogger(VNPayService.class);

    private final VNPayConfig vnPayConfig;
    private final OrderClient orderClient;

    public VNPayService(VNPayConfig vnPayConfig, OrderClient orderClient) {
        this.vnPayConfig = vnPayConfig;
        this.orderClient = orderClient;
    }

    public String createPaymentUrl(VNPayRequest request) {
        String vnp_TxnRef = String.valueOf(request.getOrderId());
        String vnp_IpAddr = "127.0.0.1";
        String vnp_TmnCode = vnPayConfig.getTmnCode();
        long amount = request.getAmount() * 100;

        Map<String, String> vnp_Params = new HashMap<>();
        vnp_Params.put("vnp_Version", "2.1.0");
        vnp_Params.put("vnp_Command", "pay");
        vnp_Params.put("vnp_TmnCode", vnp_TmnCode);
        vnp_Params.put("vnp_Amount", String.valueOf(amount));
        vnp_Params.put("vnp_CurrCode", "VND");
        vnp_Params.put("vnp_TxnRef", vnp_TxnRef);
        vnp_Params.put("vnp_OrderInfo", request.getOrderInfo() != null
                ? request.getOrderInfo()
                : "Thanh toan don hang " + request.getOrderId());
        vnp_Params.put("vnp_OrderType", "other");
        vnp_Params.put("vnp_Locale", "vn");
        vnp_Params.put("vnp_ReturnUrl", vnPayConfig.getReturnUrl());
        vnp_Params.put("vnp_IpAddr", vnp_IpAddr);

        Calendar cld = Calendar.getInstance(TimeZone.getTimeZone("Etc/GMT+7"));
        SimpleDateFormat formatter = new SimpleDateFormat("yyyyMMddHHmmss");
        String vnp_CreateDate = formatter.format(cld.getTime());
        vnp_Params.put("vnp_CreateDate", vnp_CreateDate);

        cld.add(Calendar.MINUTE, 15);
        String vnp_ExpireDate = formatter.format(cld.getTime());
        vnp_Params.put("vnp_ExpireDate", vnp_ExpireDate);

        String[] result = VNPayUtil.buildHashDataAndQuery(vnp_Params);
        String hashData = result[0];
        String queryUrl = result[1];

        String vnp_SecureHash = VNPayUtil.hmacSHA512(vnPayConfig.getHashSecret(), hashData);
        queryUrl += "&vnp_SecureHash=" + vnp_SecureHash;

        String paymentUrl = vnPayConfig.getPayUrl() + "?" + queryUrl;

        log.info("VNPay hashData: {}", hashData);
        log.info("VNPay secureHash: {}", vnp_SecureHash);
        log.info("VNPay paymentUrl: {}", paymentUrl);

        return paymentUrl;
    }

    public boolean verifyPayment(Map<String, String> vnpParams) {
        String vnp_SecureHash = vnpParams.get("vnp_SecureHash");
        if (vnp_SecureHash == null) return false;

        Map<String, String> fields = new HashMap<>();
        for (Map.Entry<String, String> entry : vnpParams.entrySet()) {
            String fieldName = entry.getKey();
            String fieldValue = entry.getValue();
            if (fieldValue != null && !fieldValue.isEmpty()) {
                try {
                    fields.put(
                            URLEncoder.encode(fieldName, StandardCharsets.US_ASCII.toString()),
                            URLEncoder.encode(fieldValue, StandardCharsets.US_ASCII.toString())
                    );
                } catch (Exception e) {
                    e.printStackTrace();
                }
            }
        }

        if (fields.containsKey("vnp_SecureHashType")) {
            fields.remove("vnp_SecureHashType");
        }
        if (fields.containsKey("vnp_SecureHash")) {
            fields.remove("vnp_SecureHash");
        }

        String signValue = VNPayUtil.hashAllFields(vnPayConfig.getHashSecret(), fields);
        return signValue.equals(vnp_SecureHash);
    }

    public void markOrderPaid(Long orderId) {
        orderClient.payOrder(orderId);
    }
}
