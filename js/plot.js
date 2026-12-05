// Bidang koordinat untuk pembahasan: titik awal, bayangan, garis cermin / pusat.

function plot(q) {
  const pts = [q.P, q.ans, q.mid, q.C].filter(Boolean),
    R = Math.ceil(Math.max(5, ...pts.flat().map((v) => Math.abs(v) + 1)));
  const fs = R * 0.075,
    pr = R * 0.045,
    st = R > 10 ? 5 : R > 6 ? 2 : 1;
  let s = '';
  for (let i = -R; i <= R; i++) {
    s += `<line class="${i ? 'g' : 'ax'}" vector-effect="non-scaling-stroke" x1="${i}" y1="${-R}" x2="${i}" y2="${R}"/><line class="${i ? 'g' : 'ax'}" vector-effect="non-scaling-stroke" x1="${-R}" y1="${i}" x2="${R}" y2="${i}"/>`;
    if (i && i % st === 0)
      s += `<text class="lt" x="${i}" y="${fs * 1.2}" font-size="${fs * 0.8}" text-anchor="middle">${fv(i)}</text><text class="lt" x="${-fs * 0.4}" y="${-i + fs * 0.3}" font-size="${fs * 0.8}" text-anchor="end">${fv(i)}</text>`;
  }
  if (q.L) {
    const L = q.L;
    let l;
    if (L.k === 'v') l = [L.v, -R, L.v, R];
    else if (L.k === 'h') l = [-R, -L.v, R, -L.v];
    else l = [-R, L.s * R, R, -L.s * R];
    s += `<line class="ml" vector-effect="non-scaling-stroke" x1="${l[0]}" y1="${l[1]}" x2="${l[2]}" y2="${l[3]}"/>`;
  }
  const path = [q.P, ...(q.mid ? [q.mid] : []), q.ans];
  s += `<polyline class="pth" vector-effect="non-scaling-stroke" points="${path.map((a) => `${a[0]},${-a[1]}`).join(' ')}"/>`;
  if (q.C)
    s += `<line class="pth" vector-effect="non-scaling-stroke" x1="${q.C[0]}" y1="${-q.C[1]}" x2="${q.P[0]}" y2="${-q.P[1]}"/>`;
  const dot = (a, c, t, o) => {
    const right = o ? a[0] >= o[0] : a[0] <= R * 0.3,
      up = o ? a[1] >= o[1] : true,
      x = right ? a[0] + pr * 1.4 : a[0] - pr * 1.4,
      y = up
        ? a[1] > R * 0.75
          ? -a[1] + pr * 3.2
          : -a[1] - pr * 1.4
        : a[1] < -R * 0.75
          ? -a[1] - pr * 1.4
          : -a[1] + pr * 3.2;
    return `<circle cx="${a[0]}" cy="${-a[1]}" r="${pr}" fill="${c}" stroke="#fff" stroke-width="${pr * 0.35}"/><text x="${x}" y="${y}" text-anchor="${right ? 'start' : 'end'}" font-size="${fs}" font-weight="800" fill="${c}" paint-order="stroke" stroke="#fff" stroke-width="${fs * 0.25}">${t}</text>`;
  };
  if (q.C) s += dot(q.C, '#111', 'P');
  if (q.mid) s += dot(q.mid, '#111', "titik'");
  s += dot(q.P, '#1d4fc4', 'awal', q.ans) + dot(q.ans, '#e2321b', 'bayangan', q.P);
  const v = $('plot');
  v.setAttribute('viewBox', `${-R - 0.6} ${-R - 0.6} ${2 * R + 1.2} ${2 * R + 1.2}`);
  v.innerHTML = s;
  $('lgm').style.display = q.C || q.mid ? '' : 'none';
}
