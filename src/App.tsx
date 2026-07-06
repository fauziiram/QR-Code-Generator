import React, { useState, useEffect } from "react";
import { QRCodeItem, QRCodeDesign, DashboardStatsData } from "./types";
import { ManualInput } from "./components/ManualInput";
import { BulkImport } from "./components/BulkImport";
import { DesignCustomizer } from "./components/DesignCustomizer";
import { QRList } from "./components/QRList";
import { DashboardStats } from "./components/DashboardStats";
import { 
  QrCode, BarChart3, Settings, HelpCircle, RefreshCw, 
  CheckCircle2, AlertCircle, Info, Flame, Code, Sparkles 
} from "lucide-react";

export default function App() {
  // --- Core States ---
  const [activeTab, setActiveTab] = useState<"generator" | "dashboard">("generator");
  const [inputMethod, setInputMethod] = useState<"manual" | "import">("manual");
  const [isLoading, setIsLoading] = useState(false);
  const [qrItems, setQrItems] = useState<QRCodeItem[]>([]);
  const [stats, setStats] = useState<DashboardStatsData & { rawScans?: any[] }>({
    totalQR: 0,
    totalScans: 0,
    dailyScans: [],
    scansByDevice: [],
    scansByBrowser: [],
    scansByReferer: [],
    topPerformance: [],
    rawScans: []
  });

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

  // --- Show ephemeral toasts ---
  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // --- API Integrations ---
  const fetchQRItems = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/qr-codes");
      if (res.ok) {
        const data = await res.json();
        setQrItems(data);
      } else {
        showToast("Gagal mengambil data QR Code.", "error");
      }
    } catch (e) {
      console.error(e);
      showToast("Kesalahan koneksi ke server.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/scans-history");
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Refresh all records and stats synchronously
  const refreshData = async () => {
    setIsLoading(true);
    await Promise.all([fetchQRItems(), fetchStats()]);
    setIsLoading(false);
  };

  useEffect(() => {
    refreshData();
  }, []);

  // Handle adding items (from manual input or CSV/Excel import)
  const handleAddItems = async (newItems: { url: string; name: string }[]) => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/qr-codes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: newItems })
      });
      
      if (res.ok) {
        const data = await res.json();
        showToast(data.message || `${newItems.length} QR Code berhasil dibuat!`, "success");
        await refreshData();
      } else {
        const err = await res.json();
        showToast(err.error || "Gagal menggenerasikan QR Code.", "error");
      }
    } catch (e) {
      console.error(e);
      showToast("Kesalahan saat menyimpan data.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle deleting a single QR Code
  const handleDeleteItem = async (id: string) => {
    try {
      const res = await fetch(`/api/qr-codes/${id}`, {
        method: "DELETE"
      });
      if (res.ok) {
        showToast("QR Code berhasil dihapus.", "success");
        await refreshData();
      } else {
        showToast("Gagal menghapus QR Code.", "error");
      }
    } catch (e) {
      console.error(e);
      showToast("Gagal berkomunikasi dengan server.", "error");
    }
  };

  // Handle resetting the database
  const handleResetDb = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/reset", {
        method: "POST"
      });
      if (res.ok) {
        showToast("Database berhasil di-reset ke template contoh.", "info");
        await refreshData();
      } else {
        showToast("Gagal me-reset database.", "error");
      }
    } catch (e) {
      console.error(e);
      showToast("Gagal berkomunikasi dengan server.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-800 font-sans antialiased pb-12" id="main-app-container">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4.5 py-3.5 rounded-xl shadow-lg border text-sm animate-fade-in font-medium transition duration-200 bg-white border-gray-100 text-slate-800">
          {toast.type === "success" && <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />}
          {toast.type === "error" && <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />}
          {toast.type === "info" && <Info className="w-5 h-5 text-blue-500 flex-shrink-0" />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Modern Premium Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40" id="app-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Logo Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-extrabold text-gray-900 tracking-tight">QRCRAFT</h1>
                <span className="text-[10px] font-bold bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded border border-blue-200/50">PRO</span>
              </div>
              <p className="text-xs text-gray-500">Generator & Tracker QR Code Massal Berkinerja Tinggi</p>
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center gap-2.5">
            <div className="flex bg-gray-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setActiveTab("generator")}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition ${
                  activeTab === "generator"
                    ? "bg-white text-gray-900 shadow-2xs"
                    : "text-gray-500 hover:text-gray-900"
                }`}
              >
                <QrCode className="w-4 h-4 text-blue-600" />
                Generator Massal
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("dashboard")}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition ${
                  activeTab === "dashboard"
                    ? "bg-white text-gray-900 shadow-2xs"
                    : "text-gray-500 hover:text-gray-900"
                }`}
              >
                <BarChart3 className="w-4 h-4 text-purple-600" />
                Dashboard & Lacak
              </button>
            </div>

            <button
              type="button"
              onClick={refreshData}
              disabled={isLoading}
              className="p-2 border border-gray-200 hover:border-gray-300 hover:bg-gray-50 rounded-xl transition text-gray-500 disabled:opacity-50"
              title="Perbarui Data"
            >
              <RefreshCw className={`w-4.5 h-4.5 ${isLoading ? "animate-spin text-blue-600" : ""}`} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8" id="app-main">
        {activeTab === "generator" ? (
          /* GENERATOR TAB VIEW */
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

            {/* Bottom Row: Generated list results and bulk operations */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-3xs" id="qr-results-section">
              <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider border-b border-gray-100 pb-3 mb-5">
                Langkah 3: Unduh Hasil Generasi Massal
              </h3>
              <QRList
                items={qrItems}
                design={design}
                onDeleteItem={handleDeleteItem}
                onRefresh={refreshData}
                isLoading={isLoading}
              />
            </div>
          </div>
        ) : (
          /* ANALYTICS TRACKING TAB VIEW */
          <div className="animate-fade-in space-y-6">
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-3xs flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <BarChart3 className="w-5.5 h-5.5 text-purple-600" />
                  Dashboard Riwayat & Performa Pemindaian
                </h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  Setiap QR Code yang dihasilkan secara massal dilengkapi dengan tautan tracking pintar untuk memonitor pindaian real-time.
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="text-xs text-gray-400">Terakhir diperbarui: {new Date().toLocaleTimeString("id-ID")}</span>
                <button
                  type="button"
                  onClick={refreshData}
                  className="px-4 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-xl text-xs font-semibold transition flex items-center gap-2 border border-purple-200/50"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Segarkan
                </button>
              </div>
            </div>

            <DashboardStats
              stats={stats}
              onReset={handleResetDb}
              onRefresh={refreshData}
              isLoading={isLoading}
            />
          </div>
        )}
      </main>

      {/* Info Banner Footer */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 text-center border-t border-gray-100 pt-8" id="app-footer">
        <p className="text-xs text-gray-400">
          QRCraft QR Code Generator & Analytics Platform &copy; 2026. Semua file diproses secara lokal di browser Anda dengan aman.
        </p>
        <div className="flex items-center justify-center gap-4 mt-3 text-xs text-blue-600">
          <span className="flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-orange-500" /> Powered by Express & React
          </span>
          <span className="text-gray-300">|</span>
          <span className="flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-blue-500" /> Dynamic Redirect Tracking Enabled
          </span>
        </div>
      </footer>
    </div>
  );
}
