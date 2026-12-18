// Totais de ontem da página de links (só leitura), para o painel.
// GET /api/resumo-painel  →  {"data":"AAAA-MM-DD","visitas":0,"unicos":0,"cliques":0}
// "Ontem" no fuso America/Sao_Paulo. A chave vai no cabeçalho:  Authorization: Bearer <PAINEL_LEITURA_CHAVE>
// Não devolve links, origens, IPs nem outro campo. Não grava nada no banco.
// Para ler o banco, o servidor usa a função do resumo (protegida no Supabase pela RESUMO_CHAVE),
// que fica só aqui dentro do servidor e nunca sai na resposta.
const crypto = require("crypto");

const SUPABASE_URL = process.env.SUPABASE_URL || "https://degsyyymrditerlqcloq.supabase.co";
const SUPABASE_KEY = process.env.SUPABASE_KEY || "sb_publishable_5tGVazxOqmuU6xVI978MMQ_AMP5iqXc"; // chave pública
const CHAVE = process.env.PAINEL_LEITURA_CHAVE || "";
const CHAVE_BANCO = process.env.RESUMO_CHAVE || "";
const EQUIPE = (process.env.EQUIPE_VIDS || "").split(",").map(s => s.trim()).filter(Boolean);

function igual(a, b){
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
function enviar(res, status, obj){
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(obj));
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex");
  if (req.method !== "GET") return enviar(res, 405, { erro: "use GET" });

  const m = /^Bearer\s+(.+)$/i.exec(String(req.headers.authorization || ""));
  if (!CHAVE || !m || !igual(m[1].trim(), CHAVE)) return enviar(res, 401, { erro: "chave inválida" });

  let d;
  try {
    const r = await fetch(SUPABASE_URL + "/rest/v1/rpc/sb_links_resumo", {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, Authorization: "Bearer " + SUPABASE_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ p_chave: CHAVE_BANCO, p_dia: null, p_ignorar_vids: EQUIPE }), // null = ontem
    });
    if (!r.ok) return enviar(res, 502, { erro: "falha ao consultar o banco" });
    d = await r.json();
  } catch { return enviar(res, 502, { erro: "falha ao consultar o banco" }); }

  const ontem = (d.por_dia || []).find(x => x.dia === d.dia);
  if (!ontem) return enviar(res, 502, { erro: "falha ao consultar o banco" });

  enviar(res, 200, {
    data: d.dia,
    visitas: Number(ontem.visitas) || 0,
    unicos: Number(ontem.unicos) || 0,
    cliques: Number(ontem.cliques) || 0,
  });
};
