package com.enterprise.ems.service;

import com.enterprise.ems.dto.ActivityLogDto;
import com.enterprise.ems.model.ActivityLog;
import com.enterprise.ems.repository.ActivityLogRepository;
import com.enterprise.ems.util.SecurityUtils;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ActivityLogService {

    private final ActivityLogRepository activityLogRepository;
    private final HttpServletRequest request;

    public ActivityLogService(ActivityLogRepository activityLogRepository, HttpServletRequest request) {
        this.activityLogRepository = activityLogRepository;
        this.request = request;
    }

    public void log(String module, String action, String previousValue, String updatedValue) {
        String username = SecurityUtils.getCurrentUsername();
        String userId = SecurityUtils.getCurrentUser() != null ? SecurityUtils.getCurrentUser().getId() : null;
        String ipAddress = SecurityUtils.getClientIp(request);

        ActivityLog log = ActivityLog.builder()
                .userId(userId)
                .username(username)
                .timestamp(LocalDateTime.now())
                .module(module)
                .action(action)
                .previousValue(previousValue)
                .updatedValue(updatedValue)
                .ipAddress(ipAddress)
                .build();

        activityLogRepository.save(log);
    }

    public List<ActivityLogDto> getAllLogs() {
        return activityLogRepository.findAllByOrderByTimestampDesc().stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    private ActivityLogDto convertToDto(ActivityLog log) {
        return ActivityLogDto.builder()
                .id(log.getId())
                .userId(log.getUserId())
                .username(log.getUsername())
                .timestamp(log.getTimestamp())
                .module(log.getModule())
                .action(log.getAction())
                .previousValue(log.getPreviousValue())
                .updatedValue(log.getUpdatedValue())
                .ipAddress(log.getIpAddress())
                .build();
    }
}
