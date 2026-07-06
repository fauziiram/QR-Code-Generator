import React, { useRef } from "react";
import { QRCodeDesign } from "../types";
import { Upload, X, RefreshCw, Sparkles, Check } from "lucide-react";

interface DesignCustomizerProps {
  design: QRCodeDesign;
  onChange: (newDesign: QRCodeDesign) => void;
}

const PRESET_THEMES = [
  { name: "Classic Black", fore: "#000000", back: "#ffffff" },
  { name: "Midnight Navy", fore: "#1e293b", back: "#f8fafc" },
  { name: "Ocean Breeze", fore: "#0284c7", back: "#f0f9ff" },
  { name: "Forest Moss", fore: "#166534", back: "#f0fdf4" },
  { name: "Sunset Crimson", fore: "#be123c", back: "#fff1f2" },
  { name: "Neon Violet", fore: "#7c3aed", back: "#faf5ff" },
  { name: "Golden Amber", fore: "#b45309", back: "#fffbeb" },
];

const PRESET_LOGOS = [
  { name: "None", value: null },
  { name: "Scan Me Badge", value: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='%233b82f6'><rect width='100' height='100' rx='20' fill='%231e293b'/><path d='M35,35 L45,35 L45,45 L35,45 Z M55,35 L65,35 L65,45 L55,45 Z M35,55 L45,55 L45,65 L35,65 Z M45,45 L55,45 L55,55 L45,55 Z' fill='%233b82f6'/><path d='M30,30 L70,30 L70,70 L30,70 Z' fill='none' stroke='white' stroke-width='6'/><circle cx='50' cy='50' r='10' fill='white'/></svg>" }
];

export const DesignCustomizer: React.FC<DesignCustomizerProps> = ({ design, onChange }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFieldChange = <K extends keyof QRCodeDesign>(key: K, value: QRCodeDesign[K]) => {
    onChange({
      ...design,
      [key]: value
    });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      handleFieldChange("logoUrl", base64);
      // Auto-set error correction to High (H) when a logo is added to ensure scans succeed
      onChange({
        ...design,
        logoUrl: base64,
        errorCorrectionLevel: "H"
      });
    };
    reader.readAsDataURL(file);
  };

  const removeLogo = () => {
    handleFieldChange("logoUrl", null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-6" id="design-customizer-card">
      <div className="flex items-center justify-between border-b border-gray-100 pb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-600" />
            Kustomisasi Desain QR Code
          </h3>
          <p className="text-sm text-gray-500">Desain kustom ini akan diterapkan secara massal ke semua QR</p>
        </div>
      </div>

      {/* Preset Themes */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-gray-700 uppercase tracking-wider block">Tema Cepat</label>
        <div className="flex flex-wrap gap-2">
          {PRESET_THEMES.map((theme) => {
            const isSelected = design.foregroundColor === theme.fore && design.backgroundColor === theme.back;
            return (
              <button
                key={theme.name}
                type="button"
                onClick={() => {
                  onChange({
                    ...design,
                    foregroundColor: theme.fore,
                    backgroundColor: theme.back
                  });
                }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition ${
                  isSelected
                    ? "border-blue-600 bg-blue-50 text-blue-700"
                    : "border-gray-200 bg-white hover:border-gray-300 text-gray-600"
                }`}
              >
                <span
                  className="w-3.5 h-3.5 rounded-full border border-gray-200 flex-shrink-0"
                  style={{ background: `linear-gradient(135deg, ${theme.fore} 50%, ${theme.back} 50%)` }}
                />
                {theme.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Color pickers */}
        <div className="space-y-4">
          <h4 className="text-sm font-medium text-gray-900">Palet Warna</h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-500 block mb-1">Warna QR (Foreground)</label>
              <div className="flex items-center gap-2 border border-gray-200 rounded-lg p-2 bg-gray-50">
                <input
                  type="color"
                  value={design.foregroundColor}
                  onChange={(e) => handleFieldChange("foregroundColor", e.target.value)}
                  className="w-8 h-8 rounded cursor-pointer border-0 p-0 bg-transparent"
                />
                <input
                  type="text"
                  value={design.foregroundColor}
                  onChange={(e) => handleFieldChange("foregroundColor", e.target.value)}
                  className="text-xs font-mono w-20 bg-transparent border-0 focus:ring-0 p-0 text-gray-800"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-gray-500 block mb-1">Warna Latar (Background)</label>
              <div className="flex items-center gap-2 border border-gray-200 rounded-lg p-2 bg-gray-50">
                <input
                  type="color"
                  value={design.backgroundColor}
                  onChange={(e) => handleFieldChange("backgroundColor", e.target.value)}
                  className="w-8 h-8 rounded cursor-pointer border-0 p-0 bg-transparent"
                />
                <input
                  type="text"
                  value={design.backgroundColor}
                  onChange={(e) => handleFieldChange("backgroundColor", e.target.value)}
                  className="text-xs font-mono w-20 bg-transparent border-0 focus:ring-0 p-0 text-gray-800"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Style selection */}
        <div className="space-y-4">
          <h4 className="text-sm font-medium text-gray-900">Gaya Dot & Finder</h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-500 block mb-1.5">Gaya Dot (Piksel)</label>
              <select
                value={design.dotStyle}
                onChange={(e) => handleFieldChange("dotStyle", e.target.value as any)}
                className="w-full text-sm border border-gray-200 rounded-lg p-2.5 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                <option value="square">Square (Klasik)</option>
                <option value="rounded">Rounded (Halus)</option>
                <option value="dots">Dots (Lingkaran)</option>
                <option value="classy">Classy (Diamond)</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-gray-500 block mb-1.5">Gaya Mata Finder</label>
              <select
                value={design.eyeStyle}
                onChange={(e) => handleFieldChange("eyeStyle", e.target.value as any)}
                className="w-full text-sm border border-gray-200 rounded-lg p-2.5 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                <option value="square">Square (Siku)</option>
                <option value="rounded">Rounded (Tumpul)</option>
                <option value="circle">Circle (Bulat)</option>
                <option value="extra-rounded">Leaf (Daun)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        {/* Logo Uploader */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-gray-900">Logo di Tengah</h4>
          <div className="flex items-center gap-4">
            <div className="relative">
              {design.logoUrl ? (
                <div className="relative w-16 h-16 rounded-xl border border-gray-200 bg-gray-50 flex items-center justify-center p-1.5">
                  <img src={design.logoUrl} alt="Logo" className="max-w-full max-h-full object-contain rounded-md" referrerPolicy="no-referrer" />
                  <button
                    type="button"
                    onClick={removeLogo}
                    className="absolute -top-1.5 -right-1.5 bg-red-500 hover:bg-red-600 text-white rounded-full p-0.5 shadow-sm transition"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-16 h-16 rounded-xl border-2 border-dashed border-gray-300 hover:border-blue-500 flex flex-col items-center justify-center gap-1 text-gray-400 hover:text-blue-600 transition bg-gray-50"
                >
                  <Upload className="w-5 h-5" />
                  <span className="text-[10px] font-medium">Upload</span>
                </button>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
              />
            </div>

            <div className="flex-1 space-y-2">
              <label className="text-xs text-gray-500 block">Ukuran Logo ({design.logoSize}%)</label>
              <input
                type="range"
                min="10"
                max="28"
                step="2"
                disabled={!design.logoUrl}
                value={design.logoSize}
                onChange={(e) => handleFieldChange("logoSize", parseInt(e.target.value))}
                className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-blue-600 disabled:opacity-50"
              />
              <span className="text-[11px] text-gray-400 block">
                {design.logoUrl 
                  ? "Tingkat koreksi kesalahan otomatis diubah ke Tinggi (H) agar tetap terbaca."
                  : "Upload gambar (PNG/JPG) untuk menambahkan ikon di tengah."
                }
              </span>
            </div>
          </div>
        </div>

        {/* Core Parameters */}
        <div className="space-y-4">
          <h4 className="text-sm font-medium text-gray-900">Parameter Teknis</h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-500 block mb-1.5">Ukuran Gambar (px)</label>
              <select
                value={design.size}
                onChange={(e) => handleFieldChange("size", parseInt(e.target.value))}
                className="w-full text-sm border border-gray-200 rounded-lg p-2.5 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                <option value="256">256 x 256 px</option>
                <option value="512">512 x 512 px</option>
                <option value="1024">1024 x 1024 px (HD)</option>
                <option value="2048">2048 x 2048 px (Print)</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-gray-500 block mb-1.5">Koreksi Kesalahan (Error Correction)</label>
              <select
                value={design.errorCorrectionLevel}
                onChange={(e) => handleFieldChange("errorCorrectionLevel", e.target.value as any)}
                className="w-full text-sm border border-gray-200 rounded-lg p-2.5 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                <option value="L">L - Low (7%)</option>
                <option value="M">M - Medium (15%)</option>
                <option value="Q">Q - Quartile (25%)</option>
                <option value="H">H - High (30% - Rekomendasi)</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
