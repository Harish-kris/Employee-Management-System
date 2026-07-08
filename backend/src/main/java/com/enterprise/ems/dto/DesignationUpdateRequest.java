package com.enterprise.ems.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class DesignationUpdateRequest {
    @NotBlank(message = "Designation ID is required")
    private String designationId;
}
