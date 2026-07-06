import React, { useState } from "react";
import { QRCodeItem, QRCodeDesign } from "./types";
import { ManualInput } from "./components/ManualInput";
import { BulkImport } from "./components/BulkImport";
import { DesignCustomizer } from "./components/DesignCustomizer";
import { QRList } from "./components/QRList";
import { 
  QrCode, Settings, CheckCircle2, AlertCircle, Info, Flame, Sparkles 
} from "lucide-react";

function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}

export default function App() {
  const [inputMethod, setInputMethod] = useState<"manual" | "import">("manual");
  const [qrItems, setQrItems] = useState<QRCodeItem[]>([]);

  const [design, setDesign] = useState<QRCodeDesign>({
    size: 512,
    foregroundColor: "#1e293b",
    backgroundColor: "#ffffff",
    dotStyle: "rounded",
    eyeStyle: "rounded",
    logoUrl: null,
    logoSize: 20,
    errorCorrectionLevel: "H"
  });

  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleAddItems = (newItems: { url: string; name: string }[]) => {
    const items: QRCodeItem[] = newItems.map((item) => ({
      id: generateId(),
      url: item.url,
      name: item.name || extractDomain(item.url)
    }));

    setQrItems((prev) => [...items, ...prev]);
    showToast(`${items.length} QR Code berhasil dibuat!`);
  };

  const extractDomain = (url: string): string => {
    try {
      return new URL(url).hostname;
    } catch {
      return "Tanpa Nama";
    }
  };

  const handleDeleteItem = (id: string) => {
    setQrItems((prev) => prev.filter((item) => item.id !== id));
    showToast("QR Code berhasil dihapus.");
  };

  const handleClearAll = () => {
    setQrItems([]);
    showToast("Semua QR Code telah dihapus.", "info");
  };

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-800 font-sans antialiased pb-12">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4.5 py-3.5 rounded-xl shadow-lg border text-sm animate-fade-in font-medium transition duration-200 bg-white border-gray-100 text-slate-800">
          {toast.type === "success" && <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />}
          {toast.type === "error" && <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />}
          {toast.type === "info" && <Info className="w-5 h-5 text-blue-500 flex-shrink-0" />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-extrabold text-gray-900 tracking-tight">QRCRAFT</h1>
                <span className="text-[10px] font-bold bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded border border-blue-200/50">PRO</span>
              </div>
              <p className="text-xs text-gray-500">Generator QR Code Massal dengan Desain Kustomisasi</p>
            </div>
          </div>

          {qrItems.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="px-4 py-2 border border-red-200 hover:border-red-300 hover:bg-red-50 text-red-600 rounded-xl text-xs font-semibold transition"
            >
              Hapus Semua
            </button>
          )}
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="space-y-8 animate-fade-in">
          {/* Split Input & Customizer Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Column: URL Inputs */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-3xs">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-5">
                  <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Langkah 1: Masukkan Data Tautan</h3>
                  <div className="flex gap-1.5 bg-gray-50 p-1 rounded-lg border border-gray-100">
                    <button
                      type="button"
                      onClick={() => setInputMethod("manual")}
                      className={`px-3 py-1 rounded text-[10px] font-bold transition ${
                        inputMethod === "manual" ? "bg-white text-blue-600 shadow-3xs" : "text-gray-400"
                      }`}
                    >
                      Manual
                    </button>
                    <button
                      type="button"
                      onClick={() => setInputMethod("import")}
                      className={`px-3 py-1 rounded text-[10px] font-bold transition ${
                        inputMethod === "import" ? "bg-white text-blue-600 shadow-3xs" : "text-gray-400"
                      }`}
                    >
                      Impor Berkas
                    </button>
                  </div>
                </div>

                {inputMethod === "manual" ? (
                  <ManualInput onAddItems={handleAddItems} />
                ) : (
                  <BulkImport onAddItems={handleAddItems} />
                )}
              </div>
            </div>

            {/* Right Column: Customizer Panel */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-3xs">
                <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider border-b border-gray-100 pb-3 mb-5">
                  Langkah 2: Atur Desain Estetik
                </h3>
                <DesignCustomizer design={design} onChange={setDesign} />
              </div>
            </div>
          </div>

          {/* Bottom Row: Generated list results */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-3xs">
            <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider border-b border-gray-100 pb-3 mb-5">
              Langkah 3: Unduh Hasil Generasi Massal
            </h3>
            <QRList
              items={qrItems}
              design={design}
              onDeleteItem={handleDeleteItem}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 text-center border-t border-gray-100 pt-8">
        <p className="text-xs text-gray-400">
          QRCraft QR Code Generator &copy; 2026. Semua QR Code dihasilkan secara lokal di browser Anda.
        </p>
        <div className="flex items-center justify-center gap-4 mt-3 text-xs text-blue-600">
          <span className="flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-orange-500" /> Powered by React & Vite
          </span>
          <span className="text-gray-300">|</span>
          <span className="flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-blue-500" /> Client-Side Generation
          </span>
        </div>
      </footer>
    </div>
  );
}
