package com.enterprise.ems.service;

import com.enterprise.ems.dto.EmployeeDto;
import com.enterprise.ems.dto.SalaryUpdateRequest;
import com.enterprise.ems.exception.BadRequestException;
import com.enterprise.ems.exception.DuplicateResourceException;
import com.enterprise.ems.exception.ResourceNotFoundException;
import com.enterprise.ems.model.*;
import com.enterprise.ems.repository.DepartmentRepository;
import com.enterprise.ems.repository.DesignationRepository;
import com.enterprise.ems.repository.EmployeeRepository;
import com.enterprise.ems.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final DesignationRepository designationRepository;
    private final ActivityLogService activityLogService;

    public EmployeeService(EmployeeRepository employeeRepository,
                           UserRepository userRepository,
                           DepartmentRepository departmentRepository,
                           DesignationRepository designationRepository,
                           ActivityLogService activityLogService) {
        this.employeeRepository = employeeRepository;
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.designationRepository = designationRepository;
        this.activityLogService = activityLogService;
    }

    public List<EmployeeDto> getAllEmployees() {
        return employeeRepository.findAll().stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    public EmployeeDto getEmployeeById(String id) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));
        return convertToDto(employee);
    }

    public EmployeeDto getEmployeeByEmployeeId(String employeeId) {
        Employee employee = employeeRepository.findByEmployeeId(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with Employee ID: " + employeeId));
        return convertToDto(employee);
    }

    public synchronized EmployeeDto createEmployee(EmployeeDto dto) {
        if (employeeRepository.existsByEmail(dto.getEmail())) {
            throw new DuplicateResourceException("Employee with email '" + dto.getEmail() + "' already exists");
        }

        // Generate next employee ID
        String employeeId = generateNextEmployeeId();

        // Calculate Net Salary: Basic + Allowances + Bonus - Tax
        double basic = dto.getSalary().getBasicSalary() != null ? dto.getSalary().getBasicSalary() : 0.0;
        double bonus = dto.getSalary().getBonus() != null ? dto.getSalary().getBonus() : 0.0;
        double allowances = dto.getSalary().getAllowances() != null ? dto.getSalary().getAllowances() : 0.0;
        double tax = dto.getSalary().getTax() != null ? dto.getSalary().getTax() : 0.0;
        double netSalary = basic + allowances + bonus - tax;

        Employee.Salary salary = Employee.Salary.builder()
                .basicSalary(basic)
                .bonus(bonus)
                .allowances(allowances)
                .tax(tax)
                .netSalary(netSalary)
                .build();

        Employee.Address address = Employee.Address.builder()
                .addressLine1(dto.getAddress().getAddressLine1())
                .addressLine2(dto.getAddress().getAddressLine2())
                .city(dto.getAddress().getCity())
                .state(dto.getAddress().getState())
                .country(dto.getAddress().getCountry())
                .postalCode(dto.getAddress().getPostalCode())
                .build();

        Employee employee = Employee.builder()
                .employeeId(employeeId)
                .firstName(dto.getFirstName())
                .lastName(dto.getLastName())
                .fullName(dto.getFirstName() + " " + dto.getLastName())
                .profilePicture(dto.getProfilePicture())
                .gender(dto.getGender())
                .dateOfBirth(dto.getDateOfBirth())
                .email(dto.getEmail())
                .phoneNumber(dto.getPhoneNumber())
                .emergencyContact(dto.getEmergencyContact())
                .departmentId(dto.getDepartmentId())
                .designationId(dto.getDesignationId())
                .employmentType(dto.getEmploymentType())
                .dateOfJoining(dto.getDateOfJoining())
                .employmentStatus(dto.getEmploymentStatus())
                .reportingManagerId(dto.getReportingManagerId())
                .officeLocation(dto.getOfficeLocation())
                .salary(salary)
                .address(address)
                .skills(dto.getSkills())
                .certifications(dto.getCertifications())
                .experience(dto.getExperience())
                .notes(dto.getNotes())
                .build();

        if (dto.getUserId() != null && !dto.getUserId().trim().isEmpty()) {
            validateAndAssignUserMapping(employee, dto.getUserId());
        }

        Employee saved = employeeRepository.save(employee);
        activityLogService.log("EMPLOYEE", "CREATE", null, "Created employee record: " + saved.getFullName() + " (" + saved.getEmployeeId() + ")");
        return convertToDto(saved);
    }

    public EmployeeDto updateEmployee(String id, EmployeeDto dto) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));

        if (!employee.getEmail().equalsIgnoreCase(dto.getEmail()) && employeeRepository.existsByEmail(dto.getEmail())) {
            throw new DuplicateResourceException("Employee with email '" + dto.getEmail() + "' already exists");
        }

        String prevVal = "Name: " + employee.getFullName() + ", Email: " + employee.getEmail() + ", DeptId: " + employee.getDepartmentId();

        // Calculate net salary
        double basic = dto.getSalary().getBasicSalary() != null ? dto.getSalary().getBasicSalary() : 0.0;
        double bonus = dto.getSalary().getBonus() != null ? dto.getSalary().getBonus() : 0.0;
        double allowances = dto.getSalary().getAllowances() != null ? dto.getSalary().getAllowances() : 0.0;
        double tax = dto.getSalary().getTax() != null ? dto.getSalary().getTax() : 0.0;
        double netSalary = basic + allowances + bonus - tax;

        Employee.Salary salary = employee.getSalary();
        if (salary == null) salary = new Employee.Salary();
        salary.setBasicSalary(basic);
        salary.setBonus(bonus);
        salary.setAllowances(allowances);
        salary.setTax(tax);
        salary.setNetSalary(netSalary);

        Employee.Address address = employee.getAddress();
        if (address == null) address = new Employee.Address();
        address.setAddressLine1(dto.getAddress().getAddressLine1());
        address.setAddressLine2(dto.getAddress().getAddressLine2());
        address.setCity(dto.getAddress().getCity());
        address.setState(dto.getAddress().getState());
        address.setCountry(dto.getAddress().getCountry());
        address.setPostalCode(dto.getAddress().getPostalCode());

        employee.setFirstName(dto.getFirstName());
        employee.setLastName(dto.getLastName());
        employee.setFullName(dto.getFirstName() + " " + dto.getLastName());
        employee.setProfilePicture(dto.getProfilePicture());
        employee.setGender(dto.getGender());
        employee.setDateOfBirth(dto.getDateOfBirth());
        employee.setEmail(dto.getEmail());
        employee.setPhoneNumber(dto.getPhoneNumber());
        employee.setEmergencyContact(dto.getEmergencyContact());
        employee.setDepartmentId(dto.getDepartmentId());
        employee.setDesignationId(dto.getDesignationId());
        employee.setEmploymentType(dto.getEmploymentType());
        employee.setDateOfJoining(dto.getDateOfJoining());
        employee.setEmploymentStatus(dto.getEmploymentStatus());
        employee.setReportingManagerId(dto.getReportingManagerId());
        employee.setOfficeLocation(dto.getOfficeLocation());
        employee.setSalary(salary);
        employee.setAddress(address);
        employee.setSkills(dto.getSkills());
        employee.setCertifications(dto.getCertifications());
        employee.setExperience(dto.getExperience());
        employee.setNotes(dto.getNotes());

        if (dto.getUserId() != null && !dto.getUserId().trim().isEmpty() && !dto.getUserId().equals(employee.getUserId())) {
            validateAndAssignUserMapping(employee, dto.getUserId());
        } else if (dto.getUserId() == null || dto.getUserId().trim().isEmpty()) {
            employee.setUserId(null); // Unmap if cleared
        }

        Employee updated = employeeRepository.save(employee);
        String newVal = "Name: " + updated.getFullName() + ", Email: " + updated.getEmail() + ", DeptId: " + updated.getDepartmentId();

        activityLogService.log("EMPLOYEE", "UPDATE", prevVal, newVal);
        return convertToDto(updated);
    }

    public void deleteEmployee(String id) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));

        // Disable user account if mapped
        if (employee.getUserId() != null) {
            Optional<User> userOpt = userRepository.findById(employee.getUserId());
            if (userOpt.isPresent()) {
                User user = userOpt.get();
                user.setStatus(UserStatus.INACTIVE);
                userRepository.save(user);
                activityLogService.log("USER", "STATUS_CHANGE", "Active", "Inactive (Employee deleted: " + employee.getEmployeeId() + ")");
            }
        }

        employeeRepository.delete(employee);
        activityLogService.log("EMPLOYEE", "DELETE", "Deleted employee: " + employee.getFullName() + " (" + employee.getEmployeeId() + ")", null);
    }

    public void updateSalary(String id, SalaryUpdateRequest request) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));

        Employee.Salary oldSalary = employee.getSalary();
        String prevVal = oldSalary != null ? "Basic: " + oldSalary.getBasicSalary() + ", Net: " + oldSalary.getNetSalary() : "None";

        double basic = request.getBasicSalary();
        double bonus = request.getBonus() != null ? request.getBonus() : 0.0;
        double allowances = request.getAllowances() != null ? request.getAllowances() : 0.0;
        double tax = request.getTax() != null ? request.getTax() : 0.0;
        double netSalary = basic + allowances + bonus - tax;

        Employee.Salary newSalary = Employee.Salary.builder()
                .basicSalary(basic)
                .bonus(bonus)
                .allowances(allowances)
                .tax(tax)
                .netSalary(netSalary)
                .build();

        employee.setSalary(newSalary);
        employeeRepository.save(employee);

        String newVal = "Basic: " + basic + ", Net: " + netSalary;
        activityLogService.log("SALARY", "UPDATE", prevVal, newVal);
    }

    public void updateDesignation(String id, String designationId) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));

        Designation designation = designationRepository.findById(designationId)
                .orElseThrow(() -> new ResourceNotFoundException("Designation not found with id: " + designationId));

        String prevVal = "DesignationId: " + employee.getDesignationId();
        employee.setDesignationId(designationId);
        employeeRepository.save(employee);

        String newVal = "Designation: " + designation.getName();
        activityLogService.log("DESIGNATION", "UPDATE", prevVal, newVal);
    }

    public void mapUser(String id, String userId) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));

        validateAndAssignUserMapping(employee, userId);
        employeeRepository.save(employee);

        activityLogService.log("EMPLOYEE_MAPPING", "MAP", null, "Mapped employee: " + employee.getEmployeeId() + " to User ID: " + userId);
    }

    public void unmapUser(String id) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));

        if (employee.getUserId() == null) {
            throw new BadRequestException("Employee has no user account mapping");
        }

        String prevVal = "User ID: " + employee.getUserId();
        employee.setUserId(null);
        employeeRepository.save(employee);

        activityLogService.log("EMPLOYEE_MAPPING", "UNMAP", prevVal, "Unmapped user");
    }

    private void validateAndAssignUserMapping(Employee employee, String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        // Prevent duplicate mapping
        Optional<Employee> existingMapping = employeeRepository.findByUserId(userId);
        if (existingMapping.isPresent() && !existingMapping.get().getId().equals(employee.getId())) {
            throw new BadRequestException("User account is already mapped to employee: " + existingMapping.get().getFullName());
        }

        employee.setUserId(userId);
    }

    private String generateNextEmployeeId() {
        Optional<Employee> lastEmp = employeeRepository.findFirstByOrderByEmployeeIdDesc();
        if (lastEmp.isEmpty()) {
            return "EMP00001";
        }
        String lastId = lastEmp.get().getEmployeeId();
        try {
            int number = Integer.parseInt(lastId.substring(3));
            return String.format("EMP%05d", number + 1);
        } catch (Exception e) {
            return "EMP" + System.currentTimeMillis();
        }
    }

    public EmployeeDto convertToDto(Employee emp) {
        EmployeeDto dto = EmployeeDto.builder()
                .id(emp.getId())
                .employeeId(emp.getEmployeeId())
                .firstName(emp.getFirstName())
                .lastName(emp.getLastName())
                .fullName(emp.getFullName())
                .profilePicture(emp.getProfilePicture())
                .gender(emp.getGender())
                .dateOfBirth(emp.getDateOfBirth())
                .email(emp.getEmail())
                .phoneNumber(emp.getPhoneNumber())
                .emergencyContact(emp.getEmergencyContact())
                .departmentId(emp.getDepartmentId())
                .designationId(emp.getDesignationId())
                .employmentType(emp.getEmploymentType())
                .dateOfJoining(emp.getDateOfJoining())
                .employmentStatus(emp.getEmploymentStatus())
                .reportingManagerId(emp.getReportingManagerId())
                .officeLocation(emp.getOfficeLocation())
                .skills(emp.getSkills())
                .certifications(emp.getCertifications())
                .experience(emp.getExperience())
                .notes(emp.getNotes())
                .userId(emp.getUserId())
                .build();

        // Department mappings
        if (emp.getDepartmentId() != null) {
            departmentRepository.findById(emp.getDepartmentId()).ifPresent(dept -> {
                dto.setDepartmentName(dept.getName());
                dto.setDepartmentCode(dept.getCode());
            });
        }

        // Designation mappings
        if (emp.getDesignationId() != null) {
            designationRepository.findById(emp.getDesignationId()).ifPresent(desg -> dto.setDesignationName(desg.getName()));
        }

        // Manager mapping
        if (emp.getReportingManagerId() != null) {
            employeeRepository.findById(emp.getReportingManagerId()).ifPresent(mgr -> dto.setReportingManagerName(mgr.getFullName()));
        }

        // User mapping
        if (emp.getUserId() != null) {
            userRepository.findById(emp.getUserId()).ifPresent(usr -> dto.setUsername(usr.getUsername()));
        }

        // Salary mappings
        if (emp.getSalary() != null) {
            dto.setSalary(EmployeeDto.SalaryDto.builder()
                    .basicSalary(emp.getSalary().getBasicSalary())
                    .bonus(emp.getSalary().getBonus())
                    .allowances(emp.getSalary().getAllowances())
                    .tax(emp.getSalary().getTax())
                    .netSalary(emp.getSalary().getNetSalary())
                    .build());
        }

        // Address mappings
        if (emp.getAddress() != null) {
            dto.setAddress(EmployeeDto.AddressDto.builder()
                    .addressLine1(emp.getAddress().getAddressLine1())
                    .addressLine2(emp.getAddress().getAddressLine2())
                    .city(emp.getAddress().getCity())
                    .state(emp.getAddress().getState())
                    .country(emp.getAddress().getCountry())
                    .postalCode(emp.getAddress().getPostalCode())
                    .build());
        }

        return dto;
    }
}
