// Número do WhatsApp (formato wa.me): 55  DDI  DDD  número (sem espaços)
const WA_NUMBER = "5511996655448";
const defaultMsg = encodeURIComponent("Olá! Gostaria de fazer um pedido.");

function openWhatsApp(msg){
  const url = `https://wa.me/${WA_NUMBER}?text=${msg || defaultMsg}`;
  window.open(url, "_blank");
}

document.addEventListener("DOMContentLoaded", () => {
  function carregarDadosCliente() {
  const nome = localStorage.getItem("cliente_nome") || "";
  const sobrenome = localStorage.getItem("cliente_sobrenome") || "";
  const telefone = localStorage.getItem("cliente_telefone") || "";

  const nomeEl = document.getElementById("cliente-nome");
  const sobrenomeEl = document.getElementById("cliente-sobrenome");
  

  if (nomeEl) nomeEl.value = nome;
  if (sobrenomeEl) sobrenomeEl.value = sobrenome;
  
}

// Salvar sempre que digitar
function ativarAutoSaveCliente() {
  const nomeEl = document.getElementById("cliente-nome");
  const sobrenomeEl = document.getElementById("cliente-sobrenome");
  

  if (nomeEl) nomeEl.addEventListener("input", e => {
    localStorage.setItem("cliente_nome", e.target.value);
  });

  if (sobrenomeEl) sobrenomeEl.addEventListener("input", e => {
    localStorage.setItem("cliente_sobrenome", e.target.value);
  });

  
}

// Ativa sincronização ao carregar a página
carregarDadosCliente();
ativarAutoSaveCliente();
  // CTAs principais
  const heroBtn = document.getElementById("hero-whats");
  const cta = document.getElementById("cta-whats");
  const contactBtn = document.getElementById("contact-whats");
  const cta2 = document.getElementById("cta-whats-2");
  const cta3 = document.getElementById("cta-whats-3");

  [heroBtn, cta, contactBtn, cta2, cta3].forEach(btn=>{
    if(btn) btn.addEventListener("click", ()=> openWhatsApp());
  });

  // botões "Pedir" com mensagem específica
  document.querySelectorAll(".btn-whatsapp").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      const m = btn.getAttribute("data-msg") || defaultMsg;
      openWhatsApp(m);
    });
  });

  // hamburger menu mobile (VERSÃO CORRETA)
const hamburger = document.getElementById("hamburger");
const nav = document.getElementById("nav");

if (hamburger && nav) {
  hamburger.addEventListener("click", () => {
    nav.classList.toggle("active");
  });
}
// 🔥 PARTE PROFISSIONAL
document.querySelectorAll(".nav a").forEach(link => {
  link.addEventListener("click", () => {
    nav.classList.remove("active");
  });
});

if (nav && hamburger) {
  document.addEventListener("click", (e) => {
    if (!nav.contains(e.target) && !hamburger.contains(e.target)) {
      nav.classList.remove("active");
    }
  });
}


  // anos no footer
  const yearEls = [document.getElementById("year"), document.getElementById("year2"), document.getElementById("year3")];
  yearEls.forEach(el => { if(el) el.textContent = new Date().getFullYear(); });

  // ================================
  // 🛒 SISTEMA DO CARRINHO (REVISADO)
  // ================================

  let cart = JSON.parse(localStorage.getItem("carrinho")) || [];

  function saveCart() {
    localStorage.setItem("carrinho", JSON.stringify(cart));
  }

     // 🔔 Toast de notificação (VERSÃO NOVA)
function showToast(msg = "Produto adicionado ao carrinho!") {
  const toast = document.getElementById("toast");
  if (!toast) return;

  // limpa timeout anterior (evita bug de spam)
  if (toast.timeoutId) {
    clearTimeout(toast.timeoutId);
  }

  toast.textContent = msg;
  toast.classList.add("show");

  toast.timeoutId = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}
  
  // Contador do carrinho no header
  function atualizarContador() {
    const countEl = document.getElementById("cart-count");
    if (countEl) countEl.textContent = cart.reduce((acc, item) => acc + item.quantity, 0);
  }


  const listaCarrinho = document.getElementById("lista-carrinho");
  const btnFinalizar = document.getElementById("finalizar");
  const btnLimparCarrinho = document.getElementById("limpar-carrinho");

  // Adicionar produto (soma quantidade)
  function addProductToCart(produto, precoUnit) {
    const item = cart.find(p => p.produto === produto);

    if (item) {
      item.quantity++;
      item.total = item.quantity * item.precoUnit;
    } else {
      cart.push({
        produto,
        precoUnit: +precoUnit,
        quantity: 1,
        total: +precoUnit
      });
    }

    saveCart();
    atualizarCarrinho();
    atualizarContador();
    showToast(`🔥 ${produto} foi pro carrinho!`);
    animarCarrinho();
  }

// ========================================
// ATUALIZAR PREÇOS DOS DESTAQUES DA HOME
// ========================================

async function atualizarPrecosDestaques() {
  const produtosDestaque = document.querySelectorAll(
    ".showcase .card"
  );

  if (!produtosDestaque.length) return;

  const nomesEquivalentes = {
    "bolo de cenoura com chocolate":
      "bolo de cenoura com cobertura de chocolate",

    "torta de frango":
      "torta de frango - individual",

    "pão caseiro":
      "pão caseiro"
  };

  try {
    const response = await fetch(
      "https://script.google.com/macros/s/AKfycbwZsYYhE2OFDYMjkTrrmRPo0iT6iPEkYj60P_VhEzWyMv55rujTGn0IxHFpuqbx5D1R/exec"
    );

    if (!response.ok) {
      throw new Error("Erro ao consultar os preços.");
    }

    const produtos = await response.json();

    produtosDestaque.forEach(card => {
      const botao = card.querySelector(".btn-add");
      const precoEl = card.querySelector(".card-meta");

      const nomeProduto = botao?.getAttribute("data-produto");

      if (!nomeProduto || !precoEl) return;

      const nomeBusca = nomesEquivalentes[
        nomeProduto.trim().toLowerCase()
      ] || nomeProduto.trim().toLowerCase();

      const produtoAPI = produtos.find(produto =>
        produto.produto.trim().toLowerCase() === nomeBusca
      );

      if (!produtoAPI) {
        console.warn("Produto não encontrado:", nomeProduto);
        precoEl.textContent = "Preço indisponível";
        botao.disabled = true;
        return;
      }

      const preco = Number(produtoAPI.preco);

      if (!Number.isFinite(preco)) {
        precoEl.textContent = "Preço indisponível";
        botao.disabled = true;
        return;
      }

      precoEl.textContent = preco.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
      });

      botao.setAttribute("data-preco", preco.toFixed(2));
    });

  } catch (error) {
    console.error("Erro ao atualizar destaques:", error);

    produtosDestaque.forEach(card => {
      const precoEl = card.querySelector(".card-meta");
      const botao = card.querySelector(".btn-add");

      if (precoEl) precoEl.textContent = "Preço indisponível";
      if (botao) botao.disabled = true;
    });
  }
}

atualizarPrecosDestaques();



  // Botões adicionar
  document.querySelectorAll(".btn-add").forEach(btn => {
    btn.addEventListener("click", () => {
  btn.classList.add("clicked");

  setTimeout(() => {
    btn.classList.remove("clicked");
  }, 150);
      const produto = btn.getAttribute("data-produto");
      const preco = parseFloat(btn.getAttribute("data-preco"));
      if (!produto || isNaN(preco)) return;
      addProductToCart(produto, preco);
    });
  });

  // REMOVER ITEM
  function removeItem(index) {
    if (!cart[index]) return;
    cart.splice(index, 1);
    saveCart();
    atualizarCarrinho();
    atualizarContador();
  }

  // Atualizar carrinho na tela
  function atualizarCarrinho() {
    if (!listaCarrinho) return;

    listaCarrinho.innerHTML = "";
    let totalGeral = 0;

    cart.forEach((item, i) => {
      const li = document.createElement("li");
      li.className = "carrinho-item";

      li.innerHTML = `
        <span class="item-index">${i + 1}.</span>
        <span class="item-nome">${item.produto}</span>
        <span class="item-total"> - R$ ${item.total.toFixed(2)}</span>
        <span class="item-qty"> (Qtd: ${item.quantity})</span>

        <button class="btn remover-item" data-index="${i}">
            Remover
        </button>
      `;

      listaCarrinho.appendChild(li);
      totalGeral += item.total;
    });

    const totalEl = document.getElementById("total-carrinho");
    if (totalEl) totalEl.innerHTML = `<strong>Total: R$ ${totalGeral.toFixed(2)}</strong>`;
  }

  // Delegação: capturar clique no botão remover
  if (listaCarrinho) {
    listaCarrinho.addEventListener("click", (e) => {
      const btn = e.target.closest(".remover-item");
      if (!btn) return;

      const idx = parseInt(btn.dataset.index);
      if (!isNaN(idx)) removeItem(idx);
    });
  }

  // Limpar carrinho
  if (btnLimparCarrinho) {
    btnLimparCarrinho.addEventListener("click", () => {
      if (cart.length === 0) return alert("O carrinho já está vazio!");
        
     
      if (confirm("Tem certeza que deseja limpar o carrinho?")) {
        cart = [];
        saveCart();
        atualizarCarrinho();
        atualizarContador();
      }
    });
  }

   // helper: limpa apenas dígitos do telefone
  function apenasDigitos(str) {
    return (str || '').replace(/\D/g, '');
  }

  // helper: valida telefone (entre 8 e 13 dígitos, ajusta se quiser)
  function telefoneValido(tel) {
    const d = apenasDigitos(tel);
    return d.length >= 8 && d.length <= 13;
  }
function animarCarrinho() {
  const cartIcon = document.getElementById("header-cart");
  const count = document.getElementById("cart-count");

  if (cartIcon) {
    cartIcon.classList.remove("bump");
    void cartIcon.offsetWidth; // força reflow
    cartIcon.classList.add("bump");
  }

  if (count) {
    count.classList.remove("bump");
    void count.offsetWidth;
    count.classList.add("bump");
  }
}

  // Finalizar pedido (AGORA INCLUINDO DADOS DO CLIENTE)
if (btnFinalizar) {
  btnFinalizar.addEventListener("click", () => {
    if (cart.length === 0) return alert("O carrinho está vazio!");

    // pega valores do formulário
    const nome = document.getElementById('cliente-nome')?.value.trim() || "";
    const sobrenome = document.getElementById('cliente-sobrenome')?.value.trim() || "";

    // validações
    if (!nome || !sobrenome) {
      return alert('Preencha Nome e Sobrenome antes de finalizar o pedido.');
    }

    // monta mensagem com dados + carrinho
    let msg = `Cliente: ${nome} ${sobrenome}\n\nPedido:\n`;
    let totalGeral = 0;

    cart.forEach((item, i) => {
      msg += `${i + 1}. ${item.produto} - Qtd: ${item.quantity} - R$ ${item.total.toFixed(2)}\n`;
      totalGeral += item.total;
    });

    msg += `\nTotal: R$ ${totalGeral.toFixed(2)}\nObrigado!`;

    // envia para o WhatsApp
    openWhatsApp(encodeURIComponent(msg));

    // limpa carrinho
    cart = [];
    saveCart();
    atualizarCarrinho();
    atualizarContador();

    showToast("Pedido enviado com sucesso 🚀");
  });
}



  // iniciar carrinho ao carregar
  atualizarCarrinho();
  atualizarContador();
});

