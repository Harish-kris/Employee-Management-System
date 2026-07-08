package com.enterprise.ems.service;

import com.enterprise.ems.dto.PasswordChangeRequest;
import com.enterprise.ems.dto.UserDto;
import com.enterprise.ems.exception.BadRequestException;
import com.enterprise.ems.exception.DuplicateResourceException;
import com.enterprise.ems.exception.ResourceNotFoundException;
import com.enterprise.ems.model.Employee;
import com.enterprise.ems.model.Role;
import com.enterprise.ems.model.User;
import com.enterprise.ems.model.UserStatus;
import com.enterprise.ems.repository.EmployeeRepository;
import com.enterprise.ems.repository.UserRepository;
import com.enterprise.ems.util.SecurityUtils;
import org.springframework.context.annotation.Lazy;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;
    private final PasswordEncoder passwordEncoder;
    private final ActivityLogService activityLogService;

    public UserService(UserRepository userRepository,
                       EmployeeRepository employeeRepository,
                       PasswordEncoder passwordEncoder,
                       ActivityLogService activityLogService) {
        this.userRepository = userRepository;
        this.employeeRepository = employeeRepository;
        this.passwordEncoder = passwordEncoder;
        this.activityLogService = activityLogService;
    }

    public List<UserDto> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    public UserDto getUserById(String id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        return convertToDto(user);
    }

    public UserDto createUser(UserDto dto) {
        if (userRepository.existsByUsername(dto.getUsername())) {
            throw new DuplicateResourceException("Username '" + dto.getUsername() + "' is already taken");
        }
        if (userRepository.existsByEmail(dto.getEmail())) {
            throw new DuplicateResourceException("Email '" + dto.getEmail() + "' is already registered");
        }
        if (dto.getPassword() == null || dto.getPassword().trim().isEmpty()) {
            throw new BadRequestException("Password is required for new users");
        }

        User user = User.builder()
                .username(dto.getUsername())
                .email(dto.getEmail())
                .password(passwordEncoder.encode(dto.getPassword()))
                .role(dto.getRole())
                .status(dto.getStatus() != null ? dto.getStatus() : UserStatus.ACTIVE)
                .createdDate(LocalDateTime.now())
                .modifiedDate(LocalDateTime.now())
                .passwordLastChanged(LocalDateTime.now())
                .build();

        User saved = userRepository.save(user);
        
        // Log action
        activityLogService.log("USER", "CREATE", null, "Created user account: " + saved.getUsername() + " (" + saved.getRole() + ")");

        // Map to employee if employeeId is provided
        if (dto.getEmployeeId() != null && !dto.getEmployeeId().trim().isEmpty()) {
            mapUserToEmployee(saved.getId(), dto.getEmployeeId());
        }

        return convertToDto(saved);
    }

    public UserDto updateUser(String id, UserDto dto) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));

        if (!user.getUsername().equalsIgnoreCase(dto.getUsername()) && userRepository.existsByUsername(dto.getUsername())) {
            throw new DuplicateResourceException("Username '" + dto.getUsername() + "' is already taken");
        }
        if (!user.getEmail().equalsIgnoreCase(dto.getEmail()) && userRepository.existsByEmail(dto.getEmail())) {
            throw new DuplicateResourceException("Email '" + dto.getEmail() + "' is already registered");
        }

        String prevVal = "Username: " + user.getUsername() + ", Role: " + user.getRole() + ", Status: " + user.getStatus();
        
        user.setUsername(dto.getUsername());
        user.setEmail(dto.getEmail());
        user.setRole(dto.getRole());
        user.setStatus(dto.getStatus());
        user.setModifiedDate(LocalDateTime.now());

        if (dto.getPassword() != null && !dto.getPassword().trim().isEmpty()) {
            user.setPassword(passwordEncoder.encode(dto.getPassword()));
            user.setPasswordLastChanged(LocalDateTime.now());
        }

        User updated = userRepository.save(user);
        String newVal = "Username: " + updated.getUsername() + ", Role: " + updated.getRole() + ", Status: " + updated.getStatus();
        
        activityLogService.log("USER", "UPDATE", prevVal, newVal);
        return convertToDto(updated);
    }

    public void deleteUser(String id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));

        // Prevent deleting yourself
        User currentUser = SecurityUtils.getCurrentUser();
        if (currentUser != null && currentUser.getId().equals(id)) {
            throw new BadRequestException("You cannot delete your own account");
        }

        // Unlink employee mapping if exists
        Optional<Employee> employeeOpt = employeeRepository.findByUserId(id);
        if (employeeOpt.isPresent()) {
            Employee employee = employeeOpt.get();
            employee.setUserId(null);
            employeeRepository.save(employee);
        }

        userRepository.delete(user);
        activityLogService.log("USER", "DELETE", "Deleted user: " + user.getUsername(), null);
    }

    public void changePassword(PasswordChangeRequest request) {
        User currentUser = SecurityUtils.getCurrentUser();
        if (currentUser == null) {
            throw new BadRequestException("No authenticated user session found");
        }

        User user = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User record not found"));

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new BadRequestException("Current password does not match");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setPasswordLastChanged(LocalDateTime.now());
        userRepository.save(user);
        
        activityLogService.log("USER", "PASSWORD_CHANGE", "Password changed for user: " + user.getUsername(), null);
    }

    public void setUserStatus(String id, UserStatus status) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        
        String prevVal = "Status: " + user.getStatus();
        user.setStatus(status);
        user.setModifiedDate(LocalDateTime.now());
        userRepository.save(user);
        
        activityLogService.log("USER", "STATUS_CHANGE", prevVal, "Status: " + status);
    }

    public void setUserRole(String id, Role role) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));

        // Prevent self role downgrade
        User currentUser = SecurityUtils.getCurrentUser();
        if (currentUser != null && currentUser.getId().equals(id) && role != Role.ADMINISTRATOR) {
            throw new BadRequestException("You cannot modify your own administrative role credentials");
        }

        String prevVal = "Role: " + user.getRole();
        user.setRole(role);
        user.setModifiedDate(LocalDateTime.now());
        userRepository.save(user);
        
        activityLogService.log("USER", "ROLE_CHANGE", prevVal, "Role: " + role);
    }

    private void mapUserToEmployee(String userId, String employeeId) {
        Employee employee = employeeRepository.findByEmployeeId(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with ID: " + employeeId));

        if (employee.getUserId() != null) {
            throw new BadRequestException("Employee is already mapped to another user account");
        }

        boolean userAlreadyMapped = employeeRepository.existsByUserId(userId);
        if (userAlreadyMapped) {
            throw new BadRequestException("User account is already mapped to another employee record");
        }

        employee.setUserId(userId);
        employeeRepository.save(employee);
        
        activityLogService.log("USER_MAPPING", "MAP", null, "Mapped user ID: " + userId + " to employee: " + employee.getFullName());
    }

    public UserDto convertToDto(User user) {
        UserDto dto = UserDto.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .role(user.getRole())
                .status(user.getStatus())
                .lastLogin(user.getLastLogin())
                .passwordLastChanged(user.getPasswordLastChanged())
                .createdDate(user.getCreatedDate())
                .modifiedDate(user.getModifiedDate())
                .build();

        Optional<Employee> empOpt = employeeRepository.findByUserId(user.getId());
        if (empOpt.isPresent()) {
            dto.setEmployeeId(empOpt.get().getEmployeeId());
            dto.setEmployeeName(empOpt.get().getFullName());
        }

        return dto;
    }
}
