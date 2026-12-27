// Calcoli e riconoscimento del testo. Nessun accesso allo schermo o alla memoria.
const PESI = { cucchiaio: 10, cucchiaino: 5 }; // grammi indicativi

const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/['’]/g, ' ').replace(/[^a-z0-9%., ]/g, ' ').replace(/\s+/g, ' ').trim();
const VUOTE = new Set('di del dello della dei degli delle da al allo alla ai agli alle a in con col un una uno il lo la i gli le e d l'.split(' '));
const radice = w => w === 'pesce' ? w : w.length > 3 ? w.replace(/(ch|gh)?[aeiou]+$/, m => m[0] === 'c' ? 'c' : m[0] === 'g' ? 'g' : '') : w;
const parole = s => norm(s).replace(/[.,]/g, ' ').split(' ').filter(w => w && !VUOTE.has(w)).map(radice);

const numero = s => {
  if (typeof s === 'number') return s;
  const t = String(s ?? '').trim().replace(',', '.');
  return /^\d*\.?\d+$|^\d+\.$/.test(t) ? parseFloat(t) : NaN;
};

function punteggio(cerca, a, intere) {
  const q = parole(cerca);
  if (!q.length) return 0;
  const qs = q.join(' ');
  let best = 0;
  [a.n, ...(a.alias || [])].forEach((nome, i) => {
    const t = parole(nome), ts = t.join(' ');
    let p = 0;
    if (norm(nome) === norm(cerca)) p = 120; // parmigiana e parmigiano hanno la stessa radice
    else if (ts === qs) p = i ? 99 : 100;
    else if ((!intere || q.includes(t[0])) && q.every((w, j) => t.some(x => x === w || (!intere && j === q.length - 1 && x.startsWith(w))))) {
      p = 60 + (t[0] === q[0] ? 12 : t[0].startsWith(q[0]) ? 8 : 0) - Math.min(t.length, 8) + 5 * q.filter(w => t.includes(w)).length / q.length;
    }
    best = Math.max(best, p);
  });
  return best;
}

function cercaAlimenti(testo, elenco, scelte = {}, uso = {}, intere = false) {
  const chiave = parole(testo).join(' ');
  return elenco.map(a => {
    let s = punteggio(testo, a, intere);
    if (s || scelte[chiave] === a.id) {
      if (a.fonte !== 'CREA') s += 3;
      if (uso[a.id]) s += 2;
      if (scelte[chiave] === a.id) s += 200;
    }
    return { a, s };
  }).filter(x => x.s > 0).sort((x, y) => y.s - x.s || x.a.n.length - y.a.n.length).map(x => x.a);
}

// "80 pasta, 60 g di tonno, 2 uova, pane 50" -> [{q, unita, nome}]
function dividi(testo) {
  let t = testo.toLowerCase().replace(/(\d)[.,](\d)/g, '$1§$2').replace(/[;\n+]/g, ',').replace(/\.(\s|$)/g, ',');
  const U = '(?:grammi|grammo|gr|g|kg|ml|cl|litri|litro|l|cucchiaini|cucchiaino|cucchiai|cucchiaio)';
  const N = '\\d+(?:§\\d+)?';
  const pezzi = [];
  for (let c of t.split(',')) {
    c = c.trim(); if (!c) continue;
    c = c.replace(new RegExp(`(${N})\\s*(${U})(?![a-zà-ù])`, 'g'), '$1_$2');
    const Q = `(${N})(?:_(${U}))?(?![\\d§%a-zà-ù])`;
    const n = (c.match(new RegExp(Q, 'g')) || []).length;
    if (!n) {
      const u = c.match(/^(?:un|uno|una)\s+(cucchiaino|cucchiaio)?/);
      pezzi.push(u ? { q: 1, unita: u[1] || '', nome: c.slice(u[0].length) } : { q: null, unita: '', nome: c });
      continue;
    }
    const davanti = new RegExp('^' + Q).test(c);
    const re = davanti ? new RegExp(Q + '([^]*?)(?=' + Q + '|$)', 'g') : new RegExp('([^]*?)' + Q, 'g');
    let m, fine = 0;
    while ((m = re.exec(c)) && m[0]) {
      const [q, u, nome] = davanti ? [m[1], m[2], m[3]] : [m[2], m[3], m[1]];
      pezzi.push({ q: parseFloat(q.replace('§', '.')), unita: u || '', nome });
      fine = re.lastIndex;
    }
    const resto = c.slice(fine).trim();
    if (!davanti && resto) pezzi.push({ q: null, unita: '', nome: resto });
  }
  return pezzi.map(p => ({ ...p, nome: p.nome.replace(/§/g, ',').replace(/_/g, ' ').trim().replace(/^(?:(?:di|del|dello|della|dei|degli|delle|e|con|col|un|una)\s+|(?:d|dell)['’]\s*)+/, '').replace(/\s+(?:e|con|col|di)$/, '').trim() }))
    .filter(p => p.nome);
}

// Restituisce i grammi e se sono una stima (pezzi, cucchiai)
function inGrammi(q, unita, a) {
  if (q === null) return { g: null, circa: false };
  if (unita === 'kg' || /^l/.test(unita)) return { g: q * 1000, circa: false };
  if (unita === 'cl') return { g: q * 10, circa: false };
  if (/^cucchiai(o)?$/.test(unita)) return { g: q * PESI.cucchiaio, circa: true };
  if (/^cucchiain/.test(unita)) return { g: q * PESI.cucchiaino, circa: true };
  if (!unita && a && a.pz && q <= 12) return { g: Math.round(q * a.pz), circa: true };
  if (!unita && q <= 4) return { g: null, circa: false }; // "2 biscotti": sono pezzi, i grammi vanno chiesti
  return { g: q, circa: false };
}

// Testo libero -> voci con alimento riconosciuto (o null) e grammi (o null)
function analizza(testo, elenco, scelte, uso) {
  const trova = nome => cercaAlimenti(nome, elenco, scelte, uso, true)[0] || null;
  const voci = [];
  for (const p of dividi(testo)) {
    const a = trova(p.nome);
    const parti = a ? [] : p.nome.split(/\s+(?:con|col|al|allo|alla|ai|agli|alle|e)\s+/).map(s => s.trim()).filter(Boolean);
    if (parti.length > 1 && parti.some(trova)) parti.forEach((nome, i) => {
      const b = trova(nome);
      voci.push({ nome, a: b, ...inGrammi(i ? null : p.q, i ? '' : p.unita, b) });
    });
    else voci.push({ nome: p.nome, a, ...inGrammi(p.q, p.unita, a) });
  }
  return voci;
}

const somma = voci => voci.reduce((t, v) => {
  const x = (v.g || 0) / 100;
  t.k += v.k * x; t.p += v.p * x; t.c += v.c * x; t.l += v.l * x;
  return t;
}, { k: 0, p: 0, c: 0, l: 0 });

const isoGiorno = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const spostaGiorno = (iso, n) => { const [y, m, g] = iso.split('-').map(Number); return isoGiorno(new Date(y, m - 1, g + n)); };

const eanValido = s => {
  if (!/^(\d{8}|\d{12,13})$/.test(s)) return false;
  const c = [...s].map(Number), ult = c.pop();
  return (10 - c.reverse().reduce((t, n, i) => t + n * (i % 2 ? 1 : 3), 0) % 10) % 10 === ult;
};

// Prodotto di Open Food Facts -> campi del modulo alimento
function daOpenFoodFacts(prodotto, codice) {
  const n = prodotto.nutriments || {};
  const v = k => { const x = numero(n[k]); return Number.isFinite(x) ? Math.round(x * 10) / 10 : ''; };
  let k = v('energy-kcal_100g');
  if (k === '') { const kj = numero(n['energy-kj_100g'] ?? n['energy_100g']); if (Number.isFinite(kj)) k = Math.round(kj / 4.184); }
  const marca = String(prodotto.brands || '').split(',')[0].trim();
  const nome = String(prodotto.product_name_it || prodotto.product_name || '').trim();
  return { n: [nome, marca && !nome.toLowerCase().includes(marca.toLowerCase()) ? `(${marca})` : ''].join(' ').trim().slice(0, 80),
    k, p: v('proteins_100g'), c: v('carbohydrates_100g'), l: v('fat_100g'), codice };
}
if (typeof module !== 'undefined') module.exports = { norm, parole, numero, cercaAlimenti, analizza, dividi, inGrammi, somma, isoGiorno, spostaGiorno, eanValido, daOpenFoodFacts };
