// Vercel Serverless Function: POST /api/hint
// Body: { jenis: "Rotasi", soal: "Titik C(2, 3) dirotasi ..." }
// Balasan: { hint: "..." }
// Environment variable di Vercel: GEMINI_API_KEY (dari Google AI Studio)
// Opsional: GEMINI_MODEL (default: gemini-flash-lite-latest, model cepat tanpa proses "thinking" panjang)

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Gunakan POST' });

  const { jenis = '', soal = '' } = req.body || {};
  if (!soal || soal.length > 400) return res.status(400).json({ error: 'Soal tidak valid' });

  // Urutan model yang dicoba. Flash-Lite dipakai duluan karena jauh lebih cepat.
  const models = [
    process.env.GEMINI_MODEL,
    'gemini-flash-lite-latest',
    'gemini-flash-latest',
  ].filter(Boolean);

  const system =
    'Kamu tutor matematika SMA untuk materi transformasi geometri. ' +
    'Tugasmu hanya memberi petunjuk cara mengerjakan soal, dalam Bahasa Indonesia. ' +
    'Aturan: langsung ke petunjuk tanpa salam atau basa-basi (jangan menulis "Halo" atau sejenisnya); ' +
    'maksimal 2 kalimat lengkap; sebutkan rumus atau langkah pertama yang tepat; ' +
    'JANGAN menyebutkan koordinat jawaban akhir; tulis rumus dengan teks biasa, tanpa LaTeX atau markdown.';

  const ask = async (model) => {
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': process.env.GEMINI_API_KEY,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [
            {
              role: 'user',
              parts: [{ text: `Jenis: ${jenis}\nSoal: ${soal}\n\nBeri petunjuknya.` }],
            },
          ],
          generationConfig: { temperature: 0.3, maxOutputTokens: 2048 },
        }),
        signal: AbortSignal.timeout(8000),
      }
    );
    const data = await r.json();
    const cand = data?.candidates?.[0];
    const hint = (cand?.content?.parts || [])
      .filter((p) => !p.thought)
      .map((p) => p.text || '')
      .join('')
      .replace(/[*_`$#]/g, '')
      .trim();
    if (!r.ok || !hint || hint.length < 25 || cand?.finishReason === 'MAX_TOKENS') {
      throw new Error(
        `${model}: ${data?.error?.message || cand?.finishReason || 'jawaban kosong'}`
      );
    }
    return hint;
  };

  const errors = [];
  try {
    for (const m of models) {
      try {
        return res.status(200).json({ hint: await ask(m) });
      } catch (e) {
        errors.push(e.message);
      }
    }
    return res.status(502).json({ error: 'Jawaban AI tidak lengkap', detail: errors });
  } catch (e) {
    return res.status(500).json({ error: 'Gagal menghubungi AI' });
  }
}
