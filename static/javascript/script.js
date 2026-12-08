const FOTO_PADRAO = "/static/img/pilot-logo.png";

let perfilAtivo = null;        // username de quem está logado (null = ninguém)
let favoritos = [];            // ids dos pilotos favoritados pelo perfil ativo
let buscaAtual = null;         // { termo, pagina } da última busca

const areaLogin = document.getElementById("area-login");   // esquerda: "Olá, nome"
const areaSair = document.getElementById("area-sair");     // direita: "Entrar" ou "Sair"
const destaques = document.getElementById("destaques");
const searchInput = document.getElementById("pilot-search");
const inputError = document.getElementById("input-error");
const modalBusca = document.getElementById("modal-busca");
const resultadoBusca = document.getElementById("resultado-busca");
const paginacaoBusca = document.getElementById("paginacao-busca");
const modalPerfil = document.getElementById("modal-perfil");


// Card de um piloto (usado na busca e no perfil)
function cardPiloto(piloto) {
  const fav = favoritos.includes(piloto.id);

  const card = document.createElement("div");
  card.className = "card-favorito";

  const img = document.createElement("img");
  img.src = piloto.foto_url || FOTO_PADRAO;
  img.alt = `Foto de ${piloto.nome}`;

  const nome = document.createElement("p");
  nome.textContent = piloto.nome;

  const detalhe = document.createElement("p");
  detalhe.className = "card-detalhe";
  detalhe.textContent = `${piloto.equipe} · ${piloto.nacionalidade}`;

  const botao = document.createElement("button");
  botao.className = `btn-favoritar ${fav ? "favoritado" : ""}`;
  botao.textContent = fav ? "♥ Favoritado" : "♡ Favoritar";

  botao.addEventListener("click", () => {
    favoritar(piloto.id);
  });

  card.append(img, nome, detalhe, botao);

  return card;
}

// Destaques da página inicial: GET /api/pilotos/destaques
async function carregarDestaques() {
  const resposta = await fetch("/api/pilotos/destaques");
  const pilotos = await resposta.json();
  destaques.replaceChildren(
    ...pilotos.map(cardPiloto)
  );
}

// Quem está logado: GET /api/sessao (401 = ninguém)
async function carregarSessao() {
  const resposta = await fetch("/api/sessao");
  if (resposta.ok) {
    const usuario = await resposta.json();
    perfilAtivo = usuario.username;
    areaLogin.innerHTML = `<span class="nav-item">Olá, ${usuario.nome}</span>`;
    areaSair.innerHTML = '<button class="nav-item btn-nav" id="btn-sair">Sair</button>';
    document.getElementById("btn-sair").addEventListener("click", sair);
  } else {
    perfilAtivo = null;
    areaLogin.innerHTML = "";
    areaSair.innerHTML = '<a class="nav-item" href="/login">Entrar</a>';
  }
}

// Logout: DELETE /api/sessao
async function sair() {
  await fetchCsrf("/api/sessao", { method: "DELETE" });
  window.location.reload();
}

// Perfil com os favoritos: GET /api/usuarios/<username>
async function carregarPerfil() {
  if (!perfilAtivo) {        // sem login não há favoritos
    favoritos = [];
    return;
  }
  const resposta = await fetch(`/api/usuarios/${perfilAtivo}`);
  const perfil = await resposta.json();
  favoritos = perfil.favoritos.map(p => p.id);

  document.getElementById("perfil-titulo").textContent = perfil.nome;
  document.getElementById("perfil-bio").textContent = perfil.bio || "";
  document.getElementById("perfil-favoritos").innerHTML = perfil.favoritos.length
    ? perfil.favoritos.map(cardPiloto).join("")
    : '<p class="sem-favoritos">Nenhum piloto favoritado ainda.</p>';
}

// Busca com paginação: GET /api/pilotos/busca/<termo>?pagina=N
async function buscar(termo, pagina) {
  buscaAtual = { termo, pagina };
  const resposta = await fetch(`/api/pilotos/busca/${encodeURIComponent(termo)}?pagina=${pagina}`);
  const dados = await resposta.json();

  resultadoBusca.innerHTML = dados.resultados.length
    ? dados.resultados.map(cardPiloto).join("")
    : '<p class="sem-favoritos">Nenhum piloto encontrado.</p>';

  paginacaoBusca.innerHTML = "";
  if (dados.total_paginas > 1) {
    paginacaoBusca.innerHTML = `
      <button ${pagina <= 1 ? "disabled" : ""} onclick="buscar('${termo}', ${pagina - 1})">‹ Anterior</button>
      <span>Página ${pagina} de ${dados.total_paginas}</span>
      <button ${pagina >= dados.total_paginas ? "disabled" : ""} onclick="buscar('${termo}', ${pagina + 1})">Próxima ›</button>`;
  }
  modalBusca.classList.remove("hidden");
}

// Favoritar / desfavoritar: POST ou DELETE /api/usuarios/<username>/favoritos/<id>
async function favoritar(pilotoId) {
  if (!perfilAtivo) {        // precisa estar logado para favoritar
    window.location.href = "/login";
    return;
  }
  const metodo = favoritos.includes(pilotoId) ? "DELETE" : "POST";
  await fetchCsrf(`/api/usuarios/${perfilAtivo}/favoritos/${pilotoId}`, { method: metodo });
  await atualizarTela();
}

// Recarrega os favoritos e redesenha os botões
async function atualizarTela() {
  await carregarPerfil();
  await carregarDestaques();
  if (!modalBusca.classList.contains("hidden")) {
    await buscar(buscaAtual.termo, buscaAtual.pagina);
  }
}

// Eventos
document.getElementById("search-button").addEventListener("click", () => {
  const termo = searchInput.value.trim();
  if (termo.length < 3) {
    inputError.textContent = "Digite pelo menos 3 caracteres";
    return;
  }
  inputError.textContent = "";
  buscar(termo, 1);
});

document.getElementById("btn-favoritos").addEventListener("click", () => {
  if (!perfilAtivo) {
    window.location.href = "/login";
    return;
  }
  modalPerfil.classList.remove("hidden");
});

document.querySelectorAll("[data-fechar]").forEach(botao => {
  botao.addEventListener("click", () => {
    document.getElementById(botao.dataset.fechar).classList.add("hidden");
  });
});


// Início
async function iniciar() {
  await carregarSessao();
  await atualizarTela();
}

iniciar();
