(function(){
  "use strict";
  var ZAP = "5511951433441";
  var linkZap = function(msg){ return "https://wa.me/" + ZAP + "?text=" + encodeURIComponent(msg); };

  // Links de WhatsApp com mensagem inicial
  var padrao = "Olá, Mamma Bia! Vim pelo site e quero fazer uma encomenda.";
  document.querySelectorAll(".js-zap").forEach(function(a){
    a.href = linkZap(a.getAttribute("data-msg") || padrao);
  });

  // Calculadora da festa
  var adultos = document.getElementById("adultos");
  var criancas = document.getElementById("criancas");
  var total = document.getElementById("total");
  var centos = document.getElementById("centos");
  var mix = document.getElementById("mix");
  var enviar = document.getElementById("enviar-pedido");
  var form = document.getElementById("calculadora");

  function ler(el){
    var n = parseInt(el.value, 10);
    if (isNaN(n) || n < 0) n = 0;
    if (n > 999) n = 999;
    return n;
  }
  function emCentos(q){
    if (q === 0) return "Nenhum salgado ainda";
    var inteiros = Math.floor(q / 100);
    var meio = q % 100 === 50;
    if (inteiros === 0) return "Meio cento";
    var txt = inteiros + (inteiros === 1 ? " cento" : " centos");
    return meio ? txt + " e meio" : txt;
  }
  function atualizar(){
    var a = ler(adultos), c = ler(criancas);
    var bruto = a * 12 + c * 6;
    var q = Math.ceil(bruto / 50) * 50;
    total.textContent = q.toLocaleString("pt-BR");
    centos.textContent = emCentos(q);

    var partes = [];
    if (q > 0) {
      var cox = Math.round(q * 0.3 / 10) * 10;
      var bol = Math.round(q * 0.25 / 10) * 10;
      var ris = Math.round(q * 0.2 / 10) * 10;
      var kib = q - cox - bol - ris;
      partes = [["coxinha", cox], ["bolinha de queijo", bol], ["risoles", ris], ["kibe", kib]];
    }
    mix.innerHTML = "";
    partes.forEach(function(p){
      if (p[1] <= 0) return;
      var s = document.createElement("span");
      s.textContent = p[1] + " " + p[0];
      mix.appendChild(s);
    });

    var msg;
    if (q === 0) {
      msg = padrao;
    } else {
      msg = "Olá, Mamma Bia! Vim pelo site e quero encomendar salgados para festa.\n" +
        "Convidados: " + a + (a === 1 ? " adulto" : " adultos") + " e " + c + (c === 1 ? " criança" : " crianças") + ".\n" +
        "Quantidade: " + q + " salgados (" + emCentos(q).toLowerCase() + ").\n" +
        "Sugestão de sabores: " + partes.filter(function(p){return p[1] > 0;}).map(function(p){ return p[1] + " " + p[0]; }).join(", ") + ".\n" +
        "Data da festa: ";
    }
    enviar.href = linkZap(msg);
  }

  document.querySelectorAll(".passo button").forEach(function(b){
    b.addEventListener("click", function(){
      var alvo = document.getElementById(b.getAttribute("data-alvo"));
      var v = ler(alvo) + parseInt(b.getAttribute("data-passo"), 10);
      alvo.value = Math.min(999, Math.max(0, v));
      atualizar();
    });
  });
  [adultos, criancas].forEach(function(el){
    el.addEventListener("input", atualizar);
    el.addEventListener("blur", function(){ el.value = ler(el); atualizar(); });
  });
  form.addEventListener("submit", function(e){ e.preventDefault(); });
  atualizar();

  // Aberto agora (horário de São Paulo)
  var horas = {0:[11,14],1:[9,17],2:[9,19],3:[9,19],4:[9,19],5:[9,19],6:[9,19]};
  try {
    var partesData = new Intl.DateTimeFormat("en-US", {timeZone:"America/Sao_Paulo", weekday:"short", hour:"numeric", minute:"numeric", hour12:false}).formatToParts(new Date());
    var get = function(t){ var f = partesData.find(function(p){return p.type === t;}); return f ? f.value : ""; };
    var dias = {Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6};
    var dia = dias[get("weekday")];
    var agora = (parseInt(get("hour"), 10) % 24) + parseInt(get("minute"), 10) / 60;
    if (dia !== undefined && !isNaN(agora)) {
      var linha = document.querySelector('#tabela-horarios tr[data-dia="' + dia + '"]');
      if (linha) linha.classList.add("hoje");
      var h = horas[dia];
      var st = document.getElementById("status");
      var aberto = agora >= h[0] && agora < h[1];
      st.textContent = aberto ? "Aberto agora, fecha às " + h[1] + "h" : "Fechado agora";
      st.className = "status " + (aberto ? "aberto" : "fechado");
      st.hidden = false;
    }
  } catch (err) { /* sem status de aberto/fechado */ }
})();
