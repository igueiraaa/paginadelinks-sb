// Conteúdo PADRÃO da página de links.
// A versão que vale é a salva no painel (Supabase, tabela sb_links_config).
// Este arquivo só é usado se o banco não responder, ou para o primeiro carregamento.
window.SB_PADRAO = {
  bio: {
    antes: "A doceria que viralizou o",
    destaque: "Morango do Amor!",
    linha2: "A 1ª de Goiânia especializada em caramelo!"
  },
  redes: {
    instagram: "https://instagram.com/santabala.go",
    whatsapp: "https://api.whatsapp.com/send?phone=556296480443",
    tiktok: "https://tiktok.com/@santa.bala.goiania"
  },
  destaque: {
    ativo: false, de: "", ate: "", foto: "img/destaque-morango.webp", etiqueta: "O carro-chefe",
    titulo: "Morango do Amor", texto: "Morango fresco envolto por brigadeiro de Ninho cremoso e coberto pelo caramelo vermelho.",
    preco: "R$ 17", botao: "Onde tem hoje", url: "#tLugares"
  },
  edicao: {
    ativo: false, de: "", ate: "2026-12-25", etiqueta: "Edição limitada", titulo: "Natal", destaque: "2026", texto: "Toque no produto para encomendar pelo Menu de Natal.",
    itens: [
      { id: "natal-nutella", nome: "Mini Chocotone Ninho com Nutella", texto: "Brigadeiro de Ninho com Nutella pura", preco: "R$ 58", foto: "img/natal-nutella.webp", url: "https://santa-bala-doceria.goomer.app/detail/12962672" },
      { id: "natal-morango", nome: "Mini Chocotone Morango Cravejado", texto: "Ninho, geleia de morango e morangos cravejados", preco: "R$ 62", foto: "img/natal-morango-cravejado.webp", url: "https://santa-bala-doceria.goomer.app/detail/12962675" },
      { id: "natal-limao", nome: "Mini Chocotone Limão Nevado", texto: "", preco: "R$ 62", foto: "img/natal-limao.webp", url: "https://santa-bala-doceria.goomer.app/detail/12962676" },
      { id: "natal-pistache", nome: "Mini Chocotone Pistache com Caramelo Salgado", texto: "Brigadeiro de pistache e caramelo salgado", preco: "R$ 72", foto: "img/natal-pistache.webp", url: "https://santa-bala-doceria.goomer.app/detail/12962673" },
      { id: "natal-pote", nome: "Chocotone no Pote", texto: "Vários sabores, a partir de R$ 30", preco: "", foto: "img/natal-pote.webp", url: "https://santa-bala-doceria.goomer.app/detail/12960337" },
      { id: "natal-esferas", nome: "Esferas de Natal", texto: "Para enfeitar a árvore · 80 g, a partir de R$ 22", preco: "", foto: "img/natal-esferas.webp", url: "https://santa-bala-doceria.goomer.app/detail/12960339" }
    ]
  },
  sobre: {
    ativo: false, foto: "img/thumb-sara.webp", titulo: "Quem faz a Santa Bala",
    texto: "A Sara é psicóloga e começou fazendo sobremesa para os amigos. Hoje comanda a 1ª doceria de Goiânia especializada em caramelo."
  },
  links: [
    { id: "menu-natal", ativo: true, foto: "img/thumb-sara.webp", cat: "Para você · Menu de Natal", titulo: "Faça sua encomenda",
      sub: "Encomendas: seg a sex 8h–17h · sáb 8h–14h", url: "https://santa-bala-doceria.goomer.app/menu", de: "", ate: "", prazo: "", prazoTexto: "" },
    { id: "corporativo", ativo: true, foto: "img/thumb-natal.webp", cat: "Para empresas · Natal 2026", titulo: "Presentes corporativos",
      sub: "", url: "https://drive.google.com/file/d/1ZJoMlZRgakA0sMe0gCifVT3BSN0-PivC/view?usp=sharing", de: "", ate: "", prazo: "2026-12-19", prazoTexto: "Encomendas até" },
    { id: "delivery", ativo: true, foto: "", cat: "", titulo: "Delivery pronta entrega: valores de loja!",
      sub: "Faça seu pedido online pelo nosso cardápio digital", url: "https://pedido.anota.ai/loja/santa-bala?f=msa", de: "", ate: "", prazo: "", prazoTexto: "" },
    { id: "ifood", ativo: true, foto: "", cat: "", titulo: "Peça pelo iFood!", sub: "",
      url: "https://www.ifood.com.br/delivery/goiania-go/santa-bala---caramelizados-e-chocolates-setor-marista/db05cbcc-3a7d-4933-bc60-8e3f57387ef1?utm_medium=share", de: "", ate: "", prazo: "", prazoTexto: "" },
    { id: "eventos", ativo: true, foto: "", cat: "", titulo: "Orçamento para eventos", sub: "Fale com a gente pelo WhatsApp",
      url: "https://wa.me/message/XAC2N2C6WQ5AF1", de: "", ate: "", prazo: "", prazoTexto: "" }
  ],
  lugares: [
    { id: "end-loja", ativo: true, principal: true, nome: "Loja Santa Bala", endereco: "R. C-184, 284 - Jardim América, Goiânia - GO, 74835-220",
      dias: {"1":["10:30","19:00"],"2":["10:30","19:00"],"3":["10:30","19:00"],"4":["10:30","19:00"],"5":["10:30","19:00"],"6":["10:00","16:00"]}, obs: "", busca: "Santa Bala Doceria R. C-184, 284 - Jardim América, Goiânia - GO, 74835-220", de: "", ate: "" },
    { id: "end-multirama", ativo: true, nome: "Natal no Multirama", endereco: "Av. Contorno, S/N - St. Central, Goiânia - GO, 74055-150",
      dias: {"0":["18:00","23:00"],"2":["18:00","23:00"],"3":["18:00","23:00"],"4":["18:00","23:00"],"5":["18:00","23:00"],"6":["18:00","23:00"]}, obs: "até 03/01", busca: "Multirama Av. Contorno, St. Central, Goiânia - GO, 74055-150", de: "2026-11-28", ate: "2027-01-03" },
    { id: "end-feira-up-marista", ativo: true, nome: "Feira UP Marista", endereco: "Rua 144 - Setor Marista, Goiânia - GO · ao lado do Bahrem (entrada também pela Av. 85)",
      dias: {"2":["17:00","22:00"]}, obs: "", busca: "Rua 144, Setor Marista, Goiânia - GO", de: "", ate: "" },
    { id: "end-feira-praca-aviao", ativo: true, nome: "Feira da Praça do Avião", endereco: "Praça Santos Dumont - St. Aeroporto, Goiânia - GO, 74070-050",
      dias: {"3":["17:00","22:00"]}, obs: "", busca: "Praça Santos Dumont - St. Aeroporto, Goiânia - GO, 74070-050", de: "", ate: "" },
    { id: "end-feira-alto-gloria", ativo: true, nome: "Feira do Alto da Glória", endereco: "R. Vitória, Q 8 - Alto da Glória, Goiânia - GO, 74815-745",
      dias: {"4":["17:00","22:00"]}, obs: "", busca: "R. Vitória, Q 8 - Alto da Glória, Goiânia - GO, 74815-745", de: "", ate: "" }
  ],
  cursos: [
    { id: "curso-brownie", ativo: true, foto: "img/curso.webp", cat: "", titulo: "Faça e venda o Brownie Caramelizado da Santa Bala", sub: "",
      url: "https://pay.kiwify.com.br/1Kq03e2", de: "", ate: "", prazo: "", prazoTexto: "" }
  ]
};

// Texto do horário a partir dos dias marcados. Ex.: "Seg a sex 10h30–19h · Sáb 10h30–16h"
window.SB_HORARIO_TEXTO = function (dias, obs) {
  const ORD = [1, 2, 3, 4, 5, 6, 0];
  const CURTO = { 0: "dom", 1: "seg", 2: "ter", 3: "qua", 4: "qui", 5: "sex", 6: "sáb" };
  const PLURAL = { 0: "Domingos", 1: "Segundas", 2: "Terças", 3: "Quartas", 4: "Quintas", 5: "Sextas", 6: "Sábados" };
  const fh = t => { const [h, m] = String(t || "").split(":"); return +h + "h" + (m && m !== "00" ? m : ""); };
  const grupos = [];
  ORD.forEach((d, i) => {
    const v = dias && dias[d]; if (!v) return;
    const chave = v[0] + "-" + v[1], g = grupos[grupos.length - 1];
    if (g && g.chave === chave && g.ultimoI === i - 1) { g.dias.push(d); g.ultimoI = i; }
    else grupos.push({ chave, dias: [d], ultimoI: i, ini: v[0], fim: v[1] });
  });
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const partes = grupos.map(g => {
    const n = g.dias.length;
    const rot = n === 1 ? (grupos.length === 1 ? PLURAL[g.dias[0]] : cap(CURTO[g.dias[0]]))
              : n === 2 ? cap(CURTO[g.dias[0]]) + " e " + CURTO[g.dias[1]]
              : cap(CURTO[g.dias[0]]) + " a " + CURTO[g.dias[n - 1]];
    return rot + " " + fh(g.ini) + "–" + fh(g.fim);
  });
  if (obs) partes.push(obs);
  return partes.join(" · ");
};
