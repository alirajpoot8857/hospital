import { jsPDF } from "jspdf";
import { formatCurrency } from "@/lib/utils";
import { formatRegionalDate, REGIONS, type RegionCode } from "@/lib/region";

export function downloadAppointmentSlipPDF(data: {
  referenceCode: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  departmentName: string;
  doctorName: string;
  branchName?: string;
  date: string;
  timeSlot: string;
  paymentType: string;
  preAuthStatus?: string;
  insuranceProvider?: string;
  policyNumber?: string;
  consultationFee: number;
  region?: RegionCode;
}) {
  const region = data.region || "US";
  const cfg = REGIONS[region];
  const doc = new jsPDF();

  doc.setFillColor(11, 60, 73);
  doc.rect(0, 0, 210, 38, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.text("AuraCare Hospital", 18, 18);
  doc.setFontSize(10);
  doc.setTextColor(61, 219, 181);
  doc.text("HEALING, REIMAGINED  |  OFFICIAL APPOINTMENT SLIP", 18, 28);

  doc.setTextColor(10, 26, 31);
  doc.setFontSize(12);
  doc.text(`Reference Code: ${data.referenceCode}`, 18, 52);
  doc.setFontSize(10);
  doc.text(`Generated: ${formatRegionalDate(new Date().toISOString().slice(0, 10), region)}`, 140, 52);

  doc.setDrawColor(210, 220, 222);
  doc.line(18, 58, 192, 58);

  const rows: [string, string][] = [
    ["Patient Name", data.patientName],
    ["Phone", data.patientPhone],
    ["Email", data.patientEmail],
    ["Campus / Branch", data.branchName || cfg.branches[0].name],
    ["Department", data.departmentName],
    ["Physician", data.doctorName],
    ["Appointment Date", formatRegionalDate(data.date, region)],
    ["Time Slot", data.timeSlot],
    ["Payment Mode", data.paymentType === "INSURANCE" ? "Insurance Coverage" : "Self-Pay"],
    ["Consultation Fee", formatCurrency(data.consultationFee, region)],
  ];

  if (data.paymentType === "INSURANCE") {
    rows.push(["Insurance Provider", data.insuranceProvider || "Selected Provider"]);
    rows.push(["Policy / Group #", data.policyNumber || "N/A"]);
    rows.push([cfg.authTerm, data.preAuthStatus || "PENDING"]);
  }

  let y = 70;
  rows.forEach(([label, val]) => {
    doc.setFont("helvetica", "bold");
    doc.text(label, 20, y);
    doc.setFont("helvetica", "normal");
    doc.text(String(val), 85, y);
    y += 10;
  });

  doc.setFillColor(246, 241, 234);
  doc.roundedRect(18, y + 6, 174, 28, 4, 4, "F");
  doc.setFontSize(9);
  doc.setTextColor(68, 91, 99);
  doc.text(
    "Please arrive 15 minutes early with a valid Photo ID (Passport or Driver's License)",
    24,
    y + 18
  );
  doc.text(
    `and your insurance card. 24/7 Care Line: ${cfg.phone} | Emergency: ${cfg.emergencyNumber}`,
    24,
    y + 26
  );

  doc.save(`AuraCare-Appointment-${data.referenceCode}.pdf`);
}

export function downloadInsuranceChecklistPDF(region: RegionCode = "US") {
  const cfg = REGIONS[region];
  const doc = new jsPDF();
  doc.setFillColor(11, 60, 73);
  doc.rect(0, 0, 210, 36, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(19);
  doc.text(`AuraCare Hospital (${region}) — Insurance Checklist`, 18, 18);
  doc.setFontSize(10);
  doc.setTextColor(61, 219, 181);
  doc.text("Required Documentation for Direct Billing & Reimbursement", 18, 28);

  const items = [
    "1. Valid Photo ID (Passport or Driver's License)",
    "2. Active Insurance Card (Front and Back copies / Digital E-Card)",
    `3. Signed ${cfg.referralTerm} & Specialist Clinical Notes`,
    `4. Completed ${cfg.authTerm} Form (for Planned Procedures & Admissions)`,
    "5. Previous Medical Records, Lab Panels & Diagnostic Imaging",
    "6. Itemized Hospital Invoices & Receipts (for Out-of-Network Reimbursement)",
  ];

  doc.setTextColor(10, 26, 31);
  doc.setFontSize(11);
  let y = 55;
  items.forEach((line) => {
    doc.text(line, 18, y);
    y += 13;
  });

  doc.setFontSize(9);
  doc.setTextColor(68, 91, 99);
  doc.text(
    `Upload digital documents directly in the AuraCare Patient Portal or call ${cfg.phone}.`,
    18,
    y + 12
  );

  doc.save(`AuraCare-${region}-Insurance-Checklist.pdf`);
}

export function downloadInvoicePDF(invoice: {
  invoiceNumber: string;
  title: string;
  patientName: string;
  amount: number;
  insuranceCovered: number;
  patientPayable: number;
  status: string;
  createdAt: string;
  items: { label: string; qty: number; price: number }[];
  region?: RegionCode;
}) {
  const region = invoice.region || "US";
  const doc = new jsPDF();
  doc.setFillColor(11, 60, 73);
  doc.rect(0, 0, 210, 36, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(19);
  doc.text("AuraCare Hospital", 18, 18);
  doc.setFontSize(10);
  doc.setTextColor(61, 219, 181);
  doc.text(`INVOICE / RECEIPT  |  ${invoice.invoiceNumber}`, 18, 28);

  doc.setTextColor(10, 26, 31);
  doc.setFontSize(11);
  doc.text(`Billed To: ${invoice.patientName}`, 18, 50);
  doc.text(`Service: ${invoice.title}`, 18, 58);
  doc.text(`Status: ${invoice.status}`, 150, 50);
  doc.text(
    `Date: ${formatRegionalDate(invoice.createdAt, region)}`,
    150,
    58
  );

  doc.line(18, 66, 192, 66);

  let y = 76;
  doc.setFont("helvetica", "bold");
  doc.text("Description", 18, y);
  doc.text("Qty", 130, y);
  doc.text("Amount", 160, y);
  doc.setFont("helvetica", "normal");

  y += 10;
  invoice.items.forEach((item) => {
    doc.text(item.label, 18, y);
    doc.text(String(item.qty), 132, y);
    doc.text(formatCurrency(item.price, region), 160, y);
    y += 9;
  });

  doc.line(18, y + 2, 192, y + 2);
  y += 14;
  doc.text(`Total Bill: ${formatCurrency(invoice.amount, region)}`, 125, y);
  y += 8;
  doc.text(
    `Insurance Covered: -${formatCurrency(invoice.insuranceCovered, region)}`,
    125,
    y
  );
  y += 10;
  doc.setFont("helvetica", "bold");
  doc.text(
    `Net Payable: ${formatCurrency(invoice.patientPayable, region)}`,
    125,
    y
  );

  doc.save(`AuraCare-Invoice-${invoice.invoiceNumber}.pdf`);
}

export function downloadMedicalReportPDF(report: {
  patientName: string;
  doctorName: string;
  departmentName: string;
  date: string;
  diagnosis: string;
  reportSummary: string;
  medications: { name: string; dosage: string; duration: string }[];
  region?: RegionCode;
}) {
  const region = report.region || "US";
  const doc = new jsPDF();
  doc.setFillColor(11, 60, 73);
  doc.rect(0, 0, 210, 36, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(19);
  doc.text("AuraCare Diagnostic & Clinical Report", 18, 18);
  doc.setFontSize(10);
  doc.setTextColor(61, 219, 181);
  doc.text(`Department of ${report.departmentName}`, 18, 28);

  doc.setTextColor(10, 26, 31);
  doc.setFontSize(11);
  doc.text(`Patient: ${report.patientName}`, 18, 50);
  doc.text(`Physician: ${report.doctorName}`, 18, 58);
  doc.text(`Date: ${formatRegionalDate(report.date, region)}`, 150, 50);

  doc.line(18, 65, 192, 65);
  doc.setFont("helvetica", "bold");
  doc.text("Clinical Diagnosis:", 18, 76);
  doc.setFont("helvetica", "normal");
  doc.text(report.diagnosis, 18, 84);

  doc.setFont("helvetica", "bold");
  doc.text("Report Summary:", 18, 98);
  doc.setFont("helvetica", "normal");
  const lines = doc.splitTextToSize(report.reportSummary, 172);
  doc.text(lines, 18, 106);

  let y = 106 + lines.length * 7 + 10;
  doc.setFont("helvetica", "bold");
  doc.text("Prescribed Medications:", 18, y);
  y += 8;
  doc.setFont("helvetica", "normal");
  report.medications.forEach((m) => {
    doc.text(`• ${m.name} — ${m.dosage} (${m.duration})`, 22, y);
    y += 8;
  });

  doc.save(`AuraCare-Report-${report.date}.pdf`);
}
