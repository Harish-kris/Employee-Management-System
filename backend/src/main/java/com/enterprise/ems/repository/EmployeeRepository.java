package com.enterprise.ems.repository;

import com.enterprise.ems.model.Employee;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EmployeeRepository extends MongoRepository<Employee, String> {
    Optional<Employee> findByEmployeeId(String employeeId);
    Optional<Employee> findByEmail(String email);
    boolean existsByEmployeeId(String employeeId);
    boolean existsByEmail(String email);
    List<Employee> findByDepartmentId(String departmentId);
    List<Employee> findByDesignationId(String designationId);
    List<Employee> findByReportingManagerId(String reportingManagerId);
    Optional<Employee> findByUserId(String userId);
    boolean existsByUserId(String userId);
    
    // Custom query to find the employee with max employeeId (for autogeneration)
    Optional<Employee> findFirstByOrderByEmployeeIdDesc();
}
