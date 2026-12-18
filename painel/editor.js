// ===== EDITOR DA PÁGINA DE LINKS =====
// Lê e salva o conteúdo em sb_links_config (só o e-mail da dona consegue salvar — regra no banco).
(function () {
  var P = window.SBP;                // { sb, URL_SB, DONA } vem do painel
  var $ = function (id) { return document.getElementById(id); };
  var C = null, salvo = "", iniciado = false;
  var DIAS = [[1, "Seg"], [2, "Ter"], [3, "Qua"], [4, "Qui"], [5, "Sex"], [6, "Sáb"], [0, "Dom"]];

  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var foto = function (f) { return !f ? "" : /^https?:/i.test(f) ? f : "../" + f; };
  var novoId = function (txt) {
    var base = String(txt || "link").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 28) || "link";
    return base + "-" + Math.random().toString(36).slice(2, 6);
  };
  var urlValida = function (u) { return /^https?:\/\/\S+\.\S+/i.test(u || ""); };

  function marcar() {
    var mudou = JSON.stringify(C) !== salvo;
    $("ed-status").textContent = mudou ? "Alterações ainda não salvas" : "Tudo salvo";
    $("ed-status").className = "ed-status" + (mudou ? " pendente" : "");
    $("ed-salvar").disabled = !mudou;
  }

  // ---------- montagem dos formulários ----------
  function campo(rot, path, val, tipo, dica) {
    return '<label class="ed-campo"><span>' + rot + (dica ? ' <i>' + dica + '</i>' : '') + '</span>' +
      '<input type="' + (tipo || "text") + '" data-path="' + path + '" value="' + esc(val) + '"></label>';
  }
  function cartaoLink(lista, it, i, total) {
    var p = lista + "." + i;
    var oculto = it.ativo === false;
    return '<details class="ed-item' + (oculto ? ' oculto' : '') + '">' +
      '<summary>' + (it.foto ? '<img src="' + esc(foto(it.foto)) + '" alt="">' : '<span class="ed-sem-foto">↗</span>') +
        '<span class="ed-tit">' + esc(it.titulo || "(sem título)") + (oculto ? ' <em>oculto</em>' : '') + (it.de || it.ate ? ' <em class="ag">agendado</em>' : '') + '</span>' +
        '<span class="ed-acoes">' +
          '<button type="button" data-acao="subir" data-lista="' + lista + '" data-i="' + i + '" title="Subir"' + (i === 0 ? ' disabled' : '') + '>↑</button>' +
          '<button type="button" data-acao="descer" data-lista="' + lista + '" data-i="' + i + '" title="Descer"' + (i === total - 1 ? ' disabled' : '') + '>↓</button>' +
          '<button type="button" data-acao="ocultar" data-lista="' + lista + '" data-i="' + i + '" title="' + (oculto ? 'Mostrar na página' : 'Esconder da página') + '">' + (oculto ? 'Mostrar' : 'Esconder') + '</button>' +
        '</span></summary>' +
      '<div class="ed-corpo">' +
        campo("Título do botão", p + ".titulo", it.titulo) +
        campo("Texto menor", p + ".sub", it.sub, "text", "opcional") +
        campo("Link (para onde o botão leva)", p + ".url", it.url, "url") +
        campo("Preço", p + ".preco", it.preco, "text", "opcional, ex.: R$ 32") +
        '<div class="ed-foto"><span>Foto</span>' +
          (it.foto ? '<img src="' + esc(foto(it.foto)) + '" alt="">' : '<em>sem foto (vira botão simples)</em>') +
          '<label class="ed-btn2">Escolher foto<input type="file" accept="image/*" data-foto="' + p + '.foto" hidden></label>' +
          (it.foto ? '<button type="button" class="ed-btn2" data-acao="tirar-foto" data-lista="' + lista + '" data-i="' + i + '">Tirar foto</button>' : '') +
        '</div>' +
        (it.foto ? campo("Etiqueta em cima do título", p + ".cat", it.cat, "text", "ex.: Para você · Menu de Natal") : '') +
        '<div class="ed-linha">' +
          campo("Contagem regressiva até", p + ".prazo", it.prazo, "date", "opcional") +
          campo("Texto da contagem", p + ".prazoTexto", it.prazoTexto, "text", "ex.: Encomendas até") +
        '</div>' +
        '<div class="ed-linha">' +
          campo("Aparecer a partir de", p + ".de", it.de, "date", "opcional") +
          campo("Sumir depois de", p + ".ate", it.ate, "date", "opcional") +
        '</div>' +
        '<button type="button" class="ed-excluir" data-acao="excluir" data-lista="' + lista + '" data-i="' + i + '">Excluir este botão</button>' +
      '</div></details>';
  }
  function blocoFoto(rot, p, f, vazio) {
    return '<div class="ed-foto"><span>' + rot + '</span>' +
      (f ? '<img src="' + esc(foto(f)) + '" alt="">' : '<em>' + vazio + '</em>') +
      '<label class="ed-btn2">Escolher foto<input type="file" accept="image/*" data-foto="' + p + '.foto" hidden></label>' +
      (f ? '<button type="button" class="ed-btn2" data-acao="tirar-foto-de" data-path="' + p + '">Tirar foto</button>' : '') + '</div>';
  }
  function cartaoProduto(it, i, total) {
    var p = "edicao.itens." + i, oculto = it.ativo === false;
    return '<details class="ed-item' + (oculto ? ' oculto' : '') + '">' +
      '<summary>' + (it.foto ? '<img src="' + esc(foto(it.foto)) + '" alt="">' : '<span class="ed-sem-foto">🎁</span>') +
        '<span class="ed-tit">' + esc(it.nome || "(sem nome)") + (oculto ? ' <em>oculto</em>' : '') + (it.preco ? ' <em class="ag">' + esc(it.preco) + '</em>' : '') + '</span>' +
        '<span class="ed-acoes">' +
          '<button type="button" data-acao="subir" data-lista="edicao.itens" data-i="' + i + '"' + (i === 0 ? ' disabled' : '') + '>↑</button>' +
          '<button type="button" data-acao="descer" data-lista="edicao.itens" data-i="' + i + '"' + (i === total - 1 ? ' disabled' : '') + '>↓</button>' +
          '<button type="button" data-acao="ocultar" data-lista="edicao.itens" data-i="' + i + '">' + (oculto ? 'Mostrar' : 'Esconder') + '</button>' +
        '</span></summary>' +
      '<div class="ed-corpo">' +
        campo("Nome", p + ".nome", it.nome) +
        campo("Descrição curta", p + ".texto", it.texto, "text", "opcional") +
        campo("Preço", p + ".preco", it.preco, "text", "se vazio, aparece \"Ver sabores\"") +
        campo("Link (produto no delivery)", p + ".url", it.url, "url") +
        blocoFoto("Foto", p, it.foto, "sem foto") +
        '<button type="button" class="ed-excluir" data-acao="excluir" data-lista="edicao.itens" data-i="' + i + '">Excluir este item</button>' +
      '</div></details>';
  }
  function cartaoLugar(l, i, total) {
    var p = "lugares." + i, oculto = l.ativo === false;
    var dias = DIAS.map(function (d) {
      var v = l.dias && l.dias[d[0]];
      return '<div class="ed-dia"><label><input type="checkbox" data-dia="' + i + '.' + d[0] + '"' + (v ? ' checked' : '') + '> ' + d[1] + '</label>' +
        '<input type="time" data-hora="' + i + '.' + d[0] + '.0" value="' + (v ? v[0] : "") + '"' + (v ? '' : ' disabled') + '>' +
        '<span>às</span><input type="time" data-hora="' + i + '.' + d[0] + '.1" value="' + (v ? v[1] : "") + '"' + (v ? '' : ' disabled') + '></div>';
    }).join("");
    return '<details class="ed-item' + (oculto ? ' oculto' : '') + '">' +
      '<summary><span class="ed-sem-foto">📍</span><span class="ed-tit">' + esc(l.nome || "(sem nome)") + (l.principal ? ' <em class="ag">loja principal</em>' : '') + (oculto ? ' <em>oculto</em>' : '') + '</span>' +
        '<span class="ed-acoes">' +
          '<button type="button" data-acao="subir" data-lista="lugares" data-i="' + i + '"' + (i === 0 ? ' disabled' : '') + '>↑</button>' +
          '<button type="button" data-acao="descer" data-lista="lugares" data-i="' + i + '"' + (i === total - 1 ? ' disabled' : '') + '>↓</button>' +
          '<button type="button" data-acao="ocultar" data-lista="lugares" data-i="' + i + '">' + (oculto ? 'Mostrar' : 'Esconder') + '</button>' +
        '</span></summary>' +
      '<div class="ed-corpo">' +
        campo("Nome", p + ".nome", l.nome) +
        campo("Endereço", p + ".endereco", l.endereco) +
        campo("Busca no Google Maps", p + ".busca", l.busca, "text", "se vazio, usa o endereço") +
        blocoFoto("Foto do lugar (ex.: fachada)", p, l.foto, "sem foto") +
        '<div class="ed-sub">Dias e horário de funcionamento <i>(liga o "ABERTO AGORA" e o "HOJE")</i></div>' +
        '<div class="ed-dias">' + dias + '</div>' +
        campo("Observação no fim do horário", p + ".obs", l.obs, "text", "ex.: até 03/01") +
        '<p class="ed-previa">Na página fica: <b>' + esc(window.SB_HORARIO_TEXTO(l.dias, l.obs) || "—") + '</b></p>' +
        '<label class="ed-check"><input type="radio" name="principal" data-principal="' + i + '"' + (l.principal ? ' checked' : '') + '> É a loja principal (o horário dela aparece no "Loja aberta agora" lá em cima)</label>' +
        '<div class="ed-linha">' +
          campo("Aparecer a partir de", p + ".de", l.de, "date", "opcional") +
          campo("Sumir depois de", p + ".ate", l.ate, "date", "opcional") +
        '</div>' +
        '<button type="button" class="ed-excluir" data-acao="excluir" data-lista="lugares" data-i="' + i + '">Excluir este lugar</button>' +
      '</div></details>';
  }

  function desenhar() {
    var abertos = [].map.call(document.querySelectorAll("#tela-editar details[open]"), function (d) { return d.querySelector("[data-acao]") ? d.querySelector("[data-acao]").dataset.lista + d.querySelector("[data-acao]").dataset.i : ""; });
    var b = C.bio || {}, r = C.redes || {};
    $("ed-bio").innerHTML =
      campo("Começo da frase", "bio.antes", b.antes) +
      campo("Destaque (em dourado e itálico)", "bio.destaque", b.destaque) +
      campo("Segunda linha (menor)", "bio.linha2", b.linha2);
    $("ed-redes").innerHTML =
      campo("Instagram", "redes.instagram", r.instagram, "url") +
      campo("WhatsApp", "redes.whatsapp", r.whatsapp, "url", "ex.: https://wa.me/5562...") +
      campo("TikTok", "redes.tiktok", r.tiktok, "url");
    $("ed-links").innerHTML = (C.links || []).map(function (it, i, a) { return cartaoLink("links", it, i, a.length); }).join("");
    $("ed-lugares").innerHTML = (C.lugares || []).map(function (l, i, a) { return cartaoLugar(l, i, a.length); }).join("");
    $("ed-cursos").innerHTML = (C.cursos || []).map(function (it, i, a) { return cartaoLink("cursos", it, i, a.length); }).join("");
    var d = C.destaque;
    $("ed-destaque").innerHTML =
      '<label class="ed-check"><input type="checkbox" data-liga="destaque"' + (d.ativo !== false ? ' checked' : '') + '> Mostrar o destaque na página</label>' +
      blocoFoto("Foto (fica grande, use uma foto boa)", "destaque", d.foto, "sem foto") +
      campo("Etiqueta", "destaque.etiqueta", d.etiqueta, "text", "ex.: O carro-chefe · Novidade") +
      campo("Nome do produto", "destaque.titulo", d.titulo) +
      campo("Descrição", "destaque.texto", d.texto, "text", "opcional") +
      '<div class="ed-linha">' + campo("Preço", "destaque.preco", d.preco, "text", "opcional") + campo("Texto do botão", "destaque.botao", d.botao, "text", "ex.: Peça o seu") + '</div>' +
      campo("Link do botão", "destaque.url", d.url, "text", "um link, ou #tLugares para levar até \"Onde nos encontrar\"") +
      '<div class="ed-linha">' + campo("Aparecer a partir de", "destaque.de", d.de, "date", "opcional") + campo("Sumir depois de", "destaque.ate", d.ate, "date", "opcional") + '</div>';
    var e = C.edicao;
    $("ed-edicao").innerHTML =
      '<label class="ed-check"><input type="checkbox" data-liga="edicao"' + (e.ativo !== false ? ' checked' : '') + '> Mostrar a edição limitada na página</label>' +
      campo("Etiqueta", "edicao.etiqueta", e.etiqueta, "text", "ex.: Edição limitada") +
      '<div class="ed-linha">' + campo("Título", "edicao.titulo", e.titulo, "text", "ex.: Natal · Páscoa") + campo("Parte em dourado", "edicao.destaque", e.destaque, "text", "ex.: 2026") + '</div>' +
      campo("Frase curta", "edicao.texto", e.texto, "text", "opcional") +
      '<div class="ed-linha">' + campo("Aparecer a partir de", "edicao.de", e.de, "date", "opcional") + campo("Sumir depois de", "edicao.ate", e.ate, "date", "a seção some sozinha depois") + '</div>' +
      '<div class="ed-sub">Itens (aparecem lado a lado; a pessoa arrasta para ver mais)</div>' +
      (e.itens || []).map(function (it, i, a) { return cartaoProduto(it, i, a.length); }).join("");
    var s = C.sobre;
    $("ed-sobre").innerHTML =
      '<label class="ed-check"><input type="checkbox" data-liga="sobre"' + (s.ativo !== false ? ' checked' : '') + '> Mostrar na página</label>' +
      blocoFoto("Foto (fica redonda)", "sobre", s.foto, "sem foto") +
      campo("Título", "sobre.titulo", s.titulo) +
      campo("Texto", "sobre.texto", s.texto, "text", "duas linhas no máximo");
    document.querySelectorAll("#tela-editar details").forEach(function (d) {
      var a = d.querySelector("[data-acao]"); if (a && abertos.indexOf(a.dataset.lista + a.dataset.i) >= 0) d.open = true;
    });
    marcar();
  }

  // ---------- edição ----------
  function getPath(path) { return path.split(".").reduce(function (o, k) { return o && o[k]; }, C); }
  function setPath(path, val) {
    var k = path.split("."), o = C;
    for (var i = 0; i < k.length - 1; i++) o = o[k[i]];
    o[k[k.length - 1]] = val;
  }
  document.addEventListener("input", function (e) {
    var t = e.target;
    if (!t.closest || !t.closest("#tela-editar")) return;
    if (t.dataset.path) {
      setPath(t.dataset.path, t.value.trim() === "" ? "" : t.value);
      var det = t.closest("details");
      if (det && /\.(titulo|nome)$/.test(t.dataset.path)) det.querySelector(".ed-tit").firstChild.textContent = t.value || "(sem título)";
      if (/^lugares\.\d+\.obs$/.test(t.dataset.path)) atualizaPrevia(+t.dataset.path.split(".")[1]);
      marcar();
    }
    if (t.dataset.hora) {
      var h = t.dataset.hora.split("."), l = C.lugares[+h[0]];
      if (l.dias && l.dias[h[1]]) { l.dias[h[1]][+h[2]] = t.value; atualizaPrevia(+h[0]); marcar(); }
    }
  });
  function atualizaPrevia(i) {
    var det = $("ed-lugares").children[i]; if (!det) return;
    det.querySelector(".ed-previa b").textContent = window.SB_HORARIO_TEXTO(C.lugares[i].dias, C.lugares[i].obs) || "—";
  }
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (!t.closest || !t.closest("#tela-editar")) return;
    if (t.dataset.dia) {
      var d = t.dataset.dia.split("."), l = C.lugares[+d[0]];
      l.dias = l.dias || {};
      if (t.checked) l.dias[d[1]] = ["08:00", "18:00"]; else delete l.dias[d[1]];
      var linha = t.closest(".ed-dia");
      linha.querySelectorAll('input[type="time"]').forEach(function (inp, k) { inp.disabled = !t.checked; inp.value = t.checked ? l.dias[d[1]][k] : ""; });
      atualizaPrevia(+d[0]); marcar();
    }
    if (t.dataset.liga) { C[t.dataset.liga].ativo = t.checked; marcar(); }
    if (t.dataset.principal) {
      C.lugares.forEach(function (l, k) { l.principal = k === +t.dataset.principal; });
      desenhar();
    }
    if (t.dataset.foto && t.files && t.files[0]) enviarFoto(t.dataset.foto, t.files[0], t);
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("#tela-editar [data-acao]");
    if (!b) return;
    e.preventDefault();
    var ac = b.dataset.acao;
    if (ac === "tirar-foto-de") { setPath(b.dataset.path + ".foto", ""); desenhar(); return; }
    var lista = getPath(b.dataset.lista), i = +b.dataset.i;
    if (ac === "subir" && i > 0) lista.splice(i - 1, 0, lista.splice(i, 1)[0]);
    else if (ac === "descer" && i < lista.length - 1) lista.splice(i + 1, 0, lista.splice(i, 1)[0]);
    else if (ac === "ocultar") lista[i].ativo = lista[i].ativo === false;
    else if (ac === "tirar-foto") { lista[i].foto = ""; lista[i].cat = ""; }
    else if (ac === "excluir") {
      if (!confirm('Excluir "' + (lista[i].titulo || lista[i].nome || "este item") + '"? (Dá para desfazer em "Versões anteriores" depois de salvar.)')) return;
      lista.splice(i, 1);
    }
    desenhar();
  });
  $("ed-add-link").addEventListener("click", function () {
    C.links.push({ id: novoId("link"), ativo: true, foto: "", cat: "", titulo: "Novo botão", sub: "", url: "https://", de: "", ate: "", prazo: "", prazoTexto: "" });
    desenhar(); var d = $("ed-links").lastElementChild; d.open = true; d.querySelector("input").select();
  });
  $("ed-add-item").addEventListener("click", function () {
    C.edicao.itens = C.edicao.itens || [];
    C.edicao.itens.push({ id: novoId("item"), ativo: true, nome: "Novo item", texto: "", preco: "", foto: "", url: "https://" });
    desenhar(); var ds = $("ed-edicao").querySelectorAll("details"); var d = ds[ds.length - 1]; d.open = true; d.querySelector("input").select();
  });
  $("ed-add-curso").addEventListener("click", function () {
    C.cursos = C.cursos || [];
    C.cursos.push({ id: novoId("curso"), ativo: true, foto: "", cat: "", titulo: "Novo curso", sub: "", url: "https://", de: "", ate: "", prazo: "", prazoTexto: "" });
    desenhar(); var d = $("ed-cursos").lastElementChild; d.open = true; d.querySelector("input").select();
  });
  $("ed-add-lugar").addEventListener("click", function () {
    C.lugares.push({ id: novoId("end"), ativo: true, nome: "Novo lugar", endereco: "", busca: "", dias: {}, obs: "", de: "", ate: "" });
    desenhar(); var d = $("ed-lugares").lastElementChild; d.open = true; d.querySelector("input").select();
  });

  // ---------- fotos: recorta quadrado, reduz e envia ----------
  function enviarFoto(path, arq, input) {
    var aviso = $("ed-msg");
    aviso.hidden = false; aviso.className = "aviso"; aviso.textContent = "Enviando a foto…";
    var img = new Image(), url = URL.createObjectURL(arq);
    img.onload = function () {
      // destaque e foto do lugar: retangular (16:10, até 1000px); o resto: quadrado 400px
      var largo = /^(destaque|lugares)/.test(path), cv = document.createElement("canvas"), sx, sy, sw, sh;
      if (largo) { var R = 16 / 10; sw = Math.min(img.width, img.height * R); sh = sw / R; cv.width = Math.min(1000, Math.round(sw)); cv.height = Math.round(cv.width / R); }
      else { sw = sh = Math.min(img.width, img.height); cv.width = cv.height = 400; }
      sx = (img.width - sw) / 2; sy = (img.height - sh) / 2;
      cv.getContext("2d").drawImage(img, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      cv.toBlob(async function (blob) {
        var nome = "fotos/" + Date.now() + "-" + Math.random().toString(36).slice(2, 6) + ".webp";
        var r = await P.sb.storage.from("sb-links").upload(nome, blob, { contentType: "image/webp", upsert: false });
        if (r.error) { aviso.className = "aviso erro"; aviso.textContent = "Não foi possível enviar a foto: " + r.error.message; return; }
        setPath(path, P.sb.storage.from("sb-links").getPublicUrl(nome).data.publicUrl);
        aviso.textContent = "Foto pronta! Não esqueça de salvar."; setTimeout(function () { aviso.hidden = true; }, 3000);
        desenhar();
      }, "image/webp", 0.86);
    };
    img.onerror = function () { aviso.className = "aviso erro"; aviso.textContent = "Esse arquivo não é uma imagem que eu consiga abrir."; };
    img.src = url;
    input.value = "";
  }

  // ---------- salvar ----------
  function validar() {
    var erros = [];
    ["links", "cursos"].forEach(function (k) {
      (C[k] || []).forEach(function (it) {
        if (!it.titulo) erros.push("Um botão está sem título.");
        if (!urlValida(it.url)) erros.push('O link de "' + (it.titulo || "um botão") + '" não parece um endereço válido (precisa começar com https://).');
        if (it.de && it.ate && it.de > it.ate) erros.push('Em "' + it.titulo + '", a data de aparecer está depois da data de sumir.');
      });
    });
    if (C.destaque.ativo !== false && C.destaque.titulo && !urlValida(C.destaque.url) && !/^#/.test(C.destaque.url || "")) erros.push("O link do destaque não parece um endereço válido.");
    (C.edicao.itens || []).forEach(function (it) { if (!urlValida(it.url)) erros.push('O link de "' + (it.nome || "um item") + '" (edição limitada) não parece válido.'); });
    ["instagram", "whatsapp", "tiktok"].forEach(function (r) { if (C.redes[r] && !urlValida(C.redes[r])) erros.push("O link do " + r + " não parece válido."); });
    (C.lugares || []).forEach(function (l) {
      if (!l.nome) erros.push("Um lugar está sem nome.");
      Object.keys(l.dias || {}).forEach(function (d) { var v = l.dias[d]; if (!v[0] || !v[1] || v[0] >= v[1]) erros.push('Em "' + l.nome + '", confira os horários (o de abrir precisa ser antes do de fechar).'); });
    });
    return erros.filter(function (x, i, a) { return a.indexOf(x) === i; });
  }
  $("ed-salvar").addEventListener("click", async function () {
    var aviso = $("ed-msg"), erros = validar();
    aviso.hidden = false;
    if (erros.length) { aviso.className = "aviso erro"; aviso.innerHTML = "<b>Antes de salvar:</b><br>" + erros.map(esc).join("<br>"); return; }
    $("ed-salvar").disabled = true; aviso.className = "aviso"; aviso.textContent = "Salvando…";
    var r = await P.sb.from("sb_links_config").update({ dados: C }).eq("id", 1).select("atualizado_em");
    if (r.error || !r.data || !r.data.length) { aviso.className = "aviso erro"; aviso.textContent = "Não salvou: " + (r.error ? r.error.message : "sem permissão. Saia e entre de novo."); marcar(); return; }
    salvo = JSON.stringify(C); marcar();
    aviso.className = "aviso ok"; aviso.textContent = "Salvo! A página já está atualizada (pode levar alguns segundos para aparecer no celular).";
    carregarHistorico();
  });
  $("ed-descartar").addEventListener("click", function () {
    if (JSON.stringify(C) === salvo || confirm("Descartar as alterações que ainda não foram salvas?")) { C = JSON.parse(salvo); desenhar(); $("ed-msg").hidden = true; }
  });
  window.addEventListener("beforeunload", function (e) { if (C && JSON.stringify(C) !== salvo) { e.preventDefault(); e.returnValue = ""; } });

  // ---------- versões anteriores ----------
  async function carregarHistorico() {
    var r = await P.sb.from("sb_links_config_hist").select("id,salvo_em").order("id", { ascending: false }).limit(15);
    var box = $("ed-hist");
    if (r.error || !r.data.length) { box.innerHTML = '<p class="dica">Ainda não há versões anteriores. Elas aparecem aqui depois do primeiro salvamento.</p>'; return; }
    box.innerHTML = r.data.map(function (v) {
      return '<div class="ed-versao"><span>' + new Date(v.salvo_em).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" }) +
        '</span><button type="button" class="ed-btn2" data-versao="' + v.id + '">Voltar para esta</button></div>';
    }).join("");
  }
  $("ed-hist").addEventListener("click", async function (e) {
    var b = e.target.closest("[data-versao]"); if (!b) return;
    if (!confirm("Carregar esta versão no editor? Ela só vai para a página quando você clicar em Salvar.")) return;
    var r = await P.sb.from("sb_links_config_hist").select("dados").eq("id", +b.dataset.versao).single();
    if (r.error) { alert("Não consegui abrir essa versão."); return; }
    C = r.data.dados; desenhar(); scrollTo({ top: 0, behavior: "smooth" });
    $("ed-msg").hidden = false; $("ed-msg").className = "aviso"; $("ed-msg").textContent = "Versão anterior carregada. Confira e clique em Salvar para colocar na página.";
  });

  // ---------- início ----------
  window.iniciarEditor = async function () {
    if (iniciado) return; iniciado = true;
    var r = await P.sb.from("sb_links_config").select("dados").eq("id", 1).single();
    C = (r.data && r.data.dados) || JSON.parse(JSON.stringify(window.SB_PADRAO));
    C.links = C.links || []; C.lugares = C.lugares || []; C.cursos = C.cursos || []; C.redes = C.redes || {}; C.bio = C.bio || {};
    var PD = JSON.parse(JSON.stringify(window.SB_PADRAO || {}));
    C.destaque = C.destaque || PD.destaque || { ativo: false }; C.edicao = C.edicao || PD.edicao || { ativo: false, itens: [] }; C.sobre = C.sobre || PD.sobre || { ativo: false };
    salvo = JSON.stringify(C);
    desenhar(); carregarHistorico();
  };
})();
