package com.enterprise.ems.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;
import java.util.List;

@Document(collection = "employees")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Employee {
    @Id
    private String id;

    @Indexed(unique = true)
    private String employeeId; // e.g. EMP00001

    private String firstName;
    private String lastName;
    private String fullName;
    private String profilePicture; // Base64 image
    private String gender;
    private LocalDate dateOfBirth;

    @Indexed(unique = true)
    private String email;
    private String phoneNumber;
    private String emergencyContact;

    private String departmentId;
    private String designationId;
    private EmploymentType employmentType;
    private LocalDate dateOfJoining;
    private EmploymentStatus employmentStatus;
    private String reportingManagerId; // ID of another employee
    private String officeLocation;

    private Salary salary;
    private Address address;

    private List<String> skills;
    private List<String> certifications;
    private Integer experience; // in years
    private String notes;

    private String userId; // maps to User ID if account exists

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Salary {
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
    public static class Address {
        private String addressLine1;
        private String addressLine2;
        private String city;
        private String state;
        private String country;
        private String postalCode;
    }
}
