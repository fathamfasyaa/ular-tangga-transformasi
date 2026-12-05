// Generator soal transformasi geometri dan pilihan jawabannya.
// Kunci jawaban dihitung oleh kode, jadi selalu benar.

function genTrans() {
  const P = [nz(-5, 5), nz(-5, 5)],
    h = nz(-4, 4),
    k = nz(-4, 4),
    ans = N([P[0] + h, P[1] + k]);
  return {
    kind: 'Translasi',
    P,
    ans,
    text: `Titik A${fmt(P)} ditranslasi oleh T(${fv(h)}, ${fv(k)}). Tentukan bayangan titik A.`,
    hint: `Translasi T(a, b) menggeser setiap titik: (x, y) → (x + a, y + b). Tambahkan komponen T ke koordinat titik.`,
    steps: [
      `Aturan: (x, y) → (x + ${p(h)}, y + ${p(k)})`,
      `x' = ${fv(P[0])} + ${p(h)} = ${fv(ans[0])}`,
      `y' = ${fv(P[1])} + ${p(k)} = ${fv(ans[1])}`,
    ],
    alts: [
      [P[0] - h, P[1] - k],
      [P[0] + k, P[1] + h],
      [h - P[0], k - P[1]],
      [P[0] + h, P[1] - k],
      [P[0] - h, P[1] + k],
    ],
  };
}
function genRefl() {
  const P = [nz(-5, 5), nz(-5, 5)],
    m = nz(-3, 3);
  const R = [
    { n: 'sumbu x', f: ([x, y]) => [x, -y], r: '(x, y) → (x, −y)', L: { k: 'h', v: 0 } },
    { n: 'sumbu y', f: ([x, y]) => [-x, y], r: '(x, y) → (−x, y)', L: { k: 'v', v: 0 } },
    { n: 'garis y = x', f: ([x, y]) => [y, x], r: '(x, y) → (y, x)', L: { k: 'd', s: 1 } },
    { n: 'garis y = −x', f: ([x, y]) => [-y, -x], r: '(x, y) → (−y, −x)', L: { k: 'd', s: -1 } },
    {
      n: `garis x = ${fv(m)}`,
      f: ([x, y]) => [2 * m - x, y],
      r: `(x, y) → (2·${p(m)} − x, y)`,
      L: { k: 'v', v: m },
    },
    {
      n: `garis y = ${fv(m)}`,
      f: ([x, y]) => [x, 2 * m - y],
      r: `(x, y) → (x, 2·${p(m)} − y)`,
      L: { k: 'h', v: m },
    },
  ];
  const t = pick(R),
    ans = N(t.f(P));
  return {
    kind: 'Refleksi',
    P,
    ans,
    L: t.L,
    text: `Titik B${fmt(P)} dicerminkan terhadap ${t.n}. Tentukan koordinat bayangannya.`,
    hint: `Pencerminan membuat jarak titik ke cermin sama dengan jarak bayangannya. Ingat aturan cermin ${t.n}, lalu substitusi.`,
    steps: [`Aturan cermin ${t.n}: ${t.r}`, `Substitusi B${fmt(P)} → ${fmt(ans)}`],
    alts: R.map((o) => o.f(P)),
  };
}
function genRot() {
  const P = [nz(-5, 5), nz(-5, 5)],
    useC = Math.random() < 0.35,
    C = useC ? [nz(-3, 3), nz(-3, 3)] : [0, 0];
  const T = [
    { d: '90° berlawanan arah jarum jam', f: ([x, y]) => [-y, x], r: '(x, y) → (−y, x)' },
    { d: '90° searah jarum jam', f: ([x, y]) => [y, -x], r: '(x, y) → (y, −x)' },
    { d: '180°', f: ([x, y]) => [-x, -y], r: '(x, y) → (−x, −y)' },
  ];
  const t = pick(T),
    rel = [P[0] - C[0], P[1] - C[1]],
    rr = N(t.f(rel)),
    ans = N([rr[0] + C[0], rr[1] + C[1]]);
  const around = (c) =>
    T.map((o) => {
      const q = o.f([P[0] - c[0], P[1] - c[1]]);
      return [q[0] + c[0], q[1] + c[1]];
    });
  return {
    kind: 'Rotasi',
    P,
    ans,
    C: useC ? C : null,
    text: `Titik C${fmt(P)} dirotasi ${t.d} dengan pusat ${useC ? 'P' + fmt(C) : 'O(0, 0)'}. Tentukan bayangannya.`,
    hint: useC
      ? `Untuk pusat selain O: geser titik supaya pusat rotasi pindah ke O, putar dengan aturan biasa, lalu geser kembali.`
      : `Rotasi berpusat di O punya aturan tetap. Untuk ${t.d}, pikirkan ke kuadran mana titik berpindah.`,
    steps: useC
      ? [
          `Geser supaya pusat di O: (${fv(P[0])} − ${p(C[0])}, ${fv(P[1])} − ${p(C[1])}) = ${fmt(N(rel))}`,
          `Rotasi ${t.d}: ${t.r} → ${fmt(rr)}`,
          `Kembalikan pusat: ${fmt(rr)} + ${fmt(C)} = ${fmt(ans)}`,
        ]
      : [`Aturan rotasi ${t.d}: ${t.r}`, `Substitusi C${fmt(P)} → ${fmt(ans)}`],
    alts: [...around(C), ...(useC ? around([0, 0]) : []), [P[1], P[0]], [-ans[0], -ans[1]]],
  };
}
function genDil() {
  const P = [nz(-4, 4), nz(-4, 4)],
    useC = Math.random() < 0.4,
    C = useC ? [nz(-3, 3), nz(-3, 3)] : [0, 0],
    k = useC ? pick([2, -1, -2]) : pick([2, 3, -2]);
  const ans = N([C[0] + k * (P[0] - C[0]), C[1] + k * (P[1] - C[1])]);
  return {
    kind: 'Dilatasi',
    P,
    ans,
    C: useC ? C : null,
    text: `Titik D${fmt(P)} didilatasi dengan pusat ${useC ? 'P' + fmt(C) : 'O(0, 0)'} dan faktor skala k = ${fv(k)}. Tentukan bayangannya.`,
    hint: useC
      ? `Dilatasi dengan pusat (a, b): x' = a + k(x − a), y' = b + k(y − b). Hitung dulu selisih titik ke pusat.`
      : `Dilatasi dengan pusat O: kalikan setiap koordinat dengan k. Kalau k negatif, bayangannya pindah ke sisi seberang pusat.`,
    steps: useC
      ? [
          `Rumus: x' = a + k(x − a), y' = b + k(y − b)`,
          `x' = ${fv(C[0])} + ${p(k)}(${fv(P[0])} − ${p(C[0])}) = ${fv(ans[0])}`,
          `y' = ${fv(C[1])} + ${p(k)}(${fv(P[1])} − ${p(C[1])}) = ${fv(ans[1])}`,
        ]
      : [
          `Rumus: (x, y) → (kx, ky)`,
          `x' = ${p(k)} × ${p(P[0])} = ${fv(ans[0])}`,
          `y' = ${p(k)} × ${p(P[1])} = ${fv(ans[1])}`,
        ],
    alts: [
      [k * P[0], k * P[1]],
      [P[0] + k, P[1] + k],
      [C[0] + k * P[0], C[1] + k * P[1]],
      [-ans[0], -ans[1]],
      [ans[1], ans[0]],
    ],
  };
}
function genKomp() {
  const OPS = [
    () => {
      const h = nz(-3, 3),
        k = nz(-3, 3);
      return {
        n: `translasi T(${fv(h)}, ${fv(k)})`,
        f: ([x, y]) => [x + h, y + k],
        r: `(x, y) → (x + ${p(h)}, y + ${p(k)})`,
      };
    },
    () => ({ n: 'pencerminan terhadap sumbu x', f: ([x, y]) => [x, -y], r: '(x, y) → (x, −y)' }),
    () => ({ n: 'pencerminan terhadap sumbu y', f: ([x, y]) => [-x, y], r: '(x, y) → (−x, y)' }),
    () => ({ n: 'pencerminan terhadap garis y = x', f: ([x, y]) => [y, x], r: '(x, y) → (y, x)' }),
    () => ({
      n: 'rotasi 90° berlawanan arah jarum jam (pusat O)',
      f: ([x, y]) => [-y, x],
      r: '(x, y) → (−y, x)',
    }),
    () => ({ n: 'rotasi 180° (pusat O)', f: ([x, y]) => [-x, -y], r: '(x, y) → (−x, −y)' }),
  ];
  const i = ri(0, OPS.length - 1);
  let j;
  do j = ri(0, OPS.length - 1);
  while (j === i);
  const a = OPS[i](),
    b = OPS[j](),
    P = [nz(-4, 4), nz(-4, 4)],
    M = N(a.f(P)),
    ans = N(b.f(M));
  return {
    kind: 'Komposisi',
    P,
    ans,
    mid: M,
    text: `Titik E${fmt(P)} ditransformasi oleh ${a.n}, dilanjutkan ${b.n}. Tentukan bayangan akhirnya.`,
    hint: `Kerjakan berurutan: hasil transformasi pertama menjadi titik awal transformasi kedua. Urutannya penting!`,
    steps: [
      `Pertama, ${a.n}: ${a.r}, jadi E${fmt(P)} → E'${fmt(M)}`,
      `Kedua, ${b.n}: ${b.r}, jadi E'${fmt(M)} → E''${fmt(ans)}`,
    ],
    alts: [a.f(b.f(P)), M, b.f(P), [-ans[0], -ans[1]], [ans[1], ans[0]]],
  };
}
const GENS = [genTrans, genRefl, genRot, genDil, genKomp];
function options(ans, alts) {
  const key = (a) => a.join(','),
    seen = new Set([key(ans)]),
    out = [];
  for (const a of shuffle(alts.map(N))) {
    if (out.length >= 3) break;
    if (!seen.has(key(a))) {
      seen.add(key(a));
      out.push(a);
    }
  }
  while (out.length < 3) {
    const a = N([ans[0] + nz(-2, 2), ans[1] + nz(-2, 2)]);
    if (!seen.has(key(a))) {
      seen.add(key(a));
      out.push(a);
    }
  }
  return shuffle([ans, ...out]);
}
