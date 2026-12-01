
import { Router } from "express";
import { db } from "../Config/database";
import { autenticar, permitirPerfis } from "../middlewares/auth";

const router = Router();

// Listar histórico de ações (somente administrador)
router.get(
  "/",
  autenticar,
  permitirPerfis("Administrador"),
  async (_req, res) => {
    try {
      const [logs] = await db.query(`
        SELECT *
        FROM logs_acoes
        ORDER BY id DESC
      `);

      res.json(logs);
    } catch (error) {
      console.error("Erro ao consultar histórico:", error);

      res.status(500).json({
        mensagem: "Erro ao carregar o histórico de ações."
      });
    }
  }
);

export default router;
