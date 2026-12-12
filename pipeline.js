// pipeline.js - the browser copy of pokemon_pipeline.py's data steps, for make.html.
//
// buildData(workbook, lookup) turns a visitor's Excel file (read by SheetJS)
// into the same DATA object the Python pipeline puts in pokemon_ui.html.
// Each function below mirrors the Python function of the same name; keep
// them in step when either side changes. To check: open make.html on a local
// server and run  checkParity()  in the console - it builds your own
// Pokemon.xlsx here and compares the result with the DATA in pokemon_ui.html.
//
// lookup (lookup.js, written by the pipeline) holds PokeAPI's Pokemon list,
// the slim Mystery Dungeon sprite index, the override tables, and the
// owner's Preference and Moves rows (used when a file leaves those sheets out).
//
// Returns {data, problems}: problems.fatal (a message; data is null),
// problems.unmatched (names with no sprite match), problems.missingMoves
// (moves not on the Moves sheet), problems.ownerSheets (sheets taken from the owner).
(function(root){
'use strict';

const RATING_STARS = {MVP: 'mvp', HM: 'hm'};
// Points per use (the dashboard's POINTS): MVP 3, HM 1.5, unrated 0.5
const USE_POINTS = {mvp: 3, hm: 1.5};
const usePts = star => USE_POINTS[star] ?? 0.5;
const GAME_SUFFIX = /\s*\(\d+\)\s*$/;
const GEN_KEY = /^gen(?:eration)?\s*(\d+)$/i;
const PREF_MISSING = 11;

class SheetError extends Error {}

// _clean: None / blank -> null; whole floats -> ints; everything else as trimmed text
function clean(v){
  if(v === null || v === undefined) return null;
  if(typeof v === 'boolean') v = v ? 'True' : 'False';
  v = String(v).trim();
  return v || null;
}

// a sheet as rows of values, always starting at A1 (like openpyxl)
function sheetRows(ws){
  if(!ws || !ws['!ref']) return [];
  const r = XLSX.utils.decode_range(ws['!ref']);
  r.s.r = 0; r.s.c = 0;
  return XLSX.utils.sheet_to_json(ws, {header: 1, raw: true, defval: null, blankrows: true, range: r});
}

function findSheet(wb, name){
  const hit = wb.SheetNames.find(n => n === name) || wb.SheetNames.find(n => n.trim().toLowerCase() === name.toLowerCase());
  return hit ? wb.Sheets[hit] : null;
}

// ---------------------------------------------------------------- sprites
function pmdKey(name){ return String(name).toLowerCase().replace(/[^a-z0-9]/g, ''); }
const pad4 = n => String(n).padStart(4, '0');

class SpriteResolver {
  constructor(L){
    this.L = L;
    this.rows = new Map();
    for(const [identifier, id, sid, isDefault, height] of L.pokemon)
      this.rows.set(identifier, {id, species_id: sid, identifier, species: L.species[sid] || identifier, is_default: !!isDefault, height: height || 0});
    this.cache = new Map();
    this.unmatched = new Set();
  }
  static slug(name){
    let n = String(name).trim().replace(/(?<=[a-z])(?=[A-Z])/g, '-');
    n = n.toLowerCase().split('♀').join('-f').split('♂').join('-m');
    n = n.replace(/[.'’:é]/g, m => m === 'é' ? 'e' : '');
    return n.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }
  match(name){
    const O = this.L.nameOverrides;
    if(Object.prototype.hasOwnProperty.call(O, name)) return this.rows.get(O[name]) || null;
    const s = SpriteResolver.slug(name);
    if(this.rows.has(s)) return this.rows.get(s);
    const longer = [];
    for(const [k, r] of this.rows) if(k.startsWith(s + '-')) longer.push(r);
    for(const r of longer) if(r.is_default) return r;
    if(longer.length) return longer.reduce((a, b) => b.id < a.id ? b : a);
    return null;
  }
  pmdFolder(name, row){
    const O = this.L.pmdOverrides;
    if(Object.prototype.hasOwnProperty.call(O, name)) return O[name];
    const dex = row ? pad4(row.species_id) : null;
    const node = dex ? this.L.pmd[dex] : null;
    let found = null;
    if(node){
      const form = !row.is_default ? pmdKey(row.identifier.slice(row.species.length)) : '';
      let match = form ? node.forms[form] : null;
      if(!match) for(const k of Object.keys(node.forms)) if(form && k && (form.startsWith(k) || k.startsWith(form))){ match = node.forms[k]; break; }
      if(match) found = match[1] ? `${dex}/${match[0]}` : null;
      else if(node.sprite) found = dex;
    }
    return found;
  }
  fields(name){
    if(this.cache.has(name)) return this.cache.get(name);
    const L = this.L, r = this.match(name);
    let f;
    if(r){
      const pid = r.id;
      let sd;
      if(Object.prototype.hasOwnProperty.call(L.showdownOverrides, r.identifier)) sd = L.showdownOverrides[r.identifier];
      else {
        sd = r.species.split('-').join('');
        const forme = r.identifier.slice(r.species.length).replace(/^-+|-+$/g, '');
        if(!r.is_default && forme) sd += '-' + forme.split('-').join('');
      }
      const front = `${L.pokeapiSprites}/${pid}.png`;
      f = {
        sprite: `${L.pokeapiSprites}/other/home/${pid}.png`,
        spriteAnimated: L.showdownAnimated.replace('{}', sd),
        spriteOfficial: `${L.pokeapiSprites}/other/official-artwork/${pid}.png`,
        spriteFront: front,
        spritePixel: r.is_default && pid <= L.bwAnimatedMaxId ? `${L.pokeapiSprites}/versions/generation-v/black-white/animated/${pid}.gif` : front,
        spritePmd: this.pmdFolder(name, r),
        height: r.height,   // decimetres; the Scene sizes its sprite by it
      };
    } else {
      this.unmatched.add(name);
      const guess = L.showdownAnimated.replace('{}', SpriteResolver.slug(name).split('-').join(''));
      f = {sprite: guess, spriteAnimated: guess, spriteOfficial: null, spriteFront: null, spritePixel: null, spritePmd: this.pmdFolder(name, null)};
    }
    this.cache.set(name, f);
    return f;
  }
}

// ---------------------------------------------------------------- workbook
function headerColumns(rows){
  const cols = new Map();
  (rows[0] || []).forEach((v, i) => { const h = clean(v); if(h){ const k = h.toLowerCase(); if(!cols.has(k)) cols.set(k, []); cols.get(k).push(i); } });
  return cols;
}
function need(cols, name){
  if(!cols.has(name)) throw new SheetError(`The Teams sheet has no '${name[0].toUpperCase() + name.slice(1)}' column in row 1.`);
  return cols.get(name);
}

function readTeams(rows, sprites){
  const cols = headerColumns(rows);
  const [cRegion, cTeam, cMon, cGen, cRating] = ['region', 'team', 'pokemon', 'generation', 'rating'].map(h => need(cols, h)[0]);
  const cTypes = need(cols, 'type'), cMoves = need(cols, 'move');
  const teams = [];
  for(const row of rows.slice(1)){
    const name = clean(row[cMon]);
    if(!name) continue;
    const region = clean(row[cRegion]), team = clean(row[cTeam]);
    const last = teams[teams.length - 1];
    if(!last || last.region !== region || last.team !== team) teams.push({region, team, pokemons: []});
    teams[teams.length - 1].pokemons.push({
      pokemon: name,
      ...sprites.fields(name),
      types: cTypes.map(c => clean(row[c])).filter(Boolean),
      moves: cMoves.map(c => clean(row[c])).filter(Boolean),
      generation: clean(row[cGen]),
      star: RATING_STARS[(clean(row[cRating]) || '').toUpperCase()] || null,
    });
  }
  return teams;
}

function readMoves(rows){
  const catalog = [];
  for(const row of rows.slice(1)){
    const name = clean(row[0]);
    if(name) catalog.push({move: name, type: clean(row[1]), split: clean(row[2])});
  }
  return catalog;
}

// Preference: Maps (sheet order) of {type: [...]} and {generation number as text: [...]}
function readPreference(rows){
  const types = new Map(), gens = new Map();
  for(const row of rows.slice(1)){
    const key = clean(row[0]);
    if(!key) continue;
    const names = row.slice(1).map(clean).filter(Boolean);
    const g = key.match(GEN_KEY);
    (g ? gens : types).set(g ? g[1] : key, names);
  }
  return [types, gens];
}
const picksFrom = (pref, top = 6) => [...pref].map(([key, names]) => [key, names.length ? names[0] : null, names.slice(1, top)]);

// ---------------------------------------------------------------- derived data
function addStab(teams, catalog){
  const moveType = new Map(catalog.map(m => [m.move.toLowerCase(), m.type]));
  const missing = new Set();
  for(const t of teams) for(const p of t.pokemons){
    p.moves = p.moves.map(m => {
      const mt = moveType.has(m.toLowerCase()) ? moveType.get(m.toLowerCase()) : null;
      if(mt === null) missing.add(m);
      return {name: m, stab: mt !== null && p.types.includes(mt)};
    });
  }
  return missing;
}

function usageRows(picks, labelKey, mons, sprites, keyOf){
  const used = new Map(), unique = new Map();
  for(const p of mons) for(const k of keyOf(p)){
    used.set(k, (used.get(k) || 0) + 1);
    if(!unique.has(k)) unique.set(k, new Set());
    unique.get(k).add(p.pokemon);
  }
  const ref = n => n ? {name: n, ...sprites.fields(n)} : null;
  const picked = new Set(picks.map(p => p[0]));
  const all = [...picks, ...[...used.keys()].filter(k => !picked.has(k)).map(k => [k, null, []])];
  return all.map(([key, ace, team]) => ({[labelKey]: key, mons_count: unique.has(key) ? unique.get(key).size : 0, used_count: used.get(key) || 0,
    ace: ref(ace), team: team.map(ref)}));
}

function prefAverage(name, types, gen, prefTypes, prefGens){
  const rows = [...types.map(t => prefTypes.get(t) || []), prefGens.get(gen) || []];
  return rows.reduce((s, r) => s + (r.includes(name) ? r.indexOf(name) + 1 : PREF_MISSING), 0) / rows.length;
}

// Python's text of a value in an f-string (None -> "None")
const pyText = v => v === null ? 'None' : String(v);
const byCode = (a, b) => a < b ? -1 : a > b ? 1 : 0;

function genTypeMatrix(mons, sprites, prefTypes, prefGens){
  const used = new Map(), pts = new Map(), first = new Map(), avg = new Map();
  const inc = (m, k, d) => m.set(k, (m.get(k) || 0) + d);
  mons.forEach((p, i) => {
    const n = p.pokemon;
    inc(used, n, 1); inc(pts, n, usePts(p.star));
    if(!first.has(n)){ first.set(n, i); avg.set(n, prefAverage(n, p.types, p.generation, prefTypes, prefGens)); }
  });
  const pools = new Map();
  for(const p of mons) for(const t of p.types){
    const k = `${t}|${pyText(p.generation)}`;
    if(!pools.has(k)) pools.set(k, []);
    if(!pools.get(k).includes(p.pokemon)) pools.get(k).push(p.pokemon);
  }
  const out = {};
  for(const [k, names] of pools){
    names.sort((a, b) => used.get(b) - used.get(a) || pts.get(b) - pts.get(a) || avg.get(a) - avg.get(b) || first.get(a) - first.get(b));
    out[k] = names.map(n => ({name: n, ...sprites.fields(n)}));
  }
  const isDigit = g => /^\d+$/.test(g);
  const gens = [...new Set(mons.map(p => p.generation).filter(Boolean))].sort((a, b) =>
    (isDigit(a) ? 0 : 1) - (isDigit(b) ? 0 : 1) || (isDigit(a) ? +a : 0) - (isDigit(b) ? +b : 0) || byCode(a, b));
  const types = [...new Set(mons.flatMap(p => p.types))].sort(byCode);
  return {generations: gens, types, pools: out};
}

function movesData(catalog, mons){
  const count = new Map();
  for(const p of mons) for(const m of p.moves){ const k = m.name.toLowerCase(); count.set(k, (count.get(k) || 0) + 1); }
  const moves = catalog.map(m => ({...m, count: count.get(m.move.toLowerCase()) || 0}));
  const types = [...new Set(catalog.map(m => m.type).filter(Boolean))].sort(byCode);
  const splits = [...new Set(catalog.map(m => m.split).filter(Boolean))].sort(byCode);
  function pivot(value){
    const acc = new Map();
    for(const m of moves) if(m.type && m.split){ const k = m.type + '\u0000' + m.split; acc.set(k, (acc.get(k) || 0) + value(m)); }
    return {splits, rows: types.map(t => {
      const row = {type: t};
      for(const s of splits) row[s] = acc.get(t + '\u0000' + s) || 0;
      row.total = splits.reduce((sum, s) => sum + row[s], 0);
      return row;
    })};
  }
  return [moves, {sumOfCount: pivot(m => m.count), countOfMoves: pivot(() => 1)}];
}

// ---------------------------------------------------------------- build_data
function buildData(wb, L){
  const problems = {fatal: null, unmatched: [], missingMoves: [], ownerSheets: []};
  try {
    const teamsWs = findSheet(wb, 'Teams');
    if(!teamsWs) throw new SheetError('Your file has no Teams sheet.');
    const prefWs = findSheet(wb, 'Preference'), movesWs = findSheet(wb, 'Moves');
    if(!prefWs) problems.ownerSheets.push('Preference');
    if(!movesWs) problems.ownerSheets.push('Moves');
    const sprites = new SpriteResolver(L);
    const teams = readTeams(sheetRows(teamsWs), sprites);
    if(!teams.length) throw new SheetError('The Teams sheet has no Pokémon. Fill in one row per Pokémon under the headers in row 1.');
    const catalog = readMoves(movesWs ? sheetRows(movesWs) : L.owner.moves);
    const missing = addStab(teams, catalog);
    const mons = teams.flatMap(t => t.pokemons);
    const [moves, pivots] = movesData(catalog, mons);
    const [prefTypes, prefGens] = readPreference(prefWs ? sheetRows(prefWs) : L.owner.preference);
    const data = {
      teams,
      summary: {
        pokemons_used: new Set(mons.map(p => p.pokemon)).size,
        teams_used: teams.length,
        games_played: new Set(teams.map(t => (t.team || '').replace(GAME_SUFFIX, ''))).size,
      },
      typeUsage: usageRows(picksFrom(prefTypes), 'type', mons, sprites, p => p.types),
      genUsage: usageRows(picksFrom(prefGens), 'generation', mons, sprites, p => p.generation ? [p.generation] : []),
      genTypeMatrix: genTypeMatrix(mons, sprites, prefTypes, prefGens),
      preference: {types: Object.fromEntries(prefTypes), gens: Object.fromEntries(prefGens)},
      moves,
      movesPivots: pivots,
    };
    problems.unmatched = [...sprites.unmatched].sort(byCode);
    problems.missingMoves = [...missing].sort(byCode);
    return {data, problems};
  } catch(e){
    if(!(e instanceof SheetError)) console.error(e);
    problems.fatal = e instanceof SheetError ? e.message : 'This file could not be read. Check that it is an Excel .xlsx file made from the template.';
    return {data: null, problems};
  }
}

// ---------------------------------------------------------------- visitors only
// make.html shows only what the visitor's teams use: type and generation rows
// with no uses (they come from the owner's Preference sheet) and moves on the
// Moves sheet with no uses are dropped, and the Moves pivots are worked out
// again without them. Not part of the Python pipeline: the owner's page keeps
// everything (and checkParity compares buildData's result, before this step).
function visitorView(data){
  const used = r => r.used_count > 0;
  const catalog = data.moves.filter(m => m.count > 0).map(({count, ...m}) => m);
  const [moves, pivots] = movesData(catalog, data.teams.flatMap(t => t.pokemons));
  return {...data, typeUsage: data.typeUsage.filter(used), genUsage: data.genUsage.filter(used), moves, movesPivots: pivots};
}

// ---------------------------------------------------------------- parity check
// Builds Pokemon.xlsx (next to the page on a local server) here and compares
// it with the DATA in pokemon_ui.html. Not for the public site.
async function checkParity(){
  const buf = await (await fetch('Pokemon.xlsx', {cache: 'no-store'})).arrayBuffer();
  const {data, problems} = buildData(XLSX.read(buf), root.POKE_LOOKUP);
  if(!data) return 'FAIL: ' + problems.fatal;
  const page = await (await fetch('pokemon_ui.html', {cache: 'no-store'})).text();
  const start = page.indexOf('const DATA = ') + 13, line = page.slice(start, page.indexOf('\n', start)).trim().replace(/;$/, '');
  const want = JSON.stringify(JSON.parse(line.split('<\\/').join('</')));
  const got = JSON.stringify(data);
  if(want === got) return 'PASS: same data, byte for byte (' + got.length + ' characters)';
  let i = 0; while(i < want.length && want[i] === got[i]) i++;
  return `FAIL at character ${i}:\n  python: ${want.slice(Math.max(0, i - 80), i + 80)}\n  js:     ${got.slice(Math.max(0, i - 80), i + 80)}`;
}

root.PokePipeline = {buildData, visitorView, checkParity, SpriteResolver};
})(window);
