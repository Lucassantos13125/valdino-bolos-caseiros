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
  try {
    const response = await fetch(API_URL);
    const produtos = await response.json();
    console.log("PRODUTOS RECEBIDOS DA API:", produtos);

    atualizarCards(produtos);

  } catch (error) {
    console.error("Erro ao carregar produtos:", error);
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
  const cards = document.querySelectorAll(".card");

  cards.forEach(card => {
    const nomeEl = card.querySelector("h3");
    const precoEl = card.querySelector(".card-meta");
    console.log("ELEMENTO DO PREÇO:", precoEl);
    const botao = card.querySelector(".btn-add");

    if (!nomeEl || !precoEl) return;

    const nome = nomeEl.innerText.trim();
    console.log("NOME DO CARD:", nome);

    const produtoAPI = produtos.find(
      p => normalizarNome(p.produto) === normalizarNome(nome)
    );
    console.log("CARD:", nome, "| PRODUTO ENCONTRADO:", produtoAPI);

    if (!produtoAPI) return;

    // Atualiza preço na tela
    const precoFormatado = formatarPreco(produtoAPI.preco);
    precoEl.innerText = precoFormatado;

    // Atualiza preço do botão (carrinho)
    if (botao) {
      botao.dataset.preco = produtoAPI.preco;
    }
  });
}

// ================================
// 💰 FORMATAR PREÇO (PADRÃO BR)
// ================================

function formatarPreco(valor) {
  return "R$ " + Number(valor).toFixed(2).replace(".", ",");
}