
-- =====================================================
-- PsiGestão - Estrutura do Banco de Dados
-- Banco: psigestao
-- SGBD: MySQL 8+
-- Charset: utf8mb4
-- =====================================================

CREATE DATABASE IF NOT EXISTS psigestao
CHARACTER SET utf8mb4
COLLATE utf8mb4_0900_ai_ci;

USE psigestao;

-- =====================================================
-- 1. PERFIS
-- =====================================================

CREATE TABLE perfis (
    id INT NOT NULL AUTO_INCREMENT,
    nome VARCHAR(50) NOT NULL,
    descricao VARCHAR(255) DEFAULT NULL,
    criado_em TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_perfis_nome (nome)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_0900_ai_ci;

-- =====================================================
-- 2. USUARIOS
-- =====================================================

CREATE TABLE usuarios (
    id INT NOT NULL AUTO_INCREMENT,
    perfil_id INT NOT NULL,
    nome VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL,
    senha_hash VARCHAR(255) NOT NULL,
    status ENUM('ativo','inativo','bloqueado')
        NOT NULL DEFAULT 'ativo',
    criado_em TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_usuarios_email (email),
    KEY idx_usuarios_perfil (perfil_id),
    KEY idx_usuarios_status (status),
    CONSTRAINT fk_usuarios_perfis
        FOREIGN KEY (perfil_id) REFERENCES perfis(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_0900_ai_ci;

-- =====================================================
-- 3. PSICOLOGOS
-- =====================================================

CREATE TABLE psicologos (
    id INT NOT NULL AUTO_INCREMENT,
    usuario_id INT NOT NULL,
    crp VARCHAR(30) NOT NULL,
    area_atuacao VARCHAR(120) DEFAULT NULL,
    telefone VARCHAR(25) DEFAULT NULL,
    criado_em TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_psicologos_usuario (usuario_id),
    UNIQUE KEY uq_psicologos_crp (crp),
    CONSTRAINT fk_psicologos_usuarios
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_0900_ai_ci;

-- =====================================================
-- 4. CLIENTES_PACIENTES
-- =====================================================

CREATE TABLE clientes_pacientes (
    id INT NOT NULL AUTO_INCREMENT,
    nome VARCHAR(120) NOT NULL,
    email VARCHAR(150) DEFAULT NULL,
    telefone VARCHAR(25) DEFAULT NULL,
    data_nascimento DATE DEFAULT NULL,
    status ENUM('ativo','inativo','bloqueado')
        NOT NULL DEFAULT 'ativo',
    criado_em TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_pacientes_status (status),
    KEY idx_pacientes_nome (nome)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_0900_ai_ci;

-- =====================================================
-- 5. VINCULOS
-- =====================================================

CREATE TABLE vinculos (
    id INT NOT NULL AUTO_INCREMENT,
    psicologo_id INT NOT NULL,
    paciente_id INT NOT NULL,
    status ENUM('ativo','encerrado')
        DEFAULT 'ativo',
    criado_em TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),

    -- Índice normal: permite histórico de vínculos repetidos.
    KEY idx_vinculos_psicologo_paciente_status
        (psicologo_id, paciente_id, status),

    KEY idx_vinculos_paciente (paciente_id),

    CONSTRAINT fk_vinculos_psicologos
        FOREIGN KEY (psicologo_id) REFERENCES psicologos(id),

    CONSTRAINT fk_vinculos_pacientes
        FOREIGN KEY (paciente_id) REFERENCES clientes_pacientes(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_0900_ai_ci;

-- =====================================================
-- 6. AGENDAMENTOS
-- =====================================================

CREATE TABLE agendamentos (
    id INT NOT NULL AUTO_INCREMENT,
    vinculo_id INT NOT NULL,
    inicio DATETIME NOT NULL,
    fim DATETIME NOT NULL,
    status ENUM('pendente','confirmado','realizado','cancelado')
        DEFAULT 'pendente',
    confirmado_em DATETIME DEFAULT NULL,
    observacao_administrativa VARCHAR(500) DEFAULT NULL,
    criado_por_usuario_id INT NOT NULL,
    criado_em TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_agendamentos_vinculo (vinculo_id),
    KEY idx_agendamentos_usuario (criado_por_usuario_id),
    KEY idx_agendamentos_inicio_fim (inicio, fim),
    KEY idx_agendamentos_status (status),

    CONSTRAINT fk_agendamentos_vinculos
        FOREIGN KEY (vinculo_id) REFERENCES vinculos(id),

    CONSTRAINT fk_agendamentos_usuarios
        FOREIGN KEY (criado_por_usuario_id) REFERENCES usuarios(id),

    CONSTRAINT chk_agendamentos_periodo
        CHECK (fim > inicio)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_0900_ai_ci;

-- =====================================================
-- 7. LOGS_ACOES
-- =====================================================

CREATE TABLE logs_acoes (
    id INT NOT NULL AUTO_INCREMENT,
    usuario_id INT DEFAULT NULL,
    acao VARCHAR(100) NOT NULL,
    entidade VARCHAR(100) NOT NULL,
    entidade_id INT DEFAULT NULL,
    detalhes TEXT,
    criado_em TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_logs_usuario (usuario_id),
    KEY idx_logs_criado_em (criado_em),

    CONSTRAINT fk_logs_usuarios
        FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id)
        ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_0900_ai_ci;

-- =====================================================
-- FIM DA ESTRUTURA DO PsiGestão
-- =====================================================
