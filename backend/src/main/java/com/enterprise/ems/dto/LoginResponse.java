package com.enterprise.ems.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LoginResponse {
    private String token;
    private String id;
    private String username;
    private String email;
    private String role;
    private String status;
    private String employeeId; // linked employee if mapped
}
