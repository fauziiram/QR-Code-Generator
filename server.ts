import express from "express";
import path from "path";
import fs from "fs/promises";
import { existsSync } from "fs";
import { createServer as createViteServer } from "vite";
import { QRCodeItem, ScanEvent } from "./src/types";

// Helper to generate unique alphanumeric ID of length N
function generateShortId(length = 6): string {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// User-Agent parser to extract Browser and Device
function parseUserAgent(ua: string | undefined): { browser: string; device: string } {
  if (!ua) return { browser: "Unknown", device: "Desktop" };
  
  let browser = "Other";
  let device = "Desktop";
  const uaLower = ua.toLowerCase();
  
  // Device detection
  if (/tablet|ipad|playbook|silk/i.test(uaLower)) {
    device = "Tablet";
  } else if (/mobile|iphone|ipod|android|blackberry|iemobile|opera mini/i.test(uaLower)) {
    device = "Mobile";
  }
  
  // Browser detection
  if (/edg/i.test(uaLower)) {
    browser = "Edge";
  } else if (/chrome|crios/i.test(uaLower) && !/edge|edg|opr/i.test(uaLower)) {
    browser = "Chrome";
  } else if (/firefox|fxios/i.test(uaLower)) {
    browser = "Firefox";
  } else if (/safari/i.test(uaLower) && !/chrome|crios|opr|edge|edg/i.test(uaLower)) {
    browser = "Safari";
  } else if (/opr|opera/i.test(uaLower)) {
    browser = "Opera";
  }
  
  return { browser, device };
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ extended: true, limit: "50mb" }));

  // Ensure database directory and file exist
  const dataDir = path.join(process.cwd(), "data");
  const dbPath = path.join(dataDir, "db.json");

  async function initDb() {
    try {
      await fs.mkdir(dataDir, { recursive: true });
      if (!existsSync(dbPath)) {
        await fs.writeFile(dbPath, JSON.stringify({ qrCodes: [], scans: [] }, null, 2));
      }
    } catch (e) {
      console.error("Failed to initialize database:", e);
    }
  }
  await initDb();

  // Helper to read DB
  async function readDb(): Promise<{ qrCodes: QRCodeItem[]; scans: ScanEvent[] }> {
    try {
      const content = await fs.readFile(dbPath, "utf-8");
      return JSON.parse(content);
    } catch (e) {
      console.error("Failed to read database:", e);
      return { qrCodes: [], scans: [] };
    }
  }

  // Helper to write DB
  async function writeDb(data: { qrCodes: QRCodeItem[]; scans: ScanEvent[] }) {
    try {
      await fs.writeFile(dbPath, JSON.stringify(data, null, 2));
    } catch (e) {
      console.error("Failed to write database:", e);
    }
  }

  // Seeding default sample if requested or empty
  async function seedDefaultDataIfEmpty() {
    const data = await readDb();
    if (data.qrCodes.length === 0) {
      const sampleCodes: QRCodeItem[] = [
        {
          id: "qr_1",
          name: "Google Indonesia",
          url: "https://www.google.co.id",
          shortId: "googID",
          scanCount: 14,
          createdAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString()
        },
        {
          id: "qr_2",
          name: "Vite Documentation",
          url: "https://vite.dev",
          shortId: "vitedv",
          scanCount: 8,
          createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString()
        },
        {
          id: "qr_3",
          name: "Tailwind CSS Play",
          url: "https://play.tailwindcss.com",
          shortId: "twplay",
          scanCount: 22,
          createdAt: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString()
        }
      ];

      const sampleScans: ScanEvent[] = [];
      const referers = ["Direct", "https://instagram.com", "https://facebook.com", "https://t.co", "https://linkedin.com"];
      const browsers = ["Chrome", "Safari", "Firefox", "Edge", "Opera"];
      const devices = ["Mobile", "Desktop", "Tablet"];

      // Seed mock scan events
      sampleCodes.forEach((code) => {
        for (let i = 0; i < code.scanCount; i++) {
          const hoursAgo = Math.floor(Math.random() * 72);
          const timestamp = new Date(Date.now() - hoursAgo * 3600 * 1000).toISOString();
          sampleScans.push({
            id: `scan_${generateShortId(8)}`,
            qrId: code.id,
            shortId: code.shortId,
            timestamp,
            userAgent: "Mozilla/5.0 ...",
            browser: browsers[Math.floor(Math.random() * browsers.length)],
            device: devices[Math.floor(Math.random() * devices.length)],
            referer: referers[Math.floor(Math.random() * referers.length)],
            ip: `192.168.1.${Math.floor(Math.random() * 254) + 1}`
          });
        }
      });

      data.qrCodes = sampleCodes;
      data.scans = sampleScans;
      await writeDb(data);
    }
  }
  await seedDefaultDataIfEmpty();

  // Redirect link tracking handler
  app.get("/r/:shortId", async (req, res) => {
    const { shortId } = req.params;
    const dbData = await readDb();
    
    const qrIndex = dbData.qrCodes.findIndex((qr) => qr.shortId === shortId);
    if (qrIndex === -1) {
      // Not found, send a simple stylized 404 page
      return res.status(404).send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Link Tidak Ditemukan</title>
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; text-align: center; padding: 50px 20px; background-color: #f9fafb; color: #111827; }
            .container { max-width: 500px; margin: 0 auto; background: white; padding: 40px; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); }
            h1 { font-size: 24px; margin-bottom: 10px; color: #ef4444; }
            p { font-size: 16px; color: #4b5563; margin-bottom: 20px; }
            a { display: inline-block; background-color: #2563eb; color: white; padding: 10px 20px; border-radius: 6px; text-decoration: none; font-weight: 500; }
            a:hover { background-color: #1d4ed8; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>404 - QR Code Tidak Aktif</h1>
            <p>Maaf, QR Code yang Anda pindai tidak terdaftar di sistem kami atau sudah dinonaktifkan.</p>
            <a href="/">Kembali ke Generator</a>
          </div>
        </body>
        </html>
      `);
    }

    const qr = dbData.qrCodes[qrIndex];
    
    // Log the scan event
    const uaHeader = req.get("User-Agent");
    const { browser, device } = parseUserAgent(uaHeader);
    
    let rawReferer = req.get("Referer") || "Direct";
    if (rawReferer !== "Direct") {
      try {
        const refUrl = new URL(rawReferer);
        rawReferer = refUrl.hostname;
      } catch {
        // use raw referer
      }
    }

    const ip = req.headers["x-forwarded-for"]?.toString().split(",")[0].trim() || req.socket.remoteAddress || "Unknown";

    const scanEvent: ScanEvent = {
      id: `scan_${generateShortId(8)}`,
      qrId: qr.id,
      shortId: qr.shortId,
      timestamp: new Date().toISOString(),
      userAgent: uaHeader || "Unknown",
      browser,
      device,
      referer: rawReferer,
      ip
    };

    // Update QR Code stats
    qr.scanCount += 1;
    dbData.scans.push(scanEvent);
    
    await writeDb(dbData);

    // Redirect to the original URL
    res.redirect(302, qr.url);
  });

  // --- API Routes ---

  // Get all QR codes
  app.get("/api/qr-codes", async (req, res) => {
    const data = await readDb();
    res.json(data.qrCodes);
  });

  // Bulk / single create QR codes
  app.post("/api/qr-codes", async (req, res) => {
    const { items } = req.body; // array of { url: string, name: string }
    if (!items || !Array.isArray(items)) {
      return res.status(400).json({ error: "Format request tidak valid, 'items' harus berupa array." });
    }

    const dbData = await readDb();
    const newItems: QRCodeItem[] = [];

    // Map existing shortIds to prevent duplicates
    const existingShortIds = new Set(dbData.qrCodes.map((qr) => qr.shortId));

    for (const item of items) {
      if (!item.url) continue;

      let name = item.name?.trim() || "";
      if (!name) {
        try {
          const parsedUrl = new URL(item.url);
          name = parsedUrl.hostname;
        } catch {
          name = "Tanpa Nama";
        }
      }

      // Generate a unique short ID
      let shortId = generateShortId(6);
      while (existingShortIds.has(shortId)) {
        shortId = generateShortId(6);
      }
      existingShortIds.add(shortId);

      const newItem: QRCodeItem = {
        id: `qr_${generateShortId(8)}`,
        name,
        url: item.url,
        shortId,
        scanCount: 0,
        createdAt: new Date().toISOString()
      };

      newItems.push(newItem);
    }

    dbData.qrCodes = [...newItems, ...dbData.qrCodes];
    await writeDb(dbData);

    res.status(201).json({
      message: `${newItems.length} QR Code berhasil dibuat`,
      created: newItems
    });
  });

  // Delete a QR Code
  app.delete("/api/qr-codes/:id", async (req, res) => {
    const { id } = req.params;
    const dbData = await readDb();

    const qrIndex = dbData.qrCodes.findIndex((qr) => qr.id === id);
    if (qrIndex === -1) {
      return res.status(404).json({ error: "QR Code tidak ditemukan" });
    }

    const qr = dbData.qrCodes[qrIndex];
    // Remove QR code
    dbData.qrCodes.splice(qrIndex, 1);
    // Remove related scans
    dbData.scans = dbData.scans.filter((scan) => scan.qrId !== id);

    await writeDb(dbData);
    res.json({ message: "QR Code dan data pemindaian berhasil dihapus" });
  });

  // Get aggregated stats and scan history for Dashboard
  app.get("/api/scans-history", async (req, res) => {
    const dbData = await readDb();
    
    // Aggregates
    const totalQR = dbData.qrCodes.length;
    const totalScans = dbData.scans.length;

    // Daily scans timeline (last 14 days)
    const dailyMap: { [date: string]: number } = {};
    for (let i = 13; i >= 0; i--) {
      const dateStr = new Date(Date.now() - i * 24 * 3600 * 1000).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short"
      });
      dailyMap[dateStr] = 0;
    }

    dbData.scans.forEach((scan) => {
      const scanDate = new Date(scan.timestamp);
      // Only include scans within 14 days for timeline
      const diffTime = Math.abs(Date.now() - scanDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays <= 14) {
        const dateStr = scanDate.toLocaleDateString("id-ID", {
          day: "numeric",
          month: "short"
        });
        if (dailyMap[dateStr] !== undefined) {
          dailyMap[dateStr]++;
        }
      }
    });

    const dailyScans = Object.keys(dailyMap).map((date) => ({
      date,
      count: dailyMap[date]
    }));

    // Scans by device
    const deviceMap: { [dev: string]: number } = {};
    dbData.scans.forEach((scan) => {
      deviceMap[scan.device] = (deviceMap[scan.device] || 0) + 1;
    });
    const scansByDevice = Object.keys(deviceMap).map((name) => ({
      name,
      value: deviceMap[name]
    }));

    // Scans by browser
    const browserMap: { [br: string]: number } = {};
    dbData.scans.forEach((scan) => {
      browserMap[scan.browser] = (browserMap[scan.browser] || 0) + 1;
    });
    const scansByBrowser = Object.keys(browserMap).map((name) => ({
      name,
      value: browserMap[name]
    }));

    // Scans by referer
    const refererMap: { [ref: string]: number } = {};
    dbData.scans.forEach((scan) => {
      refererMap[scan.referer] = (refererMap[scan.referer] || 0) + 1;
    });
    const scansByReferer = Object.keys(refererMap).map((name) => ({
      name,
      value: refererMap[name]
    }));

    // Top performance
    const topPerformance = [...dbData.qrCodes]
      .sort((a, b) => b.scanCount - a.scanCount)
      .slice(0, 5)
      .map((qr) => ({
        name: qr.name,
        url: qr.url,
        count: qr.scanCount,
        shortId: qr.shortId
      }));

    res.json({
      totalQR,
      totalScans,
      dailyScans,
      scansByDevice,
      scansByBrowser,
      scansByReferer,
      topPerformance,
      rawScans: dbData.scans.slice(-100).reverse() // Include last 100 raw scans
    });
  });

  // Reset database
  app.post("/api/reset", async (req, res) => {
    await writeDb({ qrCodes: [], scans: [] });
    await seedDefaultDataIfEmpty();
    res.json({ message: "Database berhasil di-reset" });
  });

  // Vite development server / production client assets
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
