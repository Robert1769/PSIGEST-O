
import { Router } from "express";
import { db } from "../Config/database";
import {
  autenticar,
  permitirPerfis,
  AuthRequest
} from "../middlewares/auth";
import { registrarAcao } from "../utils/auditoria";

const router = Router();

// Listar pacientes
router.get(
  "/",
  autenticar,
  permitirPerfis("Administrador", "Psicologo"),
  async (req: AuthRequest, res) => {
    try {
      let sql = `
        SELECT DISTINCT
          cp.id,
          cp.nome,
          cp.email,
          cp.telefone,
          cp.data_nascimento,
          cp.status,
          cp.criado_em,
          cp.atualizado_em
        FROM clientes_pacientes cp
      `;

      const parametros: number[] = [];

      if (req.usuario?.perfil === "Psicologo") {
        sql += `
          INNER JOIN vinculos v ON v.paciente_id = cp.id
          INNER JOIN psicologos p ON p.id = v.psicologo_id
          WHERE p.usuario_id = ?
            AND v.status = 'ativo'
        `;
        parametros.push(req.usuario.id);
      }

      sql += " ORDER BY cp.nome";

      const [pacientes] = await db.execute(sql, parametros);

      res.json(pacientes);
    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensagem: "Erro ao listar pacientes."
      });
    }
  }
);

// Cadastrar paciente
router.post(
  "/",
  autenticar,
  permitirPerfis("Administrador"),
  async (req: AuthRequest, res) => {
    const {
      nome,
      email,
      telefone,
      data_nascimento
    } = req.body;

    if (!nome || !String(nome).trim()) {
      res.status(400).json({
        mensagem: "O nome do paciente é obrigatório."
      });
      return;
    }

    try {
      const [resultado] = await db.execute(
        `
          INSERT INTO clientes_pacientes
          (nome, email, telefone, data_nascimento)
          VALUES (?, ?, ?, ?)
        `,
        [
          String(nome).trim(),
          email?.trim() || null,
          telefone?.trim() || null,
          data_nascimento || null
        ]
      );

      const pacienteId = (
        resultado as { insertId: number }
      ).insertId;

      await registrarAcao(
        req.usuario!.id,
        "CRIAR_PACIENTE",
        "clientes_pacientes",
        pacienteId,
        "Novo paciente cadastrado."
      );

      res.status(201).json({
        mensagem: "Paciente cadastrado com sucesso!",
        id: pacienteId
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensagem: "Erro ao cadastrar paciente."
      });
    }
  }
);

// Editar paciente
router.put(
  "/:id",
  autenticar,
  permitirPerfis("Administrador"),
  async (req: AuthRequest, res) => {
    const id = Number(req.params.id);

    const {
      nome,
      email,
      telefone,
      data_nascimento,
      status
    } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        mensagem: "ID inválido."
      });
      return;
    }

    if (!nome || !String(nome).trim()) {
      res.status(400).json({
        mensagem: "O nome do paciente é obrigatório."
      });
      return;
    }

    if (
      status &&
      !["ativo", "inativo", "bloqueado"].includes(status)
    ) {
      res.status(400).json({
        mensagem: "Status inválido."
      });
      return;
    }

    try {
      if (status === "inativo") {
        const [vinculos] = await db.execute(
          `
            SELECT id
            FROM vinculos
            WHERE paciente_id = ?
              AND status = 'ativo'
            LIMIT 1
          `,
          [id]
        );

        if ((vinculos as any[]).length > 0) {
          res.status(400).json({
            mensagem: "Não é possível inativar um paciente com vínculos ativos. Encerre os vínculos primeiro."
          });
          return;
        }
      }

      const [resultado] = await db.execute(
        `
          UPDATE clientes_pacientes
          SET
            nome = ?,
            email = ?,
            telefone = ?,
            data_nascimento = ?,
            status = COALESCE(?, status)
          WHERE id = ?
        `,
        [
          String(nome).trim(),
          email?.trim() || null,
          telefone?.trim() || null,
          data_nascimento || null,
          status || null,
          id
        ]
      );

      if ((resultado as { affectedRows: number }).affectedRows === 0) {
        res.status(404).json({
          mensagem: "Paciente não encontrado."
        });
        return;
      }

      await registrarAcao(
        req.usuario!.id,
        "ATUALIZAR_PACIENTE",
        "clientes_pacientes",
        id,
        "Dados do paciente atualizados."
      );

      res.json({
        mensagem: "Paciente atualizado com sucesso!"
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensagem: "Erro ao atualizar paciente."
      });
    }
  }
);

// Inativar paciente
router.patch(
  "/:id/status",
  autenticar,
  permitirPerfis("Administrador"),
  async (req: AuthRequest, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        mensagem: "ID inválido."
      });
      return;
    }

    try {
      const [vinculos] = await db.execute(
        `
          SELECT id
          FROM vinculos
          WHERE paciente_id = ?
            AND status = 'ativo'
          LIMIT 1
        `,
        [id]
      );

      if ((vinculos as any[]).length > 0) {
        res.status(400).json({
          mensagem: "Não é possível inativar um paciente com vínculos ativos. Encerre os vínculos primeiro."
        });
        return;
      }

      const [resultado] = await db.execute(
        `
          UPDATE clientes_pacientes
          SET status = 'inativo'
          WHERE id = ?
            AND status <> 'inativo'
        `,
        [id]
      );

      if ((resultado as { affectedRows: number }).affectedRows === 0) {
        res.status(404).json({
          mensagem: "Paciente não encontrado ou já está inativo."
        });
        return;
      }

      await registrarAcao(
        req.usuario!.id,
        "DESATIVAR_PACIENTE",
        "clientes_pacientes",
        id,
        "Paciente inativado."
      );

      res.json({
        mensagem: "Paciente inativado com sucesso!"
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensagem: "Erro ao inativar paciente."
      });
    }
  }
);

// Reativar paciente
router.patch(
  "/:id/reativar",
  autenticar,
  permitirPerfis("Administrador"),
  async (req: AuthRequest, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        mensagem: "ID inválido."
      });
      return;
    }

    try {
      const [resultado] = await db.execute(
        `
          UPDATE clientes_pacientes
          SET status = 'ativo'
          WHERE id = ?
            AND status = 'inativo'
        `,
        [id]
      );

      if ((resultado as { affectedRows: number }).affectedRows === 0) {
        res.status(404).json({
          mensagem: "Paciente inativo não encontrado."
        });
        return;
      }

      await registrarAcao(
        req.usuario!.id,
        "REATIVAR_PACIENTE",
        "clientes_pacientes",
        id,
        "Paciente reativado."
      );

      res.json({
        mensagem: "Paciente reativado com sucesso!"
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensagem: "Erro ao reativar paciente."
      });
    }
  }
);

// Bloquear paciente
router.patch(
  "/:id/bloquear",
  autenticar,
  permitirPerfis("Administrador"),
  async (req: AuthRequest, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        mensagem: "ID inválido."
      });
      return;
    }

    try {
      const [resultado] = await db.execute(
        `
          UPDATE clientes_pacientes
          SET status = 'bloqueado'
          WHERE id = ?
            AND status <> 'bloqueado'
        `,
        [id]
      );

      if ((resultado as { affectedRows: number }).affectedRows === 0) {
        res.status(404).json({
          mensagem: "Paciente não encontrado ou já está bloqueado."
        });
        return;
      }

      await registrarAcao(
        req.usuario!.id,
        "BLOQUEAR_PACIENTE",
        "clientes_pacientes",
        id,
        "Paciente bloqueado pelo administrador."
      );

      res.json({
        mensagem: "Paciente bloqueado com sucesso!"
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensagem: "Erro ao bloquear paciente."
      });
    }
  }
);

// Desbloquear paciente
router.patch(
  "/:id/desbloquear",
  autenticar,
  permitirPerfis("Administrador"),
  async (req: AuthRequest, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        mensagem: "ID inválido."
      });
      return;
    }

    try {
      const [resultado] = await db.execute(
        `
          UPDATE clientes_pacientes
          SET status = 'ativo'
          WHERE id = ?
            AND status = 'bloqueado'
        `,
        [id]
      );

      if ((resultado as { affectedRows: number }).affectedRows === 0) {
        res.status(404).json({
          mensagem: "Paciente bloqueado não encontrado."
        });
        return;
      }

      await registrarAcao(
        req.usuario!.id,
        "DESBLOQUEAR_PACIENTE",
        "clientes_pacientes",
        id,
        "Paciente desbloqueado pelo administrador."
      );

      res.json({
        mensagem: "Paciente desbloqueado com sucesso!"
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensagem: "Erro ao desbloquear paciente."
      });
    }
  }
);

export default router;
