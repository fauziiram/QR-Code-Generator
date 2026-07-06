import React, { useState } from "react";
import { QRCodeItem, QRCodeDesign } from "../types";
import { QRRenderer, generateQRCanvas } from "./QRRenderer";
import { 
  Download, Trash2, Search, CheckSquare, Square, 
  FileArchive, FileText, ChevronLeft, ChevronRight, ExternalLink, RefreshCw 
} from "lucide-react";
import JSZip from "jszip";
import { jsPDF } from "jspdf";

interface QRListProps {
  items: QRCodeItem[];
  design: QRCodeDesign;
  onDeleteItem: (id: string) => void;
  onRefresh: () => void;
  isLoading: boolean;
}

export const QRList: React.FC<QRListProps> = ({
  items,
  design,
  onDeleteItem,
  onRefresh,
  isLoading
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isBulkDownloading, setIsBulkDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Filter items based on search
  const filteredItems = items.filter((item) => {
    const term = searchTerm.toLowerCase();
    return (
      item.name.toLowerCase().includes(term) ||
      item.url.toLowerCase().includes(term) ||
      item.shortId.toLowerCase().includes(term)
    );
  });

  // Pagination calculation
  const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
  const paginatedItems = filteredItems.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredItems.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredItems.map((item) => item.id)));
    }
  };

  const toggleSelect = (id: string) => {
    const updated = new Set(selectedIds);
    if (updated.has(id)) {
      updated.delete(id);
    } else {
      updated.add(id);
    }
    setSelectedIds(updated);
  };

  const cleanFileName = (name: string): string => {
    return name.replace(/[^a-z0-9]/gi, "_").toLowerCase();
  };

  // 1. Download Individual QR Code as PNG
  const downloadIndividualPNG = async (item: QRCodeItem) => {
    try {
      const redirectUrl = `${window.location.origin}/r/${item.shortId}`;
      const canvas = await generateQRCanvas(redirectUrl, design);
      
      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `QR_${cleanFileName(item.name || item.shortId)}.png`;
      link.click();
    } catch (e) {
      console.error("Gagal mengunduh QR Code:", e);
    }
  };

  // 2. Download Selected QR Codes as ZIP
  const downloadSelectedZIP = async () => {
    if (selectedIds.size === 0) {
      alert("Pilih minimal satu QR Code untuk diunduh!");
      return;
    }

    setIsBulkDownloading(true);
    setDownloadProgress(0);

    try {
      const zip = new JSZip();
      const selectedItems = items.filter((item) => selectedIds.has(item.id));
      let count = 0;

      for (const item of selectedItems) {
        const redirectUrl = `${window.location.origin}/r/${item.shortId}`;
        const canvas = await generateQRCanvas(redirectUrl, design);
        const imgData = canvas.toDataURL("image/png").split(",")[1];
        
        const fileName = `QR_${cleanFileName(item.name || item.shortId)}.png`;
        zip.file(fileName, imgData, { base64: true });

        count++;
        setDownloadProgress(Math.round((count / selectedItems.size) * 100));
      }

      const zipBlob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(zipBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `QR_Codes_Massal_${new Date().toISOString().split("T")[0]}.zip`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error("Error creating ZIP:", e);
      alert("Terjadi kesalahan saat mengemas file ZIP.");
    } finally {
      setIsBulkDownloading(false);
    }
  };

  // 3. Download Selected QR Codes as a multipage PDF (1 Page = 1 QR Code)
  const downloadSelectedPDF = async () => {
    if (selectedIds.size === 0) {
      alert("Pilih minimal satu QR Code untuk dibuatkan PDF!");
      return;
    }

    setIsBulkDownloading(true);
    setDownloadProgress(0);

    try {
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
      });

      const selectedItems = items.filter((item) => selectedIds.has(item.id));
      let count = 0;

      for (let i = 0; i < selectedItems.length; i++) {
        const item = selectedItems[i];
        const redirectUrl = `${window.location.origin}/r/${item.shortId}`;
        
        // Render large clean version for PDF
        const pdfDesign: QRCodeDesign = { ...design, size: 1024 };
        const canvas = await generateQRCanvas(redirectUrl, pdfDesign);
        const imgData = canvas.toDataURL("image/jpeg", 0.9);

        if (i > 0) {
          pdf.addPage();
        }

        // --- Layout Design for PDF ---
        // Top border accent
        pdf.setFillColor(37, 99, 235); // Blue-600
        pdf.rect(0, 0, 210, 8, "F");

        // QR Title
        pdf.setTextColor(17, 24, 39); // Gray-900
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(22);
        pdf.text(item.name, 105, 30, { align: "center" });

        // Original Subtitle URL
        pdf.setTextColor(107, 114, 128); // Gray-500
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(11);
        const truncatedUrl = item.url.length > 60 ? item.url.substring(0, 57) + "..." : item.url;
        pdf.text(`Tujuan: ${truncatedUrl}`, 105, 38, { align: "center" });

        // Divider
        pdf.setDrawColor(229, 231, 235); // Gray-200
        pdf.setLineWidth(0.5);
        pdf.line(20, 44, 190, 44);

        // QR Code Image (Centered)
        // Image size on A4 paper: 130mm x 130mm, centered
        const qrSize = 120;
        const qrX = (210 - qrSize) / 2;
        const qrY = 55;
        pdf.addImage(imgData, "JPEG", qrX, qrY, qrSize, qrSize);

        // Frame around QR code
        pdf.setDrawColor(209, 213, 219); // Gray-300
        pdf.setLineWidth(0.3);
        pdf.rect(qrX - 2, qrY - 2, qrSize + 4, qrSize + 4);

        // Footer info
        pdf.setDrawColor(229, 231, 235); // Gray-200
        pdf.setLineWidth(0.5);
        pdf.line(20, 190, 190, 190);

        pdf.setTextColor(156, 163, 175); // Gray-400
        pdf.setFontSize(9);
        pdf.text("Pindai QR Code di atas menggunakan kamera smartphone untuk mengakses tautan tujuan.", 105, 198, { align: "center" });
        
        pdf.setTextColor(37, 99, 235); // Blue-600
        pdf.setFont("helvetica", "bold");
        pdf.text(`Short ID: ${item.shortId} | Scan Tracker Link: ${redirectUrl}`, 105, 206, { align: "center" });

        count++;
        setDownloadProgress(Math.round((count / selectedItems.length) * 100));
      }

      pdf.save(`QR_Codes_Booklet_${new Date().toISOString().split("T")[0]}.pdf`);
    } catch (e) {
      console.error("Error creating PDF:", e);
      alert("Terjadi kesalahan saat menyusun file PDF.");
    } finally {
      setIsBulkDownloading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-6" id="qr-list-card">
      {/* List Header and Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-gray-100 pb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            Daftar QR Code yang Dihasilkan
            <span className="text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 rounded-full px-2.5 py-0.5">
              {items.length} Total
            </span>
          </h3>
          <p className="text-sm text-gray-500">Unduh hasil secara satuan atau massal sebagai ZIP gambar / PDF siap cetak.</p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onRefresh}
            className="p-2 border border-gray-200 hover:border-gray-300 rounded-xl hover:bg-gray-50 transition text-gray-500"
            title="Muat ulang daftar"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-blue-600" : ""}`} />
          </button>

          <button
            type="button"
            onClick={downloadSelectedZIP}
            disabled={selectedIds.size === 0 || isBulkDownloading}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-100 disabled:text-gray-400 text-white rounded-xl text-xs font-semibold transition shadow-xs disabled:shadow-none"
          >
            <FileArchive className="w-4 h-4" />
            Download ZIP ({selectedIds.size})
          </button>

          <button
            type="button"
            onClick={downloadSelectedPDF}
            disabled={selectedIds.size === 0 || isBulkDownloading}
            className="flex items-center gap-2 px-4 py-2 bg-gray-900 hover:bg-gray-800 disabled:bg-gray-100 disabled:text-gray-400 text-white rounded-xl text-xs font-semibold transition shadow-xs disabled:shadow-none"
          >
            <FileText className="w-4 h-4" />
            Cetak PDF Booklet ({selectedIds.size})
          </button>
        </div>
      </div>

      {/* Progress bar for bulk downloading */}
      {isBulkDownloading && (
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 space-y-2 animate-pulse">
          <div className="flex justify-between text-xs font-semibold text-blue-800">
            <span>Sedang memproses QR Code...</span>
            <span>{downloadProgress}%</span>
          </div>
          <div className="w-full bg-blue-200/50 rounded-full h-2">
            <div className="bg-blue-600 h-2 rounded-full transition-all duration-300" style={{ width: `${downloadProgress}%` }} />
          </div>
        </div>
      )}

      {/* Search and Selection Helper */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Cari nama, link, atau ID..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1); // Reset page on search
            }}
            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-gray-800 bg-gray-50/50 placeholder-gray-400 focus:border-blue-500"
          />
        </div>

        {filteredItems.length > 0 && (
          <button
            type="button"
            onClick={toggleSelectAll}
            className="flex items-center gap-2 text-xs font-medium text-gray-600 hover:text-gray-900 transition border border-gray-200 px-3 py-2 rounded-xl bg-white hover:bg-gray-50"
          >
            {selectedIds.size === filteredItems.length ? (
              <CheckSquare className="w-4 h-4 text-blue-600" />
            ) : (
              <Square className="w-4 h-4" />
            )}
            Pilih Semua ({selectedIds.size}/{filteredItems.length})
          </button>
        )}
      </div>

      {/* Empty State */}
      {filteredItems.length === 0 ? (
        <div className="border border-dashed border-gray-200 rounded-2xl p-12 text-center text-gray-400">
          <p className="font-semibold text-gray-700">Tidak ada QR Code ditemukan</p>
          <p className="text-xs mt-1 text-gray-400">Mulai input atau impor file CSV/Excel untuk membuat QR Code pertama Anda.</p>
        </div>
      ) : (
        /* QR Code Cards Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="qr-grid-layout">
          {paginatedItems.map((item) => {
            const isSelected = selectedIds.has(item.id);
            const trackingUrl = `${window.location.origin}/r/${item.shortId}`;

            return (
              <div
                key={item.id}
                className={`relative border rounded-2xl p-4 space-y-3 transition group flex flex-col justify-between ${
                  isSelected
                    ? "border-blue-500 bg-blue-50/10 shadow-sm"
                    : "border-gray-100 bg-white hover:border-gray-200 hover:shadow-xs"
                }`}
              >
                {/* Selection and delete controls */}
                <div className="flex items-start justify-between">
                  <button
                    type="button"
                    onClick={() => toggleSelect(item.id)}
                    className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-blue-600 transition"
                  >
                    {isSelected ? (
                      <CheckSquare className="w-5 h-5 text-blue-600" />
                    ) : (
                      <Square className="w-5 h-5 text-gray-300 group-hover:text-gray-400" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteItem(item.id)}
                    className="p-1 rounded hover:bg-red-50 text-gray-400 hover:text-red-500 transition opacity-0 group-hover:opacity-100 focus:opacity-100"
                    title="Hapus QR Code"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* QR Code Canvas Renderer */}
                <div className="bg-gray-50/50 rounded-xl p-3 border border-gray-100/50 flex items-center justify-center">
                  <QRRenderer
                    text={trackingUrl}
                    design={design}
                    className="w-full max-w-[150px]"
                    id={`qr_${item.id}`}
                  />
                </div>

                {/* Metadata details */}
                <div className="space-y-1.5 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="font-semibold text-gray-800 text-sm truncate" title={item.name}>
                      {item.name || "Tanpa Nama"}
                    </h4>
                    <p className="text-[11px] text-gray-400 font-mono truncate" title={item.url}>
                      {item.url}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-gray-100/60 flex flex-col gap-1 text-[11px]">
                    <div className="flex justify-between text-gray-500">
                      <span>Total Pemindaian:</span>
                      <span className="font-semibold text-gray-800 bg-blue-50 px-1.5 rounded">{item.scanCount} scan</span>
                    </div>
                    <div className="flex justify-between text-gray-400">
                      <span>ID Unik:</span>
                      <span className="font-mono text-gray-700">{item.shortId}</span>
                    </div>
                  </div>
                </div>

                {/* Actions per item */}
                <div className="pt-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => downloadIndividualPNG(item)}
                    className="flex items-center justify-center gap-1.5 py-1.5 border border-gray-200 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 rounded-lg text-xs font-medium text-gray-600 transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    PNG
                  </button>

                  <a
                    href={trackingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 py-1.5 border border-gray-200 hover:bg-gray-50 rounded-lg text-xs font-medium text-gray-600 transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Buka
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-gray-100 pt-4 text-sm text-gray-500">
          <span>
            Menampilkan {(currentPage - 1) * itemsPerPage + 1} -{" "}
            {Math.min(currentPage * itemsPerPage, filteredItems.length)} dari {filteredItems.length} QR
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:hover:bg-transparent transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-semibold text-gray-700">
              {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:hover:bg-transparent transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
