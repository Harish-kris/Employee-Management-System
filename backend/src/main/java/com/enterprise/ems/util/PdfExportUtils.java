package com.enterprise.ems.util;

import com.enterprise.ems.dto.EmployeeDto;
import com.lowagie.text.Document;
import com.lowagie.text.DocumentException;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;

import java.awt.Color;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.util.List;

public class PdfExportUtils {

    public static ByteArrayInputStream employeesToPdf(List<EmployeeDto> employees) {
        Document document = new Document(PageSize.A4.rotate());
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        try {
            PdfWriter.getInstance(document, out);
            document.open();

            // Title Font
            Font fontTitle = FontFactory.getFont(FontFactory.HELVETICA_BOLD);
            fontTitle.setSize(18);
            fontTitle.setColor(new Color(0, 51, 102));

            Paragraph paragraph = new Paragraph("EMS - Enterprise Employee Directory", fontTitle);
            paragraph.setAlignment(Paragraph.ALIGN_CENTER);
            paragraph.setSpacingAfter(20);
            document.add(paragraph);

            // Table setup: 8 columns
            PdfPTable table = new PdfPTable(8);
            table.setWidthPercentage(100f);
            table.setWidths(new float[] {1.5f, 2.5f, 3.0f, 2.2f, 2.2f, 2.0f, 2.0f, 1.8f});
            table.setSpacingBefore(10);

            // Header cells style
            Font fontHeader = FontFactory.getFont(FontFactory.HELVETICA_BOLD);
            fontHeader.setSize(10);
            fontHeader.setColor(Color.WHITE);

            String[] headers = {"Emp ID", "Full Name", "Email Address", "Department", "Designation", "Joining Date", "Status", "Salary"};
            for (String colHeader : headers) {
                PdfPCell cell = new PdfPCell(new Phrase(colHeader, fontHeader));
                cell.setBackgroundColor(new Color(0, 51, 102));
                cell.setPadding(6);
                cell.setHorizontalAlignment(PdfPCell.ALIGN_CENTER);
                table.addCell(cell);
            }

            // Data Font
            Font fontData = FontFactory.getFont(FontFactory.HELVETICA);
            fontData.setSize(9);

            for (EmployeeDto emp : employees) {
                PdfPCell cell;
                
                cell = new PdfPCell(new Phrase(emp.getEmployeeId(), fontData));
                cell.setPadding(5);
                cell.setHorizontalAlignment(PdfPCell.ALIGN_CENTER);
                table.addCell(cell);

                cell = new PdfPCell(new Phrase(emp.getFullName(), fontData));
                cell.setPadding(5);
                table.addCell(cell);

                cell = new PdfPCell(new Phrase(emp.getEmail(), fontData));
                cell.setPadding(5);
                table.addCell(cell);

                cell = new PdfPCell(new Phrase(emp.getDepartmentName() != null ? emp.getDepartmentName() : "N/A", fontData));
                cell.setPadding(5);
                table.addCell(cell);

                cell = new PdfPCell(new Phrase(emp.getDesignationName() != null ? emp.getDesignationName() : "N/A", fontData));
                cell.setPadding(5);
                table.addCell(cell);

                cell = new PdfPCell(new Phrase(emp.getDateOfJoining() != null ? emp.getDateOfJoining().toString() : "N/A", fontData));
                cell.setPadding(5);
                cell.setHorizontalAlignment(PdfPCell.ALIGN_CENTER);
                table.addCell(cell);

                cell = new PdfPCell(new Phrase(emp.getEmploymentStatus() != null ? emp.getEmploymentStatus().toString() : "N/A", fontData));
                cell.setPadding(5);
                cell.setHorizontalAlignment(PdfPCell.ALIGN_CENTER);
                table.addCell(cell);

                double net = 0.0;
                if (emp.getSalary() != null && emp.getSalary().getNetSalary() != null) {
                    net = emp.getSalary().getNetSalary();
                }
                cell = new PdfPCell(new Phrase(String.format("$%,.2f", net), fontData));
                cell.setPadding(5);
                cell.setHorizontalAlignment(PdfPCell.ALIGN_RIGHT);
                table.addCell(cell);
            }

            document.add(table);
            document.close();
        } catch (DocumentException ex) {
            ex.printStackTrace();
        }

        return new ByteArrayInputStream(out.toByteArray());
    }
}
