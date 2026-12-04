const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function reloj(nombre) {
  const d = new Date();
  const h = d.getHours();
  $('saludo').textContent = `${h < 7 ? 'Buenas noches' : h < 14 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches'}, ${nombre}`;
  $('fecha').textContent = d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  $('hora').textContent = d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
}

async function sensores(lista) {
  const cont = $('sensores');
  const filas = await Promise.all(lista.map(async (s) => {
    try {
      const r = await fetch(`/api/ha/states/${s.entity}`);
      if (!r.ok) throw new Error(r.status);
      const { state } = await r.json();
      const binario = 'on' in s || 'off' in s;
      const activo = state === 'on';
      const valor = binario ? (activo ? s.on : s.off) : (['unavailable', 'unknown'].includes(state) ? '—' : `${Math.round(parseFloat(state) * 10) / 10 || state}${s.unit ? ' ' + s.unit : ''}`);
      return `<div class="tile ${binario && !activo ? 'off' : ''}"><div class="ico">${s.icon || ''}</div><div class="val">${esc(valor)}</div><div class="lbl">${esc(s.label)}</div></div>`;
    } catch {
      return `<div class="tile off"><div class="ico">${s.icon || ''}</div><div class="val">—</div><div class="lbl">${esc(s.label)}</div></div>`;
    }
  }));
  cont.innerHTML = filas.join('');
}

function camaras(cfg) {
  if (!cfg || !cfg.camaras?.length) return;
  $('frigate-sec').hidden = false;
  const pintar = () => {
    $('camaras').innerHTML = cfg.camaras.map((c) =>
      `<div class="cam"><img src="/api/frigate/api/${encodeURIComponent(c)}/latest.jpg?h=360&t=${Date.now()}" alt="${esc(c)}"><span>${esc(c)}</span></div>`).join('');
  };
  pintar();
  setInterval(pintar, (cfg.refresco || 30) * 1000);
}

function grupos(lista) {
  $('grupos').innerHTML = lista.map((g) =>
    `<section><h2>${esc(g.titulo)}</h2><div class="links">${g.enlaces.map((e) =>
      `<a href="${esc(e.url)}"><span>${e.icon || '🔗'}</span>${esc(e.nombre)}</a>`).join('')}</div></section>`).join('');
}

(async () => {
  const cfg = await (await fetch('config.json', { cache: 'no-store' })).json();
  reloj(cfg.nombre || '');
  setInterval(() => reloj(cfg.nombre || ''), 1000);
  grupos(cfg.grupos || []);
  camaras(cfg.frigate);
  sensores(cfg.sensores || []);
  setInterval(() => sensores(cfg.sensores || []), 30000);
})();
