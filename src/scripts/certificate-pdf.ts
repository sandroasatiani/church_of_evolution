import type { Lang, TranslationContent } from '../i18n/translations';

export interface CertificateData {
  name: string;
  descendantNumber: number;
  dateISO: string;
  lang: Lang;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function formatDisplayDate(dateISO: string, lang: Lang): string {
  const date = new Date(dateISO);
  return new Intl.DateTimeFormat(lang === 'de' ? 'de-DE' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Renders the light-paper A4 landscape certificate onto a high-DPI HTML5 Canvas
 * (2480 × 1754 px — exact A4 1.414:1 landscape ratio at ~212 DPI).
 * Supports full Unicode (Latin, German umlauts, Georgian, Chinese 道) via Noto Sans.
 */
export async function renderCertificateCanvas(
  canvas: HTMLCanvasElement,
  data: CertificateData,
  t: TranslationContent['join']['cert'],
  baseUrl: string,
): Promise<void> {
  const W = 2480;
  const H = 1754;
  canvas.width = W;
  canvas.height = H;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Ensure Noto Sans webfont is ready before drawing
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const base = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;

  // 1. Warm off-white cotton archival paper background
  ctx.fillStyle = '#f6f1e6';
  ctx.fillRect(0, 0, W, H);

  try {
    const paperImg = await loadImage(`${base}images/certificate-paper.webp`);
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.drawImage(paperImg, 0, 0, W, H);
    ctx.restore();
  } catch {
    // Clean warm paper fallback already drawn
  }

  // Subtle warm archival vignette
  const grad = ctx.createRadialGradient(W / 2, H / 2, W * 0.25, W / 2, H / 2, W * 0.65);
  grad.addColorStop(0, 'rgba(255, 252, 245, 0.12)');
  grad.addColorStop(1, 'rgba(210, 196, 170, 0.16)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // 2. Orange (#e0683a) and muted sea blue (#7f93ab) double-line frame accents
  const outerPad = 88;
  const innerPad = 110;

  ctx.strokeStyle = '#e0683a';
  ctx.lineWidth = 4;
  ctx.strokeRect(outerPad, outerPad, W - outerPad * 2, H - outerPad * 2);

  ctx.strokeStyle = '#7f93ab';
  ctx.lineWidth = 2;
  ctx.strokeRect(innerPad, innerPad, W - innerPad * 2, H - innerPad * 2);

  // Corner hairline accents
  const cornerLen = 42;
  ctx.strokeStyle = '#e0683a';
  ctx.lineWidth = 3;
  const corners = [
    [outerPad - 12, outerPad - 12, 1, 1],
    [W - outerPad + 12, outerPad - 12, -1, 1],
    [outerPad - 12, H - outerPad + 12, 1, -1],
    [W - outerPad + 12, H - outerPad + 12, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * cornerLen);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * cornerLen, cy);
    ctx.stroke();
  }

  // 3. Karl's exact Church of Evolution line logo (light paper edition)
  try {
    const logoImg = await loadImage(`${base}images/coe-logo-light.svg`);
    const logoW = 540;
    const logoH = (logoW * 185) / 360;
    ctx.drawImage(logoImg, (W - logoW) / 2, 148, logoW, logoH);
  } catch {
    ctx.fillStyle = '#141c2e';
    ctx.font = '700 42px "Noto Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CHURCH OF EVOLUTION', W / 2, 260);
  }

  // Subtle divider line with golden dot
  ctx.strokeStyle = 'rgba(127, 147, 171, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 340, 470);
  ctx.lineTo(W / 2 - 24, 470);
  ctx.moveTo(W / 2 + 24, 470);
  ctx.lineTo(W / 2 + 340, 470);
  ctx.stroke();

  ctx.fillStyle = '#e0683a';
  ctx.beginPath();
  ctx.arc(W / 2, 470, 6, 0, Math.PI * 2);
  ctx.fill();

  // 4. Certificate heading & Descendant No.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5b728d';
  ctx.font = '600 28px "Noto Sans", system-ui, sans-serif';
  ctx.fillText(t.heading.toUpperCase(), W / 2, 535);

  const paddedNum = String(data.descendantNumber).padStart(4, '0');
  ctx.fillStyle = '#e0683a';
  ctx.font = '600 32px "Noto Sans", system-ui, sans-serif';
  ctx.fillText(`${t.descendantPrefix} ${paddedNum}`, W / 2, 595);

  // 5. Certification copy + Visitor Name in Noto Sans SemiBold (600)
  ctx.fillStyle = '#141c2e';
  ctx.font = '300 40px "Noto Sans", system-ui, sans-serif';
  ctx.fillText(t.certifiesPrefix, W / 2, 705);

  // Name — Noto Sans SemiBold (600), auto-scaled if long
  const displayName = data.name.trim() || 'Fellow Relative';
  let nameFontSize = 96;
  ctx.font = `600 ${nameFontSize}px "Noto Sans", system-ui, sans-serif`;
  while (ctx.measureText(displayName).width > W - 520 && nameFontSize > 46) {
    nameFontSize -= 4;
    ctx.font = `600 ${nameFontSize}px "Noto Sans", system-ui, sans-serif`;
  }
  ctx.fillStyle = '#141c2e';
  ctx.fillText(displayName, W / 2, 835);

  // Golden underline beneath the member's name
  const nameLineW = Math.min(Math.max(ctx.measureText(displayName).width + 80, 420), W - 560);
  ctx.strokeStyle = '#f2c230';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - nameLineW / 2, 868);
  ctx.lineTo(W / 2 + nameLineW / 2, 868);
  ctx.stroke();

  // Main certification body
  const formattedDate = formatDisplayDate(data.dateISO, data.lang);
  const bodySentence = `${t.certifiesMiddle} ${formattedDate}${t.certifiesEnd}`;
  ctx.fillStyle = '#1f2b42';
  ctx.font = '400 38px "Noto Sans", system-ui, sans-serif';
  const lines = wrapLines(ctx, bodySentence, W - 580);
  lines.forEach((line, idx) => {
    ctx.fillText(line, W / 2, 965 + idx * 58);
  });

  // 6. Refrain centered above footer row
  ctx.fillStyle = '#141c2e';
  ctx.font = '700 44px "Noto Sans", system-ui, sans-serif';
  ctx.fillText(`“${t.refrain}”`, W / 2, 1205);

  // 7. Bottom Row: Karl's signature (left) & 道 Seal (right)
  const footerY = 1480;

  // Left: Signature + Founder and Leader
  const sigCenterX = 560;
  try {
    const sigImg = await loadImage(`${base}images/karl-signature.svg`);
    const sigW = 340;
    const sigH = (sigW * 80) / 260;
    ctx.drawImage(sigImg, sigCenterX - sigW / 2, footerY - 145, sigW, sigH);
  } catch {
    // Fallback text signature
    ctx.fillStyle = '#141c2e';
    ctx.font = 'italic 400 46px Georgia, serif';
    ctx.fillText('Karl Friehs', sigCenterX, footerY - 65);
  }

  ctx.strokeStyle = '#7f93ab';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(sigCenterX - 210, footerY - 22);
  ctx.lineTo(sigCenterX + 210, footerY - 22);
  ctx.stroke();

  ctx.fillStyle = '#141c2e';
  ctx.font = '600 30px "Noto Sans", system-ui, sans-serif';
  ctx.fillText('Dr. Karl Friehs', sigCenterX, footerY + 24);
  ctx.fillStyle = '#5b728d';
  ctx.font = '400 24px "Noto Sans", system-ui, sans-serif';
  ctx.fillText(t.founderRole, sigCenterX, footerY + 62);

  // Center subtle footer credit
  ctx.fillStyle = '#7f93ab';
  ctx.font = '400 22px "Noto Sans", system-ui, sans-serif';
  ctx.fillText('Founded 4,000,000,000 BCE · Registered 2023 · churchofevolution.org', W / 2, footerY + 62);

  // Right: Traditional red/terracotta 道 (Dao) Seal
  const sealX = W - 460;
  const sealY = footerY - 40;
  const sealSize = 136;

  ctx.save();
  ctx.translate(sealX, sealY);
  ctx.rotate(-0.04); // subtle hand-stamped angle

  // Outer carved seal border
  ctx.strokeStyle = '#c84b28';
  ctx.lineWidth = 6;
  ctx.strokeRect(-sealSize / 2, -sealSize / 2, sealSize, sealSize);

  ctx.strokeStyle = 'rgba(200, 75, 40, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(-sealSize / 2 + 10, -sealSize / 2 + 10, sealSize - 20, sealSize - 20);

  ctx.fillStyle = '#c84b28';
  ctx.font = '700 84px "Noto Sans", "Hiragino Mincho ProN", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('道', 0, 4);
  ctx.restore();

  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#5b728d';
  ctx.font = '400 22px "Noto Sans", system-ui, sans-serif';
  ctx.fillText(t.daoCaption, sealX, footerY + 62);
}

/**
 * Generates and downloads a print-ready A4 landscape PDF from the rendered canvas.
 */
export async function downloadCertificatePdf(
  canvas: HTMLCanvasElement,
  memberName: string,
  descendantNumber: number,
): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const dataUrl = canvas.toDataURL('image/jpeg', 0.94);
  pdf.addImage(dataUrl, 'JPEG', 0, 0, 297, 210, undefined, 'FAST');

  const safeSlug =
    memberName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9äöüß]+/gi, '-')
      .replace(/^-+|-+$/g, '') || 'member';
  const padded = String(descendantNumber).padStart(4, '0');
  pdf.save(`Church-of-Evolution-Certificate-${padded}-${safeSlug}.pdf`);
}

export function printCertificateCanvas(canvas: HTMLCanvasElement): void {
  const dataUrl = canvas.toDataURL('image/png');
  const win = window.open('', '_blank', 'width=1100,height=800');
  if (!win) return;
  win.document.write(`<!doctype html>
<html>
<head>
  <title>Church of Evolution — Certificate</title>
  <style>
    @page { size: A4 landscape; margin: 0; }
    html, body { margin: 0; padding: 0; width: 100%; height: 100%; display: grid; place-items: center; background: #fff; }
    img { width: 100%; height: auto; max-height: 100vh; object-fit: contain; }
  </style>
</head>
<body>
  <img src="${dataUrl}" alt="Church of Evolution Certificate" onload="window.print(); window.close();" />
</body>
</html>`);
  win.document.close();
}
