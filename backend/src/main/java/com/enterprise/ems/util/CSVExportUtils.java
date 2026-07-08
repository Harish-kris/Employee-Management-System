package com.enterprise.ems.util;

import com.enterprise.ems.dto.EmployeeDto;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.PrintWriter;
import java.util.Arrays;
import java.util.List;

public class CSVExportUtils {

    public static ByteArrayInputStream employeesToCSV(List<EmployeeDto> employees) {
        List<String> headers = Arrays.asList("Employee ID", "Full Name", "Email", "Phone", "Department", "Designation", "Employment Type", "Joining Date", "Status", "Net Salary");

        try (ByteArrayOutputStream out = new ByteArrayOutputStream(); PrintWriter writer = new PrintWriter(out)) {
            // Write Header
            writer.println(String.join(",", headers));

            for (EmployeeDto emp : employees) {
                double net = (emp.getSalary() != null && emp.getSalary().getNetSalary() != null) ? emp.getSalary().getNetSalary() : 0.0;
                List<String> data = Arrays.asList(
                        escapeCsv(emp.getEmployeeId()),
                        escapeCsv(emp.getFullName()),
                        escapeCsv(emp.getEmail()),
                        escapeCsv(emp.getPhoneNumber()),
                        escapeCsv(emp.getDepartmentName() != null ? emp.getDepartmentName() : "N/A"),
                        escapeCsv(emp.getDesignationName() != null ? emp.getDesignationName() : "N/A"),
                        escapeCsv(emp.getEmploymentType() != null ? emp.getEmploymentType().toString() : "N/A"),
                        escapeCsv(emp.getDateOfJoining() != null ? emp.getDateOfJoining().toString() : "N/A"),
                        escapeCsv(emp.getEmploymentStatus() != null ? emp.getEmploymentStatus().toString() : "N/A"),
                        String.valueOf(net)
                );
                writer.println(String.join(",", data));
            }
            writer.flush();
            return new ByteArrayInputStream(out.toByteArray());
        } catch (Exception ex) {
            ex.printStackTrace();
        }
        return null;
    }

    private static String escapeCsv(String value) {
        if (value == null) {
            return "";
        }
        String esc = value;
        if (esc.contains(",") || esc.contains("\"") || esc.contains("\n") || esc.contains("\r")) {
            esc = esc.replace("\"", "\"\"");
            esc = "\"" + esc + "\"";
        }
        return esc;
    }
}
