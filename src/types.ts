export interface QRCodeItem {
  id: string;
  url: string;
  name: string;
  shortId: string;
  scanCount: number;
  createdAt: string;
}

export interface QRCodeDesign {
  size: number;
  foregroundColor: string;
  backgroundColor: string;
  dotStyle: 'square' | 'dots' | 'rounded' | 'classy';
  eyeStyle: 'square' | 'rounded' | 'circle' | 'extra-rounded';
  logoUrl: string | null;
  logoSize: number; // percentage of QR size, e.g., 20
  errorCorrectionLevel: 'L' | 'M' | 'Q' | 'H';
}

export interface ScanEvent {
  id: string;
  qrId: string;
  shortId: string;
  timestamp: string;
  userAgent: string;
  browser: string;
  device: string;
  referer: string;
  ip: string;
}

export interface DashboardStatsData {
  totalQR: number;
  totalScans: number;
  dailyScans: { date: string; count: number }[];
  scansByDevice: { name: string; value: number }[];
  scansByBrowser: { name: string; value: number }[];
  scansByReferer: { name: string; value: number }[];
  topPerformance: { name: string; url: string; count: number; shortId: string }[];
}
