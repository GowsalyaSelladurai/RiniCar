
import { jsPDF } from "jspdf";

export interface JobCardPdfDraft {
  customerEmail: string;
  customerAddress: string;
  transmission: string;
  vin: string;
  serviceAdvisor: string;
  assignedTechnician: string;
  receivedDate: string;
  expectedDelivery: string;
  inspection: Record<string, string>;
  inspectionNotes: string;
  technicianObservations: string;
  additionalWork: string;
  approvalStatus: string;
  approvalDate: string;
  approvalNotes: string;
  qualityChecks: Record<string, boolean>;
  qualityInspector: string;
  qualityRemarks: string;
  deliveryDate: string;
  deliveredBy: string;
  customerReceivedVehicle: boolean;
  customerReceivedInvoice: boolean;
  nextServiceInfo: string;
  labourRows: Array<{
    id: string;
    description: string;
    quantity: number;
    rate: number;
  }>;
  partRows: Array<{
    id: string;
    description: string;
    quantity: number;
    rate: number;
  }>;
}

export interface InvoicePdfData {
  fileName: string;
  brandName: string;
  brandTagline: string;
  brandAddress: string;
  trackingCode: string;
  date: string;
  details: Array<[string, string]>;
  complaints?: string;
  services: string[];
  parts: Array<[string, number]>;
  amounts: Array<[string, number]>;
  grandTotal: number;
  photos: Array<{ label: string; src: string }>;

  // New editable Job Card data
  jobCardDraft?: JobCardPdfDraft;
}

const money = (value: number) =>
  `${value < 0 ? "- " : ""}Rs. ${Math.abs(value).toLocaleString("en-IN")}`;

export function downloadInvoicePdf(data: InvoicePdfData) {
  const pdf = new jsPDF({ unit: "mm", format: "a4" });

  let y = 18;

  const pageBottom = 282;

  const space = (needed: number) => {
    if (y + needed > pageBottom) {
      pdf.addPage();
      y = 18;
    }
  };

  const text = (
    value: string,
    size = 10,
    bold = false
  ) => {
    if (!value || !value.trim()) return;

    pdf.setFont("helvetica", bold ? "bold" : "normal");
    pdf.setFontSize(size);

    const lines = pdf.splitTextToSize(value, 180) as string[];

    lines.forEach((line) => {
      space(size * 0.45 + 3);
      pdf.text(line, 15, y);
      y += size * 0.45 + 1.5;
    });
  };

  const heading = (value: string) => {
    y += 4;
    space(15);

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(12);
    pdf.text(value, 15, y);

    y += 3;
    pdf.setDrawColor(150);
    pdf.line(15, y, 195, y);

    y += 5;
  };

  const row = (
    label: string,
    value: string,
    bold = false
  ) => {
    space(9);

    pdf.setFont("helvetica", bold ? "bold" : "normal");
    pdf.setFontSize(bold ? 12 : 10);

    pdf.text(label, 15, y);

    const safeValue = pdf.splitTextToSize(value || "-", 85) as string[];

    pdf.text(safeValue, 195, y, { align: "right" });

    y += Math.max(7, safeValue.length * 5);
  };

  const field = (label: string, value?: string) => {
    if (value?.trim()) {
      text(`${label}: ${value}`);
    }
  };

  const yesNo = (value: boolean) => (value ? "Yes" : "No");

  pdf.setTextColor(0, 0, 0);

  // --------------------------------------------------
  // BRAND HEADER
  // --------------------------------------------------

  text(data.brandName, 18, true);
  text(data.brandTagline, 9);
  text(data.brandAddress, 9);

  y += 3;

  text(`SERVICE JOB CARD / INVOICE: ${data.trackingCode}`, 12, true);
  text(`Date: ${data.date}`);

  // --------------------------------------------------
  // VEHICLE DETAILS
  // --------------------------------------------------

  heading("Vehicle & Job Card Details");

  data.details.forEach(([label, value]) => {
    field(label, value);
  });

  field("Customer Complaints", data.complaints);

  // --------------------------------------------------
  // CUSTOMER & VEHICLE ADDITIONAL DETAILS
  // --------------------------------------------------

  const draft = data.jobCardDraft;

  if (draft) {
    heading("Additional Customer Details");

    field("Customer Email", draft.customerEmail);
    field("Customer Address", draft.customerAddress);

    heading("Additional Vehicle Details");

    field("Transmission", draft.transmission);
    field("VIN / Chassis Number", draft.vin);

    // --------------------------------------------------
    // WORKSHOP ASSIGNMENT
    // --------------------------------------------------

    heading("Workshop Assignment");

    field("Service Advisor", draft.serviceAdvisor);
    field("Assigned Technician", draft.assignedTechnician);
    field("Vehicle Received Date", draft.receivedDate);
    field("Expected Delivery Date", draft.expectedDelivery);

    // --------------------------------------------------
    // INSPECTION CHECKLIST
    // --------------------------------------------------

    heading("Vehicle Inspection Checklist");

    const inspectionEntries = Object.entries(draft.inspection || {});

    if (inspectionEntries.length > 0) {
      inspectionEntries.forEach(([item, status]) => {
        row(item, status || "Not Checked");
      });
    } else {
      text("No inspection details recorded.");
    }

    field("Inspection Notes", draft.inspectionNotes);
    field("Technician Observations", draft.technicianObservations);
    field("Additional Work Recommended", draft.additionalWork);

    // --------------------------------------------------
    // LABOUR DETAILS
    // --------------------------------------------------

    heading("Additional Labour Details");

    if (draft.labourRows?.length) {
      draft.labourRows.forEach((item) => {
        const total = item.quantity * item.rate;

        row(
          item.description || "Labour",
          `${item.quantity} x ${money(item.rate)} = ${money(total)}`
        );
      });
    } else {
      text("No additional labour entries.");
    }

    // --------------------------------------------------
    // ADDITIONAL PARTS
    // --------------------------------------------------

    heading("Additional Spare Parts & Materials");

    if (draft.partRows?.length) {
      draft.partRows.forEach((item) => {
        const total = item.quantity * item.rate;

        row(
          item.description || "Part",
          `${item.quantity} x ${money(item.rate)} = ${money(total)}`
        );
      });
    } else {
      text("No additional spare part entries.");
    }

    // --------------------------------------------------
    // CUSTOMER APPROVAL
    // --------------------------------------------------

    heading("Customer Approval");

    field("Approval Status", draft.approvalStatus);
    field("Approval Date", draft.approvalDate);
    field("Approval Notes", draft.approvalNotes);

    // --------------------------------------------------
    // QUALITY CHECK
    // --------------------------------------------------

    heading("Final Quality Check");

    const qualityEntries = Object.entries(draft.qualityChecks || {});

    if (qualityEntries.length > 0) {
      qualityEntries.forEach(([item, checked]) => {
        row(item, checked ? "Completed" : "Pending");
      });
    } else {
      text("No quality check details recorded.");
    }

    field("Quality Inspector", draft.qualityInspector);
    field("Quality Remarks", draft.qualityRemarks);

    // --------------------------------------------------
    // VEHICLE DELIVERY
    // --------------------------------------------------

    heading("Vehicle Delivery Details");

    field("Delivery Date", draft.deliveryDate);
    field("Delivered By", draft.deliveredBy);

    row(
      "Customer Received Vehicle",
      yesNo(draft.customerReceivedVehicle)
    );

    row(
      "Customer Received Invoice",
      yesNo(draft.customerReceivedInvoice)
    );

    field("Next Recommended Service", draft.nextServiceInfo);
  }

  // --------------------------------------------------
  // EXISTING SERVICES
  // --------------------------------------------------

  heading("Services Done");

  if (data.services.length > 0) {
    data.services.forEach((service) => {
      text(`- ${service}`);
    });
  } else {
    text("No services recorded.");
  }

  // --------------------------------------------------
  // EXISTING SPARE PARTS
  // --------------------------------------------------

  if (data.parts.length > 0) {
    heading("Spare Parts");

    data.parts.forEach(([name, total]) => {
      row(name, money(total));
    });
  }

  // --------------------------------------------------
  // EXISTING BILLING
  // --------------------------------------------------

  heading("Amount");

  data.amounts.forEach(([label, value]) => {
    row(label, money(value));
  });

  y += 2;
  row("Grand Total", money(data.grandTotal), true);

  // --------------------------------------------------
  // EXISTING VEHICLE PHOTOS
  // --------------------------------------------------

  if (data.photos.length > 0) {
    heading("Vehicle Inspection Photos");

    data.photos.forEach((photo, index) => {
      const column = index % 3;

      if (column === 0) {
        space(48);
      }

      const x = 15 + column * 61;

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);

      pdf.text(photo.label, x, y);

      try {
        pdf.addImage(photo.src, "JPEG", x, y + 2, 57, 38);
      } catch (error) {
        console.error("Unable to add photo to PDF:", error);
        pdf.text("Photo unavailable", x, y + 10);
      }

      if (column === 2 || index === data.photos.length - 1) {
        y += 48;
      }
    });
  }

  pdf.save(data.fileName);
}
