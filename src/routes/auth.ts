
import { Router } from "express";
import { db } from "../Config/database";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const router = Router();

router.post("/login", async (req, res) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      res.status(400).json({
        mensagem: "Informe o e-mail e a senha."
      });
      return;
    }

    const [rows] = await db.execute(
      `SELECT u.id, u.nome, u.email, u.senha_hash,
              u.status, p.nome AS perfil
       FROM usuarios u
       INNER JOIN perfis p ON p.id = u.perfil_id
       WHERE u.email = ?
       LIMIT 1`,
      [email]
    );

    const usuarios = rows as {
      id: number;
      nome: string;
      email: string;
      senha_hash: string;
      status: string;
      perfil: string;
    }[];

    const usuario = usuarios[0];

    if (
      !usuario ||
      usuario.status !== "ativo" ||
      !(await bcrypt.compare(senha, usuario.senha_hash))
    ) {
      res.status(401).json({
        mensagem: "E-mail ou senha inválidos."
      });
      return;
    }

    const segredo = process.env.JWT_SECRET;

    if (!segredo) {
      res.status(500).json({
        mensagem: "Configuração de autenticação indisponível."
      });
      return;
    }

    const token = jwt.sign(
      {
        id: usuario.id,
        perfil: usuario.perfil
      },
      segredo,
      { expiresIn: "2h" }
    );

    res.json({
      mensagem: "Login realizado com sucesso!",
      token,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        perfil: usuario.perfil
      }
    });
  } catch (error) {
    console.error("Erro no login:", error);
    res.status(500).json({
      mensagem: "Erro interno ao realizar login."
    });
  }
});

router.post("/setup-admin", async (req, res) => {
  try {
    const { nome, email, senha, chave } = req.body;
    console.log("Diagnóstico do setup:", {
  nomeRecebido: Boolean(nome),
  emailRecebido: Boolean(email),
  senhaEhTexto: typeof senha === "string",
  tamanhoSenha: typeof senha === "string" ? senha.length : 0,
  chaveRecebida: Boolean(chave),
  chaveConfere: chave === process.env.SETUP_SECRET
});

    if (
      !nome ||
      !email ||
      typeof senha !== "string" ||
      senha.length < 12 ||
      chave !== process.env.SETUP_SECRET
    ) {
      res.status(400).json({
        mensagem: "Dados inválidos ou chave de configuração incorreta. A senha deve ter pelo menos 12 caracteres."
      });
      return;
    }

    const [admins] = await db.execute(
      `SELECT u.id
       FROM usuarios u
       INNER JOIN perfis p ON p.id = u.perfil_id
       WHERE p.nome = 'Administrador'
       LIMIT 1`
    );

    if ((admins as unknown[]).length > 0) {
      res.status(403).json({
        mensagem: "O administrador inicial já foi criado."
      });
      return;
    }

    const [perfis] = await db.execute(
      "SELECT id FROM perfis WHERE nome = 'Administrador' LIMIT 1"
    );

    const perfil = (perfis as { id: number }[])[0];

    if (!perfil) {
      res.status(500).json({
        mensagem: "Perfil de administrador não encontrado."
      });
      return;
    }

    const senhaHash = await bcrypt.hash(senha, 12);

    await db.execute(
      `INSERT INTO usuarios (perfil_id, nome, email, senha_hash, status)
       VALUES (?, ?, ?, ?, 'ativo')`,
      [perfil.id, nome.trim(), email.trim().toLowerCase(), senhaHash]
    );

    res.status(201).json({
      mensagem: "Administrador inicial criado com sucesso!"
    });
  } catch (error) {
    console.error("Erro no cadastro inicial:", error);

    res.status(500).json({
      mensagem: "Não foi possível criar o administrador."
    });
  }
});

export default router;
