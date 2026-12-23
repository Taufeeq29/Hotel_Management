const PDFDocument = require('pdfkit');

const generateInvoicePDF = (invoice, hotelSettings, res) => {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename=Invoice-${invoice.invoiceNumber}.pdf`
  );

  doc.pipe(res);

  // Header
  doc
    .fillColor('#0F172A')
    .fontSize(22)
    .font('Helvetica-Bold')
    .text(hotelSettings?.hotelName || 'Barveen Rooms and Hotels', 50, 50);

  doc
    .fontSize(10)
    .font('Helvetica')
    .fillColor('#475569')
    .text(hotelSettings?.address || '100 Royal Boulevard, Downtown District', 50, 78)
    .text(`Phone: ${hotelSettings?.phone || '+1 (555) 234-5678'} | Email: ${hotelSettings?.email || 'concierge@grandaurelia.com'}`, 50, 92);

  // Invoice Title
  doc
    .fillColor('#B45309')
    .fontSize(20)
    .font('Helvetica-Bold')
    .text('INVOICE', 400, 50, { align: 'right' });

  doc
    .fillColor('#0F172A')
    .fontSize(10)
    .font('Helvetica')
    .text(`Invoice #: ${invoice.invoiceNumber}`, 400, 78, { align: 'right' })
    .text(`Date: ${new Date(invoice.createdAt).toLocaleDateString()}`, 400, 92, { align: 'right' })
    .text(`Status: ${invoice.status.toUpperCase()}`, 400, 106, { align: 'right' });

  doc.moveTo(50, 130).lineTo(545, 130).strokeColor('#CBD5E1').stroke();

  // Customer & Booking Info
  const customer = invoice.customer || {};
  const booking = invoice.booking || {};
  const room = booking.room || {};

  doc
    .fontSize(11)
    .font('Helvetica-Bold')
    .fillColor('#0F172A')
    .text('Billed To:', 50, 145);

  doc
    .fontSize(10)
    .font('Helvetica')
    .fillColor('#334155')
    .text(customer.name || 'Guest', 50, 162)
    .text(customer.email || '', 50, 176)
    .text(customer.phone || '', 50, 190)
    .text(customer.address || '', 50, 204);

  doc
    .fontSize(11)
    .font('Helvetica-Bold')
    .fillColor('#0F172A')
    .text('Reservation Details:', 330, 145);

  doc
    .fontSize(10)
    .font('Helvetica')
    .fillColor('#334155')
    .text(`Booking ID: ${booking.bookingId || 'N/A'}`, 330, 162)
    .text(`Room: ${room.roomNumber || 'N/A'} (${booking.roomCategory || ''})`, 330, 176)
    .text(`Check-In: ${booking.checkInDate ? new Date(booking.checkInDate).toLocaleDateString() : 'N/A'}`, 330, 190)
    .text(`Check-Out: ${booking.checkOutDate ? new Date(booking.checkOutDate).toLocaleDateString() : 'N/A'}`, 330, 204);

  // Table Header
  const tableTop = 250;
  doc
    .rect(50, tableTop, 495, 25)
    .fill('#0F172A');

  doc
    .fillColor('#FFFFFF')
    .fontSize(10)
    .font('Helvetica-Bold')
    .text('Description', 60, tableTop + 8)
    .text('Details', 260, tableTop + 8)
    .text('Amount', 460, tableTop + 8, { align: 'right', width: 75 });

  // Table Rows
  let y = tableTop + 35;
  const addRow = (desc, detail, amount) => {
    doc
      .fillColor('#1E293B')
      .font('Helvetica')
      .fontSize(10)
      .text(desc, 60, y)
      .text(detail, 260, y)
      .text(`$${Number(amount).toFixed(2)}`, 460, y, { align: 'right', width: 75 });
    y += 22;
    doc.moveTo(50, y - 5).lineTo(545, y - 5).strokeColor('#E2E8F0').stroke();
  };

  addRow('Room Charges', `${invoice.nights} Night(s)`, invoice.roomCharges);
  if (invoice.additionalCharges > 0) {
    addRow('Additional Charges', 'Room service / Extras', invoice.additionalCharges);
  }
  addRow('Taxes & Fees', 'Applicable hotel tax', invoice.taxAmount);
  if (invoice.discountAmount > 0) {
    addRow('Discount', 'Authorized discount', -invoice.discountAmount);
  }

  // Totals
  y += 15;
  doc
    .font('Helvetica-Bold')
    .fontSize(11)
    .fillColor('#0F172A')
    .text('Total Amount:', 340, y)
    .text(`$${Number(invoice.totalAmount).toFixed(2)}`, 460, y, { align: 'right', width: 75 });

  y += 20;
  doc
    .font('Helvetica')
    .fontSize(10)
    .fillColor('#16A34A')
    .text('Amount Paid:', 340, y)
    .text(`$${Number(invoice.paidAmount).toFixed(2)}`, 460, y, { align: 'right', width: 75 });

  y += 20;
  const balance = Math.max(0, invoice.totalAmount - invoice.paidAmount);
  doc
    .font('Helvetica-Bold')
    .fontSize(11)
    .fillColor(balance > 0 ? '#DC2626' : '#0F172A')
    .text('Balance Due:', 340, y)
    .text(`$${balance.toFixed(2)}`, 460, y, { align: 'right', width: 75 });

  // Footer
  doc
    .fontSize(9)
    .font('Helvetica')
    .fillColor('#64748B')
    .text(
      'Thank you for choosing Barveen Rooms and Hotels. We look forward to welcoming you again.',
      50,
      740,
      { align: 'center', width: 495 }
    );

  doc.end();
};

module.exports = { generateInvoicePDF };
