package com.enterprise.ems.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ActivityLogDto {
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
