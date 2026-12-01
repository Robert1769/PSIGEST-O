import { Router } from "express";
import { db } from "../Config/database";
import {
  autenticar,
  permitirPerfis,
  AuthRequest
} from "../middlewares/auth";
import { registrarAcao } from "../utils/auditoria";

const router = Router();

// Listar agendamentos
router.get(
  "/",
  autenticar,
  permitirPerfis("Administrador", "Psicologo"),
  async (req: AuthRequest, res) => {
    try {
      let sql = `
        SELECT
          a.id,
          a.vinculo_id,
          a.inicio,
          a.fim,
          a.status,
          a.confirmado_em,
          a.observacao_administrativa,
          a.criado_em,
          cp.nome AS nome_paciente,
          cp.status AS status_paciente,
          up.nome AS nome_psicologo
        FROM agendamentos a
        INNER JOIN vinculos v ON v.id = a.vinculo_id
        INNER JOIN psicologos p ON p.id = v.psicologo_id
        INNER JOIN usuarios up ON up.id = p.usuario_id
        INNER JOIN clientes_pacientes cp ON cp.id = v.paciente_id
      `;

      const parametros: number[] = [];

      if (req.usuario?.perfil === "Psicologo") {
        sql += " WHERE p.usuario_id = ?";
        parametros.push(req.usuario.id);
      }

      sql += " ORDER BY a.inicio";

      const [agendamentos] = await db.execute(sql, parametros);

      res.json(agendamentos);
    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensagem: "Erro ao listar agendamentos."
      });
    }
  }
);

// Criar agendamento
router.post(
  "/",
  autenticar,
  permitirPerfis("Administrador", "Psicologo"),
  async (req: AuthRequest, res) => {
    const {
      vinculo_id,
      inicio,
      fim,
      observacao_administrativa
    } = req.body;

    const vinculoId = Number(vinculo_id);
    const dataInicio = new Date(inicio);
    const dataFim = new Date(fim);

    if (
      !Number.isInteger(vinculoId) ||
      vinculoId <= 0 ||
      !inicio ||
      !fim ||
      Number.isNaN(dataInicio.getTime()) ||
      Number.isNaN(dataFim.getTime()) ||
      dataFim <= dataInicio
    ) {
      res.status(400).json({
        mensagem: "Informe um vínculo e horários válidos."
      });
      return;
    }

    try {
      const [vinculos] = await db.execute(
        `
          SELECT
            v.id,
            p.usuario_id,
            cp.status AS status_paciente
          FROM vinculos v
          INNER JOIN psicologos p ON p.id = v.psicologo_id
          INNER JOIN clientes_pacientes cp ON cp.id = v.paciente_id
          WHERE v.id = ?
            AND v.status = 'ativo'
        `,
        [vinculoId]
      );

      const vinculo = (vinculos as {
        id: number;
        usuario_id: number;
        status_paciente: string;
      }[])[0];

      if (!vinculo) {
        res.status(404).json({
          mensagem: "Vínculo ativo não encontrado."
        });
        return;
      }

      if (
        req.usuario?.perfil === "Psicologo" &&
        vinculo.usuario_id !== req.usuario.id
      ) {
        res.status(403).json({
          mensagem: "Você não pode agendar para outro psicólogo."
        });
        return;
      }

      if (vinculo.status_paciente !== "ativo") {
        res.status(400).json({
          mensagem: "Não é possível agendar para um paciente inativo ou bloqueado."
        });
        return;
      }

      // Verificar conflito de horário
      const [conflitos] = await db.execute(
        `
          SELECT a.id
          FROM agendamentos a
          INNER JOIN vinculos v ON v.id = a.vinculo_id
          WHERE v.psicologo_id = (
            SELECT psicologo_id
            FROM vinculos
            WHERE id = ?
          )
          AND a.status IN ('pendente', 'confirmado')
          AND a.inicio < ?
          AND a.fim > ?
          LIMIT 1
        `,
        [vinculoId, fim, inicio]
      );

      if ((conflitos as any[]).length > 0) {
        res.status(409).json({
          mensagem: "Este horário já está ocupado para o psicólogo."
        });
        return;
      }

      const [resultado] = await db.execute(
        `
          INSERT INTO agendamentos
          (
            vinculo_id,
            inicio,
            fim,
            observacao_administrativa,
            criado_por_usuario_id
          )
          VALUES (?, ?, ?, ?, ?)
        `,
        [
          vinculoId,
          inicio,
          fim,
          observacao_administrativa || null,
          req.usuario!.id
        ]
      );

      const agendamentoId = (
        resultado as { insertId: number }
      ).insertId;

      await registrarAcao(
        req.usuario!.id,
        "CRIAR_AGENDAMENTO",
        "agendamentos",
        agendamentoId,
        "Novo agendamento criado."
      );

      res.status(201).json({
        mensagem: "Agendamento criado com sucesso!",
        status: "pendente"
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensagem: "Erro ao criar agendamento."
      });
    }
  }
);

// Confirmar agendamento
router.patch(
  "/:id/confirmar",
  autenticar,
  permitirPerfis("Psicologo"),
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
          UPDATE agendamentos a
          INNER JOIN vinculos v ON v.id = a.vinculo_id
          INNER JOIN psicologos p ON p.id = v.psicologo_id
          SET
            a.status = 'confirmado',
            a.confirmado_em = NOW()
          WHERE a.id = ?
            AND a.status = 'pendente'
            AND p.usuario_id = ?
        `,
        [id, req.usuario!.id]
      );

      if ((resultado as { affectedRows: number }).affectedRows === 0) {
        res.status(404).json({
          mensagem: "Agendamento pendente não encontrado para este psicólogo."
        });
        return;
      }

      await registrarAcao(
        req.usuario!.id,
        "CONFIRMAR_AGENDAMENTO",
        "agendamentos",
        id,
        "Psicólogo confirmou o agendamento."
      );

      res.json({
        mensagem: "Agendamento confirmado com sucesso!"
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensagem: "Erro ao confirmar agendamento."
      });
    }
  }
);

// Realizar agendamento
router.patch(
  "/:id/realizar",
  autenticar,
  permitirPerfis("Administrador", "Psicologo"),
  async (req: AuthRequest, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        mensagem: "ID inválido."
      });
      return;
    }

    try {
      let sql = `
        UPDATE agendamentos a
        INNER JOIN vinculos v ON v.id = a.vinculo_id
        INNER JOIN psicologos p ON p.id = v.psicologo_id
        SET a.status = 'realizado'
        WHERE a.id = ?
          AND a.status = 'confirmado'
      `;

      const parametros: number[] = [id];

      if (req.usuario?.perfil === "Psicologo") {
        sql += " AND p.usuario_id = ?";
        parametros.push(req.usuario.id);
      }

      const [resultado] = await db.execute(sql, parametros);

      if ((resultado as { affectedRows: number }).affectedRows === 0) {
        res.status(404).json({
          mensagem: "Agendamento confirmado não encontrado ou sem permissão."
        });
        return;
      }

      await registrarAcao(
        req.usuario!.id,
        "REALIZAR_AGENDAMENTO",
        "agendamentos",
        id,
        "Agendamento marcado como realizado."
      );

      res.json({
        mensagem: "Agendamento marcado como realizado!"
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensagem: "Erro ao realizar agendamento."
      });
    }
  }
);

// Cancelar agendamento
router.patch(
  "/:id/cancelar",
  autenticar,
  permitirPerfis("Administrador", "Psicologo"),
  async (req: AuthRequest, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        mensagem: "ID inválido."
      });
      return;
    }

    try {
      let sql = `
        UPDATE agendamentos a
        INNER JOIN vinculos v ON v.id = a.vinculo_id
        INNER JOIN psicologos p ON p.id = v.psicologo_id
        SET a.status = 'cancelado'
        WHERE a.id = ?
          AND a.status IN ('pendente', 'confirmado')
      `;

      const parametros: number[] = [id];

      if (req.usuario?.perfil === "Psicologo") {
        sql += " AND p.usuario_id = ?";
        parametros.push(req.usuario.id);
      }

      const [resultado] = await db.execute(sql, parametros);

      if ((resultado as { affectedRows: number }).affectedRows === 0) {
        res.status(404).json({
          mensagem: "Agendamento não encontrado ou não pode ser cancelado."
        });
        return;
      }

      await registrarAcao(
        req.usuario!.id,
        "CANCELAR_AGENDAMENTO",
        "agendamentos",
        id,
        "Agendamento cancelado."
      );

      res.json({
        mensagem: "Agendamento cancelado com sucesso!"
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        mensagem: "Erro ao cancelar agendamento."
      });
    }
  }
);

export default router;