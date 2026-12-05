// Fungsi bantu umum: DOM, acak, dan format angka/koordinat.

const $ = (id) => document.getElementById(id);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const nz = (a, b) => {
  let v;
  do v = ri(a, b);
  while (v === 0);
  return v;
};
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = ri(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const N = (a) => a.map((v) => v + 0 || 0);
const fv = (v) => (v < 0 ? `−${-v}` : `${v}`);
const p = (v) => (v < 0 ? `(${fv(v)})` : fv(v));
const fmt = (a) => `(${fv(a[0])}, ${fv(a[1])})`;
const xy = (n) => {
  const r = Math.floor((n - 1) / 10);
  let c = (n - 1) % 10;
  if (r % 2) c = 9 - c;
  return { x: c * 10 + 5, y: (9 - r) * 10 + 5 };
};
const f2 = (v) => +v.toFixed(2);
