import React, { useState } from "react";
import { Plus, Trash2, Link, FileText, ClipboardList } from "lucide-react";

interface ManualInputProps {
  onAddItems: (items: { url: string; name: string }[]) => void;
}

interface InputRow {
  url: string;
  name: string;
}

export const ManualInput: React.FC<ManualInputProps> = ({ onAddItems }) => {
  const [rows, setRows] = useState<InputRow[]>([{ url: "", name: "" }]);
  const [bulkText, setBulkText] = useState("");
  const [activeTab, setActiveTab] = useState<"form" | "bulk">("form");

  const addRow = () => {
    setRows([...rows, { url: "", name: "" }]);
  };

  const removeRow = (index: number) => {
    if (rows.length === 1) {
      setRows([{ url: "", name: "" }]);
      return;
    }
    const updated = [...rows];
    updated.splice(index, 1);
    setRows(updated);
  };

  const handleRowChange = (index: number, field: keyof InputRow, value: string) => {
    const updated = [...rows];
    updated[index][field] = value;
    setRows(updated);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validItems = rows.filter((row) => row.url.trim() !== "");
    if (validItems.length === 0) {
      alert("Masukkan minimal satu URL/Link!");
      return;
    }
    onAddItems(validItems);
    setRows([{ url: "", name: "" }]); // Reset
  };

  const handleBulkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulkText.trim()) {
      alert("Masukkan link teks bulk!");
      return;
    }

    const lines = bulkText.split("\n");
    const items: { url: string; name: string }[] = [];

    lines.forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed) return;

      // Handle common comma, semicolon, or tab separators (e.g., Name, URL)
      let url = trimmed;
      let name = "";

      if (trimmed.includes(",")) {
        const parts = trimmed.split(",");
        // Simple logic: check which part looks like a URL
        if (parts[1] && (parts[1].startsWith("http") || parts[1].includes("."))) {
          name = parts[0].trim();
          url = parts[1].trim();
        } else {
          url = parts[0].trim();
          name = parts[1].trim();
        }
      } else if (trimmed.includes(";")) {
        const parts = trimmed.split(";");
        if (parts[1] && (parts[1].startsWith("http") || parts[1].includes("."))) {
          name = parts[0].trim();
          url = parts[1].trim();
        } else {
          url = parts[0].trim();
          name = parts[1].trim();
        }
      }

      // Basic cleanup of URL
      if (url) {
        if (!url.startsWith("http://") && !url.startsWith("https://")) {
          url = "https://" + url;
        }
        items.push({
          url,
          name: name || ""
        });
      }
    });

    if (items.length === 0) {
      alert("Tidak ditemukan link yang valid!");
      return;
    }

    onAddItems(items);
    setBulkText("");
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-6" id="manual-input-card">
      {/* Tab Selectors */}
      <div className="flex border-b border-gray-100">
        <button
          type="button"
          onClick={() => setActiveTab("form")}
          className={`flex items-center gap-2 pb-3 px-4 text-sm font-medium border-b-2 transition ${
            activeTab === "form"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-gray-500 hover:text-gray-800"
          }`}
        >
          <ClipboardList className="w-4 h-4" />
          Input Manual (Baris)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("bulk")}
          className={`flex items-center gap-2 pb-3 px-4 text-sm font-medium border-b-2 transition ${
            activeTab === "bulk"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-gray-500 hover:text-gray-800"
          }`}
        >
          <FileText className="w-4 h-4" />
          Tempel Teks Massal (Bulk Paste)
        </button>
      </div>

      {activeTab === "form" ? (
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
            {rows.map((row, index) => (
              <div key={index} className="flex gap-3 items-center group">
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3 bg-gray-50 p-3 rounded-xl border border-gray-100 group-hover:border-gray-200 transition">
                  <div>
                    <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block mb-1">Nama QR (Opsional)</label>
                    <input
                      type="text"
                      placeholder="Contoh: Brosur Utama"
                      value={row.name}
                      onChange={(e) => handleRowChange(index, "name", e.target.value)}
                      className="w-full text-sm bg-transparent border-0 focus:ring-0 p-0 text-gray-800 placeholder-gray-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block mb-1">URL / Teks Link</label>
                    <div className="flex items-center gap-1.5">
                      <Link className="w-3.5 h-3.5 text-gray-400" />
                      <input
                        type="text"
                        placeholder="https://example.com/promo"
                        value={row.url}
                        required={index === 0}
                        onChange={(e) => handleRowChange(index, "url", e.target.value)}
                        className="w-full text-sm bg-transparent border-0 focus:ring-0 p-0 text-gray-800 placeholder-gray-400 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => removeRow(index)}
                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors flex-shrink-0"
                  title="Hapus baris"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap justify-between items-center gap-3 pt-2">
            <button
              type="button"
              onClick={addRow}
              className="flex items-center gap-2 px-4 py-2 border border-gray-200 hover:border-gray-300 rounded-xl text-sm font-medium text-gray-600 hover:text-gray-800 transition bg-white"
            >
              <Plus className="w-4 h-4 text-blue-600" />
              Tambah Baris
            </button>

            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition shadow-sm"
            >
              Generasikan {rows.filter(r => r.url.trim() !== "").length || 1} QR Code
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleBulkSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700 block">Tempel Daftar Link</label>
            <span className="text-xs text-gray-400 block">
              Masukkan satu link per baris. Anda juga bisa memasukkan format nama dengan separator koma (e.g., <code>Nama Link, https://domain.com</code>)
            </span>
          </div>

          <textarea
            rows={6}
            placeholder={`Google, https://google.com&#10;Vite Official, https://vite.dev&#10;https://play.tailwindcss.com`}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            className="w-full text-sm border border-gray-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-gray-800 font-mono placeholder-gray-400 bg-gray-50"
          />

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition shadow-sm"
            >
              Proses & Generasikan Massal
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
