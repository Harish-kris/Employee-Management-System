package com.enterprise.ems.config;

import com.enterprise.ems.model.*;
import com.enterprise.ems.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@Component
public class DatabaseInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;
    private final DesignationRepository designationRepository;
    private final PasswordEncoder passwordEncoder;

    public DatabaseInitializer(UserRepository userRepository,
                               EmployeeRepository employeeRepository,
                               DepartmentRepository departmentRepository,
                               DesignationRepository designationRepository,
                               PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.employeeRepository = employeeRepository;
        this.departmentRepository = departmentRepository;
        this.designationRepository = designationRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        // 1. Seed Departments if empty
        if (departmentRepository.count() == 0) {
            List<Department> depts = Arrays.asList(
                    Department.builder().name("Engineering").code("ENG").description("Software engineering and technical product development").build(),
                    Department.builder().name("Human Resources").code("HR").description("Talent acquisition, employee welfare and HR operations").build(),
                    Department.builder().name("Marketing").code("MKT").description("Public relations, ads, and product positioning").build(),
                    Department.builder().name("Sales").code("SAL").description("Customer acquisition and sales conversions").build(),
                    Department.builder().name("Finance").code("FIN").description("Corporate payroll, accounting, and cashflow").build()
            );
            departmentRepository.saveAll(depts);
        }

        // 2. Seed Designations if empty
        if (designationRepository.count() == 0) {
            List<Designation> designations = Arrays.asList(
                    Designation.builder().name("Software Engineer").description("Writes and tests code for enterprise products").build(),
                    Designation.builder().name("Senior Software Engineer").description("Designs systems, writes complex features and mentors juniors").build(),
                    Designation.builder().name("Tech Lead").description("Technical decision maker and team lead").build(),
                    Designation.builder().name("HR Executive").description("Conducts interviews and oversees employee relations").build(),
                    Designation.builder().name("Marketing Specialist").description("Builds campaigns and monitors conversion rates").build(),
                    Designation.builder().name("Sales Executive").description("Drives revenue and pitches corporate products").build(),
                    Designation.builder().name("Finance Analyst").description("Audits books and handles payroll accounting").build(),
                    Designation.builder().name("Director").description("Executive department leader").build()
            );
            designationRepository.saveAll(designations);
        }

        // Retrieve seeded records for references
        List<Department> departments = departmentRepository.findAll();
        List<Designation> designations = designationRepository.findAll();

        Department eng = getDeptByCode(departments, "ENG");
        Department hr = getDeptByCode(departments, "HR");
        Department mkt = getDeptByCode(departments, "MKT");

        Designation se = getDesgByName(designations, "Software Engineer");
        Designation sse = getDesgByName(designations, "Senior Software Engineer");
        Designation hre = getDesgByName(designations, "HR Executive");
        Designation dir = getDesgByName(designations, "Director");

        // 3. Seed Users if empty
        if (userRepository.count() == 0) {
            // Admin Account
            User admin = User.builder()
                    .username("admin")
                    .email("admin@company.com")
                    .password(passwordEncoder.encode("Admin@123456"))
                    .role(Role.ADMINISTRATOR)
                    .status(UserStatus.ACTIVE)
                    .createdDate(LocalDateTime.now())
                    .modifiedDate(LocalDateTime.now())
                    .passwordLastChanged(LocalDateTime.now())
                    .build();
            userRepository.save(admin);

            // HR Manager Account
            User hrManager = User.builder()
                    .username("hr_manager")
                    .email("hr@company.com")
                    .password(passwordEncoder.encode("Hr@123456"))
                    .role(Role.HR_MANAGER)
                    .status(UserStatus.ACTIVE)
                    .createdDate(LocalDateTime.now())
                    .modifiedDate(LocalDateTime.now())
                    .passwordLastChanged(LocalDateTime.now())
                    .build();
            userRepository.save(hrManager);

            // Department Manager Account
            User deptManager = User.builder()
                    .username("dept_manager")
                    .email("manager@company.com")
                    .password(passwordEncoder.encode("Manager@123456"))
                    .role(Role.DEPARTMENT_MANAGER)
                    .status(UserStatus.ACTIVE)
                    .createdDate(LocalDateTime.now())
                    .modifiedDate(LocalDateTime.now())
                    .passwordLastChanged(LocalDateTime.now())
                    .build();
            userRepository.save(deptManager);

            // Regular Employee Account
            User employeeUser = User.builder()
                    .username("employee")
                    .email("employee@company.com")
                    .password(passwordEncoder.encode("Emp@123456"))
                    .role(Role.EMPLOYEE)
                    .status(UserStatus.ACTIVE)
                    .createdDate(LocalDateTime.now())
                    .modifiedDate(LocalDateTime.now())
                    .passwordLastChanged(LocalDateTime.now())
                    .build();
            userRepository.save(employeeUser);

            // 4. Seed Employees if empty
            if (employeeRepository.count() == 0) {
                // Seed some employees and map them
                Employee emp1 = Employee.builder()
                        .employeeId("EMP00001")
                        .firstName("John")
                        .lastName("Doe")
                        .fullName("John Doe")
                        .gender("Male")
                        .dateOfBirth(LocalDate.of(1985, 5, 15))
                        .email("john.doe@company.com")
                        .phoneNumber("+1234567890")
                        .emergencyContact("Jane Doe (+1234567891)")
                        .departmentId(eng != null ? eng.getId() : null)
                        .designationId(se != null ? se.getId() : null)
                        .employmentType(EmploymentType.FULL_TIME)
                        .dateOfJoining(LocalDate.now().minusMonths(4))
                        .employmentStatus(EmploymentStatus.ACTIVE)
                        .officeLocation("New York")
                        .skills(Arrays.asList("Java", "Spring Boot", "React", "MongoDB"))
                        .certifications(Arrays.asList("AWS Certified Developer"))
                        .experience(5)
                        .notes("Hardworking developer with a background in web apps.")
                        .salary(Employee.Salary.builder()
                                .basicSalary(75000.0)
                                .bonus(5000.0)
                                .allowances(2000.0)
                                .tax(8000.0)
                                .netSalary(74000.0) // 75k + 2k + 5k - 8k
                                .build())
                        .address(Employee.Address.builder()
                                .addressLine1("123 Tech Lane")
                                .city("New York")
                                .state("NY")
                                .country("USA")
                                .postalCode("10001")
                                .build())
                        .userId(employeeUser.getId()) // Link to employee user
                        .build();

                Employee emp2 = Employee.builder()
                        .employeeId("EMP00002")
                        .firstName("Sarah")
                        .lastName("Connor")
                        .fullName("Sarah Connor")
                        .gender("Female")
                        .dateOfBirth(LocalDate.of(1990, 8, 20))
                        .email("sarah.c@company.com")
                        .phoneNumber("+1987654321")
                        .emergencyContact("John Connor (+1987654322)")
                        .departmentId(hr != null ? hr.getId() : null)
                        .designationId(hre != null ? hre.getId() : null)
                        .employmentType(EmploymentType.FULL_TIME)
                        .dateOfJoining(LocalDate.now().minusMonths(2))
                        .employmentStatus(EmploymentStatus.ACTIVE)
                        .officeLocation("San Francisco")
                        .skills(Arrays.asList("Recruiting", "Excel", "Public Relations"))
                        .certifications(Arrays.asList("SHRM-CP"))
                        .experience(7)
                        .notes("Experienced HR specialist focusing on recruitment.")
                        .salary(Employee.Salary.builder()
                                .basicSalary(65000.0)
                                .bonus(3000.0)
                                .allowances(1500.0)
                                .tax(6000.0)
                                .netSalary(63500.0)
                                .build())
                        .address(Employee.Address.builder()
                                .addressLine1("456 HR Blvd")
                                .city("San Francisco")
                                .state("CA")
                                .country("USA")
                                .postalCode("94101")
                                .build())
                        .userId(hrManager.getId()) // Link to hr_manager user
                        .build();

                Employee emp3 = Employee.builder()
                        .employeeId("EMP00003")
                        .firstName("Alex")
                        .lastName("Mercer")
                        .fullName("Alex Mercer")
                        .gender("Male")
                        .dateOfBirth(LocalDate.of(1982, 12, 10))
                        .email("alex.m@company.com")
                        .phoneNumber("+1122334455")
                        .emergencyContact("Dana Mercer (+1122334456)")
                        .departmentId(eng != null ? eng.getId() : null)
                        .designationId(dir != null ? dir.getId() : null)
                        .employmentType(EmploymentType.FULL_TIME)
                        .dateOfJoining(LocalDate.now().minusMonths(5))
                        .employmentStatus(EmploymentStatus.ACTIVE)
                        .officeLocation("New York")
                        .skills(Arrays.asList("Architecture", "Cloud Computing", "Team Management"))
                        .certifications(Arrays.asList("PMP Certification"))
                        .experience(12)
                        .notes("Engineering Director coordinating system architecture.")
                        .salary(Employee.Salary.builder()
                                .basicSalary(135000.0)
                                .bonus(15000.0)
                                .allowances(5000.0)
                                .tax(25000.0)
                                .netSalary(130000.0)
                                .build())
                        .address(Employee.Address.builder()
                                .addressLine1("789 Director Ave")
                                .city("New York")
                                .state("NY")
                                .country("USA")
                                .postalCode("10002")
                                .build())
                        .userId(deptManager.getId()) // Link to dept_manager user
                        .build();

                // Add 2 more employees to have variety in Joining Trend dates
                Employee emp4 = Employee.builder()
                        .employeeId("EMP00004")
                        .firstName("Emma")
                        .lastName("Watson")
                        .fullName("Emma Watson")
                        .gender("Female")
                        .dateOfBirth(LocalDate.of(1993, 4, 15))
                        .email("emma.w@company.com")
                        .phoneNumber("+1224455667")
                        .emergencyContact("Chris Watson")
                        .departmentId(mkt != null ? mkt.getId() : null)
                        .designationId(dir != null ? dir.getId() : null)
                        .employmentType(EmploymentType.FULL_TIME)
                        .dateOfJoining(LocalDate.now().minusMonths(1))
                        .employmentStatus(EmploymentStatus.ACTIVE)
                        .officeLocation("London")
                        .skills(Arrays.asList("SEO", "Content Strategy", "Digital PR"))
                        .certifications(new ArrayList<>())
                        .experience(6)
                        .salary(Employee.Salary.builder()
                                .basicSalary(85000.0)
                                .bonus(8000.0)
                                .allowances(3000.0)
                                .tax(9000.0)
                                .netSalary(87000.0)
                                .build())
                        .address(Employee.Address.builder()
                                .addressLine1("22 Baker St")
                                .city("London")
                                .country("UK")
                                .postalCode("NW1 6XE")
                                .build())
                        .build();

                Employee emp5 = Employee.builder()
                        .employeeId("EMP00005")
                        .firstName("Ryan")
                        .lastName("Reynolds")
                        .fullName("Ryan Reynolds")
                        .gender("Male")
                        .dateOfBirth(LocalDate.of(1988, 10, 23))
                        .email("ryan.r@company.com")
                        .phoneNumber("+1999888777")
                        .emergencyContact("Blake Lively")
                        .departmentId(eng != null ? eng.getId() : null)
                        .designationId(sse != null ? sse.getId() : null)
                        .employmentType(EmploymentType.CONTRACT)
                        .dateOfJoining(LocalDate.now().minusMonths(3))
                        .employmentStatus(EmploymentStatus.ACTIVE)
                        .officeLocation("Vancouver")
                        .skills(Arrays.asList("NodeJS", "TypeScript", "AWS"))
                        .certifications(new ArrayList<>())
                        .experience(8)
                        .salary(Employee.Salary.builder()
                                .basicSalary(90000.0)
                                .bonus(0.0)
                                .allowances(1000.0)
                                .tax(10000.0)
                                .netSalary(81000.0)
                                .build())
                        .address(Employee.Address.builder()
                                .addressLine1("100 Maple Leaf Way")
                                .city("Vancouver")
                                .state("BC")
                                .country("Canada")
                                .build())
                        .build();

                employeeRepository.saveAll(Arrays.asList(emp1, emp2, emp3, emp4, emp5));
            }
        }
    }

    private Department getDeptByCode(List<Department> list, String code) {
        return list.stream().filter(d -> d.getCode().equals(code)).findFirst().orElse(null);
    }

    private Designation getDesgByName(List<Designation> list, String name) {
        return list.stream().filter(d -> d.getName().equals(name)).findFirst().orElse(null);
    }
}
