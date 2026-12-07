const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Iconos estilo Lucide (trazos en viewBox 24)
const ICONOS = {
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
  'cloud-sun': '<path d="M12 2v2M4.9 4.9l1.4 1.4M20 12h2M17.7 6.3l1.4-1.4M15.9 11a4 4 0 0 0-7.7 1A4 4 0 0 0 8.5 20H16a3.5 3.5 0 0 0 .5-7 4 4 0 0 0-.6-2z"/>',
  thermometer: '<path d="M14 14.8V4a2 2 0 0 0-4 0v10.8a4 4 0 1 0 4 0z"/>',
  droplets: '<path d="M12 3s6 6.2 6 10.5a6 6 0 0 1-12 0C6 9.2 12 3 12 3z"/>',
  sofa: '<path d="M4 11V8a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v3M2 13a2 2 0 0 1 4 0v2h12v-2a2 2 0 0 1 4 0v5H2zM5 18v2M19 18v2"/>',
  utensils: '<path d="M5 3v8a2 2 0 0 0 2 2v8M9 3v8M7 3v8M17 21V3c-2.5 1.5-3 5-3 8h3"/>',
  monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  bed: '<path d="M3 20V6M3 16h18v4M21 16v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="12" r="1.5"/>',
  zap: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  plug: '<path d="M9 2v6M15 2v6M6 8h12v3a6 6 0 0 1-12 0zM12 17v5"/>',
  door: '<path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17M3 21h18"/><circle cx="14.5" cy="12" r=".8"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M16 7l3 3"/>',
  bot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4M9 14v1M15 14v1"/><circle cx="12" cy="3" r="1"/>',
  home: '<path d="M3 11 12 3l9 8M5 10v10h5v-6h4v6h5V10"/>',
  video: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m22 8-6 4 6 4z"/>',
  router: '<rect x="3" y="14" width="18" height="6" rx="2"/><path d="M7 17h.01M11 17h.01M8 10a6 6 0 0 1 8 0M5.5 7a10 10 0 0 1 13 0"/>',
  server: '<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.01M7 17.5h.01"/>',
  link: '<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
};
const icono = (n) => /\.(svg|png)$/.test(n || '') ? `<img class="i" src="${esc(n)}" alt="">` : iconoSvg(n);
const iconoSvg = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONOS[n] || ICONOS.link}</svg>`;

function reloj(nombre) {
  const d = new Date();
  const h = d.getHours();
  $('saludo').textContent = `${h < 7 ? 'Buenas noches' : h < 14 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches'}, ${nombre}`;
  const f = d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  $('fecha').textContent = f[0].toUpperCase() + f.slice(1);
  $('hora').textContent = d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
}

async function estado(entity) {
  try {
    const r = await fetch(`/api/ha/states/${entity}`);
    if (!r.ok) return null;
    const { state } = await r.json();
    return ['unavailable', 'unknown'].includes(state) ? null : state;
  } catch { return null; }
}

async function resumen(cfg) {
  const [datos, personas, alertas] = await Promise.all([
    Promise.all(cfg.resumen.map((s) => estado(s.entity))),
    Promise.all(cfg.personas.map((p) => estado(p.entity))),
    Promise.all(cfg.alertas.map((a) => estado(a.entity))),
  ]);
  const num = (v) => (v === null ? '—' : String(Math.round(parseFloat(v) * 10) / 10).replace('.', ','));
  const metricas = cfg.resumen.map((s, i) =>
    `<div class="st${s.principal ? ' main' : ''}"><div class="sv">${num(datos[i])}<small>${datos[i] === null ? '' : esc(s.unit)}</small></div><div class="sl">${esc(s.label)}</div></div>`).join('');
  const gente = cfg.personas.map((p, i) =>
    `<span class="av ${personas[i] === 'home' ? 'in' : ''}" title="${esc(p.nombre)}: ${personas[i] === 'home' ? 'en casa' : 'fuera'}">${esc(p.nombre[0])}</span>`).join('');
  const enCasa = personas.filter((p) => p === 'home').length;
  $('resumen').innerHTML = `<div class="stats">${metricas}<div class="st"><div class="avs">${gente}</div><div class="sl">En casa<span class="sr"> ${enCasa} de ${cfg.personas.length}</span></div></div></div>`;
  const abiertas = cfg.alertas.filter((a, i) => datos && alertas[i] !== null && alertas[i] !== a.normal);
  $('alertas').innerHTML = abiertas.map((a) => `<div class="alert">${icono(a.icon)}<span>${esc(a.label)}</span></div>`).join('');
}

const OBJETOS = { person: 'Persona', car: 'Coche', dog: 'Perro', cat: 'Gato', package: 'Paquete', bicycle: 'Bici', motorcycle: 'Moto', bird: 'Pájaro' };
const nombreCam = (c) => c.replace(/_/g, ' ').replace(/^./, (x) => x.toUpperCase());
const hace = (ts) => {
  const m = Math.round((Date.now() / 1000 - ts) / 60);
  const rtf = new Intl.RelativeTimeFormat('es', { numeric: 'auto' });
  return m < 60 ? rtf.format(-Math.max(m, 0), 'minute') : m < 1440 ? rtf.format(-Math.round(m / 60), 'hour') : rtf.format(-Math.round(m / 1440), 'day');
};

async function revision(cfg) {
  if (!cfg) return;
  try {
    const [items, resumen] = await Promise.all([
      fetch(`/api/frigate/api/review?reviewed=0&limit=${cfg.max || 8}`).then((r) => r.json()),
      fetch('/api/frigate/api/review/summary').then((r) => r.json()),
    ]);
    const total = Object.entries(resumen).filter(([k]) => k !== 'last24Hours')
      .reduce((n, [, d]) => n + d.total_alert + d.total_detection - d.reviewed_alert - d.reviewed_detection, 0);
    const enlace = esc((cfg.enlace || '#').replace('{host}', location.hostname));
    $('frigate-sec').hidden = false;
    $('revision-titulo').textContent = total ? `Por revisar · ${total}` : 'Por revisar';
    $('camaras').innerHTML = items.length ? items.map((r) => {
      const objs = (r.data.objects || []).map((o) => OBJETOS[o] || o);
      const dur = Math.max(1, Math.round(r.end_time - r.start_time));
      return `<a class="cam" href="${enlace}"><img loading="lazy" src="/api/frigate/clips/review/${esc(r.thumb_path.split('/').pop())}" alt="${esc(objs.join(', ') || 'Evento')} en ${esc(nombreCam(r.camera))}"><span class="tag">${esc(nombreCam(r.camera))}</span><div class="meta"><b>${esc(objs.join(', ') || 'Movimiento')}</b><span>${hace(r.start_time)} · ${dur} s</span></div></a>`;
    }).join('') : '<p class="vacio">Todo revisado</p>';
  } catch { $('frigate-sec').hidden = true; }
}

function grupos(lista) {
  $('grupos').innerHTML = lista.map((g) =>
    `<section><h2>${esc(g.titulo)}</h2><div class="links">${g.enlaces.map((e) =>
      `<a href="${esc(e.url.replace('{host}', location.hostname))}">${icono(e.icon)}<span>${esc(e.nombre)}</span></a>`).join('')}</div></section>`).join('');
}

(async () => {
  const cfg = await (await fetch('config.json', { cache: 'no-store' })).json();
  reloj(cfg.nombre || '');
  setInterval(() => reloj(cfg.nombre || ''), 1000);
  grupos(cfg.grupos || []);
  revision(cfg.frigate);
  setInterval(() => revision(cfg.frigate), (cfg.frigate?.refresco || 60) * 1000);
  resumen(cfg);
  setInterval(() => resumen(cfg), 30000);
})();
