package com.enterprise.ems.controller;

import com.enterprise.ems.model.Designation;
import com.enterprise.ems.service.DesignationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/designations")
public class DesignationController {

    private final DesignationService designationService;

    public DesignationController(DesignationService designationService) {
        this.designationService = designationService;
    }

    @GetMapping
    public ResponseEntity<List<Designation>> getAllDesignations() {
        return ResponseEntity.ok(designationService.getAllDesignations());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Designation> getDesignationById(@PathVariable String id) {
        return ResponseEntity.ok(designationService.getDesignationById(id));
    }

    @PostMapping
    public ResponseEntity<Designation> createDesignation(@Valid @RequestBody Designation designation) {
        return new ResponseEntity<>(designationService.createDesignation(designation), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Designation> updateDesignation(@PathVariable String id, @Valid @RequestBody Designation designation) {
        return ResponseEntity.ok(designationService.updateDesignation(id, designation));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDesignation(@PathVariable String id) {
        designationService.deleteDesignation(id);
        return ResponseEntity.noContent().build();
    }
}
