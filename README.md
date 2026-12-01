# PsiGestão

Sistema web de gerenciamento para profissionais de Psicologia, desenvolvido como projeto acadêmico da disciplina Desenvolvimento Dinâmico, do Centro Universitário Jorge Amado (UNIJORGE).

## Sobre o projeto

O PsiGestão tem como objetivo facilitar a organização da rotina de profissionais de Psicologia, permitindo o gerenciamento de pacientes, psicólogos, vínculos profissionais e agendamentos.

O sistema possui controle de acesso por perfil e registro de ações para acompanhar operações realizadas pelos usuários.

## Funcionalidades

- Autenticação de usuários.
- Controle de acesso por perfil (Administrador e Psicólogo).
- Cadastro e gerenciamento de pacientes.
- Cadastro e gerenciamento de psicólogos.
- Gerenciamento de vínculos entre pacientes e psicólogos.
- Criação e consulta de agendamentos.
- Confirmação manual de agendamentos pelo psicólogo.
- Verificação de conflitos de horários.
- Histórico de ações (auditoria).
- Proteção de rotas por autenticação e autorização.

## Tecnologias utilizadas

### Frontend
- React 19
- TypeScript
- Vite
- CSS

### Backend
- Node.js
- Express 5
- TypeScript
- JWT (autenticação)
- bcrypt (hash de senhas)
- dotenv
- CORS

### Banco de dados
- MySQL
- mysql2

## Estrutura do projeto

```text
PsiGestao/
├── documentacao/
│   ├── DER_PsiGestao.png
│   ├── Dicionario_de_Dados.md
│   ├── estrutura_banco.sql
│   └── dados_iniciais.sql
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.tsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.tsx
│   └── package.json
├── src/
│   ├── Config/
│   │   └── database.ts
│   ├── middlewares/
│   │   └── auth.ts
│   ├── routes/
│   │   ├── agendamentos.ts
│   │   ├── auth.ts
│   │   ├── logs.ts
│   │   ├── pacientes.ts
│   │   ├── psicologos.ts
│   │   └── vinculos.ts
│   ├── utils/
│   │   └── auditoria.ts
│   └── server.ts
├── .env.example
├── iniciar.ps1
├── package.json
└── README.md
```

## Requisitos para execução

- Node.js instalado.
- npm instalado.
- MySQL instalado e em execução.
- Banco de dados configurado.
- Windows PowerShell para utilizar o script `iniciar.ps1`.

## Instalação e configuração

### 1. Acessar a pasta do projeto

```bash
cd PsiGestao
```

### 2. Instalar as dependências do backend

```bash
npm install
```

### 3. Instalar as dependências do frontend

```bash
cd frontend
npm install
cd ..
```

### 4. Configurar o banco de dados

No MySQL Workbench ou em outro cliente MySQL, execute os arquivos SQL disponíveis na pasta `documentacao`, nesta ordem:

1. `estrutura_banco.sql`
2. `dados_iniciais.sql`

O primeiro arquivo cria o banco de dados e suas tabelas. O segundo cadastra os perfis padrão do sistema.

**Atenção:** o script de estrutura foi preparado para criar as tabelas. Não o execute novamente sobre um banco que já contém as tabelas, pois isso pode gerar erros.

### 5. Configurar as variáveis de ambiente

Na pasta principal do projeto, copie o arquivo `.env.example` e crie um arquivo chamado `.env`.

Preencha o `.env` com as configurações do seu ambiente:

```env
PORT=3000

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=sua_senha_do_mysql
DB_NAME=psigestao

JWT_SECRET=uma_chave_secreta_longa
SETUP_SECRET=outra_chave_secreta_longa
```

Substitua os valores de exemplo pelas configurações locais. Não compartilhe o arquivo `.env`, pois ele contém credenciais e chaves secretas.

### 6. Criar o administrador inicial

Com o backend em execução, utilize a rota `POST /api/auth/setup-admin` para cadastrar o primeiro administrador.

Envie um JSON com os campos:

- `nome`: nome do administrador.
- `email`: e-mail de acesso.
- `senha`: senha com pelo menos 12 caracteres.
- `chave`: valor configurado em `SETUP_SECRET` no arquivo `.env`.

Essa rota permite somente a criação do administrador inicial. Depois que ele for cadastrado, o acesso administrativo deverá ser realizado pela tela de login.

## Executando o projeto

### Opção 1: Utilizando o script de inicialização

Na pasta principal do projeto, execute no PowerShell:

```powershell
.\iniciar.ps1
```

O script abre duas janelas do PowerShell: uma para o backend e outra para o frontend.

### Opção 2: Inicialização manual

**Backend**

Na pasta principal do projeto, execute:

```bash
npx tsx src/server.ts
```

A API será executada em:

```text
http://localhost:3000
```

**Frontend**

Em outro terminal, acesse a pasta `frontend`:

```bash
cd frontend
npm run dev
```

O frontend será disponibilizado pelo endereço informado pelo Vite, normalmente:

```text
http://localhost:5173
```

## Compilação do frontend

Dentro da pasta `frontend`, execute:

```bash
npm run build
```

Esse comando verifica e compila a aplicação frontend para produção.

## Segurança

O sistema utiliza:

- Autenticação baseada em JWT.
- Hash de senhas com bcrypt.
- Middlewares de autenticação e autorização.
- Controle de acesso conforme o perfil do usuário.
- Validação de dados nas operações.
- Registro de ações no histórico de auditoria.

As senhas dos usuários não são armazenadas em texto puro.

## Documentação técnica

A pasta `documentacao` contém:

- **DER:** representação gráfica do modelo de dados.
- **Dicionário de dados:** descrição das tabelas e seus campos.
- **Estrutura do banco:** script SQL para criação das tabelas.
- **Dados iniciais:** script SQL para cadastro dos perfis padrão.

## Projeto acadêmico

**Projeto:** PsiGestão  
**Disciplina:** Desenvolvimento Dinâmico  
**Instituição:** Centro Universitário Jorge Amado (UNIJORGE)

**Integrantes:**
- Robert Santos
- Luan Barreto
- Matheus Silva