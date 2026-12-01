import authRoutes from "./routes/auth";
import psicologosRoutes from "./routes/psicologos";
import pacientesRoutes from "./routes/pacientes";
import vinculosRoutes from "./routes/vinculos";
import agendamentosRoutes from "./routes/agendamentos";
import logsRoutes from "./routes/logs";
import { autenticar, permitirPerfis } from "./middlewares/auth";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { db } from "./Config/database";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/psicologos", psicologosRoutes);
app.use("/api/pacientes", pacientesRoutes);
app.use("/api/vinculos", vinculosRoutes);
app.use("/api/agendamentos", agendamentosRoutes);
app.use("/api/logs", logsRoutes);

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    mensagem: "Backend do PsiGestão funcionando!"
  });
});

app.get("/api/health/database", async (_req, res) => {
  try {
    const [rows] = await db.query("SELECT 1 AS conectado");

    res.json({
      status: "ok",
      mensagem: "Conexão com MySQL funcionando!",
      resultado: rows
    });
  } catch (error) {
    console.error("Erro ao conectar ao MySQL:", error);
    res.status(500).json({
      status: "erro",
      mensagem: "Não foi possível conectar ao banco de dados."
    });
  }
});
app.get(
  "/api/admin/teste",
  autenticar,
  permitirPerfis("Administrador"),
  (_req, res) => {
    res.json({
      mensagem: "Acesso autorizado! Você é administrador."
    });
  }
);
app.listen(PORT, () => {
  console.log(`PsiGestão rodando em http://localhost:${PORT}`);
});
