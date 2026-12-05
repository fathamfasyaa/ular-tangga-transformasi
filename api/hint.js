// Vercel Serverless Function: POST /api/hint
// Body: { jenis: "Rotasi", soal: "Titik C(2, 3) dirotasi ..." }
// Balasan: { hint: "..." }
// Set environment variable di Vercel: GEMINI_API_KEY (dari Google AI Studio)
// Opsional: GEMINI_MODEL (default: gemini-flash-latest)

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Gunakan POST' });

  const { jenis = '', soal = '' } = req.body || {};
  if (!soal || soal.length > 400) return res.status(400).json({ error: 'Soal tidak valid' });

  const model = process.env.GEMINI_MODEL || 'gemini-flash-latest';
  const prompt =
    `Kamu tutor matematika SMA yang ramah. Beri SATU petunjuk singkat (maks 2 kalimat, Bahasa Indonesia) ` +
    `untuk soal transformasi geometri (${jenis}) berikut. JANGAN sebutkan jawaban akhirnya, ` +
    `cukup arahkan aturan atau langkah pertamanya.\n\nSoal: ${soal}`;

  try {
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.4, maxOutputTokens: 200 },
        }),
      }
    );
    const data = await r.json();
    const hint = data?.candidates?.[0]?.content?.parts?.map(p => p.text).join('').trim();
    if (!hint) return res.status(502).json({ error: 'AI tidak memberi jawaban' });
    return res.status(200).json({ hint });
  } catch (e) {
    return res.status(500).json({ error: 'Gagal menghubungi AI' });
  }
}
