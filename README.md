# QRCraft - QR Code Generator

Generator QR Code massal dengan desain kustomisasi, import CSV/Excel, dan download bulk (ZIP/PDF). Semua proses dilakukan di browser (client-side).

## Fitur

- **Generate Massal** - Buat banyak QR Code sekaligus
- **Input Manual** - Masukkan URL satu per satu atau bulk paste
- **Import Berkas** - Import dari file CSV atau Excel (.xlsx)
- **Desain Kustomisasi** - Atur warna, bentuk dot, eye style, dan logo
- **Download ZIP** - Unduh semua QR Code dalam satu file ZIP
- **Download PDF** - Export ke PDF dengan layout rapi
- **Download Individual** - Unduh QR Code satuan sebagai PNG

## Tech Stack

| Technology | Kegunaan |
|------------|----------|
| React 19 | UI Framework |
| TypeScript | Type Safety |
| Tailwind CSS 4 | Styling |
| Vite 6 | Build Tool |
| qrcode | Generate QR Code |
| Lucide React | Icons |
| PapaParse | Parse CSV |
| SheetJS | Parse Excel |
| jsPDF | Export PDF |
| JSZip | Export ZIP |

## Instalasi

### Prerequisites
- Node.js >= 18

### Langkah

1. Clone repository
   ```bash
   git clone <repository-url>
   cd qrcode-generator
   ```

2. Install dependencies
   ```bash
   npm install
   ```

3. Jalankan development server
   ```bash
   npm run dev
   ```

4. Buka browser
   ```
   http://localhost:5173
   ```

## Perintah

| Perintah | Deskripsi |
|----------|-----------|
| `npm run dev` | Development server |
| `npm run build` | Build untuk production |
| `npm run preview` | Preview build production |
| `npm run lint` | Type checking |

## Deploy ke Vercel

1. Push kode ke GitHub
2. Import project di [vercel.com](https://vercel.com)
3. Vercel akan otomatis detect Vite dan deploy
4. Tidak perlu konfigurasi apapun

## Struktur Project

```
qrcode-generator/
├── src/
│   ├── components/
│   │   ├── BulkImport.tsx     # Import CSV/Excel
│   │   ├── DesignCustomizer.tsx # Pengaturan desain
│   │   ├── ManualInput.tsx    # Input URL manual
│   │   ├── QRList.tsx         # Daftar QR & download
│   │   └── QRRenderer.tsx     # Render QR Code
│   ├── App.tsx                # Main app
│   ├── index.css              # Styles
│   ├── main.tsx               # Entry point
│   └── types.ts               # TypeScript types
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Penggunaan

### 1. Input URL
- **Manual**: Masukkan URL satu per satu atau bulk paste
- **Import**: Upload file CSV/Excel dengan kolom `url` dan `name`

### 2. Kustomisasi Desain
- Warna foreground & background
- Bentuk dot (square/dots/rounded/classy)
- Bentuk eye (square/rounded/circle/extra-rounded)
- Upload logo (opsional)
- Error correction level (L/M/Q/H)

### 3. Download
- Pilih QR Code yang ingin diunduh
- Download sebagai PNG, ZIP, atau PDF

## Format Import CSV

```csv
name,url
Google,https://google.com
Facebook,https://facebook.com
```

## Catatan

- Semua QR Code dihasilkan secara lokal di browser
- Tidak ada data yang disimpan di server
- Refresh halaman akan menghapus semua QR Code yang telah dibuat
- Cocok untuk deploy di Vercel Free tier

## License

MIT
