import React, { useEffect, useRef } from "react";
import QRCode from "qrcode";
import { QRCodeDesign } from "../types";

// Helper to check if a module is part of the 3 large finders (eyes)
export function isEye(row: number, col: number, size: number): boolean {
  if (row < 7 && col < 7) return true; // Top-Left
  if (row < 7 && col >= size - 7) return true; // Top-Right
  if (row >= size - 7 && col < 7) return true; // Bottom-Left
  return false;
}

// Draw rounded rectangle
function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  if (w < 2 * r) r = w / 2;
  if (h < 2 * r) r = h / 2;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fill();
}

// Draw elegant leaf shape (top-left & bottom-right rounded, top-right & bottom-left sharp)
function drawCustomLeafRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w, y); // Top-right sharp
  ctx.arcTo(x + w, y + h, x, y + h, r); // Bottom-right rounded
  ctx.lineTo(x, y + h); // Bottom-left sharp
  ctx.arcTo(x, y, x + w, y, r); // Top-left rounded
  ctx.closePath();
  ctx.fill();
}

// Draw custom eye at coordinates
function drawEye(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  cellSize: number,
  eyeStyle: "square" | "rounded" | "circle" | "extra-rounded",
  foregroundColor: string,
  backgroundColor: string
) {
  const size = cellSize * 7;
  const r = cellSize * 2; // radius for rounded eyes
  
  ctx.save();
  ctx.fillStyle = foregroundColor;

  // 1. Draw Outer Frame (7x7 cells)
  if (eyeStyle === "square") {
    ctx.fillRect(x, y, size, size);
  } else if (eyeStyle === "rounded") {
    drawRoundedRect(ctx, x, y, size, size, r);
  } else if (eyeStyle === "circle") {
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (eyeStyle === "extra-rounded") {
    drawCustomLeafRect(ctx, x, y, size, size, size / 2);
  }

  // 2. Draw Inner Gap (5x5 cells, centered)
  ctx.fillStyle = backgroundColor;
  const gapOffset = cellSize;
  const gapSize = cellSize * 5;
  const gapR = cellSize * 1.2;
  
  if (eyeStyle === "square") {
    ctx.fillRect(x + gapOffset, y + gapOffset, gapSize, gapSize);
  } else if (eyeStyle === "rounded") {
    drawRoundedRect(ctx, x + gapOffset, y + gapOffset, gapSize, gapSize, gapR);
  } else if (eyeStyle === "circle") {
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size / 2, gapSize / 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (eyeStyle === "extra-rounded") {
    drawCustomLeafRect(ctx, x + gapOffset, y + gapOffset, gapSize, gapSize, gapSize / 2);
  }

  // 3. Draw Inner Pupil (3x3 cells, centered)
  ctx.fillStyle = foregroundColor;
  const pupilOffset = cellSize * 2;
  const pupilSize = cellSize * 3;
  const pupilR = cellSize * 0.7;
  
  if (eyeStyle === "square") {
    ctx.fillRect(x + pupilOffset, y + pupilOffset, pupilSize, pupilSize);
  } else if (eyeStyle === "rounded") {
    drawRoundedRect(ctx, x + pupilOffset, y + pupilOffset, pupilSize, pupilSize, pupilR);
  } else if (eyeStyle === "circle") {
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size / 2, pupilSize / 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (eyeStyle === "extra-rounded") {
    drawCustomLeafRect(ctx, x + pupilOffset, y + pupilOffset, pupilSize, pupilSize, pupilSize / 2);
  }

  ctx.restore();
}

// CORE FUNCTION: Generate canvas asynchronously
export async function generateQRCanvas(
  text: string,
  design: QRCodeDesign
): Promise<HTMLCanvasElement> {
  const canvas = document.createElement("canvas");
  const size = design.size;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not get 2d context");
  }

  // Draw background
  ctx.fillStyle = design.backgroundColor;
  ctx.fillRect(0, 0, size, size);

  // Generate raw QR code matrix
  const ecLevelMap: { [key: string]: "low" | "medium" | "quartile" | "high" } = {
    L: "low",
    M: "medium",
    Q: "quartile",
    H: "high"
  };
  
  const qr = QRCode.create(text, {
    errorCorrectionLevel: ecLevelMap[design.errorCorrectionLevel] || "medium"
  });

  const moduleCount = qr.modules.size;
  // Margins: let's give a nice quiet zone (border) of around 4 modules
  const quietZoneModules = 3;
  const totalModules = moduleCount + quietZoneModules * 2;
  const cellSize = size / totalModules;
  const startOffset = quietZoneModules * cellSize;

  ctx.fillStyle = design.foregroundColor;

  // 1. Draw Finder Patterns (Eyes) first to ensure perfect alignment
  // Top-Left Eye
  drawEye(ctx, startOffset, startOffset, cellSize, design.eyeStyle, design.foregroundColor, design.backgroundColor);
  // Top-Right Eye
  drawEye(ctx, startOffset + (moduleCount - 7) * cellSize, startOffset, cellSize, design.eyeStyle, design.foregroundColor, design.backgroundColor);
  // Bottom-Left Eye
  drawEye(ctx, startOffset, startOffset + (moduleCount - 7) * cellSize, cellSize, design.eyeStyle, design.foregroundColor, design.backgroundColor);

  // 2. Draw standard modules
  for (let r = 0; r < moduleCount; r++) {
    for (let c = 0; c < moduleCount; c++) {
      // Skip finder patterns (already drawn)
      if (isEye(r, c, moduleCount)) continue;

      const isDark = qr.modules.get(r, c);
      if (isDark) {
        const x = startOffset + c * cellSize;
        const y = startOffset + r * cellSize;

        if (design.dotStyle === "square") {
          ctx.fillRect(x, y, cellSize, cellSize);
        } else if (design.dotStyle === "dots") {
          ctx.beginPath();
          ctx.arc(x + cellSize / 2, y + cellSize / 2, cellSize / 2 * 0.85, 0, Math.PI * 2);
          ctx.fill();
        } else if (design.dotStyle === "rounded") {
          drawRoundedRect(ctx, x, y, cellSize, cellSize, cellSize * 0.35);
        } else if (design.dotStyle === "classy") {
          // Elegant diamond-leaf shape
          ctx.beginPath();
          ctx.moveTo(x + cellSize / 2, y);
          ctx.lineTo(x + cellSize, y + cellSize / 2);
          ctx.lineTo(x + cellSize / 2, y + cellSize);
          ctx.lineTo(x, y + cellSize / 2);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
  }

  // 3. Draw Logo if provided
  if (design.logoUrl) {
    const logoImg = new Image();
    logoImg.crossOrigin = "anonymous";
    logoImg.src = design.logoUrl;

    await new Promise<void>((resolve) => {
      logoImg.onload = () => {
        const logoPercent = design.logoSize / 100;
        const logoW = size * logoPercent;
        const logoH = size * logoPercent;
        const logoX = (size - logoW) / 2;
        const logoY = (size - logoH) / 2;

        // Draw a clean background badge for the logo (with soft padding)
        const badgePadding = cellSize * 0.8;
        ctx.fillStyle = design.backgroundColor;
        
        // Draw badge container
        drawRoundedRect(
          ctx,
          logoX - badgePadding,
          logoY - badgePadding,
          logoW + badgePadding * 2,
          logoH + badgePadding * 2,
          cellSize * 1.5
        );

        // Optionally, draw a subtle outer border around the logo badge
        ctx.strokeStyle = design.foregroundColor;
        ctx.lineWidth = cellSize * 0.2;
        ctx.stroke();

        // Draw the logo itself
        ctx.drawImage(logoImg, logoX, logoY, logoW, logoH);
        resolve();
      };

      logoImg.onerror = () => {
        console.warn("Failed to load QR code logo");
        resolve(); // Continue anyway without logo
      };
    });
  }

  return canvas;
}

interface QRRendererProps {
  text: string;
  design: QRCodeDesign;
  className?: string;
  onRendered?: (dataUrl: string) => void;
  id?: string;
}

export const QRRenderer: React.FC<QRRendererProps> = ({
  text,
  design,
  className = "",
  onRendered,
  id
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;

    async function render() {
      try {
        const canvas = await generateQRCanvas(text, design);
        if (!active) return;

        if (containerRef.current) {
          containerRef.current.innerHTML = "";
          canvas.className = "w-full h-auto rounded-lg shadow-sm max-w-full";
          canvas.id = id || `canvas_${Math.random().toString(36).substr(2, 9)}`;
          containerRef.current.appendChild(canvas);

          if (onRendered) {
            onRendered(canvas.toDataURL("image/png"));
          }
        }
      } catch (err) {
        console.error("Failed to render QR Code on Canvas:", err);
      }
    }

    render();

    return () => {
      active = false;
    };
  }, [text, design, onRendered, id]);

  return (
    <div
      ref={containerRef}
      className={`relative flex items-center justify-center overflow-hidden aspect-square ${className}`}
      style={{ maxWidth: "100%" }}
    />
  );
};
