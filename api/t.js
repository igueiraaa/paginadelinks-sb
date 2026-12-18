// Recebe cada visita/clique da página e grava no Supabase.
// A cidade/estado/país vêm do próprio Vercel (cabeçalhos de localização aproximada pelo IP).
// O IP NÃO é guardado.
const SUPABASE_URL = process.env.SUPABASE_URL || "https://degsyyymrditerlqcloq.supabase.co";
const SUPABASE_KEY = process.env.SUPABASE_KEY || "sb_publishable_5tGVazxOqmuU6xVI978MMQ_AMP5iqXc"; // chave pública: o banco só deixa GRAVAR

const BOT = /bot|crawl|spider|slurp|facebookexternalhit|whatsapp\/|preview|headless|lighthouse|vercel/i;
const ALVOS = /^[a-z0-9-]{1,40}$/;

const txt = (v, n = 200) => (typeof v === "string" && v.trim() ? v.trim().slice(0, n) : null);
const dec = v => { try { return v ? decodeURIComponent(v) : null; } catch { return v || null; } };

function aparelho(ua){
  if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) return "Tablet";
  if (/mobi|iphone|android/i.test(ua)) return "Celular";
  return "Computador";
}
function sistema(ua){
  if (/iphone|ipad|ipod/i.test(ua)) return "iOS";
  if (/android/i.test(ua)) return "Android";
  if (/windows/i.test(ua)) return "Windows";
  if (/mac os x|macintosh/i.test(ua)) return "Mac";
  if (/linux/i.test(ua)) return "Linux";
  return "Outro";
}
function navegador(ua){
  if (/instagram/i.test(ua)) return "Instagram (app)";
  if (/fban|fbav|fb_iab/i.test(ua)) return "Facebook (app)";
  if (/tiktok|musical_ly|bytedance/i.test(ua)) return "TikTok (app)";
  if (/edg\//i.test(ua)) return "Edge";
  if (/samsungbrowser/i.test(ua)) return "Samsung";
  if (/opr\/|opera/i.test(ua)) return "Opera";
  if (/crios|chrome/i.test(ua)) return "Chrome";
  if (/fxios|firefox/i.test(ua)) return "Firefox";
  if (/safari/i.test(ua)) return "Safari";
  return "Outro";
}
// De onde a pessoa veio: UTM/?o= tem prioridade; senão o app/navegador; senão o site anterior.
function origem(b, ua){
  const o = txt(b.origem, 40) || txt(b.utm_source, 40);
  if (o) { const n = o.toLowerCase();
    return ({ ig: "instagram", fb: "facebook", tt: "tiktok", wa: "whatsapp" })[n] || n; }
  if (/instagram/i.test(ua)) return "instagram";
  if (/fban|fbav|fb_iab/i.test(ua)) return "facebook";
  if (/tiktok|musical_ly|bytedance/i.test(ua)) return "tiktok";
  const r = txt(b.ref, 300);
  if (!r) return "direto";
  try {
    const h = new URL(r).hostname.replace(/^www\.|^l\.|^m\.|^lm\./, "");
    if (/instagram/.test(h)) return "instagram";
    if (/facebook|fb\.com/.test(h)) return "facebook";
    if (/tiktok/.test(h)) return "tiktok";
    if (/whatsapp|wa\.me/.test(h)) return "whatsapp";
    if (/google\./.test(h)) return "google";
    if (/t\.co|twitter|x\.com/.test(h)) return "x/twitter";
    if (/youtube|youtu\.be/.test(h)) return "youtube";
    return h;
  } catch { return "direto"; }
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") { res.statusCode = 405; return res.end(); }
  const ua = String(req.headers["user-agent"] || "");
  if (BOT.test(ua)) { res.statusCode = 204; return res.end(); }

  let b = req.body;
  if (!b || typeof b !== "object") {
    try {
      const chunks = []; for await (const c of req) chunks.push(c);
      b = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
    } catch { b = {}; }
  }
  const tipo = b.tipo === "clique" ? "clique" : b.tipo === "visita" ? "visita" : null;
  const alvo = tipo === "clique" && ALVOS.test(b.alvo || "") ? b.alvo : null;
  if (!tipo || (tipo === "clique" && !alvo)) { res.statusCode = 400; return res.end(); }

  const linha = {
    tipo, alvo,
    sid: txt(b.sid, 40), vid: txt(b.vid, 40),
    origem: origem(b, ua),
    ref: txt(b.ref, 300),
    utm_source: txt(b.utm_source, 80), utm_medium: txt(b.utm_medium, 80),
    utm_campaign: txt(b.utm_campaign, 120), utm_content: txt(b.utm_content, 120),
    cidade: txt(dec(req.headers["x-vercel-ip-city"]), 80),
    estado: txt(req.headers["x-vercel-ip-country-region"], 10),
    pais: txt(req.headers["x-vercel-ip-country"], 4),
    aparelho: aparelho(ua), sistema: sistema(ua), navegador: navegador(ua),
    tela: txt(b.tela, 20), idioma: txt(b.idioma, 20),
  };

  // Robôs da Meta conferem links novos de bio/anúncio a partir de centros de dados nos EUA
  // (Prineville, Altoona, Boardman…) e aparecem como "facebook". Não contam como visita.
  if (linha.origem === "facebook" && linha.pais && linha.pais !== "BR") { res.statusCode = 204; return res.end(); }

  try {
    const r = await fetch(SUPABASE_URL + "/rest/v1/sb_links_eventos", {
      method: "POST",
      headers: { apikey: SUPABASE_KEY,
                 "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(linha),
    });
    res.statusCode = r.ok ? 204 : 502;
  } catch { res.statusCode = 502; }
  res.end();
};
