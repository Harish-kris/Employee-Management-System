package com.enterprise.ems.controller;

import com.enterprise.ems.dto.EmployeeDto;
import com.enterprise.ems.dto.SalaryUpdateRequest;
import com.enterprise.ems.dto.UserMappingRequest;
import com.enterprise.ems.exception.BadRequestException;
import com.enterprise.ems.service.EmployeeService;
import com.enterprise.ems.util.CSVExportUtils;
import com.enterprise.ems.util.ExcelExportUtils;
import com.enterprise.ems.util.PdfExportUtils;
import jakarta.validation.Valid;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/employees")
public class EmployeeController {

    private final EmployeeService employeeService;

    public EmployeeController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    @GetMapping
    public ResponseEntity<List<EmployeeDto>> getAllEmployees() {
        return ResponseEntity.ok(employeeService.getAllEmployees());
    }

    @GetMapping("/{id}")
    public ResponseEntity<EmployeeDto> getEmployeeById(@PathVariable String id) {
        return ResponseEntity.ok(employeeService.getEmployeeById(id));
    }

    @GetMapping("/emp-id/{employeeId}")
    public ResponseEntity<EmployeeDto> getEmployeeByEmployeeId(@PathVariable String employeeId) {
        return ResponseEntity.ok(employeeService.getEmployeeByEmployeeId(employeeId));
    }

    @PostMapping
    public ResponseEntity<EmployeeDto> createEmployee(@Valid @RequestBody EmployeeDto employeeDto) {
        return ResponseEntity.ok(employeeService.createEmployee(employeeDto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<EmployeeDto> updateEmployee(@PathVariable String id, @Valid @RequestBody EmployeeDto employeeDto) {
        return ResponseEntity.ok(employeeService.updateEmployee(id, employeeDto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEmployee(@PathVariable String id) {
        employeeService.deleteEmployee(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/salary")
    public ResponseEntity<Map<String, String>> updateSalary(@PathVariable String id, @Valid @RequestBody SalaryUpdateRequest request) {
        employeeService.updateSalary(id, request);
        return ResponseEntity.ok(Map.of("message", "Salary updated successfully"));
    }

    @PutMapping("/{id}/designation")
    public ResponseEntity<Map<String, String>> updateDesignation(@PathVariable String id, @RequestBody Map<String, String> body) {
        String designationId = body.get("designationId");
        if (designationId == null || designationId.trim().isEmpty()) {
            throw new BadRequestException("designationId is required");
        }
        employeeService.updateDesignation(id, designationId);
        return ResponseEntity.ok(Map.of("message", "Designation updated successfully"));
    }

    @PostMapping("/{id}/map-user")
    public ResponseEntity<Map<String, String>> mapUser(@PathVariable String id, @Valid @RequestBody UserMappingRequest request) {
        employeeService.mapUser(id, request.getUserId());
        return ResponseEntity.ok(Map.of("message", "User mapping completed successfully"));
    }

    @PostMapping("/{id}/unmap-user")
    public ResponseEntity<Map<String, String>> unmapUser(@PathVariable String id) {
        employeeService.unmapUser(id);
        return ResponseEntity.ok(Map.of("message", "User mapping removed successfully"));
    }

    @GetMapping("/export/{format}")
    public ResponseEntity<InputStreamResource> exportEmployees(@PathVariable String format) throws IOException {
        List<EmployeeDto> employees = employeeService.getAllEmployees();
        ByteArrayInputStream bis;
        String filename;
        String contentType;

        switch (format.toLowerCase()) {
            case "excel":
                bis = ExcelExportUtils.employeesToExcel(employees);
                filename = "employees.xlsx";
                contentType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
                break;
            case "pdf":
                bis = PdfExportUtils.employeesToPdf(employees);
                filename = "employees.pdf";
                contentType = "application/pdf";
                break;
            case "csv":
                bis = CSVExportUtils.employeesToCSV(employees);
                filename = "employees.csv";
                contentType = "text/csv";
                break;
            default:
                throw new BadRequestException("Unsupported export format: " + format + ". Must be excel, pdf, or csv");
        }

        HttpHeaders headers = new HttpHeaders();
        headers.add("Content-Disposition", "attachment; filename=" + filename);

        return ResponseEntity
                .ok()
                .headers(headers)
                .contentType(MediaType.parseMediaType(contentType))
                .body(new InputStreamResource(bis));
    }
}
