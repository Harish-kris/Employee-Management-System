package com.enterprise.ems.controller;

import com.enterprise.ems.dto.PasswordChangeRequest;
import com.enterprise.ems.dto.UserDto;
import com.enterprise.ems.exception.BadRequestException;
import com.enterprise.ems.model.Role;
import com.enterprise.ems.model.User;
import com.enterprise.ems.model.UserStatus;
import com.enterprise.ems.service.UserService;
import com.enterprise.ems.util.SecurityUtils;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public ResponseEntity<List<UserDto>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserDto> getUserById(@PathVariable String id) {
        return ResponseEntity.ok(userService.getUserById(id));
    }

    @GetMapping("/profile")
    public ResponseEntity<UserDto> getCurrentUserProfile() {
        User currentUser = SecurityUtils.getCurrentUser();
        if (currentUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.ok(userService.getUserById(currentUser.getId()));
    }

    @PostMapping
    public ResponseEntity<UserDto> createUser(@Valid @RequestBody UserDto userDto) {
        return new ResponseEntity<>(userService.createUser(userDto), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<UserDto> updateUser(@PathVariable String id, @Valid @RequestBody UserDto userDto) {
        return ResponseEntity.ok(userService.updateUser(id, userDto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable String id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/change-password")
    public ResponseEntity<Map<String, String>> changePassword(@Valid @RequestBody PasswordChangeRequest request) {
        userService.changePassword(request);
        return ResponseEntity.ok(Map.of("message", "Password changed successfully"));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Map<String, String>> updateStatus(@PathVariable String id, @RequestBody Map<String, String> body) {
        String statusStr = body.get("status");
        if (statusStr == null) {
            throw new BadRequestException("Status field is required");
        }
        try {
            UserStatus status = UserStatus.valueOf(statusStr.toUpperCase());
            userService.setUserStatus(id, status);
            return ResponseEntity.ok(Map.of("message", "User status updated successfully to " + status));
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid status value. Must be ACTIVE, INACTIVE, or LOCKED");
        }
    }

    @PutMapping("/{id}/role")
    public ResponseEntity<Map<String, String>> updateRole(@PathVariable String id, @RequestBody Map<String, String> body) {
        String roleStr = body.get("role");
        if (roleStr == null) {
            throw new BadRequestException("Role field is required");
        }
        try {
            Role role = Role.valueOf(roleStr.toUpperCase());
            userService.setUserRole(id, role);
            return ResponseEntity.ok(Map.of("message", "User role updated successfully to " + role));
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid role value. Must be ADMINISTRATOR, HR_MANAGER, DEPARTMENT_MANAGER, or EMPLOYEE");
        }
    }
}
