package com.rainbowforest.userservice.controller;

import com.rainbowforest.userservice.entity.User;
import com.rainbowforest.userservice.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
public class AuthController {

    @Autowired
    private UserService userService;

    /**
     * POST /login
     * Body: { "userName": "...", "userPassword": "..." }
     * Returns user info + role if credentials match
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials) {
        String userName = credentials.get("userName");
        String userPassword = credentials.get("userPassword");

        if (userName == null || userName.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Vui lòng nhập tên đăng nhập."));
        }
        if (userPassword == null || userPassword.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Vui lòng nhập mật khẩu."));
        }

        User user = userService.getUserByName(userName.trim());

        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Tài khoản không tồn tại."));
        }

        // Plain text password comparison (no hashing in current codebase)
        if (!userPassword.equals(user.getUserPassword())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Mật khẩu không đúng."));
        }

        if (user.getActive() != 1) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "Tài khoản đã bị vô hiệu hóa."));
        }

        // Build response (don't expose password)
        Map<String, Object> response = new HashMap<>();
        response.put("id", user.getId());
        response.put("userName", user.getUserName());
        response.put("active", user.getActive());

        if (user.getRole() != null) {
            response.put("role", user.getRole().getRoleName());
        }

        if (user.getUserDetails() != null) {
            Map<String, Object> details = new HashMap<>();
            details.put("firstName", user.getUserDetails().getFirstName());
            details.put("lastName", user.getUserDetails().getLastName());
            details.put("email", user.getUserDetails().getEmail());
            details.put("phoneNumber", user.getUserDetails().getPhoneNumber());
            response.put("userDetails", details);
        }

        return ResponseEntity.ok(response);
    }
}
