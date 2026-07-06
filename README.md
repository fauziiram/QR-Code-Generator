# QRCraft - QR Code Generator & Tracker

Generator QR Code massal dengan desain kustomisasi, import CSV/Excel, download bulk (ZIP/PDF), dan dashboard tracking pemindaian.

## Fitur Utama

### Generator QR Code
- **Generate Massal** - Buat banyak QR Code sekaligus
- **Input Manual** - Masukkan URL satu per satu
- **Import Berkas** - Import dari file CSV atau Excel (.xlsx)
- **Desain Kustomisasi** - Atur warna, bentuk dot, eye style, dan logo
- **Error Correction** - Level koreksi error (L/M/Q/H)

### Download & Export
- **Download ZIP** - Unduh semua QR Code dalam file ZIP
- **Download PDF** - Export ke PDF dengan layout rapi
- **Download Individual** - Unduh QR Code satuan

### Dashboard Analytics
- **Tracking Pemindaian** - Monitor scan real-time via redirect link
- **Statistik Harian** - Grafik pemindaian 14 hari terakhir
- **Analisis Device** - Breakdown perangkat (Mobile/Desktop/Tablet)
- **Analisis Browser** - Distribusi browser pengunjung
- **Sumber Traffic** - Tracking referer/ sumber kunjungan
- **Top Performance** - QR Code dengan scan terbanyak

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, TypeScript, Tailwind CSS 4 |
| Backend | Express.js, Node.js |
| Build Tool | Vite 6 |
| QR Generation | qrcode library |
| Icons | Lucide React |
| Animation | Motion (Framer Motion) |
| CSV Parser | PapaParse |
| Excel Parser | SheetJS (xlsx) |
| PDF Export | jsPDF |
| ZIP Export | JSZip |
| Database | JSON file (local) |

## Instalasi

### Prerequisites
- Node.js >= 18
- npm atau yarn

### Langkah Instalasi

1. **Clone repository**
   ```bash
   git clone <repository-url>
   cd qrcode-generator
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Konfigurasi environment** (opsional)
   ```bash
   cp .env.example .env.local
   ```
   Edit `.env.local` sesuai kebutuhan.

4. **Jalankan development server**
   ```bash
   npm run dev
   ```

5. **Buka browser**
   ```
   http://localhost:3000
   ```

## Perintah NPM

| Perintah | Deskripsi |
|----------|-----------|
| `npm run dev` | Jalankan development server |
| `npm run build` | Build untuk production |
| `npm start` | Jalankan production server |
| `npm run lint` | Type checking dengan TypeScript |

## Struktur Project

```
qrcode-generator/
├── data/
│   └── db.json              # Database JSON lokal
├── src/
│   ├── components/
│   │   ├── BulkImport.tsx   # Komponen import CSV/Excel
│   │   ├── DashboardStats.tsx # Dashboard analytics
│   │   ├── DesignCustomizer.tsx # Pengaturan desain QR
│   │   ├── ManualInput.tsx  # Input URL manual
│   │   ├── QRList.tsx       # Daftar QR Code
│   │   └── QRRenderer.tsx   # Render QR Code
│   ├── App.tsx              # Main application
│   ├── index.css            # Global styles
│   ├── main.tsx             # Entry point
│   └── types.ts             # TypeScript types
├── server.ts                # Express backend
├── index.html               # HTML template
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## API Endpoints

### QR Codes

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| `GET` | `/api/qr-codes` | Ambil semua QR Code |
| `POST` | `/api/qr-codes` | Buat QR Code (single/bulk) |
| `DELETE` | `/api/qr-codes/:id` | Hapus QR Code |

### Analytics

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| `GET` | `/api/scans-history` | Ambil statistik & riwayat scan |
| `POST` | `/api/reset` | Reset database ke data sample |

### Tracking

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| `GET` | `/r/:shortId` | Redirect tracking link |

### Request Body Example

**POST /api/qr-codes**
```json
{
  "items": [
    { "url": "https://example.com", "name": "Example" },
    { "url": "https://google.com", "name": "Google" }
  ]
}
```

## Penggunaan

### 1. Generate QR Code Manual
1. Pilih tab **Generator Massal**
2. Pilih metode input **Manual**
3. Masukkan URL dan nama (opsional)
4. Klik **Tambahkan**

### 2. Import dari CSV/Excel
1. Pilih metode input **Impor Berkas**
2. Upload file CSV atau Excel
3. Format: kolom `url` (wajib) dan `name` (opsional)
4. Klik **Generate**

### 3. Kustomisasi Desain
1. Di panel **Langkah 2**, atur:
   - Warna foreground & background
   - Bentuk dot (square/dots/rounded/classy)
   - Bentuk eye (square/rounded/circle/extra-rounded)
   - Upload logo (opsional)
   - Ukuran & error correction level

### 4. Download Hasil
1. Di **Langkah 3**, pilih format download:
   - **ZIP** - Semua QR Code dalam satu file
   - **PDF** - Layout PDF dengan nama dan URL
   - **Individual** - Klik ikon download per QR Code

### 5. Monitor Analytics
1. Pilih tab **Dashboard & Lacak**
2. Lihat statistik:
   - Total QR Code & pemindaian
   - Grafik tren harian
   - Distribusi perangkat & browser
   - Sumber traffic
   - QR Code performa terbaik

## Tracking QR Code

Setiap QR Code yang dibuat memiliki short URL tracking:
```
http://localhost:3000/r/{shortId}
```

Ketika QR Code dipindai:
1. Pengunjung diarahkan ke `/r/{shortId}`
2. Sistem mencatat: timestamp, browser, device, referer, IP
3. Pengunjung di-redirect ke URL asli

## Database

Data disimpan di `data/db.json` dengan struktur:

```json
{
  "qrCodes": [
    {
      "id": "qr_xxxxxxxx",
      "name": "Google",
      "url": "https://google.com",
      "shortId": "abc123",
      "scanCount": 10,
      "createdAt": "2026-01-01T00:00:00.000Z"
    }
  ],
  "scans": [
    {
      "id": "scan_xxxxxxxx",
      "qrId": "qr_xxxxxxxx",
      "shortId": "abc123",
      "timestamp": "2026-01-01T00:00:00.000Z",
      "browser": "Chrome",
      "device": "Mobile",
      "referer": "instagram.com",
      "ip": "192.168.1.1"
    }
  ]
}
```

## Format Import

### CSV Format
```csv
name,url
Google,https://google.com
Facebook,https://facebook.com
```

### Excel Format
Buat dengan kolom `name` dan `url` di sheet pertama.

## Kontribusi

1. Fork repository
2. Buat feature branch (`git checkout -b feature/baru`)
3. Commit perubahan (`git commit -m 'Tambah fitur baru'`)
4. Push ke branch (`git push origin feature/baru`)
5. Buat Pull Request

## License

MIT License
