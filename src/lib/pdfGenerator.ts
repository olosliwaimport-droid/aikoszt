'use client';

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Estimate, LineItem, UserProfile } from './types';
import { format } from 'date-fns';

// Helper to fetch and convert image to base64
const toBase64 = async (url: string) => {
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error('Error converting image to base64:', error);
    return ''; // Return empty string on error
  }
};

export const generateEstimatePDF = async (
  estimate: Estimate,
  lineItems: LineItem[],
  userProfile?: UserProfile | null
) => {
  const doc = new jsPDF();
  const pageHeight = doc.internal.pageSize.height;
  let y = 15;

  // 1. Header with Logo and Title
  if (userProfile?.companyLogoUrl) {
    try {
      const logoData = await toBase64(userProfile.companyLogoUrl);
      if (logoData) {
        doc.addImage(logoData, 'PNG', 15, 10, 30, 15); // Adjust dimensions as needed
      }
    } catch (e) {
      console.error("Could not add company logo to PDF", e);
    }
  }

  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('Cost Estimate', doc.internal.pageSize.width - 15, 20, { align: 'right' });

  // 2. Estimate Details
  y = 40;
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Estimate Name:', 15, y);
  doc.setFont('helvetica', 'normal');
  doc.text(estimate.name, 50, y);

  doc.setFont('helvetica', 'bold');
  doc.text('Company:', doc.internal.pageSize.width - 80, y);
  doc.setFont('helvetica', 'normal');
  doc.text(userProfile?.companyName || '', doc.internal.pageSize.width - 15, y, { align: 'right'});
  
  y += 7;
  doc.setFont('helvetica', 'bold');
  doc.text('Date:', 15, y);
  doc.setFont('helvetica', 'normal');
  doc.text(format(new Date(), 'MMMM d, yyyy'), 50, y);
  
  doc.setFont('helvetica', 'bold');
  doc.text('Total Value:', doc.internal.pageSize.width - 80, y);
  doc.setFont('helvetica', 'normal');
  doc.text(new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(estimate.totalValue), doc.internal.pageSize.width - 15, y, { align: 'right'});
  
  y += 15;

  // 3. Line Items Table
  const head = [['Lp', 'Description', 'Unit', 'Qty', 'Unit Price', 'Value']];
  const body = lineItems.map(item => [
    item.lp || '',
    item.description || '',
    item.unit || '',
    item.quantity?.toString() || '0',
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(item.unitPrice || 0),
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(item.value || 0),
  ]);

  autoTable(doc, {
    head,
    body,
    startY: y,
    theme: 'grid',
    headStyles: { fillColor: [34, 46, 60] },
    didDrawPage: (data) => {
        // Footer
        const pageCount = doc.internal.pages.length;
        doc.setFontSize(10);
        doc.text(`Page ${data.pageNumber} of ${pageCount}`, data.settings.margin.left, pageHeight - 10);
    }
  });

  y = (doc as any).lastAutoTable.finalY + 10;
  
  // 4. Attached Images Section
  const images = lineItems.filter(item => item.imageUrls && item.imageUrls.length > 0);
  if (images.length > 0) {
    if (y > pageHeight - 30) { // Check if new page is needed
      doc.addPage();
      y = 15;
    }
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Attached Photos', 15, y);
    y += 10;

    for (const item of images) {
        if (!item.imageUrls) continue;

        for (const imageUrl of item.imageUrls) {
            if (y > pageHeight - 60) { // Check space for image + description
                doc.addPage();
                y = 15;
            }
            try {
                const imageData = await toBase64(imageUrl);
                if (imageData) {
                    doc.setFontSize(10);
                    doc.setFont('helvetica', 'bold');
                    doc.text(`Photo for: ${item.description}`, 15, y);
                    y += 5;
                    doc.addImage(imageData, 'JPEG', 15, y, 80, 50); // Adjust as needed
                    y += 60; // Space for image + padding
                }
            } catch (e) {
                console.error("Could not add line item image to PDF", e);
            }
        }
    }
  }


  // 5. Save the PDF
  doc.save(`${estimate.name.replace(/\s/g, '_')}_Estimate.pdf`);
};
