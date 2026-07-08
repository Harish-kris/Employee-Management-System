package com.enterprise.ems.dto;

import com.enterprise.ems.model.Role;
import com.enterprise.ems.model.UserStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserDto {
    private String id;

    @NotBlank(message = "Username is required")
    @Size(min = 3, max = 50, message = "Username must be between 3 and 50 characters")
    private String username;

    @NotBlank(message = "Email is required")
    @Email(message = "Email should be valid")
    private String email;

    @Size(min = 6, max = 100, message = "Password must be at least 6 characters")
    private String password; // optional on update

    @NotNull(message = "Role is required")
    private Role role;

    @NotNull(message = "Status is required")
    private UserStatus status;

    private LocalDateTime lastLogin;
    private LocalDateTime passwordLastChanged;
    private LocalDateTime createdDate;
    private LocalDateTime modifiedDate;
    
    private String employeeId; // Associated Employee ID (optional)
    private String employeeName; // Associated Employee full name
}
