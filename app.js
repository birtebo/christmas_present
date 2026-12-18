// Unsere 14 Tage – die ganze App-Logik.
// Inhalte stehen in content.json. Hier muss man normalerweise nichts ändern.

const KATEGORIEN = {
  salsa:   { name: 'Salsa',       emoji: '💃' },
  bachata: { name: 'Bachata',     emoji: '🌹' },
  kochen:  { name: 'Kochen',      emoji: '🍝' },
  koeln:   { name: 'Köln-Ausflug', emoji: '⛪' }
};

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
const vorschau = params.has('alle');   // ?alle=1 zeigt alle Tage (zum Testen)
let daten;

// ---------- Speicher (bleibt auf dem Handy erhalten) ----------
const speicher = {
  lesen(k, std) { try { return JSON.parse(localStorage.getItem('14tage:' + k)) ?? std; } catch { return std; } },
  schreiben(k, v) { localStorage.setItem('14tage:' + k, JSON.stringify(v)); }
};
const erledigt = () => speicher.lesen('erledigt', []);
function umschalten(nr) {
  const liste = erledigt();
  const neu = liste.includes(nr) ? liste.filter(n => n !== nr) : [...liste, nr];
  speicher.schreiben('erledigt', neu);
}

// ---------- Hilfsfunktionen ----------
function el(tag, attrs = {}, ...kinder) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  for (const kind of kinder.flat()) if (kind != null) e.append(kind);
  return e;
}

function mitternacht(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }

// Wie viele Tage sind seit dem Start offen? (Tag 1 öffnet am Startdatum)
function offeneTage() {
  if (vorschau || !daten.startdatum) return daten.tage.length;
  const start = mitternacht(daten.startdatum + 'T00:00:00');
  const diff = Math.floor((mitternacht(new Date()) - start) / 86400000);
  return Math.max(0, Math.min(daten.tage.length, diff + 1));
}

// Eigenes Schritt-Video: zugeschnitten auf Füße und Zahlen, Antippen = Start/Pause
function schrittVideo(quelle) {
  const video = el('video', { src: quelle + '#t=0.1', playsinline: '', loop: '', preload: 'metadata' });
  const rahmen = el('button', {
    class: 'video schritt', 'aria-label': 'Schritt-Video starten oder pausieren',
    onclick: () => { if (video.paused) video.play().catch(() => {}); else video.pause(); }
  }, video);
  video.addEventListener('play', () => rahmen.classList.add('laeuft'));
  video.addEventListener('pause', () => rahmen.classList.remove('laeuft'));
  return rahmen;
}

// YouTube-Link oder -ID in eine Einbettung umwandeln; .mp4-Dateien direkt abspielen
function videoElement(quelle) {
  if (!quelle) return el('div', { class: 'video leer' }, '🎬 Hier kommt bald ein Video hin');
  if (/\.(mp4|webm|mov)$/i.test(quelle)) {
    return schrittVideo(quelle);
  }
  const m = quelle.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);
  const id = m ? m[1] : quelle.trim();
return el('div', { class: 'video' }, el('iframe', { src: 'https://www.youtube-nocookie.com/embed/' + id, allowfullscreen: '', title: 'YouTube-Video' }));
}

// "datei" oder ["datei1", "datei2"] -> immer eine Liste
const alsListe = x => x ? [].concat(x) : [];

// ---------- Ansichten ----------
function zeigeIntro() {
  const mitCode = !!daten.code && !speicher.lesen('entsperrt', false);
  const eingabe = el('input', { type: 'text', inputmode: 'text', placeholder: 'Geheimcode', autocomplete: 'off' });
  const fehler = el('p', { class: 'fehler' });
  const weiter = () => {
    if (mitCode && eingabe.value.trim().toLowerCase() !== String(daten.code).toLowerCase()) {
      fehler.textContent = 'Hmm, das ist nicht der richtige Code.';
      return;
    }
    speicher.schreiben('entsperrt', true);
    speicher.schreiben('intro-gesehen', true);
    location.hash = '#uebersicht';
  };
  eingabe.addEventListener('keydown', e => { if (e.key === 'Enter') weiter(); });
  app.replaceChildren(el('section', { class: 'intro' },
    el('div', { class: 'herz' }, '💝'),
    el('h1', {}, daten.titel),
    el('p', { class: 'widmung' }, daten.widmung),
    daten.absender ? el('p', { class: 'absender' }, '– ' + daten.absender) : null,
    mitCode ? eingabe : null,
    mitCode ? fehler : null,
    el('div', {}, el('button', { class: 'knopf', onclick: weiter }, 'Los geht’s'))
  ));
}

function zeigeUebersicht() {
  const offen = offeneTage();
  const fertig = erledigt();
  const anteil = Math.round(fertig.length / daten.tage.length * 100);

  let hinweis;
  if (offen === 0) {
    const start = new Date(daten.startdatum + 'T00:00:00');
    hinweis = `Es geht los am ${start.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}. Noch ein bisschen Geduld! 🤫`;
  } else {
    hinweis = `${fertig.length} von ${daten.tage.length} Tagen geschafft`;
  }

  const karten = daten.tage.map(t => {
    const k = KATEGORIEN[t.kategorie] || { name: t.kategorie, emoji: '✨' };
    const istOffen = t.tag <= offen;
    const istFertig = fertig.includes(t.tag);
    const klassen = ['tag', t.kategorie, istOffen ? '' : 'zu', istFertig ? 'erledigt' : '',
      (istOffen && t.tag === offen && !vorschau) ? 'heute' : ''].join(' ');
    return el('button', {
      class: klassen,
      'aria-label': istOffen ? `Tag ${t.tag}: ${t.titel}` : `Tag ${t.tag}, noch verschlossen`,
      onclick: () => { if (istOffen) location.hash = '#tag-' + t.tag; }
    },
      el('span', { class: 'nr' }, `Tag ${t.tag} · ${k.emoji} ${k.name}`),
      el('span', { class: 'name' }, istOffen ? t.titel : 'Überraschung'),
      el('span', { class: 'status' }, istFertig ? '✓ Erledigt' : istOffen ? 'Öffnen' : '🔒 Noch zu')
    );
  });

  app.replaceChildren(...[
    el('h1', {}, daten.titel),
    el('p', { class: 'leise' }, hinweis),
    el('div', { class: 'fortschritt' }, el('div', { style: `width:${anteil}%` })),
    vorschau ? el('p', { class: 'leise' }, '👀 Vorschau-Modus: alle Tage sind offen.') : null,
    el('div', { class: 'raster' }, karten),
    el('p', { class: 'leise', style: 'text-align:center;margin-top:28px' },
      el('a', { href: '#intro', style: 'color:inherit' }, 'Widmung nochmal lesen'))
  ].filter(Boolean));
}

function zeigeTag(nr) {
  const t = daten.tage.find(x => x.tag === nr);
  if (!t || nr > offeneTage()) { location.hash = '#uebersicht'; return; }
  const k = KATEGORIEN[t.kategorie] || { name: t.kategorie, emoji: '✨' };
  const istFertig = erledigt().includes(nr);

  app.replaceChildren(el('article', { class: t.kategorie },
    el('button', { class: 'zurueck', onclick: () => { location.hash = '#uebersicht'; } }, '‹ Alle Tage'),
    el('div', {}, el('span', { class: 'etikett' }, `${k.emoji} ${k.name} · Tag ${t.tag}`)),
    el('h2', {}, t.titel),
    alsListe(t.bild).map(src =>
      el('div', { class: 'abfolge' }, el('img', { src, alt: 'Schrittfolge: ' + t.titel }))),
    alsListe(t.video).map(src => videoElement(src)),
    t.youtube ? el('h3', { class: 'tutorial' }, 'Tutorial auf YouTube') : null,
    t.youtube ? videoElement(t.youtube) : null,
    el('p', {}, t.text),
    t.schritte?.length ? el('ol', { class: 'schritte' }, t.schritte.map(s => el('li', {}, s))) : null,
    el('div', { class: 'aktionen' },
      el('button', {
        class: istFertig ? 'knopf zweit' : 'knopf',
        onclick: () => { umschalten(nr); zeigeTag(nr); }
      }, istFertig ? '✓ Geschafft (rückgängig)' : 'Haben wir gemacht! 🎉')
    )
  ));
  window.scrollTo(0, 0);
}

// ---------- Navigation ----------
function route() {
  const h = location.hash;
  const m = h.match(/^#tag-(\d+)$/);
  if (m) return zeigeTag(Number(m[1]));
  if (h === '#intro' || !speicher.lesen('intro-gesehen', false) || (daten.code && !speicher.lesen('entsperrt', false))) return zeigeIntro();
  zeigeUebersicht();
}

async function start() {
  try {
    const r = await fetch('content.json', { cache: 'no-cache' });
    daten = await r.json();
  } catch {
    app.replaceChildren(el('p', {}, 'Die Inhalte konnten nicht geladen werden. Bitte später nochmal öffnen.'));
    return;
  }
  document.title = daten.titel;
  window.addEventListener('hashchange', route);
  route();
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
start();
