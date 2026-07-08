package com.enterprise.ems.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class SalaryUpdateRequest {
    @NotNull(message = "Basic salary is required")
    private Double basicSalary;
    
    private Double bonus = 0.0;
    private Double allowances = 0.0;
    private Double tax = 0.0;
}
