'use strict';
const VERSIONE = '1.0';
const CHIAVE = 'diario.dati', BOZZA = 'diario.bozza';
const TIPI = ['Colazione', 'Pranzo', 'Cena', 'Spuntino'];
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const intero = n => Math.round(n).toLocaleString('it-IT');
const deci = n => (Math.round(n * 10) / 10).toLocaleString('it-IT', { maximumFractionDigits: 1 });
const grezzo = n => n === '' || n == null ? '' : String(n).replace('.', ',');

/* ---------- dati: solo su questo telefono ---------- */
const vuoti = () => ({ v: 1, alimenti: [], pasti: [], preferiti: [], giorni: {}, basale: null, scelte: {}, ultimi: {} });
let db = vuoti(), bloccato = false;
try {
  const t = localStorage.getItem(CHIAVE);
  if (t) db = { ...vuoti(), ...JSON.parse(t) };
} catch (e) { bloccato = true; } // dati illeggibili: non sovrascriverli
function salva() {
  if (bloccato) { avviso('Dati non leggibili: non salvo per non cancellarli'); return false; }
  try { localStorage.setItem(CHIAVE, JSON.stringify(db)); return true; }
  catch (e) { avviso('Memoria piena: modifica non salvata'); return false; }
}
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

const tutti = () => [...db.alimenti, ...ALIMENTI];
const alimento = id => tutti().find(a => a.id === id);
const voceDa = (a, g) => ({ a: a.id, n: a.n, g: g ?? null, k: a.k, p: a.p, c: a.c, l: a.l });
const pastiDel = g => db.pasti.filter(p => p.data === g).sort((a, b) => TIPI.indexOf(a.tipo) - TIPI.indexOf(b.tipo) || (a.id < b.id ? -1 : 1));
const totaleGiorno = g => somma(pastiDel(g).flatMap(p => p.voci));
const titoloPasto = p => p.nome || p.voci.map(v => v.n.split(',')[0]).join(', ');

/* ---------- stato dello schermo ---------- */
let oggi = isoGiorno(new Date());
const S = { tab: 'oggi', giorno: oggi, sez: 'diario', cerca: '' };
const fogli = []; // schermate aperte sopra: {disegna, azioni, chiudi}

function nomeGiorno(g) {
  if (g === oggi) return 'Oggi';
  if (g === spostaGiorno(oggi, -1)) return 'Ieri';
  const [y, m, d] = g.split('-').map(Number);
  const t = new Date(y, m - 1, d).toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });
  return t[0].toUpperCase() + t.slice(1);
}
const navGiorno = () => `<div class="giorno"><button data-a="prima" aria-label="Giorno prima">‹</button>
  <button class="d" data-a="torna">${esc(nomeGiorno(S.giorno))}</button>
  <button data-a="dopo" aria-label="Giorno dopo" ${S.giorno >= oggi ? 'disabled' : ''}>›</button></div>`;
const righePasti = g => {
  const l = pastiDel(g);
  return l.length ? `<div class="lista">${l.map(p => {
    const t = somma(p.voci);
    return `<button class="riga" data-a="apri" data-id="${p.id}"><span class="t">${esc(titoloPasto(p))}<small>${esc(p.tipo)} · ${deci(t.p)} g proteine</small></span><span class="k num">${intero(t.k)} kcal</span></button>`;
  }).join('')}</div>` : `<div class="vuoto">Nessun pasto registrato.</div>`;
};
const ripeti = () => pastiDel(spostaGiorno(S.giorno, -1)).length ? `<button class="btn" data-a="ripeti" style="margin-top:12px">Ripeti pasto di ${S.giorno === oggi ? 'ieri' : 'il giorno prima'}</button>`.replace('di il', 'del') : '';

function vistaOggi() {
  const t = totaleGiorno(S.giorno), att = db.giorni[S.giorno]?.attive;
  const haSpese = att != null && db.basale != null, spese = (att || 0) + (db.basale || 0), d = t.k - spese;
  const saldo = haSpese
    ? `<div class="n num">${d > 0 ? '+' : d < 0 ? '−' : ''}${intero(Math.abs(d))}</div><div class="u">kcal di differenza, ${d > 0 ? 'più assunte che spese' : d < 0 ? 'più spese che assunte' : 'in pari'}</div>`
    : `<div class="n num">${intero(t.k)}</div><div class="u">kcal assunte. Aggiungi quelle spese per vedere la differenza.</div>`;
  const installa = navigator.standalone === false ? '<div class="riq" style="margin-bottom:16px"><b>Prima installala</b><div class="e" style="margin-top:4px">In Safari tocca Condividi, poi "Aggiungi alla schermata Home". Apri l\'app da lì prima di inserire i dati: quelli scritti qui in Safari restano separati.</div></div>' : '';
  return `${installa}${navGiorno()}<div class="saldo">${saldo}</div>
  <div class="due"><div class="riq"><div class="e">Assunte</div><div class="v num">${intero(t.k)}</div><div class="e">kcal</div></div>
  <button class="riq" data-a="spese"><div class="e">Spese</div><div class="v num">${haSpese ? intero(spese) : 'Scrivi'}</div><div class="e">${haSpese ? 'kcal · tocca per cambiare' : 'da Zepp'}</div></button></div>
  <div class="macro num"><div><b>${deci(t.p)} g</b>Proteine</div><div><b>${deci(t.c)} g</b>Carboidrati</div><div><b>${deci(t.l)} g</b>Grassi</div></div>
  <h2>Pasti</h2>${righePasti(S.giorno)}${ripeti()}
  <div class="piede"><button class="btn pr" data-a="nuovo">Aggiungi un pasto</button></div>`;
}

function vistaPasti() {
  const seg = [['diario', 'Diario'], ['preferiti', 'Preferiti'], ['alimenti', 'Alimenti']]
    .map(([k, n]) => `<button data-a="sez" data-id="${k}" aria-pressed="${S.sez === k}">${n}</button>`).join('');
  let c = '', piede = '';
  if (S.sez === 'diario') {
    c = `${navGiorno()}${righePasti(S.giorno)}${ripeti()}`;
    piede = `<button class="btn pr" data-a="nuovo">Aggiungi un pasto</button>`;
  } else if (S.sez === 'preferiti') {
    c = db.preferiti.length ? `<div class="lista">${db.preferiti.map(f => `<button class="riga" data-a="modFav" data-id="${f.id}"><span class="t">${esc(f.nome)}<small>${esc(f.voci.map(v => `${v.n.split(',')[0]} ${deci(v.g)} g`).join(', '))}</small></span><span class="k num">${intero(somma(f.voci).k)} kcal</span></button>`).join('')}</div>
      <p class="gr pic" style="margin-top:12px">Tocca un preferito per aggiungerlo a ${esc(nomeGiorno(S.giorno).toLowerCase())}.</p>`
      : `<div class="vuoto">Quando componi un pasto puoi salvarlo tra i preferiti, per esempio "Pasta col tonno", e riusarlo con un tocco.</div>`;
  } else {
    c = `<input id="filtro" type="search" placeholder="Cerca un alimento" aria-label="Cerca un alimento" value="${esc(S.cerca)}" autocomplete="off" autocorrect="off"><div id="elenco">${elencoAlimenti()}</div>`;
    piede = `<button class="btn pr" data-a="nuovoAl">Aggiungi un alimento</button>`;
  }
  return `<h1>Pasti</h1><div class="seg">${seg}</div>${c}${piede ? `<div class="piede">${piede}</div>` : ''}`;
}
function elencoAlimenti() {
  const riga = a => `<${a.fonte === 'CREA' ? 'div' : `button data-a="modAl" data-id="${a.id}"`} class="riga"><span class="t">${esc(a.n)}<small>${deci(a.p)} g proteine · ${a.fonte === 'CREA' ? 'CREA' : a.fonte === 'off' ? 'Open Food Facts' : 'inserito da te'}</small></span><span class="k num">${intero(a.k)}</span></${a.fonte === 'CREA' ? 'div' : 'button'}>`;
  const fonte = `<p class="gr pic" style="margin-top:20px">Calorie per 100 g. Fonte: CREA, Centro di ricerca Alimenti e Nutrizione, Tabelle di Composizione degli Alimenti (alimentinutrizione.it, dicembre 2019). I pesi di pezzi e cucchiai sono indicativi. I prodotti confezionati vengono da Open Food Facts (licenza ODbL).</p><p class="gr pic">Versione ${VERSIONE}</p>`;
  if (S.cerca.trim()) {
    const r = cercaAlimenti(S.cerca, tutti());
    return (r.length ? `<div class="lista" style="margin-top:14px">${r.map(riga).join('')}</div>` : `<div class="vuoto" style="margin-top:14px">Nessun alimento trovato.</div>`) + fonte;
  }
  let h = db.alimenti.length ? `<h2>I miei alimenti</h2><div class="lista">${[...db.alimenti].sort((a, b) => a.n.localeCompare(b.n)).map(riga).join('')}</div>` : '';
  for (const cat of new Set(ALIMENTI.map(a => a.cat))) h += `<h2>${cat}</h2><div class="lista">${ALIMENTI.filter(a => a.cat === cat).map(riga).join('')}</div>`;
  return h + fonte;
}

function disegna() {
  $('#vista').innerHTML = S.tab === 'oggi' ? vistaOggi() : vistaPasti();
  $('#barra').innerHTML = [['oggi', 'Oggi'], ['pasti', 'Pasti']].map(([k, n]) => `<button data-a="tab" data-id="${k}" ${S.tab === k ? 'aria-current="page"' : ''}>${n}</button>`).join('');
}

/* ---------- avvisi con annulla ---------- */
let tAvviso, annulla = null;
function avviso(testo, fnAnnulla, etichetta = 'Annulla') {
  annulla = fnAnnulla || null;
  $('#avviso').innerHTML = `<span>${esc(testo)}</span>${annulla ? `<button data-a="annulla">${etichetta}</button>` : ''}`;
  $('#avviso').classList.add('on');
  clearTimeout(tAvviso);
  tAvviso = setTimeout(() => $('#avviso').classList.remove('on'), annulla ? 7000 : 3500);
}

/* ---------- fogli ---------- */
function apriFoglio(f) {
  $('#avviso').classList.remove('on');
  const el = document.createElement('section');
  el.className = 'foglio'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  f.el = el; fogli.push(f); $('#fogli').append(el); f.disegna();
  return f;
}
function chiudiFoglio() {
  const f = fogli.pop(); if (!f) return;
  if (f.fine) f.fine();
  f.el.remove();
  const sotto = fogli[fogli.length - 1];
  if (sotto) { if (sotto.torna) sotto.torna(); } else disegna();
}
const testa = (titolo, sx = 'Chiudi') => `<header class="testa"><button data-a="chiudi">${sx}</button><h1>${esc(titolo)}</h1><i></i></header>`;

/* ---------- comporre un pasto ---------- */
function tipoAdesso() { const h = new Date().getHours(); return h < 11 ? 'Colazione' : h < 15 ? 'Pranzo' : h >= 19 ? 'Cena' : 'Spuntino'; }
function apriPasto(b) { // b: {id?, data, tipo, nome, voci}
  let testo = '', righe = [];
  const nuovo = !b.id;
  const f = {
    b, inizio: b.id ? JSON.stringify(b) : '',
    disegna() {
      f.el.innerHTML = `${testa(nuovo ? 'Nuovo pasto' : 'Modifica pasto', 'Annulla')}
      <div class="corpo"><div class="seg" style="margin-top:0">${TIPI.map(t => `<button data-a="tipo" data-id="${t}" aria-pressed="${t === b.tipo}">${t}</button>`).join('')}</div>
      <div class="cerca"><input id="cosa" placeholder="80 pasta, 60 tonno" aria-label="Scrivi cosa mangi e quanto" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" value="${esc(testo)}"><button class="btn" data-a="scan">Scansiona</button></div>
      <div id="sugg"></div><div id="voci"></div></div>
      <div class="fondo"><div class="tot num" id="tot"></div><div class="due"><button class="btn" data-a="fav">Salva preferito</button><button class="btn pr" data-a="salvaPasto">Salva pasto</button></div>${nuovo ? '' : '<button class="btn ghost" data-a="eliminaPasto">Elimina pasto</button>'}</div>`;
      f.sugg(); f.voci();
    },
    torna() { f.voci(); f.sugg(); },
    sugg() {
      const el = f.el.querySelector('#sugg'), t = testo.trim();
      righe = [];
      f.el.querySelector('[data-a=scan]').hidden = !!t;
      if (!t) {
        const fav = b.voci.length ? [] : db.preferiti;
        el.innerHTML = fav.length ? `<h2 style="margin-top:12px">Preferiti</h2><div class="lista">${fav.map(p => `<button class="riga" data-a="usaFav" data-id="${p.id}"><span class="t">${esc(p.nome)}</span><span class="k num">${intero(somma(p.voci).k)} kcal</span></button>`).join('')}</div>`
          : b.voci.length ? '' : `<p class="gr" style="margin-top:14px">Scrivi gli alimenti con i grammi, separati da una virgola. Le calorie le calcolo io.</p>`;
        return;
      }
      const favs = db.preferiti.filter(p => cercaAlimenti(t, [{ id: p.id, n: p.nome }]).length);
      const bottoniFav = favs.slice(0, 3).map(p => `<button class="riga" data-a="usaFav" data-id="${p.id}"><span class="t">${esc(p.nome)}<small>Preferito</small></span><span class="k num">${intero(somma(p.voci).k)} kcal</span></button>`).join('');
      const lista = analizza(t, tutti(), db.scelte, db.ultimi);
      if (/\d|[,;]/.test(t) || lista.length > 1) {
        righe = lista;
        const ok = lista.filter(r => r.a).length;
        el.innerHTML = `<div class="lista">${bottoniFav}${lista.map((r, i) => r.a
          ? `<button class="riga" data-a="cambia" data-id="${i}"><span class="t">${esc(r.a.n)}<small>${r.g == null ? 'mancano i grammi' : `${r.circa ? 'circa ' : ''}${deci(r.g)} g`} · tocca se non è giusto</small></span><span class="k num">${r.g == null ? '' : intero(r.a.k * r.g / 100) + ' kcal'}</span></button>`
          : `<button class="riga" data-a="cambia" data-id="${i}"><span class="t">${esc(r.nome)}<small>Non trovato, tocca per sceglierlo o aggiungerlo</small></span></button>`).join('')}</div>
          ${ok ? `<button class="btn pr" data-a="aggiungiTutti" style="margin:10px 0">Aggiungi ${ok === 1 ? 'questo alimento' : ok + ' alimenti'}</button>` : ''}`;
      } else {
        const r = cercaAlimenti(t, tutti(), db.scelte, db.ultimi).slice(0, 8);
        el.innerHTML = `<div class="lista">${bottoniFav}${r.map(a => `<button class="riga" data-a="metti" data-id="${a.id}"><span class="t">${esc(a.n)}<small>per 100 g · ${deci(a.p)} g proteine</small></span><span class="k num">${intero(a.k)} kcal</span></button>`).join('')}
          <button class="riga" data-a="creaDa"><span class="t">Aggiungi "${esc(t)}" ai miei alimenti</span></button></div>`;
      }
    },
    voci() {
      f.el.querySelector('#voci').innerHTML = b.voci.length ? `<h2 style="margin-top:16px">In questo pasto</h2><div class="lista">${b.voci.map((v, i) => `<div class="voce"><span class="t">${esc(v.n)}<small class="num" id="vk${i}"></small></span><span class="q"><input data-g="${i}" inputmode="decimal" enterkeyhint="done" aria-label="Grammi di ${esc(v.n)}" value="${grezzo(v.g)}" placeholder="0">g</span><button class="x" data-a="togli" data-id="${i}" aria-label="Togli ${esc(v.n)}">×</button></div>`).join('')}</div>` : '';
      f.conti();
    },
    conti() {
      b.voci.forEach((v, i) => { const e = f.el.querySelector('#vk' + i); if (e) e.textContent = v.g ? `${intero(v.k * v.g / 100)} kcal · ${deci(v.p * v.g / 100)} g proteine` : 'scrivi i grammi'; });
      const t = somma(b.voci);
      f.el.querySelector('#tot').innerHTML = `<b>${intero(t.k)} kcal</b><span class="gr">${deci(t.p)} g proteine</span>`;
      bozza();
    },
    aggiungi(a, g, fuoco) {
      b.voci.push(voceDa(a, g)); testo = ''; f.el.querySelector('#cosa').value = '';
      f.sugg(); f.voci();
      if (fuoco) f.fuoco(b.voci.length - 1);
    },
    fuoco(i) { const e = f.el.querySelector(`[data-g="${i}"]`); if (e) { e.classList.add('manca'); e.focus(); e.select(); e.scrollIntoView({ block: 'center' }); } },
    input(e) {
      if (e.id === 'cosa') { testo = e.value; f.sugg(); }
      else if (e.dataset.g) { const x = numero(e.value); b.voci[+e.dataset.g].g = x > 0 && x <= 10000 ? x : null; f.conti(); }
    },
    invio(e) { if (e.id === 'cosa' && righe.some(r => r.a)) f.azioni.aggiungiTutti(); else e.blur(); },
    pronto() {
      if (testo.trim()) { avviso('Prima aggiungi o cancella quello che hai scritto sopra'); return false; }
      if (!b.voci.length) { avviso('Aggiungi almeno un alimento'); return false; }
      const i = b.voci.findIndex(v => !v.g);
      if (i >= 0) { avviso(`Scrivi i grammi di ${b.voci[i].n}`); f.fuoco(i); return false; }
      return true;
    },
    fine() { localStorage.removeItem(BOZZA); },
    azioni: {
      tipo(id) { b.tipo = id; f.el.querySelectorAll('[data-a=tipo]').forEach(x => x.setAttribute('aria-pressed', x.dataset.id === id)); bozza(); },
      metti(id) { const a = alimento(id); db.scelte[parole(testo).join(' ')] = id; salva(); f.aggiungi(a, db.ultimi[id], true); },
      aggiungiTutti() {
        const no = righe.filter(r => !r.a).map(r => (r.g ? grezzo(r.g) + ' ' : '') + r.nome), primo = b.voci.length;
        righe.filter(r => r.a).forEach(r => b.voci.push(voceDa(r.a, r.g)));
        testo = no.join(', '); f.el.querySelector('#cosa').value = testo; f.sugg(); f.voci();
        const i = b.voci.findIndex((v, j) => j >= primo && !v.g);
        if (i >= 0) f.fuoco(i); else document.activeElement?.blur();
      },
      cambia(i) {
        const r = righe[i];
        apriScelta(r.nome, a => {
          db.scelte[parole(r.nome).join(' ')] = a.id; salva();
          testo = testo.trim(); f.sugg();
        });
      },
      creaDa() { apriAlimento({ n: testo.trim() }, a => f.aggiungi(a, null, true)); },
      scan() { apriScanner(a => f.aggiungi(a, db.ultimi[a.id], true)); },
      togli(i) { const [v] = b.voci.splice(+i, 1); f.voci(); f.sugg(); avviso(`Tolto ${v.n}`, () => { b.voci.splice(+i, 0, v); f.voci(); f.sugg(); }); },
      usaFav(id) { const p = db.preferiti.find(x => x.id === id); if (!b.voci.length) b.nome = p.nome; b.voci.push(...p.voci.map(v => ({ ...v }))); testo = ''; f.disegna(); },
      fav() { if (f.pronto()) apriNome(b.nome || '', n => { const v = b.voci.map(x => ({ ...x })), e = db.preferiti.find(x => x.nome.toLowerCase() === n.toLowerCase()); if (e) e.voci = v; else db.preferiti.push({ id: nid(), nome: n, voci: v }); b.nome = n; if (salva()) avviso(`"${n}" è nei preferiti`); }); },
      salvaPasto() {
        if (!f.pronto()) return;
        const p = { id: b.id || nid(), data: b.data, tipo: b.tipo, nome: b.nome || '', voci: b.voci };
        const i = db.pasti.findIndex(x => x.id === p.id);
        if (i >= 0) db.pasti[i] = p; else db.pasti.push(p);
        b.voci.forEach(v => { db.ultimi[v.a] = v.g; });
        if (!salva()) return;
        chiudiFoglio(); avviso(`${p.tipo} salvat${p.tipo === 'Pranzo' || p.tipo === 'Spuntino' ? 'o' : 'a'}: ${intero(somma(p.voci).k)} kcal`);
      },
      eliminaPasto() {
        const i = db.pasti.findIndex(x => x.id === b.id), [p] = db.pasti.splice(i, 1);
        salva(); chiudiFoglio(); avviso('Pasto eliminato', () => { db.pasti.push(p); salva(); disegna(); });
      },
    },
  };
  apriFoglio(f);
  function bozza() { try { if (nuovo && b.voci.length) localStorage.setItem(BOZZA, JSON.stringify(b)); else localStorage.removeItem(BOZZA); } catch (e) { /* la bozza è solo una comodità */ } }
}

function apriScelta(nome, scelto) {
  let q = nome;
  const f = {
    disegna() {
      f.el.innerHTML = `${testa('Scegli l\'alimento', 'Indietro')}<div class="corpo"><input id="q" aria-label="Cerca un alimento" autocomplete="off" autocorrect="off" value="${esc(q)}"><div id="r" style="margin-top:12px"></div></div>`;
      f.ris();
    },
    ris() {
      const r = cercaAlimenti(q, tutti()).slice(0, 30);
      f.el.querySelector('#r').innerHTML = `<div class="lista">${r.map(a => `<button class="riga" data-a="prendi" data-id="${a.id}"><span class="t">${esc(a.n)}<small>per 100 g · ${deci(a.p)} g proteine</small></span><span class="k num">${intero(a.k)} kcal</span></button>`).join('')}<button class="riga" data-a="crea"><span class="t">Aggiungi "${esc(q)}" ai miei alimenti</span></button></div>`;
    },
    input(e) { q = e.value; f.ris(); }, invio(e) { e.blur(); },
    azioni: {
      prendi(id) { const a = alimento(id); chiudiFoglio(); scelto(a); },
      crea() { apriAlimento({ n: q.trim() }, a => { chiudiFoglio(); scelto(a); }); },
    },
  };
  apriFoglio(f);
}

function apriNome(valore, ok) {
  const f = {
    disegna() { f.el.innerHTML = `${testa('Salva nei preferiti', 'Indietro')}<div class="corpo"><label><span>Nome del piatto</span><input id="nome" maxlength="60" placeholder="Pasta col tonno" value="${esc(valore)}" enterkeyhint="done"></label></div><div class="fondo"><button class="btn pr" data-a="ok">Salva preferito</button></div>`; f.el.querySelector('#nome').focus(); },
    invio() { f.azioni.ok(); },
    azioni: { ok() { const n = f.el.querySelector('#nome').value.trim(); if (!n) return avviso('Scrivi un nome'); chiudiFoglio(); ok(n); } },
  };
  apriFoglio(f);
}

/* ---------- alimento personale ---------- */
function apriAlimento(a, ok, nota) {
  const campi = [['k', 'Calorie (kcal)', 1], ['p', 'Proteine (g)', 1], ['c', 'Carboidrati (g)'], ['l', 'Grassi (g)']];
  const f = {
    disegna() {
      f.el.innerHTML = `${testa(a.id ? 'Modifica alimento' : 'Nuovo alimento', 'Indietro')}<div class="corpo">${nota ? `<p class="gr">${esc(nota)}</p>` : ''}
      <label><span>Nome</span><input id="n" maxlength="80" value="${esc(a.n)}"></label><p class="gr">Valori per 100 g (o 100 ml), come sull'etichetta. Carboidrati e grassi sono facoltativi.</p>
      <div class="due" style="flex-wrap:wrap">${campi.map(([k, t]) => `<label style="flex:1 1 45%"><span>${t}</span><input id="${k}" inputmode="decimal" value="${grezzo(a[k])}"></label>`).join('')}</div></div>
      <div class="fondo"><button class="btn pr" data-a="ok">Salva alimento</button>${a.id ? '<button class="btn ghost" data-a="via">Elimina alimento</button>' : ''}</div>`;
    },
    invio(e) { e.blur(); },
    azioni: {
      ok() {
        const val = id => f.el.querySelector('#' + id).value.trim(), r = { ...a, n: val('n'), fonte: a.fonte || 'mio' };
        if (!r.n) return avviso('Scrivi il nome');
        for (const [k, t, obb] of campi) {
          const s = val(k), x = s ? numero(s) : obb ? NaN : 0;
          if (!(x >= 0 && x <= (k === 'k' ? 950 : 100))) { f.el.querySelector('#' + k).focus(); return avviso(`Controlla: ${t.split(' (')[0].toLowerCase()} per 100 g`); }
          r[k] = x;
        }
        if (r.p + r.c + r.l > 101) return avviso('Proteine, carboidrati e grassi superano 100 g');
        const minimo = 4 * r.p + 3.5 * r.c + 9 * r.l;
        if (r.k > 0 && minimo > r.k * 1.35 + 15) return avviso('Le calorie sembrano troppo basse: controlla di aver copiato kcal per 100 g');
        const i = db.alimenti.findIndex(x => x.id === r.id);
        if (i >= 0) db.alimenti[i] = r; else { r.id = 'mio' + nid(); db.alimenti.push(r); }
        if (!salva()) return;
        chiudiFoglio(); if (ok) ok(r); else avviso(`${r.n} salvato`);
      },
      via() {
        const i = db.alimenti.findIndex(x => x.id === a.id), [v] = db.alimenti.splice(i, 1);
        salva(); chiudiFoglio(); avviso('Alimento eliminato. I pasti già salvati non cambiano.', () => { db.alimenti.push(v); salva(); disegna(); });
      },
    },
  };
  apriFoglio(f);
}

/* ---------- codice a barre ---------- */
let lettore;
function caricaLettore() {
  return lettore ||= new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = 'lib/barcode.js'; s.onload = ok; s.onerror = no; document.head.append(s);
  }).then(() => {
    BarcodeDetectionAPI.setZXingModuleOverrides({ locateFile: p => new URL('lib/' + p, document.baseURI).href });
    return new BarcodeDetectionAPI.BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] });
  }).catch(e => { lettore = null; throw e; });
}
function apriScanner(trovato) {
  let flusso, vivo = true, occupato = false;
  const f = {
    disegna() {
      f.el.innerHTML = `${testa('Codice a barre', 'Indietro')}<div class="corpo"><div class="camera"><video playsinline muted autoplay></video></div>
      <p class="gr" id="stato" role="status">Apro la fotocamera…</p>
      <div class="btn file">Fotografa il codice<input type="file" accept="image/*" capture="environment" id="foto" aria-label="Fotografa il codice"></div>
      <div class="cerca"><input id="cod" inputmode="numeric" placeholder="Oppure scrivi le cifre" aria-label="Cifre del codice a barre"><button class="btn" data-a="cercaCod">Cerca</button></div>
      <p class="gr pic">Serve internet solo la prima volta che cerchi un prodotto. Viene inviato solo il numero del codice.</p></div>`;
      avvia();
    },
    stato(t) { const e = f.el.querySelector('#stato'); if (e) e.textContent = t; },
    async cambio(e) {
      if (e.id !== 'foto' || !e.files[0]) return;
      f.stato('Leggo la foto…');
      try {
        const d = await caricaLettore(), r = (await d.detect(e.files[0])).find(x => eanValido(x.rawValue));
        if (r) cerca(r.rawValue); else f.stato('Non vedo il codice nella foto. Riprova più vicino e ben illuminato, oppure scrivi le cifre.');
      } catch (_) { f.stato('Non riesco a leggere la foto. Scrivi le cifre qui sotto.'); }
      e.value = '';
    },
    invio() { f.azioni.cercaCod(); },
    fine() { vivo = false; spegni(); },
    azioni: { cercaCod() { const c = f.el.querySelector('#cod').value.replace(/\D/g, ''); if (eanValido(c)) cerca(c); else f.stato('Il numero non è completo: controlla le cifre sotto le barre.'); } },
  };
  apriFoglio(f);
  const spegni = () => { if (flusso) flusso.getTracks().forEach(t => t.stop()); flusso = null; };
  async function avvia() {
    try {
      flusso = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'environment', width: { ideal: 1280 } } });
      if (!vivo) return spegni();
      const v = f.el.querySelector('video'); v.srcObject = flusso; await v.play();
      const d = await caricaLettore(); f.stato('Inquadra il codice a barre della confezione.');
      let ultimo = '';
      while (vivo && flusso) {
        if (!occupato && v.readyState >= 2) {
          const r = (await d.detect(v)).find(x => eanValido(x.rawValue));
          if (r && r.rawValue === ultimo) await cerca(r.rawValue); // due letture uguali
          ultimo = r ? r.rawValue : '';
        }
        await new Promise(ok => setTimeout(ok, 150));
      }
    } catch (e) { if (vivo) f.stato('La fotocamera non è disponibile. Usa "Fotografa il codice" o scrivi le cifre.'); }
  }
  async function cerca(codice) {
    if (occupato || !vivo) return; occupato = true;
    const c13 = codice.length === 12 ? '0' + codice : codice;
    const mio = db.alimenti.find(a => a.codice === c13);
    if (mio) { chiudiFoglio(); return trovato(mio); }
    f.stato('Cerco il prodotto…');
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 12000);
    let dati = { n: '', codice: c13, fonte: 'mio' }, nota = 'Questo prodotto non è nell\'archivio. Copia i valori dall\'etichetta: la prossima volta lo riconosco da solo.';
    try {
      const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${c13}.json?fields=product_name,product_name_it,brands,nutriments`, { signal: stop.signal, credentials: 'omit' });
      if (!r.ok && r.status !== 404) throw new Error(r.status);
      const j = await r.json();
      if (j.status === 1 && j.product) { dati = { ...daOpenFoodFacts(j.product, c13), fonte: 'off' }; nota = 'Trovato su Open Food Facts. Confronta i valori con l\'etichetta e salva.'; }
    } catch (e) {
      if (!vivo) return;
      occupato = false; clearTimeout(t);
      f.el.querySelector('#cod').value = c13;
      return f.stato('Non riesco a collegarmi all\'archivio dei prodotti. Controlla internet e premi Cerca per riprovare.');
    }
    clearTimeout(t); if (!vivo) return;
    chiudiFoglio(); apriAlimento(dati, trovato, nota);
  }
}

/* ---------- calorie spese ---------- */
function apriSpese() {
  const f = {
    disegna() {
      f.el.innerHTML = `${testa('Calorie spese')}<div class="corpo"><label><span>Attive di ${esc(nomeGiorno(S.giorno).toLowerCase())} (kcal)</span><input id="att" inputmode="numeric" value="${grezzo(db.giorni[S.giorno]?.attive)}"></label><p class="gr pic">In Zepp sono le calorie del movimento e degli allenamenti di quel giorno.</p>
      <label style="margin-top:22px"><span>A riposo, in un giorno intero (kcal)</span><input id="bas" inputmode="numeric" value="${grezzo(db.basale)}"></label><p class="gr pic">In Zepp sono le calorie a riposo: copiale da un giorno già finito, oppure usa il metabolismo basale (BMR) della composizione corporea. Le scrivi una volta e restano memorizzate.</p></div>
      <div class="fondo"><button class="btn pr" data-a="ok">Salva</button></div>`;
    },
    invio(e) { e.blur(); },
    azioni: {
      ok() {
        const a = numero(f.el.querySelector('#att').value), r = numero(f.el.querySelector('#bas').value);
        if (!(a >= 0 && a <= 10000)) return avviso('Scrivi le calorie attive, anche 0');
        if (!(r >= 500 && r <= 5000)) return avviso('Scrivi le calorie a riposo, tra 500 e 5000');
        db.giorni[S.giorno] = { ...db.giorni[S.giorno], attive: a }; db.basale = r;
        if (salva()) chiudiFoglio();
      },
    },
  };
  apriFoglio(f);
}

/* ---------- ripeti ---------- */
function apriRipeti() {
  const da = spostaGiorno(S.giorno, -1), l = pastiDel(da);
  const copia = p => ({ ...p, id: nid(), data: S.giorno, voci: p.voci.map(v => ({ ...v })) });
  const metti = ps => { const n = ps.map(copia); db.pasti.push(...n); if (!salva()) return; chiudiFoglio(); avviso(n.length === 1 ? 'Pasto aggiunto' : `${n.length} pasti aggiunti`, () => { db.pasti = db.pasti.filter(p => !n.includes(p)); salva(); disegna(); }); };
  const f = {
    disegna() {
      f.el.innerHTML = `${testa('Ripeti un pasto')}<div class="corpo"><p class="gr">${esc(nomeGiorno(da))}. Tocca il pasto da ripetere.</p><div class="lista">${l.map(p => `<button class="riga" data-a="uno" data-id="${p.id}"><span class="t">${esc(titoloPasto(p))}<small>${p.tipo}</small></span><span class="k num">${intero(somma(p.voci).k)} kcal</span></button>`).join('')}</div></div>${l.length > 1 ? `<div class="fondo"><button class="btn pr" data-a="tuttiP">Ripeti tutti e ${l.length}</button></div>` : ''}`;
    },
    azioni: { uno(id) { metti([l.find(p => p.id === id)]); }, tuttiP() { metti(l); } },
  };
  apriFoglio(f);
}

/* ---------- preferito aperto da Pasti ---------- */
function apriPreferito(id) {
  const p = db.preferiti.find(x => x.id === id);
  const f = {
    disegna() {
      const t = somma(p.voci);
      f.el.innerHTML = `${testa(p.nome)}<div class="corpo"><div class="lista">${p.voci.map(v => `<div class="riga"><span class="t">${esc(v.n)}<small>${deci(v.g)} g</small></span><span class="k num">${intero(v.k * v.g / 100)} kcal</span></div>`).join('')}</div></div>
      <div class="fondo"><div class="tot num"><b>${intero(t.k)} kcal</b><span class="gr">${deci(t.p)} g proteine</span></div><button class="btn pr" data-a="usa">Aggiungi a ${esc(nomeGiorno(S.giorno).toLowerCase())}</button><button class="btn ghost" data-a="via">Elimina dai preferiti</button></div>`;
    },
    azioni: {
      usa() { chiudiFoglio(); apriPasto({ data: S.giorno, tipo: tipoAdesso(), nome: p.nome, voci: p.voci.map(v => ({ ...v })) }); },
      via() { db.preferiti = db.preferiti.filter(x => x !== p); salva(); chiudiFoglio(); avviso('Preferito eliminato', () => { db.preferiti.push(p); salva(); disegna(); }); },
    },
  };
  apriFoglio(f);
}

/* ---------- tocchi ---------- */
const AZ = {
  tab(id) { S.tab = id; if (id === 'oggi') S.giorno = oggi; disegna(); scrollTo(0, 0); },
  sez(id) { S.sez = id; S.cerca = ''; disegna(); scrollTo(0, 0); },
  prima() { S.giorno = spostaGiorno(S.giorno, -1); disegna(); },
  dopo() { if (S.giorno < oggi) S.giorno = spostaGiorno(S.giorno, 1); disegna(); },
  torna() { S.giorno = oggi; disegna(); },
  nuovo() { apriPasto({ data: S.giorno, tipo: tipoAdesso(), nome: '', voci: [] }); fogli[fogli.length - 1].el.querySelector('#cosa').focus(); },
  apri(id) { apriPasto(structuredClone(db.pasti.find(p => p.id === id))); },
  spese: apriSpese, ripeti: apriRipeti, modFav: apriPreferito,
  nuovoAl() { apriAlimento({ n: S.cerca.trim() }); },
  modAl(id) { apriAlimento({ ...alimento(id) }); },
  chiudi() {
    const f = cima(), b = f?.b;
    const perso = b && JSON.stringify(b) !== f.inizio && b.voci.length;
    chiudiFoglio();
    if (perso) avviso('Pasto non salvato', () => apriPasto(b), 'Riprendi');
  },
  annulla() { const fn = annulla; annulla = null; $('#avviso').classList.remove('on'); if (fn) fn(); },
  aggiorna() { location.reload(); },
};
const cima = () => fogli[fogli.length - 1];
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const k = b.dataset.a, fn = (cima()?.azioni[k]) || AZ[k];
  if (fn) fn(b.dataset.id);
});
document.addEventListener('input', e => {
  if (e.target.id === 'filtro') { S.cerca = e.target.value; $('#elenco').innerHTML = elencoAlimenti(); }
  else cima()?.input?.(e.target);
});
document.addEventListener('change', e => cima()?.cambio?.(e.target));
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); if (cima()?.invio) cima().invio(e.target); else e.target.blur(); }
  if (e.key === 'Escape' && cima()) chiudiFoglio();
});
document.addEventListener('focusin', e => { if (e.target.dataset?.g) e.target.select(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  const n = isoGiorno(new Date());
  if (n !== oggi) { if (S.giorno === oggi) S.giorno = n; oggi = n; if (!cima()) disegna(); }
});

// Con la tastiera aperta il foglio occupa solo lo spazio visibile
if (window.visualViewport) {
  const vv = visualViewport, adatta = () => {
    const aperta = innerHeight - vv.height > 120;
    document.body.classList.toggle('tastiera', aperta);
    $('#fogli').style.setProperty('--alto', aperta ? vv.offsetTop + 'px' : '0px');
    $('#fogli').style.setProperty('--h', aperta ? vv.height + 'px' : '100%');
  };
  vv.addEventListener('resize', adatta); vv.addEventListener('scroll', adatta);
}

disegna();
if (bloccato) avviso('Non riesco a leggere i dati salvati. Non li tocco: scrivimi prima di continuare.');
try { const b = JSON.parse(localStorage.getItem(BOZZA)); if (b?.voci?.length) apriPasto(b); } catch (e) { localStorage.removeItem(BOZZA); }

if ('serviceWorker' in navigator) {
  const aveva = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!aveva) return;
    $('#avviso').innerHTML = '<span>C\'è una nuova versione</span><button data-a="aggiorna">Aggiorna</button>'; $('#avviso').classList.add('on');
  });
}
