package com.enterprise.ems.service;

import com.enterprise.ems.dto.ActivityLogDto;
import com.enterprise.ems.dto.DashboardStatsDto;
import com.enterprise.ems.dto.EmployeeDto;
import com.enterprise.ems.model.Department;
import com.enterprise.ems.model.Designation;
import com.enterprise.ems.model.Employee;
import com.enterprise.ems.model.EmploymentStatus;
import com.enterprise.ems.repository.*;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.TextStyle;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final DesignationRepository designationRepository;
    private final ActivityLogRepository activityLogRepository;
    private final EmployeeService employeeService;

    public DashboardService(EmployeeRepository employeeRepository,
                            UserRepository userRepository,
                            DepartmentRepository departmentRepository,
                            DesignationRepository designationRepository,
                            ActivityLogRepository activityLogRepository,
                            EmployeeService employeeService) {
        this.employeeRepository = employeeRepository;
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.designationRepository = designationRepository;
        this.activityLogRepository = activityLogRepository;
        this.employeeService = employeeService;
    }

    public DashboardStatsDto getDashboardStats() {
        List<Employee> allEmployees = employeeRepository.findAll();
        List<Department> allDepts = departmentRepository.findAll();
        List<Designation> allDesg = designationRepository.findAll();

        long totalEmployees = allEmployees.size();
        long activeEmployees = allEmployees.stream().filter(e -> e.getEmploymentStatus() == EmploymentStatus.ACTIVE).count();
        long inactiveEmployees = totalEmployees - activeEmployees;
        long totalUsers = userRepository.count();

        // Salary stats
        double maxSalary = 0.0;
        double minSalary = allEmployees.isEmpty() ? 0.0 : Double.MAX_VALUE;
        double totalSalarySum = 0.0;
        long employeesWithSalary = 0;

        for (Employee e : allEmployees) {
            if (e.getSalary() != null && e.getSalary().getNetSalary() != null) {
                double net = e.getSalary().getNetSalary();
                if (net > maxSalary) maxSalary = net;
                if (net < minSalary) minSalary = net;
                totalSalarySum += net;
                employeesWithSalary++;
            }
        }
        if (minSalary == Double.MAX_VALUE) minSalary = 0.0;
        double avgSalary = employeesWithSalary == 0 ? 0.0 : totalSalarySum / employeesWithSalary;

        // Added Today / Added This Month (using dateOfJoining as joined date)
        LocalDate today = LocalDate.now();
        long addedToday = allEmployees.stream()
                .filter(e -> e.getDateOfJoining() != null && e.getDateOfJoining().equals(today))
                .count();

        long addedThisMonth = allEmployees.stream()
                .filter(e -> e.getDateOfJoining() != null && 
                             e.getDateOfJoining().getMonth() == today.getMonth() && 
                             e.getDateOfJoining().getYear() == today.getYear())
                .count();

        // Recently Added Employees
        List<EmployeeDto> recentlyAdded = allEmployees.stream()
                .sorted(Comparator.comparing(Employee::getDateOfJoining, Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(5)
                .map(employeeService::convertToDto)
                .collect(Collectors.toList());

        // Latest activity logs
        List<ActivityLogDto> latestActivities = activityLogRepository.findAllByOrderByTimestampDesc().stream()
                .limit(10)
                .map(log -> ActivityLogDto.builder()
                        .id(log.getId())
                        .userId(log.getUserId())
                        .username(log.getUsername())
                        .timestamp(log.getTimestamp())
                        .module(log.getModule())
                        .action(log.getAction())
                        .previousValue(log.getPreviousValue())
                        .updatedValue(log.getUpdatedValue())
                        .ipAddress(log.getIpAddress())
                        .build())
                .collect(Collectors.toList());

        // 1. Department Distribution
        Map<String, String> deptIdToName = allDepts.stream().collect(Collectors.toMap(Department::getId, Department::getName, (a, b) -> a));
        Map<String, Long> deptCounts = allEmployees.stream()
                .filter(e -> e.getDepartmentId() != null)
                .collect(Collectors.groupingBy(e -> deptIdToName.getOrDefault(e.getDepartmentId(), "Unknown"), Collectors.counting()));
        
        List<DashboardStatsDto.ChartDataPoint> deptDist = deptCounts.entrySet().stream()
                .map(entry -> new DashboardStatsDto.ChartDataPoint(entry.getKey(), entry.getValue()))
                .collect(Collectors.toList());

        // 2. Designation Distribution
        Map<String, String> desgIdToName = allDesg.stream().collect(Collectors.toMap(Designation::getId, Designation::getName, (a, b) -> a));
        Map<String, Long> desgCounts = allEmployees.stream()
                .filter(e -> e.getDesignationId() != null)
                .collect(Collectors.groupingBy(e -> desgIdToName.getOrDefault(e.getDesignationId(), "Unknown"), Collectors.counting()));
        
        List<DashboardStatsDto.ChartDataPoint> desgDist = desgCounts.entrySet().stream()
                .map(entry -> new DashboardStatsDto.ChartDataPoint(entry.getKey(), entry.getValue()))
                .collect(Collectors.toList());

        // 3. Salary Distribution
        long scale1 = 0, scale2 = 0, scale3 = 0, scale4 = 0, scale5 = 0;
        for (Employee e : allEmployees) {
            if (e.getSalary() != null && e.getSalary().getNetSalary() != null) {
                double net = e.getSalary().getNetSalary();
                if (net < 30000) scale1++;
                else if (net < 60000) scale2++;
                else if (net < 90000) scale3++;
                else if (net < 120000) scale4++;
                else scale5++;
            }
        }
        List<DashboardStatsDto.ChartDataPoint> salDist = Arrays.asList(
                new DashboardStatsDto.ChartDataPoint("< $30k", scale1),
                new DashboardStatsDto.ChartDataPoint("$30k - $60k", scale2),
                new DashboardStatsDto.ChartDataPoint("$60k - $90k", scale3),
                new DashboardStatsDto.ChartDataPoint("$90k - $120k", scale4),
                new DashboardStatsDto.ChartDataPoint("> $120k", scale5)
        );

        // 4. Joining Trends (by Month in current/past year)
        Map<String, Long> trendMap = new LinkedHashMap<>();
        // Pre-fill last 6 months
        LocalDate current = LocalDate.now().minusMonths(5);
        for (int i = 0; i < 6; i++) {
            String label = current.getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH) + " " + current.getYear();
            trendMap.put(label, 0L);
            current = current.plusMonths(1);
        }

        for (Employee e : allEmployees) {
            if (e.getDateOfJoining() != null) {
                LocalDate joined = e.getDateOfJoining();
                String label = joined.getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH) + " " + joined.getYear();
                if (trendMap.containsKey(label)) {
                    trendMap.put(label, trendMap.get(label) + 1);
                }
            }
        }
        
        List<DashboardStatsDto.ChartDataPoint> joinTrends = trendMap.entrySet().stream()
                .map(entry -> new DashboardStatsDto.ChartDataPoint(entry.getKey(), entry.getValue()))
                .collect(Collectors.toList());

        // 5. Employment Status Distribution
        Map<String, Long> statusCounts = allEmployees.stream()
                .collect(Collectors.groupingBy(e -> e.getEmploymentStatus() != null ? e.getEmploymentStatus().name() : "UNKNOWN", Collectors.counting()));
        
        List<DashboardStatsDto.ChartDataPoint> statusDist = statusCounts.entrySet().stream()
                .map(entry -> new DashboardStatsDto.ChartDataPoint(entry.getKey(), entry.getValue()))
                .collect(Collectors.toList());

        return DashboardStatsDto.builder()
                .totalEmployees(totalEmployees)
                .activeEmployees(activeEmployees)
                .inactiveEmployees(inactiveEmployees)
                .totalUsers(totalUsers)
                .highestSalary(maxSalary)
                .lowestSalary(minSalary)
                .averageSalary(avgSalary)
                .departmentCount((long) allDepts.size())
                .designationCount((long) allDesg.size())
                .addedToday(addedToday)
                .addedThisMonth(addedThisMonth)
                .recentlyAdded(recentlyAdded)
                .latestActivities(latestActivities)
                .departmentDistribution(deptDist)
                .designationDistribution(desgDist)
                .salaryDistribution(salDist)
                .joiningTrends(joinTrends)
                .employmentStatusDistribution(statusDist)
                .build();
    }
}
