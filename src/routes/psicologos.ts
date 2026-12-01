import { Router } from "express";
import bcrypt from "bcrypt";
import { db } from "../Config/database";
import { autenticar, permitirPerfis } from "../middlewares/auth";

const router = Router();

// Listar psicólogos
router.get("/", autenticar, async (_req, res) => {
  try {
    const [psicologos] = await db.execute(
      `SELECT
        p.id,
        p.usuario_id,
        u.nome,
        u.email,
        u.status,
        p.crp,
        p.area_atuacao,
        p.telefone,
        p.criado_em
       FROM psicologos p
       INNER JOIN usuarios u ON u.id = p.usuario_id
       ORDER BY u.nome ASC`
    );

    res.json(psicologos);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensagem: "Erro ao listar psicólogos."
    });
  }
});

// Cadastrar psicólogo
router.post(
  "/",
  autenticar,
  permitirPerfis("Administrador"),
  async (req, res) => {
    const {
      nome,
      email,
      senha,
      crp,
      area_atuacao,
      telefone
    } = req.body;

    if (
      !nome?.trim() ||
      !email?.trim() ||
      !crp?.trim() ||
      !area_atuacao?.trim() ||
      !telefone?.trim() ||
      typeof senha !== "string" ||
      senha.length < 12
    ) {
      res.status(400).json({
        mensagem:
          "Preencha todos os campos. A senha deve ter pelo menos 12 caracteres."
      });
      return;
    }

    const conexao = await db.getConnection();

    try {
      await conexao.beginTransaction();

      const [perfis] = await conexao.execute(
        "SELECT id FROM perfis WHERE nome = 'Psicologo' LIMIT 1"
      );

      const perfil = (perfis as { id: number }[])[0];

      if (!perfil) {
        await conexao.rollback();
        res.status(500).json({
          mensagem: "Perfil de psicólogo não encontrado."
        });
        return;
      }

      const senhaHash = await bcrypt.hash(senha, 12);

      const [resultado] = await conexao.execute(
        `INSERT INTO usuarios
          (perfil_id, nome, email, senha_hash, status)
         VALUES (?, ?, ?, ?, 'ativo')`,
        [
          perfil.id,
          nome.trim(),
          email.trim().toLowerCase(),
          senhaHash
        ]
      );

      const usuarioId = (
        resultado as { insertId: number }
      ).insertId;

      await conexao.execute(
        `INSERT INTO psicologos
          (usuario_id, crp, area_atuacao, telefone)
         VALUES (?, ?, ?, ?)`,
        [
          usuarioId,
          crp.trim(),
          area_atuacao.trim(),
          telefone.trim()
        ]
      );

      await conexao.commit();

      res.status(201).json({
        mensagem: "Psicólogo cadastrado com sucesso!"
      });
    } catch (error) {
      await conexao.rollback();
      console.error(error);

      res.status(500).json({
        mensagem:
          "Não foi possível cadastrar o psicólogo. Verifique se o e-mail ou CRP já estão cadastrados."
      });
    } finally {
      conexao.release();
    }
  }
);

// Editar psicólogo
router.put(
  "/:id",
  autenticar,
  permitirPerfis("Administrador"),
  async (req, res) => {
    const id = Number(req.params.id);

    const {
      nome,
      email,
      crp,
      area_atuacao,
      telefone
    } = req.body;

    if (
      !Number.isInteger(id) ||
      id <= 0 ||
      !nome?.trim() ||
      !email?.trim() ||
      !crp?.trim() ||
      !area_atuacao?.trim() ||
      !telefone?.trim()
    ) {
      res.status(400).json({
        mensagem: "Informe todos os dados corretamente."
      });
      return;
    }

    const conexao = await db.getConnection();

    try {
      await conexao.beginTransaction();

      const [psicologos] = await conexao.execute(
        `SELECT usuario_id
         FROM psicologos
         WHERE id = ?
         LIMIT 1`,
        [id]
      );

      const psicologo = (
        psicologos as { usuario_id: number }[]
      )[0];

      if (!psicologo) {
        await conexao.rollback();
        res.status(404).json({
          mensagem: "Psicólogo não encontrado."
        });
        return;
      }

      await conexao.execute(
        `UPDATE usuarios
         SET nome = ?, email = ?
         WHERE id = ?`,
        [
          nome.trim(),
          email.trim().toLowerCase(),
          psicologo.usuario_id
        ]
      );

      await conexao.execute(
        `UPDATE psicologos
         SET crp = ?, area_atuacao = ?, telefone = ?
         WHERE id = ?`,
        [
          crp.trim(),
          area_atuacao.trim(),
          telefone.trim(),
          id
        ]
      );

      await conexao.commit();

      res.json({
        mensagem: "Psicólogo atualizado com sucesso!"
      });
    } catch (error) {
      await conexao.rollback();
      console.error(error);

      res.status(500).json({
        mensagem:
          "Não foi possível atualizar o psicólogo. Verifique se o e-mail ou CRP já estão cadastrados."
      });
    } finally {
      conexao.release();
    }
  }
);

// Desativar ou reativar psicólogo
router.patch(
  "/:id/status",
  autenticar,
  permitirPerfis("Administrador"),
  async (req, res) => {
    const id = Number(req.params.id);
    const { status } = req.body;

    if (
      !Number.isInteger(id) ||
      id <= 0 ||
      !["ativo", "inativo"].includes(status)
    ) {
      res.status(400).json({
        mensagem: "Informe um psicólogo e um status válido."
      });
      return;
    }

    try {
      const [resultado] = await db.execute(
        `UPDATE usuarios u
         INNER JOIN psicologos p ON p.usuario_id = u.id
         SET u.status = ?
         WHERE p.id = ?`,
        [status, id]
      );

      const alteracao = resultado as {
        affectedRows: number;
      };

      if (alteracao.affectedRows === 0) {
        res.status(404).json({
          mensagem: "Psicólogo não encontrado."
        });
        return;
      }

      res.json({
        mensagem:
          status === "ativo"
            ? "Psicólogo reativado com sucesso!"
            : "Psicólogo desativado com sucesso!"
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        mensagem: "Erro ao alterar o status do psicólogo."
      });
    }
  }
);

export default router;