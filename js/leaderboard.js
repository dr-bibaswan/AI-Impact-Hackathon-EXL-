// Add the published Google Sheet CSV URL here when the leaderboard sheet is ready.
// Example: https://docs.google.com/spreadsheets/d/SHEET_ID/gviz/tq?tqx=out:csv&gid=SHEET_GID
const LEADERBOARD_SHEET_CSV = 'https://docs.google.com/spreadsheets/d/1D4wv3Ub2FEWv-FDYYwlafgkPqlMOMkevbeRMLtdl3A8/gviz/tq?tqx=out:csv&gid=882543959';

function parseCSV(text) {
  const rows = [];
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i], n = text[i + 1];
    if (c === '"' && quoted && n === '"') { cell += '"'; i++; }
    else if (c === '"') quoted = !quoted;
    else if (c === ',' && !quoted) { row.push(cell.trim()); cell = ''; }
    else if ((c === '\n' || c === '\r') && !quoted) { if (c === '\r' && n === '\n') i++; row.push(cell.trim()); cell = ''; if (row.some(v => v !== '')) rows.push(row); row = []; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell.trim()); if (row.some(v => v !== '')) rows.push(row); }
  return rows;
}
function normalize(v) { return String(v || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
function findColumn(headers, candidates) { const h = headers.map(normalize); for (const c of candidates) { const i = h.indexOf(normalize(c)); if (i !== -1) return i; } return -1; }
function esc(v) { const d = document.createElement('div'); d.textContent = v || '—'; return d.innerHTML; }
async function loadLeaderboard() {
  const status = document.getElementById('leaderboardStatus'), rowsEl = document.getElementById('leaderboardRows');
  if (!LEADERBOARD_SHEET_CSV) { status.textContent = 'Leaderboard data source pending. Add the published Google Sheet CSV link in js/leaderboard.js.'; return; }
  try {
    const res = await fetch(LEADERBOARD_SHEET_CSV, { cache: 'no-store' });
    if (!res.ok) throw new Error('Unable to read the leaderboard sheet.');
    const rows = parseCSV(await res.text());
    if (rows.length < 2) throw new Error('No leaderboard entries found.');
    const h = rows[0], team = findColumn(h, ['team name','team']), title = findColumn(h, ['title of idea','idea title','title']), useCase = findColumn(h, ['use case of inspiration','use case','category']), score = findColumn(h, ['score','points','impact score']);
    if ([team,title,useCase,score].includes(-1)) throw new Error('Please check the leaderboard sheet column headings.');
    rowsEl.innerHTML = rows.slice(1).filter(r => r.some(Boolean)).map((r,i) => `<div class="board-row"><span class="rank">${String(i+1).padStart(2,'0')}</span><span>${esc(r[team])}</span><span>${esc(r[title])}</span><span class="badge">${esc(r[useCase])}</span><span class="score">${esc(r[score])}</span></div>`).join('');
    status.textContent = `${rowsEl.children.length} leaderboard entries loaded from Google Sheets.`;
  } catch (e) { status.textContent = e.message; }
}
loadLeaderboard();
