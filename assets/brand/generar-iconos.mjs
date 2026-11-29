// Iconos de PDF_CHAGES (opción C): una hoja con la C-reloj de chages y una banda naranja «PDF».
// Los PNG se pintan con Edge sin ventana.
// Uso (en la raíz de app-escaner): node assets/brand/generar-iconos.mjs
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const AZUL = '#1F5FBF';
const NARANJA = '#FFB547';
const PLIEGUE = '#D6E2F5';
const FONT = 'font-family="Segoe UI, Arial, sans-serif" font-weight="800"';

// Símbolo de chages (la C es un reloj), en una caja de 96
const simbolo = (c = '#fff', agujas = NARANJA) =>
  `<path d="M66 30a26 26 0 1 0 0 36" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/>` +
  `<path d="M48 34v14l9 6" fill="none" stroke="${agujas}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
const centrado = (contenido, e = 1, dx = 0, dy = 0) =>
  `<g transform="translate(${48 + dx} ${48 + dy}) scale(${e}) translate(-46 -48)">${contenido}</g>`;

// La hoja con la C y la banda PDF, centrada en la caja de 96
const hoja =
  `<path d="M28 16h30l14 14v50a4 4 0 0 1-4 4H28a4 4 0 0 1-4-4V20a4 4 0 0 1 4-4z" fill="#fff"/>` +
  `<path d="M58 16v10a4 4 0 0 0 4 4h10z" fill="${PLIEGUE}"/>` +
  centrado(simbolo(AZUL), 0.5, 0, -4) +
  `<rect x="18" y="62" width="44" height="16" rx="4" fill="${NARANJA}"/>` +
  `<text x="40" y="74.5" text-anchor="middle" ${FONT} font-size="12" fill="${AZUL}">PDF</text>`;

// Versión de un solo color (iconos temáticos de Android): la C y «PDF»
const monocromo =
  centrado(simbolo('#000', '#000'), 0.7, 0, -10) +
  `<text x="48" y="82" text-anchor="middle" ${FONT} font-size="17" fill="#000">PDF</text>`;

// Escala alrededor del centro (para la zona segura del icono adaptable de Android)
const escala = (contenido, e) => `<g transform="translate(48 48) scale(${e}) translate(-48 -48)">${contenido}</g>`;
const fondo = (rx = 0) => `<rect width="96" height="96" rx="${rx}" fill="${AZUL}"/>`;
const svg = (lado, dentro) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${lado}" height="${lado}" viewBox="0 0 96 96">${dentro}</svg>`;

const DIBUJOS = {
  // iPhone y tiendas: cuadrado entero (el sistema le pone las esquinas)
  'assets/icon.png': [1024, svg(1024, fondo() + hoja)],
  // Android adaptable: fondo azul aparte; el dibujo dentro de la zona segura
  'assets/android-icon-background.png': [1024, svg(1024, fondo())],
  'assets/android-icon-foreground.png': [1024, svg(1024, escala(hoja, 0.72))],
  'assets/android-icon-monochrome.png': [1024, svg(1024, escala(monocromo, 0.72))],
  // Pantalla de carga
  'assets/splash-icon.png': [1024, svg(1024, escala(hoja, 0.9))],
  'assets/favicon.png': [48, svg(48, fondo(20) + hoja)],
};

const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const tmp = mkdtempSync(join(tmpdir(), 'icono-'));
for (const [destino, [lado, dibujo]] of Object.entries(DIBUJOS)) {
  const html = join(tmp, 'icono.html');
  writeFileSync(html, `<!doctype html><html><body style="margin:0;background:transparent">${dibujo}</body></html>`);
  execFileSync(EDGE, [
    '--headless', '--disable-gpu', '--hide-scrollbars', '--default-background-color=00000000',
    `--window-size=${lado},${lado}`, `--screenshot=${join(process.cwd(), destino)}`, `file:///${html.replace(/\\/g, '/')}`,
  ], { stdio: 'ignore' });
  console.log(destino);
}
