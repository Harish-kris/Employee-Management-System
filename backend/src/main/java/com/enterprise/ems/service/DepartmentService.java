package com.enterprise.ems.service;

import com.enterprise.ems.exception.BadRequestException;
import com.enterprise.ems.exception.DuplicateResourceException;
import com.enterprise.ems.exception.ResourceNotFoundException;
import com.enterprise.ems.model.Department;
import com.enterprise.ems.model.Employee;
import com.enterprise.ems.repository.DepartmentRepository;
import com.enterprise.ems.repository.EmployeeRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final EmployeeRepository employeeRepository;
    private final ActivityLogService activityLogService;

    public DepartmentService(DepartmentRepository departmentRepository,
                             EmployeeRepository employeeRepository,
                             ActivityLogService activityLogService) {
        this.departmentRepository = departmentRepository;
        this.employeeRepository = employeeRepository;
        this.activityLogService = activityLogService;
    }

    public List<Department> getAllDepartments() {
        return departmentRepository.findAll();
    }

    public Department getDepartmentById(String id) {
        return departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + id));
    }

    public Department createDepartment(Department department) {
        if (departmentRepository.existsByName(department.getName())) {
            throw new DuplicateResourceException("Department with name '" + department.getName() + "' already exists");
        }
        if (departmentRepository.existsByCode(department.getCode())) {
            throw new DuplicateResourceException("Department with code '" + department.getCode() + "' already exists");
        }
        Department saved = departmentRepository.save(department);
        activityLogService.log("DEPARTMENT", "CREATE", null, "Created department: " + saved.getName());
        return saved;
    }

    public Department updateDepartment(String id, Department details) {
        Department department = getDepartmentById(id);
        
        if (!department.getName().equalsIgnoreCase(details.getName()) && departmentRepository.existsByName(details.getName())) {
            throw new DuplicateResourceException("Department with name '" + details.getName() + "' already exists");
        }
        if (!department.getCode().equalsIgnoreCase(details.getCode()) && departmentRepository.existsByCode(details.getCode())) {
            throw new DuplicateResourceException("Department with code '" + details.getCode() + "' already exists");
        }

        String prevVal = "Name: " + department.getName() + ", Code: " + department.getCode();
        department.setName(details.getName());
        department.setCode(details.getCode());
        department.setDescription(details.getDescription());

        Department updated = departmentRepository.save(department);
        String newVal = "Name: " + updated.getName() + ", Code: " + updated.getCode();
        
        activityLogService.log("DEPARTMENT", "UPDATE", prevVal, newVal);
        return updated;
    }

    public void deleteDepartment(String id) {
        Department department = getDepartmentById(id);
        List<Employee> employees = employeeRepository.findByDepartmentId(id);
        if (!employees.isEmpty()) {
            throw new BadRequestException("Cannot delete department because it contains " + employees.size() + " employees. Please re-assign them first.");
        }
        departmentRepository.delete(department);
        activityLogService.log("DEPARTMENT", "DELETE", "Deleted department: " + department.getName(), null);
    }
}
