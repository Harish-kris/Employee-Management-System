package com.enterprise.ems.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "activity_logs")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ActivityLog {
    @Id
    private String id;
    
    private String userId;
    private String username;
    private LocalDateTime timestamp;
    private String module;
    private String action;
    private String previousValue;
    private String updatedValue;
    private String ipAddress;
}
