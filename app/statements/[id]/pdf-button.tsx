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
}: {
  artistName: string;
  period: string;
  grossRevenue: number;
  artistAmount: number;
  companyAmount: number;
  paidAmount: number;
  outstanding: number;
  currency: string;
  rows: Row[];
}) {
  const money = (n: number) => `${currency} ${n.toLocaleString()}`;

  function exportPdf() {
    const doc = new jsPDF();

    doc.setFontSize(10);
    doc.text("LUNA ACCOUNTING", 14, 15);
    doc.text("Soul Music Group / Orbital Music Group", 14, 22);

    doc.setFontSize(22);
    doc.text("Royalty Statement", 14, 38);

    doc.setFontSize(11);
    doc.text(`Artist: ${artistName}`, 14, 50);
    doc.text(`Period: ${period}`, 14, 57);

    autoTable(doc, {
      startY: 70,
      head: [["Metric", "Amount"]],
      body: [
        ["Gross Revenue", money(grossRevenue)],
        ["Artist Share", money(artistAmount)],
        ["Company Share", money(companyAmount)],
        ["Paid", money(paidAmount)],
        ["Outstanding", money(outstanding)],
      ],
      headStyles: { fillColor: [236, 72, 153] },
    });

    autoTable(doc, {
      startY: (doc as any).lastAutoTable.finalY + 12,
      head: [["Title", "Platform", "Country", "Gross", "Artist", "Company"]],
      body: rows.map((r) => [
        r.title,
        r.platform,
        r.country,
        money(r.gross),
        money(r.artist),
        money(r.company),
      ]),
      headStyles: { fillColor: [168, 85, 247] },
    });

    doc.save(`${artistName.replace(/[^a-zA-Z0-9_-]/g, "_")}_Statement_${period}.pdf`);
  }

  return (
    <button
      onClick={exportPdf}
      className="rounded-2xl bg-pink-500 px-5 py-3 text-sm font-black uppercase text-white hover:bg-pink-400"
    >
      Export PDF
    </button>
  );
}
