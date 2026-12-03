// upload.js - make.html's upload screen.
//
// The visitor's Excel file is kept in this browser (localStorage, as base64)
// and built into DATA with pipeline.js on every visit, so a fix to the
// pipeline also fixes files saved before it. Nothing is sent anywhere.
//   - a saved file: build it, then start the dashboard code (#dashCode)
//   - no saved file, or one that no longer builds: show the upload screen
//   - Change file: back to the upload screen; a new file is saved and the page reloads
//   - Remove my data: a second click within 4 seconds deletes the saved file
(function(){
'use strict';
const KEY = 'pokeTracker.visitorFile';
const $ = id => document.getElementById(id);
let started = false;

const storage = () => { try { return window.localStorage; } catch(e){ return null; } };
function save(buf){
  try {
    const bytes = new Uint8Array(buf);
    let bin = '';
    for(let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    storage().setItem(KEY, btoa(bin));
    return true;
  } catch(e){ return false; }
}
function load(){
  try {
    const b64 = storage() && storage().getItem(KEY);
    if(!b64) return null;
    const bin = atob(b64), bytes = new Uint8Array(bin.length);
    for(let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes.buffer;
  } catch(e){ return null; }
}
function forget(){ try { storage().removeItem(KEY); } catch(e){} }

function build(buf){
  try {
    const res = PokePipeline.buildData(XLSX.read(buf, {type: 'array'}), window.POKE_LOOKUP);
    if(res.data) res.data = PokePipeline.visitorView(res.data);   // only what their teams use
    return res;
  }
  catch(e){ console.error(e); return {data: null, problems: {fatal: 'This file could not be read. Check that it is an Excel .xlsx file made from the template.'}}; }
}

function showUpload(error){
  document.body.classList.add('mk-none');
  $('mk').hidden = false;
  $('mkBack').hidden = !started;
  const err = $('mkErr');
  err.hidden = !error;
  err.textContent = error || '';
  window.scrollTo(0, 0);
}

// the notes over the dashboard: names with no sprite, moves not on the Moves sheet,
// sheets taken from the owner
function note(kind, title, text){
  const box = document.createElement('div');
  box.className = 'mk-note ' + kind;
  box.setAttribute('role', 'status');
  const body = document.createElement('div');
  const b = document.createElement('b');
  b.textContent = title;
  body.append(b, document.createElement('br'), text);
  const x = document.createElement('button');
  x.type = 'button';
  x.setAttribute('aria-label', 'Close');
  x.textContent = '×';
  x.addEventListener('click', () => box.remove());
  box.append(body, x);
  $('mkNotes').append(box);
}
function showNotes(p){
  const list = a => a.length > 12 ? a.slice(0, 12).join(', ') + ` and ${a.length - 12} more` : a.join(', ');
  if(p.unmatched.length) note('warn', `${p.unmatched.length === 1 ? '1 Pokémon name was' : p.unmatched.length + ' Pokémon names were'} not found: ${list(p.unmatched)}.`,
    `${p.unmatched.length === 1 ? 'Its sprite' : 'Their sprites'} may not show. Check the spelling on the Teams sheet (for a form, write it like Raichu-Alola), then choose the file again.`);
  if(p.missingMoves.length) note('warn', `${p.missingMoves.length === 1 ? '1 move is' : p.missingMoves.length + ' moves are'} not on the Moves sheet: ${list(p.missingMoves)}.`,
    p.missingMoves.length === 1 ? 'Add it with its type and split to get its STAB and Moves tab counts.' : 'Add them with their type and split to get their STAB and Moves tab counts.');
  if(p.ownerSheets.length) note('info', `Your file has no ${p.ownerSheets.join(' or ')} sheet.`,
    `The owner's ${p.ownerSheets.join(' and ')} ${p.ownerSheets.length > 1 ? 'sheets are' : 'sheet is'} used instead. Add your own ${p.ownerSheets.length > 1 ? 'copies' : 'copy'} to the file to change ${p.ownerSheets.length > 1 ? 'them' : 'it'}.`);
}

function startDashboard(res){
  window.VISITOR_DATA = res.data;
  document.body.classList.remove('mk-none');
  $('mk').hidden = true;
  showNotes(res.problems);
  started = true;
  const s = document.createElement('script');
  s.textContent = $('dashCode').textContent;
  document.body.appendChild(s);   // an inline script runs as soon as it's added
}

// phones and tablets can't drag files: tap to open the file picker instead
const TOUCH = matchMedia('(pointer: coarse)').matches;
const DROP_TITLE = TOUCH ? 'Tap to choose your .xlsx file' : 'Drop your .xlsx file';
if(TOUCH){
  $('mkStep3').textContent = 'Choose your file';
  $('mkDropSub').textContent = 'from Files, Downloads, iCloud Drive or Google Drive';
}
$('mkDropTitle').textContent = DROP_TITLE;

// a file from the picker or a drop
async function take(file){
  if(!file) return;
  if(!/\.xlsx$/i.test(file.name)){ showUpload('Choose an Excel .xlsx file. To use a .xls or .csv file, open it in Excel and save it as .xlsx first.'); return; }
  const drop = $('mkDrop');
  drop.classList.add('busy');
  $('mkDropTitle').textContent = 'Reading ' + file.name;
  const buf = await file.arrayBuffer();
  const res = build(buf);
  drop.classList.remove('busy');
  $('mkDropTitle').textContent = DROP_TITLE;
  if(!res.data){ showUpload(res.problems.fatal); return; }
  if(save(buf)){ location.reload(); return; }
  // this browser won't keep the file (private mode, storage full): show it for this visit only
  if(started){ showUpload('This browser does not let the page keep your file, so it cannot switch files. Reload the page, then choose the new file.'); return; }
  startDashboard(res);
  note('info', 'Your file is not saved.', 'This browser does not let the page keep it, so choose it again on your next visit.');
}

// ---------- upload screen ----------
$('mkFile').addEventListener('change', e => { take(e.target.files[0]); e.target.value = ''; });
const drop = $('mkDrop');
drop.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); $('mkFile').click(); } });
drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('hot'); });
drop.addEventListener('dragleave', () => drop.classList.remove('hot'));
drop.addEventListener('drop', e => { e.preventDefault(); drop.classList.remove('hot'); take(e.dataTransfer.files[0]); });
// a file dropped anywhere else on the upload screen is taken too, not opened by the browser
document.addEventListener('dragover', e => { if(!$('mk').hidden) e.preventDefault(); });
document.addEventListener('drop', e => { if(!$('mk').hidden && !drop.contains(e.target)){ e.preventDefault(); take(e.dataTransfer.files[0]); } });
$('mkBack').addEventListener('click', () => { document.body.classList.remove('mk-none'); $('mk').hidden = true; });

// ---------- dashboard header ----------
$('mkChange').addEventListener('click', () => showUpload());
let removeTimer = null;
$('mkRemove').addEventListener('click', () => {
  const b = $('mkRemove'), label = b.querySelector('span');
  if(removeTimer){ clearTimeout(removeTimer); forget(); location.reload(); return; }
  label.textContent = 'Click again to delete';
  b.title = 'Click again to delete your saved file from this browser';
  b.classList.add('arm');
  removeTimer = setTimeout(() => { removeTimer = null; label.textContent = 'Remove my data'; b.title = 'Delete your saved file from this browser'; b.classList.remove('arm'); }, 4000);
});

// ---------- start ----------
const saved = load();
if(saved){
  const res = build(saved);
  if(res.data) startDashboard(res);
  else { forget(); showUpload(res.problems.fatal + ' Your saved file was removed. Choose a fixed file.'); }
} else showUpload();

if('serviceWorker' in navigator && /^https?:$/.test(location.protocol))
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
