package com.enterprise.ems.service;

import com.enterprise.ems.exception.BadRequestException;
import com.enterprise.ems.exception.DuplicateResourceException;
import com.enterprise.ems.exception.ResourceNotFoundException;
import com.enterprise.ems.model.Designation;
import com.enterprise.ems.model.Employee;
import com.enterprise.ems.repository.DesignationRepository;
import com.enterprise.ems.repository.EmployeeRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DesignationService {

    private final DesignationRepository designationRepository;
    private final EmployeeRepository employeeRepository;
    private final ActivityLogService activityLogService;

    public DesignationService(DesignationRepository designationRepository,
                              EmployeeRepository employeeRepository,
                              ActivityLogService activityLogService) {
        this.designationRepository = designationRepository;
        this.employeeRepository = employeeRepository;
        this.activityLogService = activityLogService;
    }

    public List<Designation> getAllDesignations() {
        return designationRepository.findAll();
    }

    public Designation getDesignationById(String id) {
        return designationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Designation not found with id: " + id));
    }

    public Designation createDesignation(Designation designation) {
        if (designationRepository.existsByName(designation.getName())) {
            throw new DuplicateResourceException("Designation with name '" + designation.getName() + "' already exists");
        }
        Designation saved = designationRepository.save(designation);
        activityLogService.log("DESIGNATION", "CREATE", null, "Created designation: " + saved.getName());
        return saved;
    }

    public Designation updateDesignation(String id, Designation details) {
        Designation designation = getDesignationById(id);
        
        if (!designation.getName().equalsIgnoreCase(details.getName()) && designationRepository.existsByName(details.getName())) {
            throw new DuplicateResourceException("Designation with name '" + details.getName() + "' already exists");
        }

        String prevVal = "Name: " + designation.getName();
        designation.setName(details.getName());
        designation.setDescription(details.getDescription());

        Designation updated = designationRepository.save(designation);
        String newVal = "Name: " + updated.getName();
        
        activityLogService.log("DESIGNATION", "UPDATE", prevVal, newVal);
        return updated;
    }

    public void deleteDesignation(String id) {
        Designation designation = getDesignationById(id);
        List<Employee> employees = employeeRepository.findByDesignationId(id);
        if (!employees.isEmpty()) {
            throw new BadRequestException("Cannot delete designation because it is assigned to " + employees.size() + " employees. Please re-assign them first.");
        }
        designationRepository.delete(designation);
        activityLogService.log("DESIGNATION", "DELETE", "Deleted designation: " + designation.getName(), null);
    }
}
