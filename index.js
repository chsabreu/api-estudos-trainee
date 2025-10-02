// index.js
// Mini API para ensinar Rotas, Métodos HTTP e Middlewares (Autenticação + Validação)

const express = require("express");
const app = express();
app.use(express.json()); // permite ler JSON no body das requisições

// ========================
// "Banco de dados" na memória (apaga ao reiniciar)
// ========================
let proximoId = 5;
let usuarios = [
  { id: 1, nome: "Ana", email: "ana@example.com" },
  { id: 2, nome: "Bruno", email: "bruno@example.com" },
  { id: 3, nome: "Claudio", email: "claudio@example.com" },
  { id: 4, nome: "Sofia", email: "sofia@example.com" },
];

// ========================
// MIDDLEWARES
// ========================

// 1) Autenticação simples por header: x-api-key
// (em produção, use JWT/OAuth/etc. Aqui é só didático.)
const autenticar = (req, res, next) => {
  const apiKey = req.header("x-api-key");
  if (apiKey !== "segredo-da-aula") {
    return res.status(401).json({
      erro: "MIDDLEWARE: Não autorizado. Coloque x-api-key correta no header da requisição.",
    });
  }
  next(); // deixa passar
};

// 2) Validação para criar/atualizar usuário
const validarUsuario = (req, res, next) => {
  const { nome, email } = req.body;

  if (!nome || typeof nome !== "string" || nome.trim().length < 2) {
    return res.status(400).json({
      erro: "Campo 'nome' é obrigatório e deve ter ao menos 2 letras.",
    });
  }
  // Validação de email simples (apenas para exemplo)
  if (!email || !email.includes("@")) {
    return res
      .status(400)
      .json({ erro: "Campo 'email' é obrigatório e deve conter '@'." });
  }
  next();
};

// ========================
// ROTAS
// ========================

// Rota pública só para teste
app.get("/", (req, res) => {
  res.send(
    "API no ar! Tente GET /usuarios com x-api-key, ou crie com POST /usuarios."
  );
});

// LISTAR usuários (GET) - protegida por autenticação
app.get("/usuarios", autenticar, (req, res) => {
  res.json(usuarios);
});

// CRIAR usuário (POST) - precisa autenticar + validar body
app.post("/usuarios", autenticar, validarUsuario, (req, res) => {
  const { nome, email } = req.body;

  // regra simples: não permitir e-mails repetidos
  const jaExiste = usuarios.some(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  );
  if (jaExiste) {
    return res
      .status(409)
      .json({ erro: "Já existe um usuário com esse e-mail." });
  }

  const novo = { id: proximoId++, nome, email };
  usuarios.push(novo);
  res.status(201).json(novo);
});

// ATUALIZAR TUDO (PUT) - substitui nome e email
app.put("/usuarios/:id", autenticar, validarUsuario, (req, res) => {
  const id = Number(req.params.id);
  const idx = usuarios.findIndex((u) => u.id === id);
  if (idx === -1)
    return res.status(404).json({ erro: "Usuário não encontrado." });

  const { nome, email } = req.body;
  usuarios[idx] = { id, nome, email };
  res.json(usuarios[idx]);
});

// ATUALIZAÇÃO PARCIAL (PATCH) - altera só o que vier
app.patch("/usuarios/:id", autenticar, (req, res) => {
  const id = Number(req.params.id);
  const usuario = usuarios.find((u) => u.id === id);
  if (!usuario)
    return res.status(404).json({ erro: "Usuário não encontrado." });

  const { nome, email } = req.body;

  if (nome !== undefined) {
    if (typeof nome !== "string" || nome.trim().length < 2) {
      return res
        .status(400)
        .json({ erro: "Se enviar 'nome', ele deve ter ao menos 2 letras." });
    }
    usuario.nome = nome;
  }

  if (email !== undefined) {
    if (!email.includes("@")) {
      return res
        .status(400)
        .json({ erro: "Se enviar 'email', ele deve conter '@'." });
    }
    const jaExiste = usuarios.some(
      (u) => u.id !== id && u.email.toLowerCase() === email.toLowerCase()
    );
    if (jaExiste) {
      return res
        .status(409)
        .json({ erro: "Já existe outro usuário com esse e-mail." });
    }
    usuario.email = email;
  }

  res.json(usuario);
});

// DELETAR (DELETE)
app.delete("/usuarios/:id", autenticar, (req, res) => {
  const id = Number(req.params.id);
  const idx = usuarios.findIndex((u) => u.id === id);
  if (idx === -1)
    return res.status(404).json({ erro: "Usuário não encontrado." });

  const removido = usuarios.splice(idx, 1)[0];
  res.json({ mensagem: "Usuário removido com sucesso.", removido });
});

// ========================
// SUBIR SERVIDOR
// ========================
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
  console.log("Use x-api-key: segredo-da-aula nas requisições protegidas.");
});
