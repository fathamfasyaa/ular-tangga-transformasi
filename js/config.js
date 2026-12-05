// Pengaturan permainan. Ubah di sini tanpa menyentuh logika game.

// ===== Kolaborasi AI =====
// Isi AI_ENDPOINT dengan URL serverless function (mis. /api/hint di Vercel) yang
// meneruskan soal ke API LLM dan mengembalikan {hint:"..."}. API key simpan di server.
// Selama kosong, petunjuk dibuat lokal dari aturan transformasinya.
const AI_ENDPOINT = '/api/hint';

const SNAKES = { 16: 6, 47: 26, 49: 11, 56: 53, 62: 19, 64: 60, 87: 24, 93: 73, 95: 75, 98: 78 };
const LADDERS = { 4: 14, 9: 31, 21: 42, 28: 84, 36: 44, 51: 67, 71: 91, 80: 100 };
const QT = new Set([7, 13, 25, 33, 40, 58, 68, 77, 85, 90]);
// Hukuman jawaban salah (jumlah kotak mundur). Ubah sesuai selera.
const PEN_LADDER = 3,
  PEN_Q = 2;
const COLORS = ['#e2321b', '#1d4fc4', '#111111', '#f6c11a'];
const TXT = ['#fff', '#fff', '#fff', '#111'];
const PIPS = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

// Warna label untuk tiap jenis transformasi
const TAGC = {
  Translasi: '#1d4fc4',
  Refleksi: '#e2321b',
  Rotasi: '#f6c11a',
  Dilatasi: '#111111',
  Komposisi: '#2f7d55',
};
