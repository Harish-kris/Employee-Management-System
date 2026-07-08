package com.enterprise.ems.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class UserMappingRequest {
    @NotBlank(message = "User ID is required")
    private String userId;
}
