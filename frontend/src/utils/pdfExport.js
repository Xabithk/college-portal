import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import toast from 'react-hot-toast';

export const exportElementToPDF = async (elementId, filename = 'document.pdf') => {
  // Sanitize filename to remove invalid characters
  filename = filename.replace(/[\\/:*?"<>|]/g, '_');

  const element = document.getElementById(elementId);
  if (!element) {
    console.error(`Element #${elementId} not found`);
    toast.error('Could not find content to export');
    return;
  }
  try {
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
      onclone: (doc) => {
        // Make sure QR/any canvas rendered elements are captured properly
        doc.querySelectorAll('svg').forEach((svg) => {
          try {
            const rect = svg.getBoundingClientRect();
            if (rect.width && rect.height) {
              const img = doc.createElement('img');
              const xml = new XMLSerializer().serializeToString(svg);
              img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
              img.style.cssText = svg.getAttribute('style') || '';
              img.width = rect.width;
              img.height = rect.height;
              svg.parentNode?.replaceChild(img, svg);
            }
          } catch (e) {
            // Ignore per-element failures
          }
        });
      },
    });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgWidth = 210;
    const pageHeight = 295;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }
    pdf.save(filename);
    toast.success('PDF downloaded successfully');
  } catch (err) {
    console.error("PDF generation failed", err);
    toast.error('Failed to generate PDF');
  }
};

// Generate a professional student ID card PDF using jsPDF directly.
// This avoids html2canvas issues with CSS gradient backgrounds.
export const generateIDCardPDF = (studentData, qrDataUrl = null) => {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [85.6, 54] }); // CR80 card size
  const W = 85.6;
  const H = 54;

  // Background - dark navy
  doc.setFillColor(10, 22, 40); // #0a1628
  doc.rect(0, 0, W, H, 'F');

  // Emerald top band
  doc.setFillColor(13, 107, 79); // #0d6b4f
  doc.rect(0, 0, W, 8, 'F');

  // Gold accent stripe
  doc.setFillColor(201, 162, 39); // #c9a227
  doc.rect(0, 8, W, 1.2, 'F');

  // Decorative circle (subtle)
  doc.setFillColor(13, 107, 79);
  doc.circle(W - 8, H - 8, 14, 'F');
  doc.setFillColor(10, 22, 40);
  doc.circle(W - 8, H - 8, 11, 'F');

  // College Name
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('AKMM ISLAMIC COLLEGE', 5, 5.5);

  // Student ID Card label
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(201, 162, 39);
  doc.text('STUDENT IDENTITY CARD', 5, 11);

  // Photo placeholder
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(5, 16, 16, 20, 1.5, 1.5, 'F');
  doc.setTextColor(13, 107, 79);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(studentData?.full_name?.[0] || 'S', 13, 29, { align: 'center' });

  // Details
  const name = studentData?.full_name || 'Student';
  const roll = studentData?.roll_no || 'N/A';
  const dept = studentData?.department || 'N/A';
  const sem = studentData?.semester || 'N/A';
  const batch = studentData?.batch || 'N/A';

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text(name, 24, 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(167, 243, 208); // emerald-200
  doc.text(`Roll No: ${roll}`, 24, 21);
  doc.text(`Department: ${dept}`, 24, 25);
  doc.text(`Semester: ${sem}`, 24, 29);
  doc.text(`Batch: ${batch}`, 24, 33);

  // More details
  doc.setTextColor(200, 210, 220);
  doc.text(`Validity: ${new Date().getFullYear()}-${new Date().getFullYear() + 1}`, 5, 40);
  doc.text(`Issued: ${new Date().toLocaleDateString()}`, 5, 44);

  // Signature
  doc.setTextColor(201, 162, 39);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6);
  doc.text('PRINCIPAL SIGNATURE', 5, 51);
  doc.setDrawColor(201, 162, 39);
  doc.setLineWidth(0.3);
  doc.line(5, 49, 30, 49);

  // QR Code
  if (qrDataUrl) {
    try {
      doc.addImage(qrDataUrl, 'PNG', W - 22, 12, 16, 16);
    } catch (e) {
      // QR image failed - skip
    }
  }

  // Save
  const safeRoll = (roll || 'Student').replace(/[\\/:*?"<>|]/g, '_').replace(/\s+/g, '_');
  doc.save(`ID_Card_${safeRoll}.pdf`);
};

export const generateSimpleReceiptPDF = (feeData, studentData) => {
  const doc = new jsPDF();
  doc.setFontSize(20);
  doc.setTextColor(13, 107, 79); // AKMM Green
  doc.text('AKMM ISLAMIC COLLEGE', 105, 20, { align: 'center' });
  doc.setFontSize(12);
  doc.setTextColor(100);
  doc.text('Official Fee Payment Receipt', 105, 28, { align: 'center' });

  doc.setLineWidth(0.5);
  doc.setDrawColor(201, 162, 39); // AKMM Gold
  doc.line(20, 32, 190, 32);

  doc.setFontSize(10);
  doc.setTextColor(0);
  doc.text(`Receipt No: ${feeData.receipt_no}`, 20, 42);
  doc.text(`Date: ${new Date().toLocaleDateString()}`, 140, 42);

  doc.text(`Student Name: ${studentData?.full_name || 'N/A'}`, 20, 52);
  doc.text(`Roll Number: ${studentData?.roll_no || 'N/A'}`, 140, 52);
  doc.text(`Department: ${studentData?.department || 'N/A'}`, 20, 60);

  doc.line(20, 68, 190, 68);

  doc.setFontSize(11);
  doc.text('Fee Title', 20, 78);
  doc.text('Amount', 100, 78);
  doc.text('Paid', 140, 78);
  doc.text('Status', 170, 78);

  doc.line(20, 82, 190, 82);

  doc.text(feeData.title, 20, 92);
  doc.text(`₹${feeData.amount}`, 100, 92);
  doc.text(`₹${feeData.paid_amount}`, 140, 92);
  doc.text(feeData.status, 170, 92);

  doc.line(20, 100, 190, 100);

  doc.setFontSize(10);
  doc.setTextColor(120);
  doc.text('Thank you for your payment. May Allah bless your seeking of knowledge.', 105, 120, { align: 'center' });

  // Use student name in the filename for easy identification
  const studentName = studentData?.full_name
    ? studentData.full_name.replace(/[\\/:*?"<>|]/g, '_').replace(/\s+/g, '_')
    : 'Student';
  doc.save(`Receipt_${studentName}_${feeData.receipt_no}.pdf`);
};
