import { db } from "../Config/database";

export async function registrarAcao(
  usuarioId: number | null,
  acao: string,
  entidade: string,
  entidadeId: number | null = null,
  detalhes: string | null = null
) {
  await db.execute(
    `INSERT INTO logs_acoes
    (usuario_id, acao, entidade, entidade_id, detalhes)
    VALUES (?, ?, ?, ?, ?)`,
    [usuarioId, acao, entidade, entidadeId, detalhes]
  );
}