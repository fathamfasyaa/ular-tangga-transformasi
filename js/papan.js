// Menggambar papan: kotak 1-100, tangga, dan ular.

let cells = '';
for (let r = 9; r >= 0; r--)
  for (let c = 0; c < 10; c++) {
    const n = r * 10 + (r % 2 ? 10 - c : c + 1);
    cells += `<div class="cell${(r + c) % 2 ? ' alt' : ''}${QT.has(n) ? ' q' : ''}${n === 100 ? ' fin' : ''}">${n}</div>`;
  }
$('cells').innerHTML = cells;
let art = '';
for (const [a, b] of Object.entries(LADDERS)) {
  const A = xy(+a),
    B = xy(b),
    dx = B.x - A.x,
    dy = B.y - A.y,
    L = Math.hypot(dx, dy),
    nx = (-dy / L) * 1.9,
    ny = (dx / L) * 1.9;
  for (const c of ['rail', 'railf'])
    art += `<line class="${c}" x1="${f2(A.x + nx)}" y1="${f2(A.y + ny)}" x2="${f2(B.x + nx)}" y2="${f2(B.y + ny)}"/><line class="${c}" x1="${f2(A.x - nx)}" y1="${f2(A.y - ny)}" x2="${f2(B.x - nx)}" y2="${f2(B.y - ny)}"/>`;
  const k = Math.floor(L / 3.6);
  for (let i = 1; i < k; i++) {
    const t = i / k,
      x = A.x + dx * t,
      y = A.y + dy * t;
    art += `<line class="rung" x1="${f2(x + nx)}" y1="${f2(y + ny)}" x2="${f2(x - nx)}" y2="${f2(y - ny)}"/>`;
  }
}
for (const [h, t] of Object.entries(SNAKES)) {
  const A = xy(+h),
    B = xy(t),
    dx = B.x - A.x,
    dy = B.y - A.y,
    L = Math.hypot(dx, dy),
    nx = -dy / L,
    ny = dx / L,
    w = Math.min(7, L * 0.2);
  const d = `M${A.x} ${A.y} C${f2(A.x + dx * 0.33 + nx * w)} ${f2(A.y + dy * 0.33 + ny * w)} ${f2(A.x + dx * 0.66 - nx * w)} ${f2(A.y + dy * 0.66 - ny * w)} ${B.x} ${B.y}`;
  art += `<path class="so" d="${d}"/><path class="sb" d="${d}"/><path class="ss" d="${d}"/><circle class="sh" cx="${A.x}" cy="${A.y}" r="2.8"/><circle class="eye" cx="${A.x - 1.05}" cy="${A.y - 0.5}" r=".85"/><circle class="eye" cx="${A.x + 1.05}" cy="${A.y - 0.5}" r=".85"/><circle class="pupil" cx="${A.x - 1}" cy="${A.y - 0.4}" r=".42"/><circle class="pupil" cx="${A.x + 1.1}" cy="${A.y - 0.4}" r=".42"/>`;
}
$('art').innerHTML =
  '<defs><linearGradient id="sg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="100"><stop offset="0" stop-color="#ff8a5c"/><stop offset="1" stop-color="#ff4f6d"/></linearGradient></defs>' +
  art;
