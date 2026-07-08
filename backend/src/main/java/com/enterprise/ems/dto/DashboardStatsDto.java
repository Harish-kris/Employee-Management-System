package com.enterprise.ems.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardStatsDto {
    private Long totalEmployees;
    private Long activeEmployees;
    private Long inactiveEmployees;
    private Long totalUsers;
    
    private Double highestSalary;
    private Double lowestSalary;
    private Double averageSalary;
    
    private Long departmentCount;
    private Long designationCount;
    
    private Long addedToday;
    private Long addedThisMonth;
    
    private List<EmployeeDto> recentlyAdded;
    private List<ActivityLogDto> latestActivities;
    
    private List<ChartDataPoint> departmentDistribution;
    private List<ChartDataPoint> designationDistribution;
    private List<ChartDataPoint> salaryDistribution;
    private List<ChartDataPoint> joiningTrends;
    private List<ChartDataPoint> employmentStatusDistribution;
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ChartDataPoint {
        private String name;
        private Object value;
    }
}
