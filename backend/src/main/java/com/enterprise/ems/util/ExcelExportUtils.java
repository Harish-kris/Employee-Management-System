package com.enterprise.ems.util;

import com.enterprise.ems.dto.EmployeeDto;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;

public class ExcelExportUtils {

    public static ByteArrayInputStream employeesToExcel(List<EmployeeDto> employees) throws IOException {
        String[] columns = {"Employee ID", "Full Name", "Email", "Phone", "Department", "Designation", "Employment Type", "Joining Date", "Status", "Net Salary"};

        try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet("Employees");

            // Header Font
            Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerFont.setColor(IndexedColors.WHITE.getIndex());

            // Header Style
            CellStyle headerCellStyle = workbook.createCellStyle();
            headerCellStyle.setFont(headerFont);
            headerCellStyle.setFillForegroundColor(IndexedColors.DARK_BLUE.getIndex());
            headerCellStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            headerCellStyle.setAlignment(HorizontalAlignment.CENTER);

            // Row for Header
            Row headerRow = sheet.createRow(0);

            // Creating Header Cells
            for (int col = 0; col < columns.length; col++) {
                Cell cell = headerRow.createCell(col);
                cell.setCellValue(columns[col]);
                cell.setCellStyle(headerCellStyle);
            }

            // Cell Style for data rows
            CellStyle dataCellStyle = workbook.createCellStyle();
            dataCellStyle.setBorderBottom(BorderStyle.THIN);
            dataCellStyle.setBorderLeft(BorderStyle.THIN);
            dataCellStyle.setBorderRight(BorderStyle.THIN);
            dataCellStyle.setBorderTop(BorderStyle.THIN);

            int rowIdx = 1;
            for (EmployeeDto emp : employees) {
                Row row = sheet.createRow(rowIdx++);

                row.createCell(0).setCellValue(emp.getEmployeeId());
                row.createCell(1).setCellValue(emp.getFullName());
                row.createCell(2).setCellValue(emp.getEmail());
                row.createCell(3).setCellValue(emp.getPhoneNumber());
                row.createCell(4).setCellValue(emp.getDepartmentName() != null ? emp.getDepartmentName() : "N/A");
                row.createCell(5).setCellValue(emp.getDesignationName() != null ? emp.getDesignationName() : "N/A");
                row.createCell(6).setCellValue(emp.getEmploymentType() != null ? emp.getEmploymentType().toString() : "N/A");
                row.createCell(7).setCellValue(emp.getDateOfJoining() != null ? emp.getDateOfJoining().toString() : "N/A");
                row.createCell(8).setCellValue(emp.getEmploymentStatus() != null ? emp.getEmploymentStatus().toString() : "N/A");

                Cell salaryCell = row.createCell(9);
                if (emp.getSalary() != null && emp.getSalary().getNetSalary() != null) {
                    salaryCell.setCellValue(emp.getSalary().getNetSalary());
                } else {
                    salaryCell.setCellValue(0.0);
                }

                for (int col = 0; col < columns.length; col++) {
                    row.getCell(col).setCellStyle(dataCellStyle);
                }
            }

            // Auto-size all columns
            for (int col = 0; col < columns.length; col++) {
                sheet.autoSizeColumn(col);
            }

            workbook.write(out);
            return new ByteArrayInputStream(out.toByteArray());
        }
    }
}
