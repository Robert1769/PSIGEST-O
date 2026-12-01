# Dicionário de Dados — PsiGestão

## 1. Introdução

Este documento apresenta o dicionário de dados do sistema PsiGestão, descrevendo as tabelas, seus campos, tipos de dados e respectivas funções.

O banco de dados utilizado é o MySQL, com o nome `psigestao`.

## 2. Tabela: perfis

Armazena os perfis de acesso disponíveis no sistema.

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| id | INT | PK | Identificador do perfil |
| nome | VARCHAR(50) | UNIQUE | Nome do perfil |
| descricao | VARCHAR(255) | — | Descrição do perfil |
| criado_em | TIMESTAMP | — | Data de criação |

## 3. Tabela: usuarios

Armazena os dados de acesso dos usuários do sistema.

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| id | INT | PK | Identificador do usuário |
| perfil_id | INT | FK | Perfil de acesso do usuário |
| nome | VARCHAR(120) | — | Nome completo |
| email | VARCHAR(150) | UNIQUE | E-mail de acesso |
| senha_hash | VARCHAR(255) | — | Senha armazenada em formato hash |
| status | ENUM | — | Situação da conta: ativo, inativo ou bloqueado |
| criado_em | TIMESTAMP | — | Data de criação |
| atualizado_em | TIMESTAMP | — | Data da última atualização |

## 4. Tabela: psicologos

Armazena informações profissionais dos psicólogos cadastrados.

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| id | INT | PK | Identificador do psicólogo |
| usuario_id | INT | FK, UNIQUE | Usuário associado ao psicólogo |
| crp | VARCHAR(30) | UNIQUE | Registro profissional no CRP |
| area_atuacao | VARCHAR(120) | — | Área de atuação |
| telefone | VARCHAR(25) | — | Telefone de contato |
| criado_em | TIMESTAMP | — | Data de cadastro |

## 5. Tabela: clientes_pacientes

Armazena os dados dos pacientes cadastrados.

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| id | INT | PK | Identificador do paciente |
| nome | VARCHAR(120) | — | Nome completo |
| email | VARCHAR(150) | — | E-mail do paciente |
| telefone | VARCHAR(25) | — | Telefone de contato |
| data_nascimento | DATE | — | Data de nascimento |
| status | ENUM | — | Situação: ativo ou inativo |
| criado_em | TIMESTAMP | — | Data de cadastro |
| atualizado_em | TIMESTAMP | — | Data da última atualização |

## 6. Tabela: vinculos

Relaciona psicólogos aos pacientes, permitindo que um paciente tenha vínculo com mais de um profissional.

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| id | INT | PK | Identificador do vínculo |
| psicologo_id | INT | FK | Identificador do psicólogo |
| paciente_id | INT | FK | Identificador do paciente |
| status | ENUM | — | Situação do vínculo: ativo ou encerrado |
| criado_em | TIMESTAMP | — | Data de criação do vínculo |

## 7. Tabela: agendamentos

Armazena os horários e informações dos atendimentos agendados.

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| id | INT | PK | Identificador do agendamento |
| vinculo_id | INT | FK | Vínculo entre paciente e psicólogo |
| inicio | DATETIME | — | Data e horário de início |
| fim | DATETIME | — | Data e horário de término |
| status | ENUM | — | Situação: pendente, confirmado, realizado ou cancelado |
| confirmado_em | DATETIME | — | Data e horário da confirmação |
| observacao_administrativa | VARCHAR(500) | — | Observações administrativas |
| criado_por_usuario_id | INT | FK | Usuário responsável pela criação |
| criado_em | TIMESTAMP | — | Data de criação |
| atualizado_em | TIMESTAMP | — | Data da última atualização |

## 8. Tabela: logs_acoes

Registra as ações realizadas pelos usuários para fins de auditoria.

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| id | INT | PK | Identificador do registro |
| usuario_id | INT | FK | Usuário responsável pela ação |
| acao | VARCHAR(100) | — | Nome da ação realizada |
| entidade | VARCHAR(100) | — | Entidade afetada pela ação |
| entidade_id | INT | — | Identificador do registro afetado |
| detalhes | TEXT | — | Descrição complementar da ação |
| criado_em | TIMESTAMP | — | Data e horário do registro |

## 9. Relacionamentos entre as tabelas

- `perfis.id` → `usuarios.perfil_id`
- `usuarios.id` → `psicologos.usuario_id`
- `psicologos.id` → `vinculos.psicologo_id`
- `clientes_pacientes.id` → `vinculos.paciente_id`
- `vinculos.id` → `agendamentos.vinculo_id`
- `usuarios.id` → `agendamentos.criado_por_usuario_id`
- `usuarios.id` → `logs_acoes.usuario_id`

## 10. Considerações finais

O banco de dados PsiGestão foi estruturado para organizar os dados de usuários, profissionais, pacientes, vínculos, agendamentos e registros de auditoria.

A estrutura utiliza chaves primárias e estrangeiras para manter a integridade dos relacionamentos e facilitar a organização das informações do sistema.
