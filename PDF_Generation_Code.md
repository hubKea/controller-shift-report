# PDF Generation Code for Controller Shift Report

This document contains the complete PDF generation code from the Controller Shift application. The code uses jsPDF library to create professional PDF reports.

## Dependencies

The PDF generation requires the following JavaScript libraries:
- **jsPDF**: Main PDF generation library
- **jsPDF AutoTable**: For creating tables in PDFs

Include these in your HTML:
```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.31/jspdf.plugin.autotable.min.js"></script>
```

## Complete PDFService Class

```javascript
// PDF generation service
class PDFService {
  constructor() {
    this.logoDataUrl = 'ThinkersAfrica_Logo.jpeg';
  }

  // load logo once, convert to base64 and store
  async setLogo(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "Anonymous";
      img.src = url;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);
        this.logoDataUrl = canvas.toDataURL("image/jpeg");
        resolve(this.logoDataUrl);
      };
      img.onerror = reject;
    });
  }

  // Helper function to add clean section headers
  addCleanSectionHeader(doc, title, y, margin, pageWidth) {
    // Clean section title with underline
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text(title, margin, y);
    
    // Clean underline
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(1);
    doc.line(margin, y + 3, pageWidth - margin, y + 3);
  }

  addCleanSubsectionHeader(doc, title, y, margin) {
    // Clean subsection title
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text(title, margin, y);
    
    // Small underline
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.5);
    doc.line(margin, y + 2, margin + doc.getTextWidth(title), y + 2);
  }

  checkPageBreak(doc, y, pageHeight, margin, requiredSpace = 50) {
    // Check if we need a new page and return updated y position
    if (y > pageHeight - requiredSpace) {
      doc.addPage();
      return 50; // Reset y position for new page
    }
    return y;
  }

  async generatePDF(formData) {
    console.log('PDF Generation started with data:', formData);
    console.log('Using NEW PDF generation with professional margins and dynamic positioning');
    
    try {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ unit: "pt", format: "a4" });
      
      // Professional corporate margins
      const pageWidth = doc.internal.pageSize.width;
      const pageHeight = doc.internal.pageSize.height;
      const margin = 45; // Professional 45pt margins on all sides
      const lineHeight = 14;
      const footerHeight = 40; // Space reserved for footer
      const contentWidth = pageWidth - (margin * 2);
      let y = margin; // Start from top margin
      
      console.log('PDF Layout:', { pageWidth, pageHeight, margin, contentWidth, footerHeight });

      // === PROFESSIONAL BLACK & WHITE HEADER ===
      const logoSize = 45;
      const logoX = margin;
      const logoY = margin;
      
      if (this.logoDataUrl) {
        doc.addImage(this.logoDataUrl, "JPEG", logoX, logoY, logoSize, logoSize);
      } else {
        // Placeholder logo
        doc.setFillColor(240, 240, 240);
        doc.rect(logoX, logoY, logoSize, logoSize, 'F');
        doc.setFillColor(0, 0, 0);
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);
        doc.text("LOGO", logoX + logoSize/2, logoY + logoSize/2 + 3, { align: "center" });
      }
      
      // Company name and title on top right
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(16);
      doc.setFont("helvetica", "bold");
      doc.text("Thinkers Afrika (Pty) Ltd", pageWidth - margin, logoY + 15, { align: "right" });
      
      doc.setFontSize(12);
      doc.setFont("helvetica", "normal");
      doc.text("Controller Shift Report", pageWidth - margin, logoY + 30, { align: "right" });
      
      // Report date and time
      const currentDate = new Date().toLocaleDateString('en-ZA');
      const currentTime = new Date().toLocaleTimeString('en-ZA');
      doc.setFontSize(9);
      doc.text(`Generated: ${currentDate} at ${currentTime}`, pageWidth - margin, logoY + 45, { align: "right" });
      
      // Clean black line separator
      doc.setDrawColor(0, 0, 0);
      doc.setLineWidth(1);
      doc.line(margin, logoY + logoSize + 15, pageWidth - margin, logoY + logoSize + 15);
      
      y = logoY + logoSize + 35;

      // === REPORT INFORMATION SECTION ===
      this.addCleanSectionHeader(doc, "REPORT INFORMATION", y, margin, pageWidth);
      y += 25;
      
      // Basic info table
      const basicInfo = [
        ['Report Date', formData.reportDate || 'Not specified'],
        ['Shift Type', formData.shiftType || 'Not specified'],
        ['Controller 1', formData.controller1 || 'Not specified'],
        ['Controller 2', formData.controller2 || 'Not specified']
      ];
      
      doc.autoTable({
        startY: y,
        body: basicInfo,
        theme: 'grid',
        styles: { 
          fontSize: 10, 
          cellPadding: 6,
          halign: 'left',
          font: 'helvetica'
        },
        headStyles: {
          fillColor: [240, 240, 240],
          textColor: [0, 0, 0],
          fontStyle: 'bold'
        },
        margin: { left: margin, right: margin }
      });
      y = doc.autoTable.previous.finalY + 20;

      // === OPERATIONAL SUMMARY ===
      this.addCleanSectionHeader(doc, "OPERATIONAL SUMMARY", y, margin, pageWidth);
      y += 25;
      
      const operationalData = [
        ['Loading Point', formData.startingDestination || 'Not specified'],
        ['Offloading Point', formData.endingDestination || 'Not specified'],
        ['Total Trucks Scheduled', formData.totalTrucks || '0'],
        ['Pending Deliveries', formData.pendingDeliveries || '0'],
        ['Total Loads Dispatched', formData.totalLoads || '0'],
        ['Loads Delivered', formData.loadsDelivered || '0'],
        ['Shift Performance', formData.shiftPerformance || 'Not specified']
      ];
      
      doc.autoTable({
        startY: y,
        body: operationalData,
        theme: 'grid',
        styles: { 
          fontSize: 10, 
          cellPadding: 6,
          halign: 'left',
          font: 'helvetica'
        },
        headStyles: {
          fillColor: [240, 240, 240],
          textColor: [0, 0, 0],
          fontStyle: 'bold'
        },
        margin: { left: margin, right: margin }
      });
      y = doc.autoTable.previous.finalY + 20;

      // === KEY HIGHLIGHTS ===
      this.addCleanSectionHeader(doc, "KEY HIGHLIGHTS & OBSERVATIONS", y, margin, pageWidth);
      y += 25;
      
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(0, 0, 0);
      
      const highlights = formData.keyHighlights || 'No highlights provided.';
      const highlightLines = doc.splitTextToSize(highlights, contentWidth);
      
      doc.text(highlightLines, margin, y);
      y += highlightLines.length * lineHeight + 20;

      // === TRUCK UPDATES & LOGISTICS FLOW ===
      this.addCleanSectionHeader(doc, "TRUCK UPDATES & LOGISTICS FLOW", y, margin, pageWidth);
      y += 25;
      
      if (formData.truckUpdates && formData.truckUpdates.length > 0) {
        formData.truckUpdates.forEach((update, index) => {
          // Check if we need a new page
          if (y > pageHeight - footerHeight - 50) {
            doc.addPage();
            y = margin;
          }
          
          // Simple bullet point
          doc.setFontSize(10);
          doc.setFont('helvetica', 'normal');
          doc.setTextColor(0, 0, 0);
          doc.text('•', margin, y);
          
          // Update text
          const updateLines = doc.splitTextToSize(update, contentWidth - 15);
          doc.text(updateLines, margin + 12, y);
          y += updateLines.length * lineHeight + 6;
        });
      } else {
        doc.setFontSize(10);
        doc.setFont('helvetica', 'italic');
        doc.setTextColor(100, 100, 100);
        doc.text('No truck updates provided.', margin, y);
        y += lineHeight + 10;
      }
      y += 15;

      // === INCIDENTS & ISSUES ===
      this.addCleanSectionHeader(doc, "INCIDENTS & ISSUES", y, margin, pageWidth);
      y += 25;
      
      // Breakdowns
      if (formData.breakdowns && formData.breakdowns.length > 0) {
        if (y > pageHeight - footerHeight - 100) {
          doc.addPage();
          y = margin;
        }
        
        this.addCleanSubsectionHeader(doc, "Breakdowns Reported", y, margin);
        y += 15;
        
        const breakdownData = formData.breakdowns.map(b => [
          b.truckRegNo || 'N/A',
          b.timeReported || 'N/A', 
          b.issue || 'N/A',
          b.status || 'N/A'
        ]);
        
        doc.autoTable({
          startY: y,
          head: [['Truck Reg No.', 'Time Reported', 'Issue', 'Status/Resolution']],
          body: breakdownData,
          theme: 'grid',
          styles: { 
            fontSize: 9, 
            cellPadding: 4,
            halign: 'left',
            font: 'helvetica'
          },
          headStyles: {
            fillColor: [240, 240, 240],
            textColor: [0, 0, 0],
            fontStyle: 'bold'
          },
          margin: { left: margin, right: margin }
        });
        y = doc.autoTable.previous.finalY + 15;
      }
      
      // Phone Calls
      if (formData.phoneCalls && formData.phoneCalls.length > 0) {
        if (y > pageHeight - footerHeight - 100) {
          doc.addPage();
          y = margin;
        }
        
        this.addCleanSubsectionHeader(doc, "Phone Calls - Non-Adherence", y, margin);
        y += 15;
        
        const phoneCallData = formData.phoneCalls.map(p => [
          p.driverTruckRegNo || 'N/A',
          p.ruleViolated || 'N/A',
          p.timeOfCall || 'N/A',
          p.summary || 'N/A'
        ]);
        
        doc.autoTable({
          startY: y,
          head: [['Driver/Truck Reg No.', 'Rule Violated', 'Time of Call', 'Summary']],
          body: phoneCallData,
          theme: 'grid',
          styles: { 
            fontSize: 9, 
            cellPadding: 4,
            halign: 'left',
            font: 'helvetica'
          },
          headStyles: {
            fillColor: [240, 240, 240],
            textColor: [0, 0, 0],
            fontStyle: 'bold'
          },
          margin: { left: margin, right: margin }
        });
        y = doc.autoTable.previous.finalY + 15;
      }
      
      // Investigations
      if (formData.investigations && formData.investigations.length > 0) {
        if (y > pageHeight - footerHeight - 100) {
          doc.addPage();
          y = margin;
        }
        
        this.addCleanSubsectionHeader(doc, "Investigation Findings", y, margin);
        y += 15;
        
        const investigationData = formData.investigations.map(i => [
          i.truckRegNo || 'N/A',
          i.issueIdentified || 'N/A',
          i.timeLocation || 'N/A',
          i.findings || 'N/A',
          i.actionTaken || 'N/A'
        ]);
        
        doc.autoTable({
          startY: y,
          head: [['Truck Reg No.', 'Issue Identified', 'Time/Location', 'Findings', 'Action Taken']],
          body: investigationData,
          theme: 'grid',
          styles: { 
            fontSize: 9, 
            cellPadding: 4,
            halign: 'left',
            font: 'helvetica'
          },
          headStyles: {
            fillColor: [240, 240, 240],
            textColor: [0, 0, 0],
            fontStyle: 'bold'
          },
          margin: { left: margin, right: margin }
        });
        y = doc.autoTable.previous.finalY + 15;
      }

      // Communication Log
      if (formData.communicationLog && formData.communicationLog.length > 0) {
        if (y > pageHeight - footerHeight - 100) {
          doc.addPage();
          y = margin;
        }
        
        this.addCleanSubsectionHeader(doc, "Communication Log", y, margin);
        y += 15;
        
        const communicationData = formData.communicationLog.map(c => [
          c.time || 'N/A',
          c.recipient || 'N/A',
          c.subject || 'N/A'
        ]);
        
        doc.autoTable({
          startY: y,
          head: [['Time', 'Recipient', 'Subject/Purpose']],
          body: communicationData,
          theme: 'grid',
          styles: { 
            fontSize: 9, 
            cellPadding: 4,
            halign: 'left',
            font: 'helvetica'
          },
          headStyles: {
            fillColor: [240, 240, 240],
            textColor: [0, 0, 0],
            fontStyle: 'bold'
          },
          margin: { left: margin, right: margin }
        });
        y = doc.autoTable.previous.finalY + 15;
      }

      // === DYNAMIC PAGE BREAK FOR HANDOVER & DECLARATION ===
      // Calculate space needed for the entire declaration section
      const declarationContent = this.calculateDeclarationSpace(formData, contentWidth, lineHeight);
      const requiredSpace = declarationContent.totalHeight + 30; // 30pt buffer
      
      console.log('Declaration space calculation:', {
        currentY: y,
        requiredSpace: requiredSpace,
        availableSpace: pageHeight - footerHeight - y,
        needsNewPage: y + requiredSpace > pageHeight - footerHeight
      });
      
      // Check if we need a new page for the declaration section
      if (y + requiredSpace > pageHeight - footerHeight) {
        console.log('Adding new page for declaration section');
        doc.addPage();
        y = margin;
      } else {
        console.log('Sufficient space for declaration section on current page');
      }

      // === HANDOVER & DECLARATION ===
      this.addCleanSectionHeader(doc, "HANDOVER & DECLARATION", y, margin, pageWidth);
      y += 25;
      
      // Handover information
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(0, 0, 0);
      doc.text('Outstanding Issues / Follow-ups:', margin, y);
      y += lineHeight + 5;
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      const outstandingIssues = formData.outstandingIssues || 'None';
      const outstandingLines = doc.splitTextToSize(outstandingIssues, contentWidth);
      doc.text(outstandingLines, margin, y);
      y += outstandingLines.length * lineHeight + 15;
      
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text('Key Information for Incoming Shift:', margin, y);
      y += lineHeight + 5;
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      const incomingInfo = formData.incomingInfo || 'None';
      const incomingLines = doc.splitTextToSize(incomingInfo, contentWidth);
      doc.text(incomingLines, margin, y);
      y += incomingLines.length * lineHeight + 20;

      // Controller Declaration
      this.addCleanSubsectionHeader(doc, "Controller Declaration", y, margin);
      y += 15;
      
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      const declarationText = 'We certify that the information contained in this shift report is accurate and complete to the best of our knowledge.';
      const declarationLines = doc.splitTextToSize(declarationText, contentWidth);
      doc.text(declarationLines, margin, y);
      y += declarationLines.length * lineHeight + 15;
      
      // Reviewers with signature lines
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text('Reviewed and approved by:', margin, y);
      y += lineHeight + 10;
      
      // Primary reviewer
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text('Primary Reviewer:', margin, y);
      doc.text(formData.reviewer1 || 'Not specified', margin + 90, y);
      // Signature line
      doc.setDrawColor(0, 0, 0);
      doc.setLineWidth(0.5);
      doc.line(margin + 90, y + 12, margin + 280, y + 12);
      y += 25;
      
      // Secondary reviewer
      doc.text('Secondary Reviewer:', margin, y);
      doc.text(formData.reviewer2 || 'Not specified', margin + 90, y);
      // Signature line
      doc.line(margin + 90, y + 12, margin + 280, y + 12);
      y += 30;

      // === PROFESSIONAL FOOTER ===
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        
        // Thin black line above footer
        doc.setDrawColor(0, 0, 0);
        doc.setLineWidth(0.5);
        doc.line(margin, pageHeight - footerHeight, pageWidth - margin, pageHeight - footerHeight);
        
        // Company name on left
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(0, 0, 0);
        doc.text('Thinkers Afrika (Pty) Ltd', margin, pageHeight - 20);
        
        // Page number on right
        doc.text(
          `Page ${i} of ${pageCount}`,
          pageWidth - margin,
          pageHeight - 20,
          { align: "right" }
        );
      }

      // Generate filename based on report name format: Name_Report_Date_Shift
      const reportName = formData.name || 'Controller_Shift_Report';
      const date = formData.reportDate || new Date().toISOString().slice(0,10);
      const shift = formData.shiftType ? formData.shiftType.replace(' Shift', '').replace(' (06:00 - 18:00)', '').replace(' (18:00 - 06:00)', '') : 'Unknown';
      const filename = `${reportName}_${date}_${shift}.pdf`;
      
      console.log('Saving PDF with filename:', filename);
      doc.save(filename);
      console.log('PDF generated successfully!');
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      throw error;
    }
  }

  // Helper function to calculate space needed for declaration section
  calculateDeclarationSpace(formData, contentWidth, lineHeight) {
    let totalHeight = 0;
    
    // Section header
    totalHeight += 25;
    
    // Outstanding issues
    totalHeight += 15; // "Outstanding Issues / Follow-ups:" label
    totalHeight += 5; // spacing
    const outstandingIssues = formData.outstandingIssues || 'None';
    const outstandingLines = Math.ceil(outstandingIssues.length / (contentWidth / 6)); // rough estimate
    totalHeight += outstandingLines * lineHeight + 15;
    
    // Incoming info
    totalHeight += 15; // "Key Information for Incoming Shift:" label
    totalHeight += 5; // spacing
    const incomingInfo = formData.incomingInfo || 'None';
    const incomingLines = Math.ceil(incomingInfo.length / (contentWidth / 6)); // rough estimate
    totalHeight += incomingLines * lineHeight + 20;
    
    // Controller Declaration
    totalHeight += 15; // subsection header
    totalHeight += 15; // declaration text
    const declarationText = 'We certify that the information contained in this shift report is accurate and complete to the best of our knowledge.';
    const declarationLines = Math.ceil(declarationText.length / (contentWidth / 6));
    totalHeight += declarationLines * lineHeight + 15;
    
    // Reviewers section
    totalHeight += 15; // "Reviewed and approved by:" label
    totalHeight += 8; // spacing
    totalHeight += 20; // Primary reviewer
    totalHeight += 20; // Secondary reviewer
    totalHeight += 25; // final spacing
    
    return { totalHeight };
  }
}
```

## Usage Example

```javascript
// Create an instance of the PDF service
const pdfService = new PDFService();

// Example form data structure
const formData = {
  reportDate: '2024-01-15',
  shiftType: 'Day Shift (06:00 - 18:00)',
  controller1: 'John Doe',
  controller2: 'Jane Smith',
  startingDestination: 'Loading Point A',
  endingDestination: 'Offloading Point B',
  totalTrucks: '25',
  pendingDeliveries: '3',
  totalLoads: '22',
  loadsDelivered: '19',
  shiftPerformance: 'Good',
  keyHighlights: 'All deliveries completed on time. No major issues reported.',
  truckUpdates: [
    'Truck ABC123 arrived at loading point at 08:30',
    'Truck XYZ789 completed delivery at 14:45'
  ],
  breakdowns: [
    {
      truckRegNo: 'DEF456',
      timeReported: '10:30',
      issue: 'Engine overheating',
      status: 'Resolved - coolant replaced'
    }
  ],
  phoneCalls: [
    {
      driverTruckRegNo: 'GHI789',
      ruleViolated: 'Speeding',
      timeOfCall: '12:15',
      summary: 'Driver warned about speed limit violations'
    }
  ],
  investigations: [
    {
      truckRegNo: 'JKL012',
      issueIdentified: 'Route deviation',
      timeLocation: '14:00 at Route 45',
      findings: 'Driver took unauthorized shortcut',
      actionTaken: 'Route correction and warning issued'
    }
  ],
  communicationLog: [
    {
      time: '09:00',
      recipient: 'Dispatch Manager',
      subject: 'Daily briefing'
    }
  ],
  outstandingIssues: 'Follow up on DEF456 maintenance',
  incomingInfo: 'Weather conditions may affect delivery times',
  reviewer1: 'manager@company.com',
  reviewer2: 'supervisor@company.com',
  name: 'Controller_Shift_Report'
};

// Generate the PDF
pdfService.generatePDF(formData);
```

## Key Features

1. **Professional Layout**: Clean, corporate-style PDF with proper margins and typography
2. **Dynamic Content**: Handles variable amounts of data in each section
3. **Page Breaks**: Automatically handles page breaks to prevent content cutoff
4. **Logo Support**: Includes company logo in the header
5. **Tables**: Uses jsPDF AutoTable for professional table formatting
6. **Footer**: Includes page numbers and company information
7. **Filename Generation**: Creates descriptive filenames based on report data

## Data Structure Requirements

The `formData` object should contain the following properties:
- `reportDate`: Date of the report
- `shiftType`: Type of shift (Day/Night)
- `controller1`, `controller2`: Controller names
- `startingDestination`, `endingDestination`: Loading/offloading points
- `totalTrucks`, `pendingDeliveries`, `totalLoads`, `loadsDelivered`: Operational metrics
- `shiftPerformance`: Performance rating
- `keyHighlights`: Text description of key highlights
- `truckUpdates`: Array of truck update strings
- `breakdowns`: Array of breakdown objects with truckRegNo, timeReported, issue, status
- `phoneCalls`: Array of phone call objects
- `investigations`: Array of investigation objects
- `communicationLog`: Array of communication log objects
- `outstandingIssues`, `incomingInfo`: Handover information
- `reviewer1`, `reviewer2`: Reviewer email addresses
- `name`: Report name for filename generation

