
import { Router } from "express";
import { db } from "../Config/database";
import {
  autenticar,
  permitirPerfis,
  AuthRequest
} from "../middlewares/auth";
import { registrarAcao } from "../utils/auditoria";

const router = Router();

// =====================================================
// LISTAR VÍNCULOS
// =====================================================

router.get(
  "/",
  autenticar,
  permitirPerfis("Administrador", "Psicologo"),
  async (req: AuthRequest, res) => {
    try {
      let sql = `
        SELECT
          v.id,
          v.psicologo_id,
          v.paciente_id,
          v.status,
          v.criado_em,
          up.nome AS nome_psicologo,
          cp.nome AS nome_paciente
        FROM vinculos v
        INNER JOIN psicologos p ON p.id = v.psicologo_id
        INNER JOIN usuarios up ON up.id = p.usuario_id
        INNER JOIN clientes_pacientes cp ON cp.id = v.paciente_id
      `;

      const parametros: number[] = [];

      if (req.usuario?.perfil === "Psicologo") {
        sql += " WHERE p.usuario_id = ?";
        parametros.push(req.usuario.id);
      }

      sql += " ORDER BY v.criado_em DESC";

      const [vinculos] = await db.execute(sql, parametros);

      res.json(vinculos);
    } catch (error) {
      console.error("Erro ao listar vínculos:", error);

      res.status(500).json({
        mensagem: "Erro ao listar vínculos."
      });
    }
  }
);

// =====================================================
// CRIAR VÍNCULO
// =====================================================

router.post(
  "/",
  autenticar,
  permitirPerfis("Administrador"),
  async (req: AuthRequest, res) => {
    const { psicologo_id, paciente_id } = req.body;

    if (
      !Number.isInteger(psicologo_id) ||
      psicologo_id <= 0 ||
      !Number.isInteger(paciente_id) ||
      paciente_id <= 0
    ) {
      res.status(400).json({
        mensagem: "Informe IDs válidos de psicólogo e paciente."
      });
      return;
    }

    try {
      const [psicologos] = await db.execute(
        `
          SELECT p.id
          FROM psicologos p
          INNER JOIN usuarios u ON u.id = p.usuario_id
          WHERE p.id = ?
          AND u.status = 'ativo'
          LIMIT 1
        `,
        [psicologo_id]
      );

      if ((psicologos as unknown[]).length === 0) {
        res.status(404).json({
          mensagem: "Psicólogo não encontrado ou inativo."
        });
        return;
      }

      const [pacientes] = await db.execute(
        `
          SELECT id
          FROM clientes_pacientes
          WHERE id = ?
          AND status = 'ativo'
          LIMIT 1
        `,
        [paciente_id]
      );

      if ((pacientes as unknown[]).length === 0) {
        res.status(404).json({
          mensagem: "Paciente não encontrado, inativo ou bloqueado."
        });
        return;
      }

      // Verificar se já existe vínculo ativo
      const [ativos] = await db.execute(
        `
          SELECT id
          FROM vinculos
          WHERE psicologo_id = ?
          AND paciente_id = ?
          AND status = 'ativo'
          LIMIT 1
        `,
        [psicologo_id, paciente_id]
      );

      if ((ativos as unknown[]).length > 0) {
        res.status(409).json({
          mensagem: "Este paciente já possui vínculo ativo com esse psicólogo."
        });
        return;
      }

      // Procurar vínculo encerrado para reutilizar
      const [encerrados] = await db.execute(
        `
          SELECT id
          FROM vinculos
          WHERE psicologo_id = ?
          AND paciente_id = ?
          AND status = 'encerrado'
          ORDER BY id DESC
          LIMIT 1
        `,
        [psicologo_id, paciente_id]
      );

      const encerrado = (
        encerrados as { id: number }[]
      )[0];

      if (encerrado) {
        await db.execute(
          `
            UPDATE vinculos
            SET status = 'ativo'
            WHERE id = ?
          `,
          [encerrado.id]
        );

        await registrarAcao(
          req.usuario!.id,
          "REATIVAR_VINCULO",
          "vinculos",
          encerrado.id,
          `Vínculo reativado entre psicólogo ${psicologo_id} e paciente ${paciente_id}.`
        );

        res.json({
          mensagem: "Vínculo anterior reativado com sucesso!",
          id: encerrado.id
        });

        return;
      }

      // Criar novo registro
      const [resultado] = await db.execute(
        `
          INSERT INTO vinculos (psicologo_id, paciente_id)
          VALUES (?, ?)
        `,
        [psicologo_id, paciente_id]
      );

      const vinculoId = (
        resultado as { insertId: number }
      ).insertId;

      await registrarAcao(
        req.usuario!.id,
        "CRIAR_VINCULO",
        "vinculos",
        vinculoId,
        `Vínculo criado entre psicólogo ${psicologo_id} e paciente ${paciente_id}.`
      );

      res.status(201).json({
        mensagem: "Vínculo criado com sucesso!",
        id: vinculoId
      });
    } catch (error) {
      console.error("Erro ao criar vínculo:", error);

      res.status(500).json({
        mensagem: "Erro ao criar vínculo."
      });
    }
  }
);

// =====================================================
// ENCERRAR VÍNCULO
// =====================================================

router.patch(
  "/:id/encerrar",
  autenticar,
  permitirPerfis("Administrador"),
  async (req: AuthRequest, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        mensagem: "ID do vínculo inválido."
      });
      return;
    }

    try {
      const [vinculos] = await db.execute(
        `
          SELECT psicologo_id, paciente_id
          FROM vinculos
          WHERE id = ?
          AND status = 'ativo'
          LIMIT 1
        `,
        [id]
      );

      const vinculo = (
        vinculos as {
          psicologo_id: number;
          paciente_id: number;
        }[]
      )[0];

      if (!vinculo) {
        res.status(404).json({
          mensagem: "Vínculo ativo não encontrado."
        });
        return;
      }

      await db.execute(
        `
          UPDATE vinculos
          SET status = 'encerrado'
          WHERE id = ?
        `,
        [id]
      );

      await registrarAcao(
        req.usuario!.id,
        "ENCERRAR_VINCULO",
        "vinculos",
        id,
        `Vínculo encerrado entre psicólogo ${vinculo.psicologo_id} e paciente ${vinculo.paciente_id}.`
      );

      res.json({
        mensagem: "Vínculo encerrado com sucesso!"
      });
    } catch (error) {
      console.error("Erro ao encerrar vínculo:", error);

      res.status(500).json({
        mensagem: "Erro ao encerrar vínculo."
      });
    }
  }
);

// =====================================================
// REATIVAR VÍNCULO
// =====================================================

router.patch(
  "/:id/reativar",
  autenticar,
  permitirPerfis("Administrador"),
  async (req: AuthRequest, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        mensagem: "ID do vínculo inválido."
      });
      return;
    }

    try {
      const [vinculos] = await db.execute(
        `
          SELECT
            v.psicologo_id,
            v.paciente_id,
            v.status,
            u.status AS status_psicologo,
            cp.status AS status_paciente
          FROM vinculos v
          INNER JOIN psicologos p ON p.id = v.psicologo_id
          INNER JOIN usuarios u ON u.id = p.usuario_id
          INNER JOIN clientes_pacientes cp ON cp.id = v.paciente_id
          WHERE v.id = ?
          LIMIT 1
        `,
        [id]
      );

      const vinculo = (
        vinculos as {
          psicologo_id: number;
          paciente_id: number;
          status: string;
          status_psicologo: string;
          status_paciente: string;
        }[]
      )[0];

      if (!vinculo) {
        res.status(404).json({
          mensagem: "Vínculo não encontrado."
        });
        return;
      }

      if (vinculo.status !== "encerrado") {
        res.status(400).json({
          mensagem: "Somente vínculos encerrados podem ser reativados."
        });
        return;
      }

      if (vinculo.status_psicologo !== "ativo") {
        res.status(400).json({
          mensagem: "O psicólogo está inativo."
        });
        return;
      }

      if (vinculo.status_paciente !== "ativo") {
        res.status(400).json({
          mensagem: "O paciente não está ativo."
        });
        return;
      }

      const [outros] = await db.execute(
        `
          SELECT id
          FROM vinculos
          WHERE psicologo_id = ?
          AND paciente_id = ?
          AND status = 'ativo'
          AND id <> ?
          LIMIT 1
        `,
        [vinculo.psicologo_id, vinculo.paciente_id, id]
      );

      if ((outros as unknown[]).length > 0) {
        res.status(409).json({
          mensagem: "Já existe outro vínculo ativo para esse paciente e psicólogo."
        });
        return;
      }

      await db.execute(
        `
          UPDATE vinculos
          SET status = 'ativo'
          WHERE id = ?
        `,
        [id]
      );

      await registrarAcao(
        req.usuario!.id,
        "REATIVAR_VINCULO",
        "vinculos",
        id,
        `Vínculo reativado entre psicólogo ${vinculo.psicologo_id} e paciente ${vinculo.paciente_id}.`
      );

      res.json({
        mensagem: "Vínculo reativado com sucesso!"
      });
    } catch (error) {
      console.error("Erro ao reativar vínculo:", error);

      res.status(500).json({
        mensagem: "Erro ao reativar vínculo."
      });
    }
  }
);

// =====================================================
// EXCLUIR VÍNCULO (EXCLUSÃO LÓGICA)
// =====================================================

router.patch(
  "/:id/excluir",
  autenticar,
  permitirPerfis("Administrador"),
  async (req: AuthRequest, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        mensagem: "ID do vínculo inválido."
      });
      return;
    }

    try {
      const [vinculos] = await db.execute(
        `
          SELECT psicologo_id, paciente_id, status
          FROM vinculos
          WHERE id = ?
          AND status <> 'excluido'
          LIMIT 1
        `,
        [id]
      );

      const vinculo = (
        vinculos as {
          psicologo_id: number;
          paciente_id: number;
          status: string;
        }[]
      )[0];

      if (!vinculo) {
        res.status(404).json({
          mensagem: "Vínculo não encontrado ou já excluído."
        });
        return;
      }

      await db.execute(
        `
          UPDATE vinculos
          SET status = 'excluido'
          WHERE id = ?
        `,
        [id]
      );

      await registrarAcao(
        req.usuario!.id,
        "EXCLUIR_VINCULO",
        "vinculos",
        id,
        `Vínculo excluído entre psicólogo ${vinculo.psicologo_id} e paciente ${vinculo.paciente_id}. Status anterior: ${vinculo.status}.`
      );

      res.json({
        mensagem: "Vínculo excluído com sucesso!"
      });
    } catch (error) {
      console.error("Erro ao excluir vínculo:", error);

      res.status(500).json({
        mensagem: "Erro ao excluir vínculo."
      });
    }
  }
);

export default router;
