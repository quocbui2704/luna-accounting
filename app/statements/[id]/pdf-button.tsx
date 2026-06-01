"use client";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

type Row = {
  title: string;
  platform: string;
  country: string;
  gross: number;
  artist: number;
  company: number;
};

type Props = {
  artistName: string;
  period: string;
  grossRevenue: number;
  artistAmount: number;
  companyAmount: number;
  paidAmount: number;
  outstanding: number;
  currency: string;
  rows: Row[];
};

function money(amount: number, currency = "USD") {
  return `${currency} ${Number(amount || 0).toLocaleString()}`;
}

function safeText(value: string) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
}

export default function PdfButton({
  artistName,
  period,
  grossRevenue,
  artistAmount,
  companyAmount,
  paidAmount,
  outstanding,
  currency,
  rows,
}: Props) {
  function exportPdf() {
    const pdf = new jsPDF("p", "mm", "a4");

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(10);
    pdf.text("LUNA ACCOUNTING", 14, 16);

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.text("Soul Music Group / Orbital Music Group", 14, 23);

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(22);
    pdf.text("Royalty Statement", 14, 38);

    pdf.setFontSize(10);
    pdf.setFont("helvetica", "normal");
    pdf.text(`Artist: ${safeText(artistName)}`, 14, 50);
    pdf.text(`Period: ${period}`, 14, 57);

    autoTable(pdf, {
      startY: 72,
      head: [["Metric", "Amount"]],
      body: [
        ["Gross Revenue", money(grossRevenue, currency)],
        ["Artist Share", money(artistAmount, currency)],
        ["Company Share", money(companyAmount, currency)],
        ["Paid", money(paidAmount, currency)],
        ["Outstanding", money(outstanding, currency)],
      ],
      theme: "striped",
      headStyles: { fillColor: [236, 72, 153], textColor: 255 },
      styles: { font: "helvetica", fontSize: 9 },
    });

    autoTable(pdf, {
      startY: (pdf as any).lastAutoTable.finalY + 14,
      head: [["Title", "Platform", "Country", "Gross", "Artist", "Company"]],
      body: rows.map((r) => [
        safeText(r.title),
        safeText(r.platform),
        safeText(r.country),
        money(r.gross, currency),
        money(r.artist, currency),
        money(r.company, currency),
      ]),
      theme: "striped",
      headStyles: { fillColor: [168, 85, 247], textColor: 255 },
      styles: { font: "helvetica", fontSize: 7 },
      columnStyles: {
        0: { cellWidth: 43 },
        1: { cellWidth: 25 },
        2: { cellWidth: 18 },
        3: { cellWidth: 28 },
        4: { cellWidth: 28 },
        5: { cellWidth: 28 },
      },
    });

    pdf.save(`${safeText(artistName).replace(/[^a-zA-Z0-9_-]/g, "_")}_Statement_${period}.pdf`);
  }

  return (
    <button
      type="button"
      onClick={exportPdf}
      className="rounded-xl bg-pink-500 px-4 py-2 text-sm font-bold text-white hover:bg-pink-400"
    >
      Xuất PDF
    </button>
  );
}
