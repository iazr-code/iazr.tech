/**
 * build-project-covers.mjs: draws the cover of every reference case as an SVG
 * in the brand palette (Marfil Antiguo #EEE3CC, Negro Piano #151515, Turquesa
 * Surf #00C2B5) into public/images/projects/<id>.svg. Each cover illustrates
 * the case's subject (dashboards, flows, architecture, radar, NFC, MGA trees).
 * Run: node scripts/build-project-covers.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = resolve(ROOT, "public/images/projects");
mkdirSync(OUT, { recursive: true });

const M = "#eee3cc"; // marfil
const MU = "#f7f1e3"; // marfil elevado
const MD = "#d8c9aa"; // marfil borde
const P = "#151515"; // piano
const PU = "#1f1f1f"; // piano elevado
const P2 = "#2c2c2c";
const T = "#00c2b5"; // turquesa
const MUT = "#8a8170";
const W = 1200;
const H = 750;
const FONT = "ui-monospace, 'JetBrains Mono', Consolas, monospace";
const SANS = "'Host Grotesk', ui-sans-serif, system-ui, sans-serif";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const txt = (x, y, s, { size = 18, fill = P, font = FONT, weight = 400, anchor = "start", opacity = 1 } = {}) =>
  `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" opacity="${opacity}">${esc(s)}</text>`;
const rect = (x, y, w, h, { fill = "none", stroke = "none", sw = 1, r = 0, opacity = 1 } = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" opacity="${opacity}"/>`;
const line = (x1, y1, x2, y2, { stroke = P, sw = 2, dash = "", opacity = 1 } = {}) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${sw}" ${dash ? `stroke-dasharray="${dash}"` : ""} stroke-linecap="round" opacity="${opacity}"/>`;
const circle = (cx, cy, r, { fill = "none", stroke = "none", sw = 2, opacity = 1 } = {}) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" opacity="${opacity}"/>`;

/** The shared frame: a ground, a fine grid, the unit code chip and the case label. */
function frame(body, { dark = false, code, label }) {
  const bg = dark ? P : M;
  const grid = dark ? M : P;
  const ink = dark ? M : P;
  let g = "";
  for (let x = 0; x <= W; x += 50) g += line(x, 0, x, H, { stroke: grid, sw: 1, opacity: 0.06 });
  for (let y = 0; y <= H; y += 50) g += line(0, y, W, y, { stroke: grid, sw: 1, opacity: 0.06 });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(label)}">
<rect width="${W}" height="${H}" fill="${bg}"/>
${g}
${rect(48, 44, 86, 34, { fill: T, r: 17 })}${txt(91, 67, code, { size: 16, fill: P, anchor: "middle", weight: 700 })}
${txt(150, 67, label, { size: 16, fill: ink, opacity: 0.75 })}
${rect(W - 330, 44, 282, 34, { fill: "none", stroke: ink, r: 17, opacity: 0.4 })}${txt(W - 189, 67, "caso demostrativo · datos de ejemplo", { size: 13, fill: ink, anchor: "middle", opacity: 0.75 })}
${body}
</svg>`;
}

/** A window panel with a title bar. */
function panel(x, y, w, h, title, { dark = true } = {}) {
  const bg = dark ? PU : MU;
  const ink = dark ? M : P;
  return `${rect(x, y, w, h, { fill: bg, stroke: dark ? P2 : MD, r: 18 })}
${circle(x + 24, y + 24, 5, { fill: T })}${circle(x + 42, y + 24, 5, { fill: dark ? P2 : MD })}${circle(x + 60, y + 24, 5, { fill: dark ? P2 : MD })}
${txt(x + 80, y + 30, title, { size: 15, fill: ink, opacity: 0.8 })}
${line(x, y + 48, x + w, y + 48, { stroke: dark ? P2 : MD, sw: 1 })}`;
}

const kinds = {
  rag() {
    let docs = "";
    for (let i = 0; i < 4; i += 1) {
      const y = 170 + i * 26;
      docs += rect(110 - i * 6, y - i * 2, 260, 330, { fill: i === 3 ? MU : M, stroke: MD, r: 12 });
    }
    let lines = "";
    for (let i = 0; i < 9; i += 1) lines += line(110, 290 + i * 26, 110 + 180 - (i % 3) * 40, 290 + i * 26, { stroke: MD, sw: 6 });
    let dots = "";
    for (let i = 0; i < 40; i += 1) dots += circle(470 + ((i * 37) % 160), 230 + ((i * 53) % 300), i % 7 === 0 ? 7 : 4, { fill: i % 7 === 0 ? T : P, opacity: i % 7 === 0 ? 1 : 0.35 });
    return frame(
      `${docs}${lines}${txt(110, 680, "protocolos.pdf · guias.pdf · manual.pdf", { size: 15, fill: P, opacity: 0.6 })}
${dots}${txt(470, 600, "embeddings", { size: 15, opacity: 0.6 })}
${panel(690, 150, 450, 470, "asistente · RAG")}
${rect(720, 230, 300, 56, { fill: P2, r: 16 })}${txt(740, 264, "¿Dosis de ingreso?", { size: 17, fill: M, font: SANS })}
${rect(760, 310, 350, 120, { fill: T, r: 16 })}${txt(780, 348, "Según el protocolo 4.2,", { size: 17, fill: P, font: SANS })}${txt(780, 376, "la dosis se ajusta por peso…", { size: 17, fill: P, font: SANS })}
${rect(780, 395, 150, 24, { fill: P, r: 12 })}${txt(855, 412, "fuente · p. 12", { size: 13, fill: M, anchor: "middle" })}
${rect(720, 540, 390, 48, { fill: P, stroke: P2, r: 12 })}${txt(740, 570, "Pregunta sobre tus documentos…", { size: 15, fill: M, opacity: 0.6 })}`,
      { code: "U01", label: "RAG sobre documentos" }
    );
  },
  flow(dark = true) {
    const nodes = [
      ["PQRS", 140],
      ["Texto", 380],
      ["NLP", 620],
      ["Dependencia", 860],
    ];
    let b = "";
    nodes.forEach(([n, x], i) => {
      b += rect(x, 300, 200, 110, { fill: i === 2 ? T : PU, stroke: i === 2 ? T : P2, r: 22 });
      b += txt(x + 100, 365, n, { size: 22, fill: i === 2 ? P : M, anchor: "middle", font: SANS, weight: 600 });
      if (i < nodes.length - 1) {
        b += line(x + 200, 355, x + 240, 355, { stroke: T, sw: 3 });
        b += circle(x + 220, 355, 6, { fill: T });
      }
    });
    const tags = ["Salud · 0.92", "Movilidad · 0.71", "Hacienda · 0.64"];
    tags.forEach((t, i) => {
      b += rect(860, 450 + i * 54, 230, 40, { fill: i === 0 ? T : "none", stroke: T, r: 20 });
      b += txt(975, 476 + i * 54, t, { size: 15, fill: i === 0 ? P : M, anchor: "middle" });
    });
    b += rect(140, 450, 600, 160, { fill: PU, stroke: P2, r: 18 });
    for (let i = 0; i < 4; i += 1) b += line(170, 490 + i * 30, 170 + 520 - i * 90, 490 + i * 30, { stroke: P2, sw: 10 });
    return frame(b, { dark, code: "U01", label: "Clasificación con NLP" });
  },
  dashboard() {
    let b = panel(70, 120, 1060, 570, "ventas · cartera · Power BI");
    const kpis = [["Ventas", "$ 1.240 M"], ["Margen", "31,4 %"], ["Cartera > 60 d", "8,2 %"], ["Meta", "92 %"]];
    kpis.forEach(([k, v], i) => {
      const x = 100 + i * 255;
      b += rect(x, 195, 230, 110, { fill: P, stroke: P2, r: 14 });
      b += txt(x + 20, 230, k, { size: 15, fill: M, opacity: 0.7 });
      b += txt(x + 20, 278, v, { size: 30, fill: i === 3 ? T : M, font: SANS, weight: 600 });
    });
    const bars = [120, 160, 140, 190, 210, 180, 240, 230, 260, 250, 290, 310];
    bars.forEach((h, i) => (b += rect(110 + i * 46, 640 - h * 0.9, 30, h * 0.9, { fill: i === 11 ? T : P2, r: 4 })));
    let pts = "";
    [70, 90, 85, 110, 130, 120, 150, 160, 175, 170, 195, 210].forEach((v, i) => (pts += `${700 + i * 36},${640 - v * 1.5} `));
    b += `<polyline points="${pts}" fill="none" stroke="${T}" stroke-width="4" stroke-linejoin="round"/>`;
    b += line(700, 640, 1100, 640, { stroke: P2, sw: 2 });
    return frame(b, { code: "U03", label: "Tablero ejecutivo" });
  },
  pipeline() {
    let b = "";
    ["POS 1", "POS 2", "ERP", "Excel"].forEach((s, i) => {
      b += rect(90, 160 + i * 120, 190, 80, { fill: MU, stroke: MD, r: 14 });
      b += txt(185, 207 + i * 120, s, { size: 19, anchor: "middle", font: SANS, weight: 600 });
      b += `<path d="M280 ${200 + i * 120} C 380 ${200 + i * 120}, 380 380, 470 380" fill="none" stroke="${P}" stroke-width="2" opacity="0.5"/>`;
    });
    b += rect(470, 290, 250, 180, { fill: P, r: 20 });
    b += txt(595, 360, "ETL", { size: 34, fill: M, anchor: "middle", font: SANS, weight: 700 });
    b += txt(595, 400, "validar · limpiar", { size: 15, fill: T, anchor: "middle" });
    b += txt(595, 425, "transformar", { size: 15, fill: T, anchor: "middle" });
    b += line(720, 380, 800, 380, { stroke: T, sw: 4 });
    for (let i = 0; i < 3; i += 1) {
      const y = 260 + i * 80;
      b += `<ellipse cx="930" cy="${y}" rx="120" ry="26" fill="${i === 0 ? T : MU}" stroke="${P}" stroke-width="2"/>`;
      b += rect(810, y, 240, 52, { fill: i === 0 ? T : MU, stroke: "none" });
      b += line(810, y, 810, y + 52, { stroke: P, sw: 2 });
      b += line(1050, y, 1050, y + 52, { stroke: P, sw: 2 });
    }
    b += `<ellipse cx="930" cy="472" rx="120" ry="26" fill="${MU}" stroke="${P}" stroke-width="2"/>`;
    b += txt(930, 560, "data warehouse", { size: 18, anchor: "middle" });
    return frame(b, { code: "U03", label: "ETL y data warehouse" });
  },
  radar(dark = true) {
    const cx = 600;
    const cy = 410;
    const axes = ["Identificar", "Proteger", "Detectar", "Responder", "Recuperar"];
    const vals = [0.55, 0.42, 0.3, 0.38, 0.25];
    let b = "";
    for (let r = 1; r <= 4; r += 1) {
      let pts = "";
      axes.forEach((_, i) => {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / axes.length;
        pts += `${cx + Math.cos(a) * r * 60},${cy + Math.sin(a) * r * 60} `;
      });
      b += `<polygon points="${pts}" fill="none" stroke="${P2}" stroke-width="2"/>`;
    }
    let poly = "";
    axes.forEach((name, i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / axes.length;
      b += line(cx, cy, cx + Math.cos(a) * 240, cy + Math.sin(a) * 240, { stroke: P2, sw: 2 });
      b += txt(cx + Math.cos(a) * 285, cy + Math.sin(a) * 285 + 6, name, { size: 18, fill: M, anchor: "middle", font: SANS });
      poly += `${cx + Math.cos(a) * vals[i] * 240},${cy + Math.sin(a) * vals[i] * 240} `;
    });
    b += `<polygon points="${poly}" fill="${T}" fill-opacity="0.25" stroke="${T}" stroke-width="4"/>`;
    b += rect(930, 560, 200, 110, { fill: PU, stroke: P2, r: 16 });
    b += txt(950, 600, "Puntaje", { size: 15, fill: M, opacity: 0.7 });
    b += txt(950, 648, "38/100", { size: 34, fill: T, font: SANS, weight: 600 });
    return frame(b, { dark, code: "U04", label: "Postura de seguridad · NIST CSF" });
  },
  backup() {
    let b = "";
    const groups = [["3", "copias"], ["2", "medios"], ["1", "fuera de sitio"]];
    groups.forEach(([n, t], i) => {
      const x = 110 + i * 340;
      b += rect(x, 200, 300, 330, { fill: i === 2 ? P : MU, stroke: i === 2 ? P : MD, r: 24 });
      b += txt(x + 40, 330, n, { size: 120, fill: i === 2 ? T : P, font: SANS, weight: 700 });
      b += txt(x + 40, 400, t, { size: 26, fill: i === 2 ? M : P, font: SANS, weight: 600 });
      for (let k = 0; k < 3; k += 1) b += rect(x + 40, 440 + k * 22, 220 - k * 50, 10, { fill: i === 2 ? P2 : MD, r: 5 });
    });
    b += `<path d="M600 580 l60 24 v40 c0 40 -30 64 -60 76 c-30 -12 -60 -36 -60 -76 v-40 z" fill="${T}"/>`;
    b += `<path d="M575 638 l18 18 l34 -36" fill="none" stroke="${P}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
    return frame(b, { code: "U04", label: "Respaldo 3-2-1" });
  },
  architecture(dark = true) {
    let b = "";
    b += rect(90, 140, 1020, 540, { fill: "none", stroke: P2, sw: 2, r: 28 });
    b += txt(120, 180, "VPC · producción", { size: 15, fill: M, opacity: 0.6 });
    b += rect(140, 300, 190, 120, { fill: PU, stroke: P2, r: 16 });
    b += txt(235, 368, "CDN", { size: 22, fill: M, anchor: "middle", font: SANS, weight: 600 });
    [0, 1, 2].forEach((i) => {
      b += rect(440, 220 + i * 130, 220, 100, { fill: i === 1 ? T : PU, stroke: i === 1 ? T : P2, r: 16 });
      b += txt(550, 278 + i * 130, `container ${i + 1}`, { size: 18, fill: i === 1 ? P : M, anchor: "middle" });
      b += line(330, 360, 440, 270 + i * 130, { stroke: T, sw: 2, opacity: 0.7 });
      b += line(660, 270 + i * 130, 780, 360, { stroke: T, sw: 2, opacity: 0.7 });
    });
    b += `<ellipse cx="880" cy="320" rx="90" ry="22" fill="${PU}" stroke="${P2}" stroke-width="2"/>`;
    b += rect(790, 320, 180, 90, { fill: PU });
    b += `<ellipse cx="880" cy="410" rx="90" ry="22" fill="${PU}" stroke="${P2}" stroke-width="2"/>`;
    b += txt(880, 375, "PostgreSQL", { size: 17, fill: M, anchor: "middle" });
    b += rect(140, 560, 920, 70, { fill: P, stroke: T, r: 14 });
    b += txt(170, 603, "CI/CD  ·  test → build → deploy  ·  ✓ 4m 12s", { size: 18, fill: T });
    return frame(b, { dark, code: "U05", label: "Arquitectura cloud con CI/CD" });
  },
  nfc() {
    let b = "";
    b += `<g transform="rotate(-8 380 420)">${rect(160, 260, 440, 278, { fill: P, r: 28 })}
${txt(200, 330, "IA-ZR", { size: 40, fill: M, font: SANS, weight: 700 })}${txt(200, 370, "Restaurante · mesa 12", { size: 18, fill: M, opacity: 0.7, font: SANS })}
${rect(470, 400, 96, 96, { fill: M, r: 10 })}
${[0, 1, 2].map((i) => `<path d="M${520 - i} ${300} a ${18 + i * 14} ${18 + i * 14} 0 0 1 0 ${36 + i * 28}" fill="none" stroke="${T}" stroke-width="4" transform="translate(${30 + i * 14} ${-i * 14})"/>`).join("")}</g>`;
    for (let r = 0; r < 6; r += 1) for (let c = 0; c < 6; c += 1) if ((r * 7 + c * 3) % 3 !== 0) b += rect(482 + c * 12, 412 + r * 12, 10, 10, { fill: P });
    b += rect(760, 140, 300, 560, { fill: P, r: 44 });
    b += rect(780, 190, 260, 470, { fill: MU, r: 20 });
    b += rect(800, 220, 220, 70, { fill: T, r: 14 });
    b += txt(910, 263, "Carta", { size: 22, fill: P, anchor: "middle", font: SANS, weight: 600 });
    b += rect(800, 310, 220, 70, { fill: P, r: 14 });
    b += txt(910, 353, "Pedir por WhatsApp", { size: 18, fill: M, anchor: "middle", font: SANS });
    b += rect(800, 400, 220, 70, { fill: "none", stroke: P, r: 14 });
    b += txt(910, 443, "Dejar reseña", { size: 18, anchor: "middle", font: SANS });
    return frame(b, { code: "U05", label: "Smart NFC" });
  },
  seo() {
    let b = panel(80, 130, 620, 560, "búsqueda local", { dark: false });
    b += rect(110, 200, 560, 56, { fill: M, stroke: MD, r: 28 });
    b += txt(140, 236, "odontólogo cerca de mí", { size: 19, font: SANS });
    [0, 1, 2].forEach((i) => {
      b += rect(110, 290 + i * 120, 560, 100, { fill: i === 0 ? P : M, stroke: i === 0 ? P : MD, r: 16 });
      b += txt(140, 330 + i * 120, i === 0 ? "Clínica Dental · 4,9 ★" : `Resultado ${i + 1}`, { size: 20, fill: i === 0 ? M : P, font: SANS, weight: 600 });
      b += txt(140, 362 + i * 120, i === 0 ? "Abierto · 1,2 km · Llamar · Reservar" : "…", { size: 15, fill: i === 0 ? T : P, opacity: 0.8 });
    });
    b += `<path d="M900 200 c-70 0 -110 50 -110 108 c0 80 110 190 110 190 s110 -110 110 -190 c0 -58 -40 -108 -110 -108z" fill="${T}"/>`;
    b += circle(900, 306, 38, { fill: P });
    [60, 110, 160, 220].forEach((h, i) => (b += rect(790 + i * 60, 680 - h, 40, h, { fill: i === 3 ? T : P, r: 4 })));
    return frame(b, { code: "U06", label: "SEO local" });
  },
  funnel(dark = true) {
    let b = "";
    const rows = [["Visitas", 1], ["Interés", 0.72], ["Formulario", 0.44], ["Solicitud", 0.28]];
    rows.forEach(([name, v], i) => {
      const w = 760 * v;
      b += rect(600 - w / 2, 170 + i * 120, w, 92, { fill: i === 3 ? T : PU, stroke: i === 3 ? T : P2, r: 16 });
      b += txt(600, 225 + i * 120, name, { size: 22, fill: i === 3 ? P : M, anchor: "middle", font: SANS, weight: 600 });
    });
    b += rect(930, 560, 200, 110, { fill: PU, stroke: T, r: 16 });
    b += txt(950, 600, "Prueba A/B", { size: 15, fill: M, opacity: 0.7 });
    b += txt(950, 645, "B ▲", { size: 32, fill: T, font: SANS, weight: 600 });
    return frame(b, { dark, code: "U06", label: "Optimización de conversiones" });
  },
  bpm() {
    let b = "";
    const lanes = ["Solicitante", "Compras", "Gerencia"];
    lanes.forEach((l, i) => {
      b += rect(70, 140 + i * 170, 1060, 160, { fill: i % 2 ? MU : M, stroke: MD, r: 8 });
      b += rect(70, 140 + i * 170, 150, 160, { fill: P, r: 8 });
      b += txt(145, 225 + i * 170, l, { size: 17, fill: M, anchor: "middle", font: SANS, weight: 600 });
    });
    b += circle(280, 220, 22, { stroke: P, sw: 3, fill: MU });
    b += rect(340, 190, 170, 60, { fill: MU, stroke: P, sw: 2, r: 12 });
    b += txt(425, 227, "Solicitar", { size: 16, anchor: "middle", font: SANS });
    b += rect(560, 360, 170, 60, { fill: MU, stroke: P, sw: 2, r: 12 });
    b += txt(645, 397, "Cotizar", { size: 16, anchor: "middle", font: SANS });
    b += `<polygon points="860,500 900,540 860,580 820,540" fill="${T}" stroke="${P}" stroke-width="2"/>`;
    b += rect(950, 360, 150, 60, { fill: MU, stroke: P, sw: 2, r: 12 });
    b += txt(1025, 397, "Comprar", { size: 16, anchor: "middle", font: SANS });
    b += line(302, 220, 340, 220, { stroke: P, sw: 2 });
    b += line(510, 220, 645, 360, { stroke: P, sw: 2 });
    b += line(730, 390, 860, 500, { stroke: P, sw: 2 });
    b += line(900, 540, 1025, 420, { stroke: T, sw: 3 });
    return frame(b, { code: "U07", label: "Modelamiento BPM" });
  },
  strategy() {
    let b = "";
    const rows = ["Financiera", "Clientes", "Procesos", "Aprendizaje"];
    rows.forEach((r, i) => {
      b += rect(80, 140 + i * 135, 1040, 115, { fill: i % 2 ? MU : M, stroke: MD, r: 14 });
      b += txt(110, 205 + i * 135, r, { size: 18, font: SANS, weight: 600 });
      [0, 1, 2].forEach((k) => {
        const x = 380 + k * 240;
        b += rect(x, 160 + i * 135, 190, 75, { fill: i === 0 && k === 1 ? T : P, r: 38 });
        b += txt(x + 95, 205 + i * 135, `objetivo ${i + 1}.${k + 1}`, { size: 15, fill: i === 0 && k === 1 ? P : M, anchor: "middle" });
        if (i > 0) b += line(x + 95, 160 + i * 135, x + 95 + (k - 1) * 40, 235 + (i - 1) * 135, { stroke: P, sw: 2, opacity: 0.4 });
      });
    });
    return frame(b, { code: "U07", label: "Mapa estratégico" });
  },
  mga() {
    let b = "";
    b += rect(450, 130, 300, 80, { fill: P, r: 16 });
    b += txt(600, 178, "Problema central", { size: 20, fill: M, anchor: "middle", font: SANS, weight: 600 });
    [0, 1, 2].forEach((i) => {
      const x = 170 + i * 330;
      b += line(600, 210, x + 130, 300, { stroke: P, sw: 2 });
      b += rect(x, 300, 260, 70, { fill: MU, stroke: MD, r: 14 });
      b += txt(x + 130, 343, `Causa ${i + 1}`, { size: 17, anchor: "middle", font: SANS });
      [0, 1].forEach((k) => {
        const xx = x + k * 140;
        b += line(x + 130, 370, xx + 60, 450, { stroke: P, sw: 2, opacity: 0.6 });
        b += rect(xx, 450, 120, 56, { fill: k === 0 && i === 1 ? T : M, stroke: MD, r: 12 });
        b += txt(xx + 60, 484, `${i + 1}.${k + 1}`, { size: 15, anchor: "middle" });
      });
    });
    b += rect(170, 580, 860, 90, { fill: P, r: 16 });
    b += txt(200, 620, "Cadena de valor · indicadores · presupuesto", { size: 18, fill: T });
    b += txt(200, 650, "MGA Web", { size: 15, fill: M, opacity: 0.7 });
    return frame(b, { code: "U08", label: "Formulación MGA" });
  },
  ctei(dark = true) {
    let b = "";
    for (let r = 0; r < 4; r += 1)
      for (let c = 0; c < 6; c += 1) {
        const x = 120 + c * 100;
        const y = 200 + r * 100;
        b += circle(x, y, 10, { fill: (r + c) % 4 === 0 ? T : M, opacity: (r + c) % 4 === 0 ? 1 : 0.5 });
        if (c < 5) b += line(x + 12, y, x + 88, y, { stroke: P2, sw: 2 });
      }
    b += panel(760, 150, 380, 460, "humedad del suelo");
    let pts = "";
    [40, 55, 50, 62, 70, 66, 74, 80, 78, 86].forEach((v, i) => (pts += `${790 + i * 34},${560 - v * 3} `));
    b += `<polyline points="${pts}" fill="none" stroke="${T}" stroke-width="4"/>`;
    b += line(790, 560, 1110, 560, { stroke: P2, sw: 2 });
    b += txt(120, 640, "LoRaWAN · sensores · CTeI", { size: 18, fill: M, opacity: 0.8 });
    return frame(b, { dark, code: "U08", label: "Proyecto CTeI con IoT" });
  },
  learning() {
    let b = "";
    const mods = ["Modelo", "DAX", "Visual", "Publicar", "Proyecto"];
    b += line(140, 420, 1060, 420, { stroke: P, sw: 4 });
    mods.forEach((m, i) => {
      const x = 140 + i * 230;
      b += circle(x, 420, 30, { fill: i < 3 ? T : MU, stroke: P, sw: 3 });
      b += txt(x, 428, String(i + 1), { size: 22, anchor: "middle", font: SANS, weight: 700 });
      b += rect(x - 90, i % 2 ? 470 : 250, 180, 110, { fill: i < 3 ? P : MU, stroke: P, r: 16 });
      b += txt(x, (i % 2 ? 470 : 250) + 62, m, { size: 20, fill: i < 3 ? M : P, anchor: "middle", font: SANS, weight: 600 });
    });
    return frame(b, { code: "U09", label: "Ruta de formación" });
  },
  mentoring() {
    let b = panel(80, 130, 560, 560, "plan de mentoría", { dark: false });
    const steps = ["Pregunta y objetivo", "Diseño metodológico", "Análisis propio", "Revisión técnica", "Ensayo de sustentación"];
    steps.forEach((s, i) => {
      b += circle(130, 220 + i * 90, 14, { fill: i < 3 ? T : M, stroke: P, sw: 2 });
      b += txt(165, 227 + i * 90, s, { size: 19, font: SANS });
      if (i < 4) b += line(130, 234 + i * 90, 130, 296 + i * 90, { stroke: P, sw: 2 });
    });
    b += rect(700, 180, 420, 300, { fill: P, r: 24 });
    b += txt(730, 240, "El trabajo es", { size: 30, fill: M, font: SANS, weight: 600 });
    b += txt(730, 285, "del estudiante.", { size: 30, fill: T, font: SANS, weight: 600 });
    b += txt(730, 340, "Orientamos · revisamos · preparamos", { size: 16, fill: M, opacity: 0.75 });
    return frame(b, { code: "U09", label: "Acompañamiento académico" });
  },
  saas(dark = true) {
    let b = panel(70, 120, 1060, 570, "reservas · multiempresa");
    b += rect(100, 190, 220, 470, { fill: P, stroke: P2, r: 14 });
    ["Canchas", "Reservas", "Pagos", "Clientes"].forEach((s, i) => {
      b += rect(115, 210 + i * 64, 190, 48, { fill: i === 1 ? T : "none", r: 10 });
      b += txt(135, 241 + i * 64, s, { size: 17, fill: i === 1 ? P : M, font: SANS });
    });
    for (let r = 0; r < 5; r += 1)
      for (let c = 0; c < 6; c += 1) {
        const on = (r * 3 + c) % 4 === 0;
        b += rect(350 + c * 125, 200 + r * 92, 110, 76, { fill: on ? T : P, stroke: P2, r: 10 });
        if (on) b += txt(405 + c * 125, 245 + r * 92, "reservado", { size: 13, fill: P, anchor: "middle" });
      }
    return frame(b, { dark, code: "U02", label: "MVP SaaS de reservas" });
  },
  sim(dark = true) {
    let b = "";
    const cols = [["WhatsApp", "NFC"], ["Motor IA"], ["n8n", "SAP", "Supabase"], ["Power BI", "CRM"]];
    cols.forEach((col, ci) => {
      const x = 90 + ci * 280;
      b += rect(x, 170, 230, 460, { fill: PU, stroke: ci === 1 ? T : P2, r: 20 });
      b += txt(x + 20, 205, `0${ci + 1}`, { size: 15, fill: T });
      col.forEach((n, i) => {
        b += rect(x + 20, 240 + i * 90, 190, 64, { fill: P, stroke: P2, r: 32 });
        b += txt(x + 115, 280 + i * 90, n, { size: 17, fill: M, anchor: "middle", font: SANS });
      });
      if (ci < 3) {
        b += line(x + 230, 400, x + 280, 400, { stroke: T, sw: 3 });
        b += circle(x + 255, 400, 7, { fill: T });
      }
    });
    return frame(b, { dark, code: "U01", label: "Simulador de arquitectura" });
  },
  secheck(dark = true) {
    let b = "";
    const cx = 380;
    const cy = 440;
    b += `<path d="M${cx - 220} ${cy} A 220 220 0 0 1 ${cx + 220} ${cy}" fill="none" stroke="${P2}" stroke-width="34" stroke-linecap="round"/>`;
    b += `<path d="M${cx - 220} ${cy} A 220 220 0 0 1 ${cx + 120} ${cy - 184}" fill="none" stroke="${T}" stroke-width="34" stroke-linecap="round"/>`;
    b += txt(cx, cy - 30, "72", { size: 96, fill: M, anchor: "middle", font: SANS, weight: 700 });
    b += txt(cx, cy + 20, "/ 100", { size: 22, fill: M, anchor: "middle", opacity: 0.7 });
    const rows = [["strict-transport-security", true], ["content-security-policy", false], ["x-content-type-options", true], ["referrer-policy", true], ["permissions-policy", false]];
    rows.forEach(([h, ok], i) => {
      b += rect(680, 200 + i * 80, 450, 60, { fill: PU, stroke: P2, r: 12 });
      b += circle(710, 230 + i * 80, 9, { fill: ok ? T : "#ffb4a6" });
      b += txt(735, 236 + i * 80, h, { size: 16, fill: M });
    });
    return frame(b, { dark, code: "U04", label: "Verificador de cabeceras" });
  },
};

const COVERS = {
  "asistente-rag-clinica": () => kinds.rag(),
  "clasificador-pqrs-nlp": () => kinds.flow(true),
  "tablero-ventas-powerbi": () => kinds.dashboard(),
  "etl-data-warehouse-retail": () => kinds.pipeline(),
  "diagnostico-nist-pyme": () => kinds.radar(true),
  "respaldo-3-2-1-consultorio": () => kinds.backup(),
  "cloud-cicd-aplicacion": () => kinds.architecture(true),
  "smart-nfc-restaurante": () => kinds.nfc(),
  "seo-local-clinica": () => kinds.seo(),
  "cro-landing-servicios": () => kinds.funnel(true),
  "bpm-proceso-compras": () => kinds.bpm(),
  "plan-estrategico-pyme": () => kinds.strategy(),
  "mga-conectividad-rural": () => kinds.mga(),
  "ctei-agricultura-precision": () => kinds.ctei(true),
  "formacion-powerbi-finanzas": () => kinds.learning(),
  "mentoria-proyecto-grado": () => kinds.mentoring(),
  "mvp-saas-reservas": () => kinds.saas(true),
  "simulador-arquitectura-iazr": () => kinds.sim(true),
  "verificador-postura-seguridad": () => kinds.secheck(true),
};

for (const [id, draw] of Object.entries(COVERS)) {
  writeFileSync(resolve(OUT, `${id}.svg`), draw());
}
console.log(`${Object.keys(COVERS).length} covers written to public/images/projects`);
