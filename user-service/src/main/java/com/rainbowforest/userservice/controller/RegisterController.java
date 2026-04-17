package com.rainbowforest.userservice.controller;

import com.rainbowforest.userservice.entity.User;
import com.rainbowforest.userservice.entity.UserDetails;
import com.rainbowforest.userservice.http.header.HeaderGenerator;
import com.rainbowforest.userservice.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import jakarta.servlet.http.HttpServletRequest;

import java.util.HashMap;
import java.util.Map;

@RestController
public class RegisterController {

    @Autowired
    private UserService userService;

    @Autowired
    private HeaderGenerator headerGenerator;

    /**
     * POST /registration
     * Body example:
     * {
     *   "userName": "john",
     *   "userPassword": "123456",
     *   "userDetails": {
     *     "firstName": "John",
     *     "lastName": "Doe",
     *     "email": "john@example.com"
     *   }
     * }
     */
    @PostMapping(value = "/registration")
    public ResponseEntity<?> addUser(@RequestBody User user, HttpServletRequest request) {
        if (user == null || user.getUserName() == null || user.getUserName().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Vui lòng nhập tên đăng nhập."));
        }
        if (user.getUserPassword() == null || user.getUserPassword().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Vui lòng nhập mật khẩu."));
        }

        // Check if username already exists
        User existing = userService.getUserByName(user.getUserName().trim());
        if (existing != null) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", "Tên đăng nhập đã tồn tại."));
        }

        try {
            User saved = userService.saveUser(user);

            // Build a clean response
            Map<String, Object> response = new HashMap<>();
            response.put("id", saved.getId());
            response.put("userName", saved.getUserName());
            response.put("active", saved.getActive());

            if (saved.getRole() != null) {
                response.put("role", saved.getRole().getRoleName());
            }

            if (saved.getUserDetails() != null) {
                Map<String, Object> details = new HashMap<>();
                details.put("firstName", saved.getUserDetails().getFirstName());
                details.put("lastName", saved.getUserDetails().getLastName());
                details.put("email", saved.getUserDetails().getEmail());
                response.put("userDetails", details);
            }

            return new ResponseEntity<>(response,
                    headerGenerator.getHeadersForSuccessPostMethod(request, saved.getId()),
                    HttpStatus.CREATED);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Lỗi server: " + e.getMessage()));
        }
    }
}
