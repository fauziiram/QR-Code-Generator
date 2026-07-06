import React, { useState } from "react";
import { DashboardStatsData, ScanEvent } from "../types";
import { 
  TrendingUp, Monitor, Globe, BarChart2, Calendar, 
  MapPin, Clock, ArrowUpRight, Search, RotateCcw, AlertCircle 
} from "lucide-react";

interface DashboardStatsProps {
  stats: DashboardStatsData & { rawScans?: ScanEvent[] };
  onReset: () => void;
  onRefresh: () => void;
  isLoading: boolean;
}

export const DashboardStats: React.FC<DashboardStatsProps> = ({
  stats,
  onReset,
  onRefresh,
  isLoading
}) => {
  const [logSearch, setLogSearch] = useState("");

  const totalQR = stats.totalQR || 0;
  const totalScans = stats.totalScans || 0;
  const averageScans = totalQR > 0 ? (totalScans / totalQR).toFixed(1) : "0.0";

  // Filter raw scans by logSearch
  const filteredScans = (stats.rawScans || []).filter((scan) => {
    const term = logSearch.toLowerCase();
    return (
      scan.shortId.toLowerCase().includes(term) ||
      scan.browser.toLowerCase().includes(term) ||
      scan.device.toLowerCase().includes(term) ||
      scan.referer.toLowerCase().includes(term) ||
      scan.ip.toLowerCase().includes(term)
    );
  });

  // Calculate highest count of scans in dailyScans to scale the SVG chart height correctly
  const maxDailyCount = stats.dailyScans?.length > 0 
    ? Math.max(...stats.dailyScans.map((d) => d.count), 1) 
    : 1;

  // Render Daily Scans SVG Line Chart
  const renderTrendChart = () => {
    if (!stats.dailyScans || stats.dailyScans.length === 0) {
      return (
        <div className="h-48 flex items-center justify-center text-gray-400 text-xs">
          Tidak ada data aktivitas harian.
        </div>
      );
    }

    const width = 600;
    const height = 180;
    const padding = 25;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;
    const pointsCount = stats.dailyScans.length;

    // Map daily data to coordinate points
    const points = stats.dailyScans.map((d, index) => {
      const x = padding + (index / (pointsCount - 1)) * chartWidth;
      const y = height - padding - (d.count / maxDailyCount) * chartHeight;
      return { x, y, ...d };
    });

    const pathData = points.reduce(
      (path, pt, i) => (i === 0 ? `M ${pt.x} ${pt.y}` : `${path} L ${pt.x} ${pt.y}`),
      ""
    );

    const areaData = points.length > 0
      ? `${pathData} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`
      : "";

    return (
      <div className="relative w-full overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto min-w-[500px]">
          {/* Y Axis Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
            const y = padding + (1 - ratio) * chartHeight;
            const labelValue = Math.round(ratio * maxDailyCount);
            return (
              <g key={i} className="opacity-40">
                <line
                  x1={padding}
                  y1={y}
                  x2={width - padding}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <text x={padding - 8} y={y + 4} textAnchor="end" className="text-[9px] fill-gray-400 font-mono">
                  {labelValue}
                </text>
              </g>
            );
          })}

          {/* Area fill under curve */}
          <path d={areaData} fill="url(#blue-gradient)" className="opacity-15" />

          {/* Core trend line */}
          <path d={pathData} fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

          {/* Data dot nodes & labels */}
          {points.map((pt, i) => (
            <g key={i} className="group/node">
              <circle
                cx={pt.x}
                cy={pt.y}
                r="3.5"
                fill="#2563eb"
                stroke="#ffffff"
                strokeWidth="1.5"
                className="transition hover:r-5 cursor-pointer"
              />
              {/* Highlight tooltips on node hover */}
              <g className="opacity-0 group-hover/node:opacity-100 transition duration-150 pointer-events-none">
                <rect
                  x={pt.x - 25}
                  y={pt.y - 24}
                  width="50"
                  height="16"
                  rx="4"
                  fill="#1e293b"
                />
                <text
                  x={pt.x}
                  y={pt.y - 13}
                  textAnchor="middle"
                  fill="#ffffff"
                  className="text-[9px] font-bold font-mono"
                >
                  {pt.count} scan
                </text>
              </g>
            </g>
          ))}

          {/* X Axis Labels */}
          {points.map((pt, i) => {
            // Only show alternate labels to prevent overlapping
            if (i % 2 !== 0 && pointsCount > 7) return null;
            return (
              <text
                key={i}
                x={pt.x}
                y={height - 6}
                textAnchor="middle"
                className="text-[9px] fill-gray-400 font-medium"
              >
                {pt.date}
              </text>
            );
          })}

          {/* Gradient Definition */}
          <defs>
            <linearGradient id="blue-gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    );
  };

  return (
    <div className="space-y-6" id="dashboard-stats-card">
      {/* Overview Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4 shadow-2xs">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <BarChart2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total QR Aktif</p>
            <h3 className="text-2xl font-bold text-gray-900 mt-0.5">{totalQR}</h3>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4 shadow-2xs">
          <div className="w-12 h-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Pemindaian</p>
            <h3 className="text-2xl font-bold text-gray-900 mt-0.5">{totalScans}</h3>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4 shadow-2xs">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Rata-rata Scan / QR</p>
            <h3 className="text-2xl font-bold text-gray-900 mt-0.5">{averageScans}</h3>
          </div>
        </div>
      </div>

      {/* Main Charts Block */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend line chart */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-semibold text-gray-900">Tren Pemindaian Massal</h4>
              <p className="text-xs text-gray-500">Jumlah pemindaian terdeteksi dalam 14 hari terakhir</p>
            </div>
            <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded">Real-time</span>
          </div>
          <div className="pt-2">{renderTrendChart()}</div>
        </div>

        {/* Top Performers */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
          <div>
            <h4 className="text-sm font-semibold text-gray-900">QR Code Berkinerja Terbaik</h4>
            <p className="text-xs text-gray-500">Berdasarkan total pindaian terbanyak</p>
          </div>

          <div className="space-y-3.5 max-h-56 overflow-y-auto">
            {stats.topPerformance?.length === 0 ? (
              <div className="text-center text-gray-400 text-xs py-8">Belum ada performa terekam.</div>
            ) : (
              stats.topPerformance?.map((item, index) => (
                <div key={index} className="flex items-center justify-between bg-gray-50/50 rounded-xl p-3 border border-gray-100/50">
                  <div className="min-w-0 flex-1 pr-2">
                    <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded mr-1.5">
                      #{index + 1}
                    </span>
                    <span className="text-xs font-semibold text-gray-800 truncate block sm:inline">{item.name}</span>
                    <span className="text-[10px] text-gray-400 font-mono block truncate">{item.url}</span>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="text-xs font-extrabold text-gray-800 bg-white px-2 py-1 rounded-lg border border-gray-100 shadow-3xs">
                      {item.count} scan
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Demographics distributions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Devices */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-3">
          <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
            <Monitor className="w-4 h-4 text-gray-400" />
            Distribusi Perangkat (Device)
          </h4>
          <div className="space-y-2 pt-2">
            {stats.scansByDevice?.length === 0 ? (
              <div className="text-center text-gray-400 text-xs py-4">Menunggu data...</div>
            ) : (
              stats.scansByDevice?.map((dev, i) => {
                const percentage = totalScans > 0 ? Math.round((dev.value / totalScans) * 100) : 0;
                return (
                  <div key={i} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-gray-700">{dev.name}</span>
                      <span className="text-gray-500">{dev.value} ({percentage}%)</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-1.5">
                      <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${percentage}%` }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Browsers */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-3">
          <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
            <Globe className="w-4 h-4 text-gray-400" />
            Browser Terbanyak
          </h4>
          <div className="space-y-2 pt-2">
            {stats.scansByBrowser?.length === 0 ? (
              <div className="text-center text-gray-400 text-xs py-4">Menunggu data...</div>
            ) : (
              stats.scansByBrowser?.map((br, i) => {
                const percentage = totalScans > 0 ? Math.round((br.value / totalScans) * 100) : 0;
                return (
                  <div key={i} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-gray-700">{br.name}</span>
                      <span className="text-gray-500">{br.value} ({percentage}%)</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-1.5">
                      <div className="bg-purple-600 h-1.5 rounded-full" style={{ width: `${percentage}%` }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Referrers */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-3">
          <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-gray-400" />
            Sumber Referer
          </h4>
          <div className="space-y-2 pt-2">
            {stats.scansByReferer?.length === 0 ? (
              <div className="text-center text-gray-400 text-xs py-4">Menunggu data...</div>
            ) : (
              stats.scansByReferer?.map((ref, i) => {
                const percentage = totalScans > 0 ? Math.round((ref.value / totalScans) * 100) : 0;
                return (
                  <div key={i} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-gray-700 truncate max-w-[120px] inline-block">{ref.name}</span>
                      <span className="text-gray-500">{ref.value} ({percentage}%)</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-1.5">
                      <div className="bg-green-600 h-1.5 rounded-full" style={{ width: `${percentage}%` }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Real-time scan logs table */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-semibold text-gray-900">Log Aktivitas Pemindaian Terbaru</h4>
            <p className="text-xs text-gray-500">Mencatat data pindaian langsung yang masuk ke tautan redirect</p>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-gray-400" />
            <input
              type="text"
              placeholder="Filter log..."
              value={logSearch}
              onChange={(e) => setLogSearch(e.target.value)}
              className="pl-8.5 pr-4 py-1.5 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-gray-800 bg-gray-50"
            />
          </div>
        </div>

        {filteredScans.length === 0 ? (
          <div className="border border-dashed border-gray-100 rounded-xl p-8 text-center text-gray-400 text-xs">
            Tidak ada log pemindaian yang terekam atau sesuai filter.
          </div>
        ) : (
          <div className="overflow-x-auto border border-gray-100 rounded-xl max-h-72">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-gray-50 text-gray-500 border-b border-gray-100 font-semibold">
                  <th className="p-3">Waktu</th>
                  <th className="p-3">ID QR</th>
                  <th className="p-3">Perangkat</th>
                  <th className="p-3">Browser</th>
                  <th className="p-3">Referer</th>
                  <th className="p-3">Alamat IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 text-gray-600">
                {filteredScans.map((scan) => (
                  <tr key={scan.id} className="hover:bg-gray-50/50">
                    <td className="p-3 font-mono text-[10px] text-gray-400">
                      {new Date(scan.timestamp).toLocaleString("id-ID")}
                    </td>
                    <td className="p-3">
                      <span className="font-semibold text-blue-600 font-mono bg-blue-50/60 px-1.5 py-0.5 rounded text-[10px]">
                        /r/{scan.shortId}
                      </span>
                    </td>
                    <td className="p-3 text-gray-700 font-medium">{scan.device}</td>
                    <td className="p-3">{scan.browser}</td>
                    <td className="p-3 truncate max-w-[120px]">{scan.referer}</td>
                    <td className="p-3 font-mono text-gray-400 text-[10px]">{scan.ip}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Danger Zone: Reset Data */}
      <div className="border border-red-100 bg-red-50/30 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <div>
            <h5 className="text-xs font-bold text-red-900 uppercase tracking-wider">Zona Bahaya</h5>
            <p className="text-xs text-red-700/80 mt-0.5">
              Reset database akan menghapus semua QR Code buatan Anda beserta riwayat pemindaian terkumpul, kemudian mengembalikannya ke template sampel.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            if (confirm("Apakah Anda yakin ingin me-reset database dan menghapus semua data tracker?")) {
              onReset();
            }
          }}
          className="flex items-center gap-2 px-4 py-2 border border-red-200 hover:border-red-300 bg-white text-red-600 hover:text-red-700 rounded-xl text-xs font-bold transition shadow-3xs"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset & Hapus Semua Data
        </button>
      </div>
    </div>
  );
};
