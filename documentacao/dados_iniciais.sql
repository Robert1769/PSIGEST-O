
-- =====================================================
-- PsiGestão - Dados iniciais
-- =====================================================

USE psigestao;

-- Cadastro dos perfis padrão do sistema
-- INSERT IGNORE evita duplicar perfis já existentes.

INSERT IGNORE INTO perfis (nome, descricao)
VALUES
(
    'Administrador',
    'Gerencia usuarios e acessos'
),
(
    'Psicologo',
    'Gerencia pacientes vinculados e agendamentos'
);

-- =====================================================
-- FIM DOS DADOS INICIAIS
-- =====================================================
