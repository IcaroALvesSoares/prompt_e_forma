// API da Prompt & Forma

import express, { NextFunction, Request, Response } from "express";
import { auth, db } from "./firebase";

const app = express();
const PORTA = 3000;

app.use(express.json());
app.use(express.static("public"));

// Rota da página inicial para o deploy na Vercel.
app.get("/", (_req, res) => {
    res.redirect("/index.html");
});

const produtos = db.collection("produtos");

// Formato de um produto.
interface Produto {
    nome: string;
    descricao: string;
    categoria: string;
    material: string;
    dimensoes: string;
    preco: number;
    quantidade: number;
    fotoUrl: string;
    personalizavel: boolean;
}

// ---------- Funções de apoio ----------

// Confere os dados enviados pelo formulário.
// Devolve a mensagem do primeiro erro encontrado ou um texto vazio.
function validar(produto: Produto): string {
    if (typeof produto.nome !== "string" || produto.nome.trim() === "") {
        return "Informe o nome do produto.";
    }

    if (typeof produto.descricao !== "string" || produto.descricao.trim() === "") {
        return "Informe a descrição do produto.";
    }

    if (typeof produto.categoria !== "string" || produto.categoria.trim() === "") {
        return "Informe a categoria do produto.";
    }

    if (typeof produto.material !== "string" || produto.material.trim() === "") {
        return "Informe o material do produto.";
    }

    if (typeof produto.dimensoes !== "string" || produto.dimensoes.trim() === "") {
        return "Informe as dimensões do produto.";
    }

    if (typeof produto.preco !== "number" || produto.preco < 0) {
        return "Informe um preço válido.";
    }

    if (!Number.isInteger(produto.quantidade) || produto.quantidade < 0) {
        return "Informe uma quantidade válida (número inteiro).";
    }

    if (typeof produto.fotoUrl !== "string" || !produto.fotoUrl.startsWith("http")) {
        return "Informe o link da foto (começando com http).";
    }

    if (typeof produto.personalizavel !== "boolean") {
        return "Informe se o produto é personalizável.";
    }

    return "";
}

// Middleware (função intermediária) que protege as rotas do administrador.
// Aqui o servidor confere com o Firebase se o token é verdadeiro.
async function autenticar(req: Request, res: Response, next: NextFunction) {
    const cabecalho = req.headers.authorization ?? "";
    const token = cabecalho.replace("Bearer ", "");

    try {
        await auth.verifyIdToken(token);
        next();
    } catch {
        res.status(401).json({ erro: "Você precisa estar logado." });
    }
}

// ---------- Rotas públicas (qualquer visitante) ----------

// READ — lista todos os produtos, do mais novo para o mais antigo.
app.get("/api/produtos", async (_req, res) => {
    const resultado = await produtos.orderBy("criadoEm", "desc").get();
    const lista = resultado.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
    }));

    res.json(lista);
});

// READ — busca um produto pelo id.
app.get("/api/produtos/:id", async (req, res) => {
    const id = String(req.params.id);
    const doc = await produtos.doc(id).get();

    if (!doc.exists) {
        res.status(404).json({ erro: "Produto não encontrado." });
        return;
    }

    res.json({ id: doc.id, ...doc.data() });
});

// ---------- Rotas protegidas (precisam de login) ----------
// O middleware "autenticar" roda antes da função da rota.

// CREATE — cadastra um produto.
app.post("/api/produtos", autenticar, async (req, res) => {
    const {
        nome,
        descricao,
        categoria,
        material,
        dimensoes,
        preco,
        quantidade,
        fotoUrl,
        personalizavel,
    }: Produto = req.body ?? {};

    const produto: Produto = {
        nome,
        descricao,
        categoria,
        material,
        dimensoes,
        preco,
        quantidade,
        fotoUrl,
        personalizavel,
    };

    const erro = validar(produto);
    if (erro) {
        res.status(400).json({ erro });
        return;
    }

    const doc = await produtos.add({
        ...produto,
        criadoEm: Date.now(),
    });

    res.status(201).json({ id: doc.id, ...produto });
});

// UPDATE — altera um produto.
app.put("/api/produtos/:id", autenticar, async (req, res) => {
    const {
        nome,
        descricao,
        categoria,
        material,
        dimensoes,
        preco,
        quantidade,
        fotoUrl,
        personalizavel,
    }: Produto = req.body ?? {};

    const produto: Produto = {
        nome,
        descricao,
        categoria,
        material,
        dimensoes,
        preco,
        quantidade,
        fotoUrl,
        personalizavel,
    };

    const erro = validar(produto);
    if (erro) {
        res.status(400).json({ erro });
        return;
    }

    const id = String(req.params.id);
    const referencia = produtos.doc(id);
    const doc = await referencia.get();

    if (!doc.exists) {
        res.status(404).json({ erro: "Produto não encontrado." });
        return;
    }

    await referencia.update({ ...produto });
    res.json({ id: doc.id, ...produto });
});

// DELETE — apaga um produto.
app.delete("/api/produtos/:id", autenticar, async (req, res) => {
    const id = String(req.params.id);
    const referencia = produtos.doc(id);
    const doc = await referencia.get();

    if (!doc.exists) {
        res.status(404).json({ erro: "Produto não encontrado." });
        return;
    }

    await referencia.delete();
    res.status(204).send();
});

// ---------- Erros e início do servidor ----------

//Tratamento de erros
app.use((erro: Error, _req: Request, res: Response, _next: NextFunction) => {
        console.error(erro);
        res.status(500).json({ erro: "Erro interno no servidor." });
    },
);

//Inicio do servidor
app.listen(PORTA, (error) => {
    if (error) {
        console.log(`Não foi possível iniciar: a porta ${PORTA} já está em uso.`);
        process.exit(1);
    }

    console.log(`Loja Prompt & Forma rodando em http://localhost:${PORTA}`);
});
