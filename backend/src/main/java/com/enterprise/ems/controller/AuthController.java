package com.enterprise.ems.controller;

import com.enterprise.ems.dto.LoginRequest;
import com.enterprise.ems.dto.LoginResponse;
import com.enterprise.ems.config.CustomUserDetails;
import com.enterprise.ems.config.JwtTokenProvider;
import com.enterprise.ems.model.Employee;
import com.enterprise.ems.model.User;
import com.enterprise.ems.model.UserStatus;
import com.enterprise.ems.repository.EmployeeRepository;
import com.enterprise.ems.repository.UserRepository;
import com.enterprise.ems.service.ActivityLogService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;
    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;
    private final ActivityLogService activityLogService;

    public AuthController(AuthenticationManager authenticationManager,
                          JwtTokenProvider tokenProvider,
                          UserRepository userRepository,
                          EmployeeRepository employeeRepository,
                          ActivityLogService activityLogService) {
        this.authenticationManager = authenticationManager;
        this.tokenProvider = tokenProvider;
        this.userRepository = userRepository;
        this.employeeRepository = employeeRepository;
        this.activityLogService = activityLogService;
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        loginRequest.getUsername(),
                        loginRequest.getPassword()
                )
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = tokenProvider.generateToken(authentication);

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        User user = userDetails.getUser();
        
        // Update last login
        user.setLastLogin(LocalDateTime.now());
        userRepository.save(user);

        // Find linked employee ID if mapped
        String employeeId = null;
        Optional<Employee> employeeOpt = employeeRepository.findByUserId(user.getId());
        if (employeeOpt.isPresent()) {
            employeeId = employeeOpt.get().getEmployeeId();
        }

        // Audit login
        activityLogService.log("AUTH", "LOGIN", null, "User logged in: " + user.getUsername());

        return ResponseEntity.ok(LoginResponse.builder()
                .token(jwt)
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .role(user.getRole().name())
                .status(user.getStatus().name())
                .employeeId(employeeId)
                .build());
    }
}
