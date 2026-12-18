// Resumo diário da página de links (só leitura) para o resumo matinal.
// GET /api/resumo            → ontem (fuso America/Sao_Paulo)
// GET /api/resumo?dia=AAAA-MM-DD → um dia passado
// A chave vai no cabeçalho:  Authorization: Bearer <RESUMO_CHAVE>
// Só devolve totais. Nenhum dado de visitante (sid, vid, cidade, IP) sai daqui. Não grava nada no banco.
const crypto = require("crypto");

const SUPABASE_URL = process.env.SUPABASE_URL || "https://degsyyymrditerlqcloq.supabase.co";
const SUPABASE_KEY = process.env.SUPABASE_KEY || "sb_publishable_5tGVazxOqmuU6xVI978MMQ_AMP5iqXc"; // chave pública
const CHAVE = process.env.RESUMO_CHAVE || "";
const EQUIPE = (process.env.EQUIPE_VIDS || "").split(",").map(s => s.trim()).filter(Boolean);

// mesmos nomes do painel
const NOMES = {
  "instagram":"Ícone Instagram","whatsapp":"Ícone WhatsApp","tiktok":"Ícone TikTok",
  "menu-natal":"Menu de Natal (encomendas)","corporativo":"Presentes corporativos","delivery":"Delivery pronta entrega",
  "ifood":"iFood","credito-nayaramads":"Crédito @nayaramads (rodapé)","seletor-pedir":"Seletor → pediu pelo delivery",
  "status-end-multirama":"Status → Natal no Multirama","status-end-feira-alto-gloria":"Status → Feira Alto da Glória",
  "status-end-feira-praca-aviao":"Status → Feira Praça do Avião","eventos":"Orçamento para eventos",
  "end-loja":"Mapa: Loja","end-multirama":"Mapa: Natal no Multirama","end-feira-alto-gloria":"Mapa: Feira Alto da Glória",
  "end-feira-praca-aviao":"Mapa: Feira Praça do Avião","end-feira-up-marista":"Mapa: Feira UP Marista","status-end-feira-up-marista":"Status → Feira UP Marista","curso-brownie":"Curso Brownie Caramelizado"
};
const bala = s => { s = s.replace(/-/g, " "); return s.charAt(0).toUpperCase() + s.slice(1); };
const nome = a => /^seletor-pedir-/.test(a || "") ? "Seletor → pediu " + bala(a.slice(14)) : (NOMES[a] || a);

const r1 = n => Math.round(n * 10) / 10;
const ctr = d => d.visitas ? r1(d.cliques / d.visitas * 100) : null;
const varia = (atual, base) => base ? r1((atual - base) / base * 100) : null; // em %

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

  const url = new URL(req.url, "http://x");
  const dia = url.searchParams.get("dia");
  if (dia && !/^\d{4}-\d{2}-\d{2}$/.test(dia)) return enviar(res, 400, { erro: "dia no formato AAAA-MM-DD" });

  let d;
  try {
    const r = await fetch(SUPABASE_URL + "/rest/v1/rpc/sb_links_resumo", {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, Authorization: "Bearer " + SUPABASE_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ p_chave: CHAVE, p_dia: dia || null, p_ignorar_vids: EQUIPE }),
    });
    if (!r.ok) return enviar(res, r.status === 400 ? 400 : 502, { erro: "falha ao consultar o banco" });
    d = await r.json();
  } catch { return enviar(res, 502, { erro: "falha ao consultar o banco" }); }

  const dias = d.por_dia;                 // 8 dias: os 7 anteriores + o dia do resumo
  const hoje = dias[dias.length - 1];
  const antes = dias[dias.length - 2];
  const sete = dias.slice(0, 7);
  const media = k => r1(sete.reduce((s, x) => s + x[k], 0) / 7);
  const m7 = { visitas: media("visitas"), unicos: media("unicos"), cliques: media("cliques") };
  m7.ctr = m7.visitas ? r1(m7.cliques / m7.visitas * 100) : null;

  const bloco = k => ({
    valor: hoje[k],
    anteontem: antes[k],
    media_7d: m7[k],
    vs_anteontem_pct: varia(hoje[k], antes[k]),
    vs_media_7d_pct: varia(hoje[k], m7[k]),
  });

  enviar(res, 200, {
    pagina: "santabala.vercel.app",
    dia: d.dia,
    fuso: "America/Sao_Paulo",
    comparacao: "anteontem = dia anterior; media_7d = média dos 7 dias antes do dia do resumo",
    visitas: bloco("visitas"),
    visitantes_unicos: bloco("unicos"),
    cliques_total: bloco("cliques"),
    ctr_pct: { valor: ctr(hoje), anteontem: ctr(antes), media_7d: m7.ctr },
    cliques_por_link: d.links
      .filter(l => l.cliques || l.anteontem || l.media_7d)
      .map(l => ({ link: nome(l.alvo), alvo: l.alvo, cliques: l.cliques, anteontem: l.anteontem,
                   media_7d: Number(l.media_7d), vs_media_7d_pct: varia(l.cliques, Number(l.media_7d)) })),
    interacoes: d.interacoes,
    descontados: d.descontados,
    a_conferir: d.a_conferir,
    regra: "sem testes (teste-*), sem a página do curso (pv-*), sem repetição em <1 s, sem aparelhos da equipe, sem robôs (sem tela) e sem cliques sem visita",
  });
};
