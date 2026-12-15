// ================================
// 📦 BUSCAR PRODUTOS (GOOGLE SHEETS API)
// ================================

const API_URL = "https://script.google.com/macros/s/AKfycbwZsYYhE2OFDYMjkTrrmRPo0iT6iPEkYj60P_VhEzWyMv55rujTGn0IxHFpuqbx5D1R/exec";

console.log("PRODUTOS.JS FOI CARREGADO!");

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    console.log("DOM CARREGADO!");
    carregarProdutos();
  });
} else {
  console.log("DOM JÁ ESTAVA CARREGADO!");
  carregarProdutos();
}


async function carregarProdutos() {
  const status = document.querySelector("#status-precos");
  const secaoProdutos = document.querySelector("#produtos");

  try {
    if (status) {
      status.innerText = "Carregando preços atualizados...";
      status.style.display = "block";
    }

    const response = await fetch(API_URL, {
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error("Não foi possível consultar a API.");
    }

    const produtos = await response.json();

    console.log("PRODUTOS RECEBIDOS DA API:", produtos);

    atualizarCards(produtos);

    if (secaoProdutos) {
      secaoProdutos.classList.remove("precos-pendentes");
    }

    if (status) {
      status.style.display = "none";
    }

  } catch (error) {
    console.error("Erro ao carregar produtos:", error);

    if (status) {
      status.innerText = "Não foi possível carregar os preços. Atualize a página.";
      status.style.display = "block";
    }
  }
}


// ================================
// 🔤 NORMALIZAR NOMES DOS PRODUTOS
// ================================

function normalizarNome(nome) {
  return nome
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[-–—]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}
console.log(
  "TESTE DE NOMES:",
  normalizarNome("Bolo de Fubá com Erva-Doce"),
  normalizarNome("Bolo de fubá com erva doce")
);


// ================================
// 🧠 ATUALIZAR CARDS NA TELA
// ================================


function atualizarCards(produtos) {
  const cards = document.querySelectorAll("#produtos .card");
  const produtosNaoEncontrados = [];

  cards.forEach(card => {
    const nomeEl = card.querySelector("h3");
    const precoEl = card.querySelector(".card-meta");
    const botao = card.querySelector(".btn-add");

    if (!nomeEl || !precoEl) {
      produtosNaoEncontrados.push("Card sem nome ou preço");
      return;
    }

    const nome = nomeEl.innerText.trim();

    const produtoAPI = produtos.find(
      p => normalizarNome(p.produto) === normalizarNome(nome)
    );

    console.log("CARD:", nome, "| PRODUTO ENCONTRADO:", produtoAPI);

    if (!produtoAPI || produtoAPI.preco === undefined || produtoAPI.preco === null || !Number.isFinite(Number(produtoAPI.preco))) {
      produtosNaoEncontrados.push(nome);
      return;
    }

    const precoFormatado = formatarPreco(produtoAPI.preco);

    precoEl.innerText = precoFormatado;

    if (botao) {
      botao.dataset.preco = produtoAPI.preco;
    }
  });

  if (produtosNaoEncontrados.length > 0) {
    console.error("Produtos sem correspondência na API:", produtosNaoEncontrados);
    throw new Error("Nem todos os produtos tiveram seus preços atualizados.");
  }

  console.log("Todos os preços foram atualizados com sucesso!");
}


// ================================
// 💰 FORMATAR PREÇO (PADRÃO BR)
// ================================

function formatarPreco(valor) {
  return "R$ " + Number(valor).toFixed(2).replace(".", ",");
}