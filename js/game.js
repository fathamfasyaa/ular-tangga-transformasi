// Alur permainan: petunjuk AI, dialog soal, giliran, dan gerak pion.

// ---------- Petunjuk (lokal / AI) ----------
async function askHint(q) {
  if (AI_ENDPOINT) {
    try {
      const ac = new AbortController(),
        t = setTimeout(() => ac.abort(), 7000);
      const r = await fetch(AI_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jenis: q.kind, soal: q.text }),
        signal: ac.signal,
      });
      clearTimeout(t);
      const j = await r.json();
      if (j.hint) return j.hint;
    } catch (e) {}
  }
  return q.hint;
}

// ---------- Modal soal ----------
function ask(title, ctx) {
  return new Promise((resolve) => {
    const q = pick(GENS)();
    let done = false;
    $('qtag').textContent = q.kind;
    $('qtag').style.background = TAGC[q.kind];
    $('qtag').style.color = q.kind === 'Rotasi' ? '#111' : '#fff';
    $('qh').textContent = title;
    $('qctx').textContent = ctx;
    $('qtext').textContent = q.text;
    $('hint').style.display = 'none';
    $('res').style.display = 'none';
    $('hrow').style.display = '';
    $('hbtn').disabled = false;
    const ops = options(q.ans, q.alts),
      ak = q.ans.join(',');
    $('opts').innerHTML = ops
      .map((o) => `<button data-k="${o.join(',')}">${fmt(o)}</button>`)
      .join('');
    $('hbtn').onclick = async () => {
      $('hbtn').disabled = true;
      $('hint').style.display = 'block';
      $('hint').textContent = 'Menyiapkan petunjuk…';
      $('hint').textContent = 'Petunjuk: ' + (await askHint(q));
    };
    $('opts').onclick = (e) => {
      const b = e.target.closest('button');
      if (!b || done) return;
      done = true;
      const ok = b.dataset.k === ak;
      for (const x of $('opts').children) {
        x.disabled = true;
        if (x.dataset.k === ak) x.classList.add('ok');
      }
      if (!ok) b.classList.add('bad');
      $('rh').textContent = ok ? 'Benar!' : `Belum tepat. Jawabannya ${fmt(q.ans)}`;
      $('rh').style.color = ok ? 'var(--ok)' : 'var(--bad)';
      $('steps').innerHTML = q.steps.map((s) => `<li>${s}</li>`).join('');
      plot(q);
      $('hrow').style.display = 'none';
      $('res').style.display = 'block';
      $('next').onclick = () => {
        $('qov').classList.remove('open');
        resolve(ok);
      };
      $('next').focus();
    };
    $('qov').classList.add('open');
    $('qov').querySelector('.md').scrollTop = 0;
  });
}

// ---------- Permainan ----------
let players = [],
  turn = 0,
  busy = false,
  count = 2;
function die(n) {
  $('die').innerHTML = Array.from(
    { length: 9 },
    (_, i) => `<span class="${PIPS[n].includes(i) ? 'on' : ''}"></span>`
  ).join('');
}
function place(i, slow) {
  const pl = players[i],
    t = $('tok' + i),
    c = xy(pl.pos),
    o = [
      [-1.9, -1.9],
      [1.9, -1.9],
      [-1.9, 1.9],
      [1.9, 1.9],
    ][i];
  t.classList.toggle('slow', !!slow);
  t.style.left = c.x + o[0] + '%';
  t.style.top = c.y + o[1] + '%';
}
function render() {
  const pl = players[turn];
  $('who').textContent = pl.name;
  $('who').style.color = pl.color;
  $('plist').innerHTML = players
    .map(
      (p, i) =>
        `<li class="${i === turn ? 'now' : ''}"><span class="dot s${i}" style="background:${p.color}"></span><span class="nm"></span><span class="st">kotak ${p.pos} · ${p.score} benar</span></li>`
    )
    .join('');
  [...$('plist').querySelectorAll('.nm')].forEach((e, i) => (e.textContent = players[i].name));
  players.forEach((_, i) => $('tok' + i).classList.toggle('now', i === turn));
}
async function back(pl, n) {
  for (let i = 0; i < n && pl.pos > 1; i++) {
    pl.pos--;
    place(turn);
    await sleep(190);
  }
}
function log(t) {
  const li = document.createElement('li');
  li.textContent = t;
  $('log').prepend(li);
  while ($('log').children.length > 40) $('log').lastChild.remove();
}
async function roll() {
  if (busy || !players.length) return;
  busy = true;
  $('roll').disabled = true;
  const pl = players[turn];
  let d = 1;
  $('die').classList.add('roll');
  for (let i = 0; i < 8; i++) {
    d = ri(1, 6);
    die(d);
    await sleep(60);
  }
  $('die').classList.remove('roll');
  log(`${pl.name} melempar ${d}.`);
  let left = d,
    dir = 1;
  while (left--) {
    if (pl.pos === 100) dir = -1;
    pl.pos += dir;
    place(turn);
    await sleep(190);
  }
  let extra = false;
  const at = pl.pos;
  if (LADDERS[at]) {
    const ok = await ask(
      'Tangga!',
      `${pl.name} di kaki tangga kotak ${at}. Benar: naik ke kotak ${LADDERS[at]}. Salah: mundur ${PEN_LADDER} kotak.`
    );
    if (ok) {
      pl.score++;
      pl.pos = LADDERS[at];
      place(turn, true);
      log(`${pl.name} benar dan naik tangga ke ${pl.pos}.`);
      await sleep(750);
    } else {
      await back(pl, PEN_LADDER);
      log(`${pl.name} salah, mundur ${PEN_LADDER} kotak ke ${pl.pos}.`);
    }
  } else if (SNAKES[at]) {
    const ok = await ask(
      'Awas ular!',
      `${pl.name} di kepala ular kotak ${at}. Jawab benar supaya tidak turun ke kotak ${SNAKES[at]}.`
    );
    if (ok) {
      pl.score++;
      log(`${pl.name} benar dan selamat dari ular.`);
    } else {
      pl.pos = SNAKES[at];
      place(turn, true);
      log(`${pl.name} salah dan turun ke kotak ${pl.pos}.`);
      await sleep(750);
    }
  } else if (QT.has(at)) {
    const ok = await ask(
      'Kotak soal',
      `Benar: dapat lemparan tambahan. Salah: mundur ${PEN_Q} kotak.`
    );
    if (ok) {
      pl.score++;
      extra = true;
      log(`${pl.name} benar dan dapat lemparan tambahan!`);
    } else {
      await back(pl, PEN_Q);
      log(`${pl.name} salah di kotak soal, mundur ${PEN_Q} kotak ke ${pl.pos}.`);
    }
  }
  if (pl.pos === 100) {
    render();
    return finish(pl);
  }
  if (!extra) turn = (turn + 1) % players.length;
  render();
  busy = false;
  $('roll').disabled = false;
  $('roll').focus();
}
function finish(w) {
  $('wh').textContent = `${w.name} menang!`;
  const rank = [...players].sort((a, b) => b.score - a.score);
  $('wl').innerHTML = rank
    .map(
      (p) =>
        `<li><span class="dot s${players.indexOf(p)}" style="background:${p.color}"></span><span class="nm"></span><span class="st">${p.score} benar</span></li>`
    )
    .join('');
  [...$('wl').querySelectorAll('.nm')].forEach((e, i) => (e.textContent = rank[i].name));
  $('win').classList.add('open');
}
function start() {
  let names = [];
  for (let i = 0; i < count; i++) names.push(($('nm' + i).value || '').trim() || `Pemain ${i + 1}`);
  try {
    localStorage.setItem('utt-names', JSON.stringify(names));
  } catch (e) {}
  players = names.map((n, i) => ({ name: n, pos: 1, score: 0, color: COLORS[i] }));
  turn = 0;
  busy = false;
  $('toks').innerHTML = players
    .map(
      (p, i) =>
        `<div class="tok" id="tok${i}"><i class="s${i}" style="background:${p.color};color:${TXT[i]}"><b>${i + 1}</b></i></div>`
    )
    .join('');
  players.forEach((_, i) => place(i));
  $('log').innerHTML = '';
  log('Permainan dimulai. Semua pion di kotak 1.');
  $('setup').classList.remove('open');
  $('win').classList.remove('open');
  $('roll').disabled = false;
  render();
  $('roll').focus();
}
function setCount(n) {
  count = n;
  let saved = [];
  try {
    saved = JSON.parse(localStorage.getItem('utt-names') || '[]');
  } catch (e) {}
  for (const b of $('seg').children) b.classList.toggle('on', +b.dataset.n === n);
  $('names').innerHTML = Array.from(
    { length: n },
    (_, i) =>
      `<label for="nm${i}"><span class="dot s${i}" style="background:${COLORS[i]}"></span>Nama pemain ${i + 1}</label><input id="nm${i}" maxlength="16" placeholder="Pemain ${i + 1}">`
  ).join('');
  for (let i = 0; i < n; i++) if (saved[i]) $('nm' + i).value = saved[i];
}
$('seg').onclick = (e) => {
  const b = e.target.closest('button');
  if (b) setCount(+b.dataset.n);
};
$('start').onclick = start;
$('roll').onclick = roll;
$('again').onclick = () => {
  $('win').classList.remove('open');
  $('setup').classList.add('open');
};
document.addEventListener('keydown', (e) => {
  if (
    (e.key === ' ' || e.key === 'Enter') &&
    e.target === document.body &&
    !document.querySelector('.ov.open')
  ) {
    e.preventDefault();
    roll();
  }
});
die(6);
setCount(2);
$('roll').disabled = true;
