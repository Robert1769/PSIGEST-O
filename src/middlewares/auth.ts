
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

interface TokenPayload {
  id: number;
  perfil: string;
}

export interface AuthRequest extends Request {
  usuario?: TokenPayload;
}

export function autenticar(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void {
  const authorization = req.headers.authorization;

  if (!authorization) {
    res.status(401).json({
      mensagem: "Token não informado."
    });
    return;
  }

  const [tipo, token] = authorization.split(" ");

  if (tipo !== "Bearer" || !token) {
    res.status(401).json({
      mensagem: "Formato de token inválido."
    });
    return;
  }

  try {
    const segredo = process.env.JWT_SECRET;

    if (!segredo) {
      throw new Error("JWT_SECRET não configurado.");
    }

    const dados = jwt.verify(token, segredo) as TokenPayload;

    req.usuario = dados;
    next();
  } catch {
    res.status(401).json({
      mensagem: "Token inválido ou expirado."
    });
  }
}

export function permitirPerfis(...perfisPermitidos: string[]) {
  return (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): void => {
    if (!req.usuario || !perfisPermitidos.includes(req.usuario.perfil)) {
      res.status(403).json({
        mensagem: "Você não tem permissão para acessar este recurso."
      });
      return;
    }

    next();
  };
}
