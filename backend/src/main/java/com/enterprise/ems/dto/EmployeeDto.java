package com.enterprise.ems.dto;

import com.enterprise.ems.model.EmploymentStatus;
import com.enterprise.ems.model.EmploymentType;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EmployeeDto {
    private String id;
    private String employeeId;

    @NotBlank(message = "First name is required")
    private String firstName;

    @NotBlank(message = "Last name is required")
    private String lastName;

    private String fullName;
    private String profilePicture; // Base64
    private String gender;

    @NotNull(message = "Date of birth is required")
    @Past(message = "Date of birth must be in the past")
    private LocalDate dateOfBirth;

    @NotBlank(message = "Email is required")
    @Email(message = "Email should be valid")
    private String email;

    @NotBlank(message = "Phone number is required")
    private String phoneNumber;

    private String emergencyContact;

    @NotBlank(message = "Department is required")
    private String departmentId;
    private String departmentName; // helper mapping
    private String departmentCode; // helper mapping

    @NotBlank(message = "Designation is required")
    private String designationId;
    private String designationName; // helper mapping

    @NotNull(message = "Employment type is required")
    private EmploymentType employmentType;

    @NotNull(message = "Date of joining is required")
    private LocalDate dateOfJoining;

    @NotNull(message = "Employment status is required")
    private EmploymentStatus employmentStatus;

    private String reportingManagerId;
    private String reportingManagerName; // helper mapping
    private String officeLocation;

    @Valid
    private SalaryDto salary;

    @Valid
    private AddressDto address;

    private List<String> skills;
    private List<String> certifications;
    private Integer experience;
    private String notes;

    private String userId; // maps to user ID if mapped
    private String username; // helper mapping if mapped

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class SalaryDto {
        @NotNull(message = "Basic salary is required")
        private Double basicSalary;
        private Double bonus;
        private Double allowances;
        private Double tax;
        private Double netSalary;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AddressDto {
        @NotBlank(message = "Address line 1 is required")
        private String addressLine1;
        private String addressLine2;
        @NotBlank(message = "City is required")
        private String city;
        @NotBlank(message = "State is required")
        private String state;
        @NotBlank(message = "Country is required")
        private String country;
        @NotBlank(message = "Postal code is required")
        private String postalCode;
    }
}
