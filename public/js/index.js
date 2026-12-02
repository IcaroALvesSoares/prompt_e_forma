// Vitrine: busca os produtos na API e monta os cartões na tela.

const lista = document.querySelector("#lista-produtos");
const aviso = document.querySelector("#aviso");
const modelo = document.querySelector("#modelo-produto");

// Monta o cartão de um produto a partir do <template> do index.html.
function criarCartao(produto) {
    const cartao = modelo.content.cloneNode(true);

    cartao.querySelector(".produto-foto").src = produto.fotoUrl;
    cartao.querySelector(".produto-nome").textContent = produto.nome;
    cartao.querySelector(".produto-descricao").textContent = produto.descricao;

    const categoria = produto.categoria || "Categoria não informada";
    const material = produto.material || "Material não informado";
    const dimensoes = produto.dimensoes || "Dimensões não informadas";

    cartao.querySelector(".produto-informacoes").textContent =
        `${categoria} · ${material} · ${dimensoes}`;

    const etiquetaPersonalizavel = cartao.querySelector(".etiqueta-personalizavel");
    etiquetaPersonalizavel.hidden = !produto.personalizavel;

    cartao.querySelector(".preco").textContent = produto.preco.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
    });

    const etiqueta = cartao.querySelector(".produto-rodape .etiqueta");

    if (produto.quantidade > 0) {
        etiqueta.textContent = `${produto.quantidade} em estoque`;
    } else {
        etiqueta.textContent = "Esgotado";
        etiqueta.classList.add("etiqueta-esgotado");
    }

    return cartao;
}

// Busca os produtos cadastrados e monta a vitrine.
async function carregarProdutos() {
    try {
        const resposta = await fetch("/api/produtos");
        const produtos = await resposta.json();

        if (produtos.length === 0) {
            aviso.textContent = "Nenhum produto cadastrado ainda.";
            return;
        }

        aviso.hidden = true;

        for (const produto of produtos) {
            lista.append(criarCartao(produto));
        }
    } catch {
        aviso.textContent = "Não foi possível carregar os produtos. Tente novamente mais tarde.";
    }
}

carregarProdutos();
