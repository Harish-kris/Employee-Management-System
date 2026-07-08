package com.enterprise.ems.repository;

import com.enterprise.ems.model.Designation;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DesignationRepository extends MongoRepository<Designation, String> {
    Optional<Designation> findByName(String name);
    boolean existsByName(String name);
}
