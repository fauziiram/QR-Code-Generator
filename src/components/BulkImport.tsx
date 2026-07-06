import React, { useState, useRef } from "react";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import { Upload, FileSpreadsheet, AlertCircle, Check, Info, ArrowRight } from "lucide-react";

interface BulkImportProps {
  onAddItems: (items: { url: string; name: string }[]) => void;
}

export const BulkImport: React.FC<BulkImportProps> = ({ onAddItems }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [parsedData, setParsedData] = useState<any[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [selectedUrlCol, setSelectedUrlCol] = useState("");
  const [selectedNameCol, setSelectedNameCol] = useState("");
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const processFile = (file: File) => {
    setError("");
    setFileName(file.name);
    setParsedData([]);
    setHeaders([]);

    const fileExt = file.name.split(".").pop()?.toLowerCase();

    if (fileExt === "csv") {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          if (results.data && results.data.length > 0) {
            const firstRow = results.data[0] as object;
            const columns = Object.keys(firstRow);
            setHeaders(columns);
            setParsedData(results.data);
            autoDetectColumns(columns);
          } else {
            setError("File CSV kosong atau tidak memiliki data.");
          }
        },
        error: (err) => {
          setError(`Gagal membaca CSV: ${err.message}`);
        }
      });
    } else if (fileExt === "xlsx" || fileExt === "xls") {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = e.target?.result;
          const workbook = XLSX.read(data, { type: "array" });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const json: any[] = XLSX.utils.sheet_to_json(worksheet, { defval: "" });

          if (json.length > 0) {
            const columns = Object.keys(json[0]);
            setHeaders(columns);
            setParsedData(json);
            autoDetectColumns(columns);
          } else {
            setError("Sheet Excel kosong atau tidak memiliki data.");
          }
        } catch (err: any) {
          setError(`Gagal membaca Excel: ${err.message || err}`);
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      setError("Format file tidak didukung. Harap upload .csv, .xlsx, atau .xls.");
    }
  };

  const autoDetectColumns = (cols: string[]) => {
    let urlCol = "";
    let nameCol = "";

    // Auto detect url column
    const urlKeywords = ["url", "link", "website", "alamat", "href", "destination", "tujuan"];
    for (const col of cols) {
      const colLower = col.toLowerCase();
      if (urlKeywords.some((keyword) => colLower.includes(keyword))) {
        urlCol = col;
        break;
      }
    }

    // Auto detect name column
    const nameKeywords = ["nama", "name", "label", "judul", "title", "keterangan"];
    for (const col of cols) {
      const colLower = col.toLowerCase();
      if (nameKeywords.some((keyword) => colLower.includes(keyword))) {
        nameCol = col;
        break;
      }
    }

    // Fallbacks
    if (!urlCol && cols.length > 0) urlCol = cols[0];
    if (!nameCol && cols.length > 1) {
      nameCol = cols[1];
    } else if (!nameCol && cols.length > 0 && cols[0] !== urlCol) {
      nameCol = cols[0];
    }

    setSelectedUrlCol(urlCol);
    setSelectedNameCol(nameCol);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleImportSubmit = () => {
    if (!selectedUrlCol) {
      alert("Harap pilih kolom yang berisi URL!");
      return;
    }

    const items: { url: string; name: string }[] = [];

    parsedData.forEach((row) => {
      let url = String(row[selectedUrlCol] || "").trim();
      let name = selectedNameCol ? String(row[selectedNameCol] || "").trim() : "";

      if (url) {
        // Enforce protocol helper
        if (!url.startsWith("http://") && !url.startsWith("https://")) {
          url = "https://" + url;
        }
        items.push({ url, name });
      }
    });

    if (items.length === 0) {
      alert("Tidak ada baris data dengan URL valid yang bisa diimpor.");
      return;
    }

    onAddItems(items);
    
    // Clear state
    setParsedData([]);
    setHeaders([]);
    setFileName("");
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-6" id="bulk-import-card">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <FileSpreadsheet className="w-5 h-5 text-blue-600" />
          Impor Berkas CSV / Excel
        </h3>
        <p className="text-sm text-gray-500">Impor ribuan tautan sekaligus dari berkas Excel atau CSV Anda.</p>
      </div>

      {parsedData.length === 0 ? (
        // Drag-Drop Zone
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition flex flex-col items-center justify-center gap-4 bg-gray-50/50 ${
            isDragging
              ? "border-blue-500 bg-blue-50/30 text-blue-600"
              : "border-gray-200 hover:border-blue-400 text-gray-500"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv, .xlsx, .xls"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="w-16 h-16 rounded-2xl bg-white border border-gray-100 shadow-sm flex items-center justify-center text-blue-600">
            <Upload className="w-8 h-8" />
          </div>

          <div>
            <p className="text-sm font-semibold text-gray-800">Tarik & Lepaskan Berkas ke Sini</p>
            <p className="text-xs text-gray-400 mt-1">Mendukung berkas format .CSV, .XLSX, atau .XLS</p>
          </div>

          <button
            type="button"
            className="px-4 py-2 bg-white border border-gray-200 hover:border-gray-300 rounded-xl text-xs font-semibold text-gray-700 hover:text-gray-900 transition shadow-xs"
          >
            Pilih Berkas Komputer
          </button>
        </div>
      ) : (
        // Mapping Columns Interface
        <div className="space-y-6 bg-gray-50/50 rounded-2xl p-5 border border-gray-100">
          <div className="flex items-center justify-between border-b border-gray-200/60 pb-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold bg-green-50 text-green-700 border border-green-200 rounded-full px-2.5 py-0.5">
                Berkas Terbaca
              </span>
              <p className="text-sm font-medium text-gray-700 truncate max-w-xs">{fileName}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setParsedData([]);
                setHeaders([]);
                setFileName("");
              }}
              className="text-xs text-red-500 hover:text-red-700 font-medium transition"
            >
              Hapus Berkas & Ganti
            </button>
          </div>

          <div>
            <p className="text-sm font-semibold text-gray-800 flex items-center gap-1.5 mb-2">
              <Info className="w-4 h-4 text-blue-600" />
              Petakan Kolom Data (Mapping Columns)
            </p>
            <p className="text-xs text-gray-500">
              Pilih nama kolom dari berkas Anda yang sesuai dengan parameter data QR Code.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-600 block mb-1.5">Kolom Link / URL *</label>
              <select
                value={selectedUrlCol}
                onChange={(e) => setSelectedUrlCol(e.target.value)}
                className="w-full text-sm border border-gray-200 rounded-lg p-2.5 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="">-- Pilih Kolom Link --</option>
                {headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-600 block mb-1.5">Kolom Nama QR (Opsional)</label>
              <select
                value={selectedNameCol}
                onChange={(e) => setSelectedNameCol(e.target.value)}
                className="w-full text-sm border border-gray-200 rounded-lg p-2.5 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="">-- Lewati / Tanpa Nama --</option>
                {headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quick Preview Table */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-gray-500 block">Preview Baris Pertama ({Math.min(5, parsedData.length)} dari {parsedData.length} Baris):</p>
            <div className="overflow-x-auto border border-gray-200 rounded-xl bg-white max-h-48">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-gray-600">
                    <th className="p-2 font-semibold">#</th>
                    <th className="p-2 font-semibold">Data Nama</th>
                    <th className="p-2 font-semibold">Data URL</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-700">
                  {parsedData.slice(0, 5).map((row, index) => (
                    <tr key={index} className="hover:bg-gray-50/50">
                      <td className="p-2 font-mono text-gray-400">{index + 1}</td>
                      <td className="p-2 truncate max-w-[150px]">
                        {selectedNameCol ? String(row[selectedNameCol] || "-") : "-"}
                      </td>
                      <td className="p-2 font-mono text-blue-600 truncate max-w-[250px]">
                        {selectedUrlCol ? String(row[selectedUrlCol] || "-") : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={handleImportSubmit}
              className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition shadow-sm"
            >
              Impor & Generasikan {parsedData.length} QR Code
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="flex gap-2 p-4 bg-red-50 text-red-700 border border-red-200 rounded-xl text-xs">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Mini Guideline / template download info */}
      <div className="bg-blue-50/50 border border-blue-100/60 rounded-xl p-4 flex gap-3 text-xs text-blue-800 leading-relaxed">
        <Info className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold">Panduan Berkas Impor:</p>
          <p className="mt-0.5 text-blue-700">
            Pastikan kolom pertama atau salah satu kolom bernama <code>URL</code> atau <code>Link</code> berisi tautan website. Kolom pendukung seperti <code>Nama</code> atau <code>Label</code> dapat digunakan untuk mengidentifikasi setiap QR.
          </p>
        </div>
      </div>
    </div>
  );
};
