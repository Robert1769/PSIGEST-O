import { useEffect, useState, type FormEvent } from "react";

import "./App.css";

interface Usuario {

  id: number;

  nome: string;

  email: string;

  perfil: string;

}

interface Paciente {

  id: number;

  nome: string;

  email: string;

  telefone?: string;

  data_nascimento?: string;

  status: string;

}

interface Psicologo {

  id: number;

  nome: string;

  email: string;

  status: string;

  crp: string;

  area_atuacao: string;

  telefone: string;

}

interface Vinculo {

  id: number;

  psicologo_id: number;

  paciente_id: number;

  status: string;

  nome_psicologo: string;

  nome_paciente: string;

}

interface Agendamento {

  id: number;

  inicio: string;

  fim: string;

  status: string;

  nome_paciente: string;

  nome_psicologo: string;

}

interface LogAcao {

  id: number;

  usuario_id: number | null;

  acao: string;

  entidade: string;

  entidade_id: number | null;

  detalhes: string | null;

  criado_em: string;

}

const paginas = [

  { nome: "Visão geral", icone: "◫" },

  { nome: "Agenda", icone: "▦" },

  { nome: "Pacientes", icone: "♙" },

  { nome: "Psicólogos", icone: "♧" },

  { nome: "Vínculos", icone: "⇄" },

  { nome: "Auditoria", icone: "▤" },

];

function App() {

  const [email, setEmail] = useState("");

  const [senha, setSenha] = useState("");

  const [mensagem, setMensagem] = useState("");

  const [carregando, setCarregando] = useState(false);

  const [usuario, setUsuario] = useState<Usuario | null>(null);

  const [pagina, setPagina] = useState("Visão geral");

  const [pacientes, setPacientes] = useState<Paciente[]>([]);

  const [psicologos, setPsicologos] = useState<Psicologo[]>([]);

  const [vinculos, setVinculos] = useState<Vinculo[]>([]);

  const [agendamentos, setAgendamentos] = useState<Agendamento[]>([]);

  const [carregandoDados, setCarregandoDados] = useState(false);

  const [erroDados, setErroDados] = useState("");

  // ESTADOS DA AUDITORIA

  const [logs, setLogs] = useState<LogAcao[]>([]);

  const [carregandoLogs, setCarregandoLogs] = useState(false);

  const [erroLogs, setErroLogs] = useState("");

  // ESTADOS DO CADASTRO DE PACIENTE

  const [mostrarFormulario, setMostrarFormulario] = useState(false);

  const [carregandoCadastro, setCarregandoCadastro] = useState(false);

  const [mensagemCadastro, setMensagemCadastro] = useState("");

  const [tipoMensagemCadastro, setTipoMensagemCadastro] = useState("");

  const [novoPaciente, setNovoPaciente] = useState({

    nome: "",

    email: "",

    telefone: "",

    data_nascimento: "",

  });

  // ESTADOS DO CADASTRO DE PSICÓLOGO
  const [mostrarFormularioPsicologo, setMostrarFormularioPsicologo] =
    useState(false);
  const [carregandoCadastroPsicologo, setCarregandoCadastroPsicologo] =
    useState(false);
  const [mensagemPsicologo, setMensagemPsicologo] = useState("");
  const [tipoMensagemPsicologo, setTipoMensagemPsicologo] = useState("");

  const [novoPsicologo, setNovoPsicologo] = useState({
    nome: "",
    email: "",
    senha: "",
    crp: "",
    area_atuacao: "",
    telefone: "",
  });

  // ESTADOS DA ALTERAÇÃO DE STATUS DO PACIENTE

  const [alterandoStatusPaciente, setAlterandoStatusPaciente] =

    useState<number | null>(null);

  const [buscaPaciente, setBuscaPaciente] = useState("");
  const [filtroStatusPaciente, setFiltroStatusPaciente] = useState("todos");
  const [buscaPsicologo, setBuscaPsicologo] = useState("");
  const [filtroStatusPsicologo, setFiltroStatusPsicologo] = useState("todos");
  const [buscaAgendamento, setBuscaAgendamento] = useState("");
  const [filtroStatusAgendamento, setFiltroStatusAgendamento] = useState("todos");
  const [alterandoPsicologo, setAlterandoPsicologo] = useState<number | null>(null);
  const [alterandoAgendamento, setAlterandoAgendamento] = useState<number | null>(null);

  // ESTADOS DOS VÍNCULOS

  const [novoVinculo, setNovoVinculo] = useState({

    paciente_id: "",

    psicologo_id: "",

  });

  const [carregandoVinculo, setCarregandoVinculo] = useState(false);

  const [encerrandoVinculo, setEncerrandoVinculo] =

    useState<number | null>(null);

  const [mensagemVinculo, setMensagemVinculo] = useState("");

  const [tipoMensagemVinculo, setTipoMensagemVinculo] = useState("");

  // ESTADOS DOS AGENDAMENTOS

  const [mostrarFormularioAgenda, setMostrarFormularioAgenda] =

    useState(false);

  const [carregandoAgendamento, setCarregandoAgendamento] =

    useState(false);

  const [mensagemAgenda, setMensagemAgenda] = useState("");

  const [novoAgendamento, setNovoAgendamento] = useState({

    vinculo_id: "",

    data: "",

    inicio: "",

    fim: "",

    observacao_administrativa: "",

  });

  // ESTADOS DA CONFIRMAÇÃO DE AGENDAMENTO

  const [confirmandoAgendamento, setConfirmandoAgendamento] =

    useState<number | null>(null);

  const [mensagemConfirmacao, setMensagemConfirmacao] = useState("");

  const [tipoMensagemConfirmacao, setTipoMensagemConfirmacao] =

    useState("");

  // LOGIN

  async function entrar(e: FormEvent<HTMLFormElement>) {

    e.preventDefault();

    setMensagem("");

    setCarregando(true);

    try {

      const resposta = await fetch(

        "http://localhost:3000/api/auth/login",

        {

          method: "POST",

          headers: {

            "Content-Type": "application/json",

          },

          body: JSON.stringify({ email, senha }),

        }

      );

      const dados = await resposta.json();

      if (!resposta.ok) {

        throw new Error(dados.mensagem || "Não foi possível entrar.");

      }

      localStorage.setItem("token", dados.token);

      setUsuario(dados.usuario);

      setPagina("Visão geral");

    } catch (erro) {

      setMensagem(

        erro instanceof Error

          ? erro.message

          : "Erro de conexão com o servidor."

      );

    } finally {

      setCarregando(false);

    }

  }

  // CARREGAR DADOS DO SISTEMA

  async function carregarDados() {

    const token = localStorage.getItem("token");

    if (!token) return;

    setCarregandoDados(true);

    setErroDados("");

    try {

      const cabecalho = {

        Authorization: `Bearer ${token}`,

      };

      const respostas = await Promise.all([

        fetch("http://localhost:3000/api/pacientes", {

          headers: cabecalho,

        }),

        fetch("http://localhost:3000/api/psicologos", {

          headers: cabecalho,

        }),

        fetch("http://localhost:3000/api/vinculos", {

          headers: cabecalho,

        }),

        fetch("http://localhost:3000/api/agendamentos", {

          headers: cabecalho,

        }),

      ]);

      if (respostas.some((resposta) => resposta.status === 401)) {

        localStorage.removeItem("token");

        setUsuario(null);

        throw new Error("Sua sessão expirou. Entre novamente.");

      }

      if (respostas.some((resposta) => !resposta.ok)) {

        const erros = respostas

          .map((resposta, index) => ({

            index,

            status: resposta.status,

            ok: resposta.ok,

          }))

          .filter((resposta) => !resposta.ok);

        console.error("Falha ao carregar dados:", erros);

        throw new Error(

          "Não foi possível carregar alguns dados. Verifique sua conexão e tente novamente."

        );

      }

      const [

        dadosPacientes,

        dadosPsicologos,

        dadosVinculos,

        dadosAgenda,

      ] = await Promise.all(

        respostas.map((resposta) => resposta.json())

      );

      setPacientes(dadosPacientes);

      setPsicologos(dadosPsicologos);

      setVinculos(dadosVinculos);

      setAgendamentos(dadosAgenda);

    } catch (erro) {

      setErroDados(

        erro instanceof Error

          ? erro.message

          : "Erro ao conectar com o servidor."

      );

    } finally {

      setCarregandoDados(false);

    }

  }

  // CARREGAR HISTÓRICO DE AUDITORIA

  async function carregarLogs() {

    const token = localStorage.getItem("token");

    if (!token) {

      setErroLogs("Sua sessão expirou. Entre novamente.");

      return;

    }

    setCarregandoLogs(true);

    setErroLogs("");

    try {

      const resposta = await fetch("http://localhost:3000/api/logs", {

        headers: {

          Authorization: `Bearer ${token}`,

        },

      });

      if (resposta.status === 401) {

        localStorage.removeItem("token");

        setUsuario(null);

        throw new Error("Sua sessão expirou. Entre novamente.");

      }

      if (resposta.status === 403) {

        throw new Error(

          "Acesso negado. Somente administradores podem consultar a auditoria."

        );

      }

      const dados = await resposta.json();

      if (!resposta.ok) {

        throw new Error(

          dados.mensagem || "Não foi possível carregar a auditoria."

        );

      }

      setLogs(Array.isArray(dados) ? dados : []);

    } catch (erro) {

      setErroLogs(

        erro instanceof Error

          ? erro.message

          : "Erro ao carregar o histórico de ações."

      );

    } finally {

      setCarregandoLogs(false);

    }

  }

  // CADASTRAR PACIENTE

  async function cadastrarPaciente(e: FormEvent<HTMLFormElement>) {

    e.preventDefault();

    setMensagemCadastro("");

    setTipoMensagemCadastro("");

    const token = localStorage.getItem("token");

    if (!token) {

      setMensagemCadastro("Sua sessão expirou. Entre novamente.");

      setTipoMensagemCadastro("erro");

      return;

    }

    setCarregandoCadastro(true);

    try {

      const resposta = await fetch("http://localhost:3000/api/pacientes", {

        method: "POST",

        headers: {

          "Content-Type": "application/json",

          Authorization: `Bearer ${token}`,

        },

        body: JSON.stringify(novoPaciente),

      });

      const dados = await resposta.json();

      if (!resposta.ok) {

        throw new Error(dados.mensagem || "Não foi possível cadastrar.");

      }

      setMensagemCadastro("Paciente cadastrado com sucesso!");

      setTipoMensagemCadastro("sucesso");

      setNovoPaciente({

        nome: "",

        email: "",

        telefone: "",

        data_nascimento: "",

      });

      setMostrarFormulario(false);

      await carregarDados();

    } catch (erro) {

      setMensagemCadastro(

        erro instanceof Error

          ? erro.message

          : "Erro ao cadastrar paciente."

      );

      setTipoMensagemCadastro("erro");

    } finally {

      setCarregandoCadastro(false);

    }

  }

  // CADASTRAR PSICÓLOGO
  async function cadastrarPsicologo(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setMensagemPsicologo("");
    setTipoMensagemPsicologo("");

    const token = localStorage.getItem("token");

    if (!token) {
      setMensagemPsicologo("Sua sessão expirou. Entre novamente.");
      setTipoMensagemPsicologo("erro");
      return;
    }

    if (novoPsicologo.senha.length < 12) {
      setMensagemPsicologo("A senha deve ter pelo menos 12 caracteres.");
      setTipoMensagemPsicologo("erro");
      return;
    }

    setCarregandoCadastroPsicologo(true);

    try {
      const resposta = await fetch("http://localhost:3000/api/psicologos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...novoPsicologo,
          nome: novoPsicologo.nome.trim(),
          email: novoPsicologo.email.trim().toLowerCase(),
          crp: novoPsicologo.crp.trim(),
          area_atuacao: novoPsicologo.area_atuacao.trim(),
          telefone: novoPsicologo.telefone.trim(),
        }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(
          dados.mensagem || "Não foi possível cadastrar o psicólogo."
        );
      }

      setMensagemPsicologo(
        dados.mensagem || "Psicólogo cadastrado com sucesso!"
      );
      setTipoMensagemPsicologo("sucesso");

      setNovoPsicologo({
        nome: "",
        email: "",
        senha: "",
        crp: "",
        area_atuacao: "",
        telefone: "",
      });

      setMostrarFormularioPsicologo(false);
      await carregarDados();
    } catch (erro) {
      setMensagemPsicologo(
        erro instanceof Error
          ? erro.message
          : "Erro ao cadastrar psicólogo."
      );
      setTipoMensagemPsicologo("erro");
    } finally {
      setCarregandoCadastroPsicologo(false);
    }
  }

  // DESATIVAR OU REATIVAR PACIENTE

  async function alterarStatusPaciente(paciente: Paciente) {

    const token = localStorage.getItem("token");

    if (!token) {

      setMensagemCadastro("Sua sessão expirou. Entre novamente.");

      setTipoMensagemCadastro("erro");

      return;

    }

    const estaAtivo = paciente.status.toLowerCase() === "ativo";

    const acao = estaAtivo ? "desativar" : "reativar";

    const confirmou = window.confirm(

      `Deseja realmente ${acao} o paciente ${paciente.nome}?`

    );

    if (!confirmou) return;

    setMensagemCadastro("");

    setTipoMensagemCadastro("");

    setAlterandoStatusPaciente(paciente.id);

    try {

      const rota = estaAtivo

        ? `http://localhost:3000/api/pacientes/${paciente.id}/status`

        : `http://localhost:3000/api/pacientes/${paciente.id}/reativar`;

      const resposta = await fetch(rota, {

        method: "PATCH",

        headers: {

          Authorization: `Bearer ${token}`,

        },

      });

      const dados = await resposta.json();

      if (!resposta.ok) {

        throw new Error(

          dados.mensagem || `Não foi possível ${acao} o paciente.`

        );

      }

      setMensagemCadastro(

        dados.mensagem ||

          `Paciente ${estaAtivo ? "desativado" : "reativado"} com sucesso!`

      );

      setTipoMensagemCadastro("sucesso");

      await carregarDados();

    } catch (erro) {

      setMensagemCadastro(

        erro instanceof Error

          ? erro.message

          : `Erro ao ${acao} paciente.`

      );

      setTipoMensagemCadastro("erro");

    } finally {

      setAlterandoStatusPaciente(null);

    }

  }

  // EDITAR PACIENTE
  async function editarPaciente(paciente: Paciente) {
    const nome = window.prompt("Nome completo:", paciente.nome);
    if (nome === null) return;
    const email = window.prompt("E-mail:", paciente.email || "");
    if (email === null) return;
    const telefone = window.prompt("Telefone:", paciente.telefone || "");
    if (telefone === null) return;
    const data_nascimento = window.prompt(
      "Data de nascimento (AAAA-MM-DD):",
      paciente.data_nascimento ? paciente.data_nascimento.slice(0, 10) : ""
    );
    if (data_nascimento === null) return;
    const token = localStorage.getItem("token");
    if (!token) return;
    setAlterandoStatusPaciente(paciente.id);
    try {
      const resposta = await fetch(`http://localhost:3000/api/pacientes/${paciente.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ nome: nome.trim(), email: email.trim(), telefone: telefone.trim(), data_nascimento: data_nascimento || null, status: paciente.status }),
      });
      const dados = await resposta.json();
      if (!resposta.ok) throw new Error(dados.mensagem || "Não foi possível atualizar o paciente.");
      setMensagemCadastro(dados.mensagem || "Paciente atualizado com sucesso!");
      setTipoMensagemCadastro("sucesso");
      await carregarDados();
    } catch (erro) {
      setMensagemCadastro(erro instanceof Error ? erro.message : "Erro ao editar paciente.");
      setTipoMensagemCadastro("erro");
    } finally { setAlterandoStatusPaciente(null); }
  }

  // BLOQUEAR OU DESBLOQUEAR PACIENTE
  async function alternarBloqueioPaciente(paciente: Paciente) {
    const bloqueado = paciente.status.toLowerCase() === "bloqueado";
    const acao = bloqueado ? "desbloquear" : "bloquear";
    if (!window.confirm(`Deseja realmente ${acao} o paciente ${paciente.nome}?`)) return;
    const token = localStorage.getItem("token");
    if (!token) return;
    setAlterandoStatusPaciente(paciente.id);
    try {
      const resposta = await fetch(`http://localhost:3000/api/pacientes/${paciente.id}/${bloqueado ? "desbloquear" : "bloquear"}`, {
        method: "PATCH", headers: { Authorization: `Bearer ${token}` },
      });
      const dados = await resposta.json();
      if (!resposta.ok) throw new Error(dados.mensagem || `Não foi possível ${acao} o paciente.`);
      setMensagemCadastro(dados.mensagem || `Paciente ${acao} com sucesso!`);
      setTipoMensagemCadastro("sucesso");
      await carregarDados();
    } catch (erro) {
      setMensagemCadastro(erro instanceof Error ? erro.message : `Erro ao ${acao} paciente.`);
      setTipoMensagemCadastro("erro");
    } finally { setAlterandoStatusPaciente(null); }
  }

  // EDITAR PSICÓLOGO
  async function editarPsicologo(psicologo: Psicologo) {
    const nome = window.prompt("Nome completo:", psicologo.nome);
    if (nome === null) return;
    const email = window.prompt("E-mail:", psicologo.email || "");
    if (email === null) return;
    const crp = window.prompt("CRP:", psicologo.crp || "");
    if (crp === null) return;
    const area_atuacao = window.prompt("Área de atuação:", psicologo.area_atuacao || "");
    if (area_atuacao === null) return;
    const telefone = window.prompt("Telefone:", psicologo.telefone || "");
    if (telefone === null) return;
    const token = localStorage.getItem("token");
    if (!token) return;
    setAlterandoPsicologo(psicologo.id);
    try {
      const resposta = await fetch(`http://localhost:3000/api/psicologos/${psicologo.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ nome: nome.trim(), email: email.trim(), crp: crp.trim(), area_atuacao: area_atuacao.trim(), telefone: telefone.trim() }),
      });
      const dados = await resposta.json();
      if (!resposta.ok) throw new Error(dados.mensagem || "Não foi possível atualizar o psicólogo.");
      setMensagemPsicologo(dados.mensagem || "Psicólogo atualizado com sucesso!");
      setTipoMensagemPsicologo("sucesso");
      await carregarDados();
    } catch (erro) {
      setMensagemPsicologo(erro instanceof Error ? erro.message : "Erro ao editar psicólogo.");
      setTipoMensagemPsicologo("erro");
    } finally { setAlterandoPsicologo(null); }
  }

  // ATIVAR OU DESATIVAR PSICÓLOGO
  async function alterarStatusPsicologo(psicologo: Psicologo) {
    const ativo = psicologo.status.toLowerCase() === "ativo";
    const status = ativo ? "inativo" : "ativo";
    if (!window.confirm(`Deseja realmente ${ativo ? "desativar" : "reativar"} ${psicologo.nome}?`)) return;
    const token = localStorage.getItem("token");
    if (!token) return;
    setAlterandoPsicologo(psicologo.id);
    try {
      const resposta = await fetch(`http://localhost:3000/api/psicologos/${psicologo.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status }),
      });
      const dados = await resposta.json();
      if (!resposta.ok) throw new Error(dados.mensagem || "Não foi possível alterar o status do psicólogo.");
      setMensagemPsicologo(dados.mensagem || `Psicólogo ${status === "ativo" ? "reativado" : "desativado"} com sucesso!`);
      setTipoMensagemPsicologo("sucesso");
      await carregarDados();
    } catch (erro) {
      setMensagemPsicologo(erro instanceof Error ? erro.message : "Erro ao alterar status do psicólogo.");
      setTipoMensagemPsicologo("erro");
    } finally { setAlterandoPsicologo(null); }
  }

  // CADASTRAR VÍNCULO

  async function cadastrarVinculo(e: FormEvent<HTMLFormElement>) {

    e.preventDefault();

    setMensagemVinculo("");

    setTipoMensagemVinculo("");

    const token = localStorage.getItem("token");

    if (!token) {

      setMensagemVinculo("Sua sessão expirou. Entre novamente.");

      setTipoMensagemVinculo("erro");

      return;

    }

    if (!novoVinculo.paciente_id || !novoVinculo.psicologo_id) {

      setMensagemVinculo("Selecione um paciente e um psicólogo.");

      setTipoMensagemVinculo("erro");

      return;

    }

    setCarregandoVinculo(true);

    try {

      const resposta = await fetch("http://localhost:3000/api/vinculos", {

        method: "POST",

        headers: {

          "Content-Type": "application/json",

          Authorization: `Bearer ${token}`,

        },

        body: JSON.stringify({

          paciente_id: Number(novoVinculo.paciente_id),

          psicologo_id: Number(novoVinculo.psicologo_id),

        }),

      });

      const dados = await resposta.json();

      if (!resposta.ok) {

        throw new Error(

          dados.mensagem || "Não foi possível criar o vínculo."

        );

      }

      setMensagemVinculo(

        dados.mensagem || "Vínculo criado com sucesso!"

      );

      setTipoMensagemVinculo("sucesso");

      setNovoVinculo({

        paciente_id: "",

        psicologo_id: "",

      });

      await carregarDados();

    } catch (erro) {

      setMensagemVinculo(

        erro instanceof Error

          ? erro.message

          : "Erro ao cadastrar vínculo."

      );

      setTipoMensagemVinculo("erro");

    } finally {

      setCarregandoVinculo(false);

    }

  }

  // ENCERRAR, REATIVAR OU EXCLUIR VÍNCULO

  async function alterarVinculo(

    vinculo: Vinculo,

    acao: "encerrar" | "reativar" | "excluir"

  ) {

    const token = localStorage.getItem("token");

    if (!token) {

      setMensagemVinculo("Sua sessão expirou. Entre novamente.");

      setTipoMensagemVinculo("erro");

      return;

    }

    const mensagens = {

      encerrar: `Deseja realmente encerrar o vínculo entre ${vinculo.nome_paciente} e ${vinculo.nome_psicologo}?`,

      reativar: `Deseja realmente reativar o vínculo entre ${vinculo.nome_paciente} e ${vinculo.nome_psicologo}?`,

      excluir: `Deseja excluir o vínculo entre ${vinculo.nome_paciente} e ${vinculo.nome_psicologo}? O registro será preservado no histórico.`,

    };

    if (!window.confirm(mensagens[acao])) return;

    setEncerrandoVinculo(vinculo.id);

    setMensagemVinculo("");

    setTipoMensagemVinculo("");

    try {

      const resposta = await fetch(

        `http://localhost:3000/api/vinculos/${vinculo.id}/${acao}`,

        {

          method: "PATCH",

          headers: {

            Authorization: `Bearer ${token}`,

          },

        }

      );

      const dados = await resposta.json();

      if (!resposta.ok) {

        throw new Error(

          dados.mensagem || "Não foi possível atualizar o vínculo."

        );

      }

      setMensagemVinculo(

        dados.mensagem || "Vínculo atualizado com sucesso!"

      );

      setTipoMensagemVinculo("sucesso");

      await carregarDados();

    } catch (erro) {

      setMensagemVinculo(

        erro instanceof Error

          ? erro.message

          : "Erro ao atualizar vínculo."

      );

      setTipoMensagemVinculo("erro");

    } finally {

      setEncerrandoVinculo(null);

    }

  }

  async function encerrarVinculo(vinculo: Vinculo) {

    await alterarVinculo(vinculo, "encerrar");

  }

  async function reativarVinculo(vinculo: Vinculo) {

    await alterarVinculo(vinculo, "reativar");

  }

  async function excluirVinculo(vinculo: Vinculo) {

    await alterarVinculo(vinculo, "excluir");

  }

  // CADASTRAR AGENDAMENTO

  async function cadastrarAgendamento(e: FormEvent<HTMLFormElement>) {

    e.preventDefault();

    setMensagemAgenda("");

    const token = localStorage.getItem("token");

    if (!token) {

      setMensagemAgenda("Sua sessão expirou. Entre novamente.");

      return;

    }

    if (

      !novoAgendamento.vinculo_id ||

      !novoAgendamento.data ||

      !novoAgendamento.inicio ||

      !novoAgendamento.fim

    ) {

      setMensagemAgenda("Preencha todos os campos obrigatórios.");

      return;

    }

    if (novoAgendamento.fim <= novoAgendamento.inicio) {

      setMensagemAgenda(

        "O horário de término deve ser posterior ao horário de início."

      );

      return;

    }

    setCarregandoAgendamento(true);

    try {

      const resposta = await fetch(

        "http://localhost:3000/api/agendamentos",

        {

          method: "POST",

          headers: {

            "Content-Type": "application/json",

            Authorization: `Bearer ${token}`,

          },

          body: JSON.stringify({

            vinculo_id: Number(novoAgendamento.vinculo_id),

            inicio: `${novoAgendamento.data}T${novoAgendamento.inicio}:00`,

            fim: `${novoAgendamento.data}T${novoAgendamento.fim}:00`,

            observacao_administrativa:

              novoAgendamento.observacao_administrativa,

          }),

        }

      );

      const dados = await resposta.json();

      if (!resposta.ok) {

        throw new Error(

          dados.mensagem || "Não foi possível criar o agendamento."

        );

      }

      setMensagemAgenda("Agendamento criado com sucesso!");

      setNovoAgendamento({

        vinculo_id: "",

        data: "",

        inicio: "",

        fim: "",

        observacao_administrativa: "",

      });

      setMostrarFormularioAgenda(false);

      await carregarDados();

    } catch (erro) {

      setMensagemAgenda(

        erro instanceof Error

          ? erro.message

          : "Erro ao criar agendamento."

      );

    } finally {

      setCarregandoAgendamento(false);

    }

  }

  // CONFIRMAR AGENDAMENTO

  async function confirmarAgendamento(id: number) {

    const token = localStorage.getItem("token");

    if (!token) {

      setMensagemConfirmacao("Sua sessão expirou. Entre novamente.");

      setTipoMensagemConfirmacao("erro");

      return;

    }

    setConfirmandoAgendamento(id);

    setMensagemConfirmacao("");

    setTipoMensagemConfirmacao("");

    try {

      const resposta = await fetch(

        `http://localhost:3000/api/agendamentos/${id}/confirmar`,

        {

          method: "PATCH",

          headers: {

            Authorization: `Bearer ${token}`,

          },

        }

      );

      const dados = await resposta.json();

      if (!resposta.ok) {

        throw new Error(

          dados.mensagem || "Não foi possível confirmar o agendamento."

        );

      }

      setMensagemConfirmacao(

        dados.mensagem || "Agendamento confirmado com sucesso!"

      );

      setTipoMensagemConfirmacao("sucesso");

      await carregarDados();

    } catch (erro) {

      setMensagemConfirmacao(

        erro instanceof Error

          ? erro.message

          : "Erro ao confirmar agendamento."

      );

      setTipoMensagemConfirmacao("erro");

    } finally {

      setConfirmandoAgendamento(null);

    }

  }

  // REALIZAR OU CANCELAR AGENDAMENTO
  async function alterarStatusAgendamento(id: number, acao: "realizar" | "cancelar") {
    const token = localStorage.getItem("token");
    if (!token) {
      setMensagemConfirmacao("Sua sessão expirou. Entre novamente.");
      setTipoMensagemConfirmacao("erro");
      return;
    }
    const texto = acao === "realizar" ? "marcar este atendimento como realizado" : "cancelar este atendimento";
    if (!window.confirm(`Deseja ${texto}?`)) return;
    setAlterandoAgendamento(id);
    setMensagemConfirmacao("");
    setTipoMensagemConfirmacao("");
    try {
      const resposta = await fetch(`http://localhost:3000/api/agendamentos/${id}/${acao}`, {
        method: "PATCH", headers: { Authorization: `Bearer ${token}` },
      });
      const dados = await resposta.json();
      if (!resposta.ok) throw new Error(dados.mensagem || "Não foi possível atualizar o agendamento.");
      setMensagemConfirmacao(dados.mensagem || `Agendamento ${acao === "realizar" ? "marcado como realizado" : "cancelado"} com sucesso!`);
      setTipoMensagemConfirmacao("sucesso");
      await carregarDados();
    } catch (erro) {
      setMensagemConfirmacao(erro instanceof Error ? erro.message : "Erro ao atualizar agendamento.");
      setTipoMensagemConfirmacao("erro");
    } finally { setAlterandoAgendamento(null); }
  }

  // CARREGAR DADOS APÓS LOGIN

  useEffect(() => {

    if (usuario) {

      carregarDados();

    }

  }, [usuario]);

  // CARREGAR AUDITORIA AO ABRIR A PÁGINA

  useEffect(() => {

    if (usuario?.perfil === "Administrador" && pagina === "Auditoria") {

      carregarLogs();

    }

  }, [pagina, usuario]);

  // SAIR DO SISTEMA

  function sair() {

    localStorage.removeItem("token");

    setUsuario(null);

    setEmail("");

    setSenha("");

    setMensagem("");

    setPacientes([]);

    setPsicologos([]);

    setVinculos([]);

    setAgendamentos([]);

    setLogs([]);

    setMensagemConfirmacao("");

    setTipoMensagemConfirmacao("");

    setMensagemVinculo("");

    setTipoMensagemVinculo("");

    setMensagemCadastro("");

    setTipoMensagemCadastro("");

    setErroDados("");

    setErroLogs("");

    setPagina("Visão geral");

  }

  // FORMATAR DATA

  function formatarData(data: string) {

    return new Date(data).toLocaleDateString("pt-BR");

  }

  // FORMATAR HORA

  function formatarHora(data: string) {

    return new Date(data).toLocaleTimeString("pt-BR", {

      hour: "2-digit",

      minute: "2-digit",

    });

  }

  // FORMATAR DATA E HORA DA AUDITORIA

  function formatarDataHora(data: string) {

    const dataConvertida = new Date(data);

    if (Number.isNaN(dataConvertida.getTime())) {

      return data;

    }

    return dataConvertida.toLocaleString("pt-BR");

  }

  // FORMATAR NOME DA AÇÃO

  function formatarAcao(acao: string) {

    return acao.replace(/\_/g, " ");

  }

  // MOSTRAR AUDITORIA SOMENTE PARA ADMINISTRADOR

  const paginasVisiveis = paginas.filter(

    (item) =>

      item.nome !== "Auditoria" ||

      usuario?.perfil === "Administrador"

  );

  const proximosAgendamentos = agendamentos

    .filter((agendamento) => {

      const horario = new Date(agendamento.inicio);

      const status = agendamento.status.toLowerCase();

      return (

        horario >= new Date() &&

        status !== "cancelado" &&

        status !== "cancelada"

      );

    })

    .sort(

      (a, b) =>

        new Date(a.inicio).getTime() -

        new Date(b.inicio).getTime()

    )

    .slice(0, 5);

  const vinculosAtivos = vinculos.filter(

    (vinculo) => vinculo.status.toLowerCase() === "ativo"

  ).length;

  const pacientesFiltrados = pacientes.filter((paciente) => {
    const termo = buscaPaciente.toLowerCase().trim();
    const correspondeBusca = !termo || paciente.nome.toLowerCase().includes(termo) || (paciente.email || "").toLowerCase().includes(termo) || (paciente.telefone || "").includes(termo);
    const correspondeStatus = filtroStatusPaciente === "todos" || paciente.status.toLowerCase() === filtroStatusPaciente;
    return correspondeBusca && correspondeStatus;
  });

  const psicologosFiltrados = psicologos.filter((psicologo) => {
    const termo = buscaPsicologo.toLowerCase().trim();
    const correspondeBusca = !termo || psicologo.nome.toLowerCase().includes(termo) || (psicologo.email || "").toLowerCase().includes(termo) || (psicologo.crp || "").toLowerCase().includes(termo);
    const correspondeStatus = filtroStatusPsicologo === "todos" || psicologo.status.toLowerCase() === filtroStatusPsicologo;
    return correspondeBusca && correspondeStatus;
  });

  const agendamentosFiltrados = agendamentos.filter((agendamento) => {
    const termo = buscaAgendamento.toLowerCase().trim();
    const correspondeBusca = !termo || agendamento.nome_paciente.toLowerCase().includes(termo) || agendamento.nome_psicologo.toLowerCase().includes(termo);
    const correspondeStatus = filtroStatusAgendamento === "todos" || agendamento.status.toLowerCase() === filtroStatusAgendamento;
    return correspondeBusca && correspondeStatus;
  });

  // TELA DE LOGIN

  if (!usuario) {

    return (

      <main className="login-container">

        <section className="login-card">

          <div className="logo">P</div>

          <h1>PsiGestão</h1>

          <p className="subtitulo">

            Gestão inteligente para profissionais da psicologia

          </p>

          <h2>Bem-vindo(a)!</h2>

          <p className="descricao">

            Acesse sua conta para continuar.

          </p>

          <form onSubmit={entrar}>

            <label>E-mail</label>

            <input

              type="email"

              placeholder="Digite seu e-mail"

              value={email}

              onChange={(e) => setEmail(e.target.value)}

              required

            />

            <label>Senha</label>

            <input

              type="password"

              placeholder="Digite sua senha"

              value={senha}

              onChange={(e) => setSenha(e.target.value)}

              required

            />

            {mensagem && (

              <p className="mensagem-erro">{mensagem}</p>

            )}

            <button type="submit" disabled={carregando}>

              {carregando ? "Entrando..." : "Entrar"}

            </button>

          </form>

          <footer>

            © 2026 PsiGestão. Todos os direitos reservados.

          </footer>

        </section>

      </main>

    );

  }

  // PAINEL PRINCIPAL

  return (

    <main className="dashboard">

      <aside className="sidebar">

        <div className="marca">

          <div className="logo">P</div>

          <div>

            <h2>PsiGestão</h2>

            <span>Gestão profissional</span>

          </div>

        </div>

        <p className="menu-titulo">MENU PRINCIPAL</p>

        <nav>

          {paginasVisiveis.map((item) => (

            <button

              key={item.nome}

              className={`menu-item ${

                pagina === item.nome ? "ativo" : ""

              }`}

              onClick={() => setPagina(item.nome)}

            >

              <span className="menu-icone">{item.icone}</span>

              {item.nome}

            </button>

          ))}

        </nav>

        <div className="sidebar-rodape">

          <div className="avatar">

            {usuario.nome.charAt(0).toUpperCase()}

          </div>

          <div className="usuario-info">

            <strong>{usuario.nome}</strong>

            <span>{usuario.perfil}</span>

          </div>

          <button className="sair" onClick={sair} title="Sair">

            ↪

          </button>

        </div>

      </aside>

      <section className="conteudo">

        <header className="topbar">

          <div>

            <span className="topbar-legenda">

              ESPAÇO ADMINISTRATIVO

            </span>

            <h1>{pagina}</h1>

          </div>

          <div className="topbar-direita">

            <span className="status-sistema">

              <span className="status-ponto"></span>

              Sistema ativo

            </span>

            <div className="avatar avatar-topo">

              {usuario.nome.charAt(0).toUpperCase()}

            </div>

          </div>

        </header>

        {/* VISÃO GERAL */}

        {pagina === "Visão geral" ? (

          <>

            <section className="boas-vindas">

              <div>

                <span className="boas-tag">PAINEL DE CONTROLE</span>

                <h2>

                  Olá, {usuario.nome.split(" ")[0]}! 👋

                </h2>

                <p>

                  Bem-vindo ao PsiGestão. Aqui você acompanha

                  a gestão do seu ambiente profissional.

                </p>

              </div>

              <div className="boas-ilustracao">✦</div>

            </section>

            <div className="secao-cabecalho">

              <div>

                <h2>Resumo do sistema</h2>

                <p>Indicadores gerais da plataforma</p>

              </div>

              <span className="periodo">Dados atualizados</span>

            </div>

            {erroDados && (

              <div className="mensagem-erro">

                {erroDados}

                <button onClick={carregarDados}>Tentar novamente</button>

              </div>

            )}

            <section className="indicadores">

              <article className="indicador">

                <div className="indicador-topo">

                  <span>Pacientes</span>

                  <span className="indicador-icone azul">♙</span>

                </div>

                <strong>

                  {carregandoDados ? "..." : pacientes.length}

                </strong>

                <small>Cadastros no sistema</small>

              </article>

              <article className="indicador">

                <div className="indicador-topo">

                  <span>Psicólogos</span>

                  <span className="indicador-icone roxo">♧</span>

                </div>

                <strong>

                  {carregandoDados ? "..." : psicologos.length}

                </strong>

                <small>Profissionais cadastrados</small>

              </article>

              <article className="indicador">

                <div className="indicador-topo">

                  <span>Agendamentos</span>

                  <span className="indicador-icone verde">▦</span>

                </div>

                <strong>

                  {carregandoDados ? "..." : agendamentos.length}

                </strong>

                <small>Registros na agenda</small>

              </article>

              <article className="indicador">

                <div className="indicador-topo">

                  <span>Vínculos ativos</span>

                  <span className="indicador-icone laranja">⇄</span>

                </div>

                <strong>

                  {carregandoDados ? "..." : vinculosAtivos}

                </strong>

                <small>Relações profissionais</small>

              </article>

            </section>

            <section className="painel-inferior">

              <article className="painel-card">

                <div className="painel-card-titulo">

                  <div>

                    <h3>Agenda de atendimentos</h3>

                    <p>Próximos compromissos registrados</p>

                  </div>

                  <span className="mini-icone">▦</span>

                </div>

                {carregandoDados ? (

                  <div className="estado-vazio">

                    <strong>Carregando agenda...</strong>

                  </div>

                ) : proximosAgendamentos.length > 0 ? (

                  <div className="lista-agendamentos">

                    {proximosAgendamentos.map((agendamento) => (

                      <div

                        className="agendamento-item"

                        key={agendamento.id}

                      >

                        <div className="agendamento-horario">

                          <strong>

                            {formatarHora(agendamento.inicio)}

                          </strong>

                          <span>

                            {formatarData(agendamento.inicio)}

                          </span>

                        </div>

                        <div className="agendamento-info">

                          <strong>{agendamento.nome_paciente}</strong>

                          <span>{agendamento.nome_psicologo}</span>

                        </div>

                        <span className="agendamento-status">

                          {agendamento.status}

                        </span>

                      </div>

                    ))}

                  </div>

                ) : (

                  <div className="estado-vazio">

                    <span>✧</span>

                    <strong>Nenhum próximo atendimento</strong>

                    <p>

                      Quando houver novos agendamentos,

                      eles aparecerão nesta área.

                    </p>

                    <button onClick={() => setPagina("Agenda")}>

                      Acessar agenda

                    </button>

                  </div>

                )}

              </article>

              <article className="painel-card acesso-card">

                <h3>Acessos rápidos</h3>

                <p>Encontre as principais áreas do sistema.</p>

                {paginas.slice(1, 5).map((item) => (

                  <button

                    className="acesso-item"

                    key={item.nome}

                    onClick={() => setPagina(item.nome)}

                  >

                    <span>{item.icone}</span>

                    {item.nome}

                    <span className="seta">›</span>

                  </button>

                ))}

              </article>

            </section>

          </>

        ) : pagina === "Pacientes" ? (

          /* PACIENTES */

          <section className="painel-card tabela-pacientes">

            <div className="painel-card-titulo">

              <div>

                <h3>Pacientes cadastrados</h3>

                <p>

                  Gerencie os registros dos pacientes do sistema.

                </p>

              </div>

              <div className="acoes-pacientes">

                <button

                  className="botao-atualizar"

                  onClick={carregarDados}

                  disabled={carregandoDados}

                >

                  <span

                    className={

                      carregandoDados

                        ? "icone-atualizar girando"

                        : "icone-atualizar"

                    }

                  >

                    ↻

                  </span>

                  {carregandoDados ? "Atualizando..." : "Atualizar lista"}

                </button>

                {usuario.perfil === "Administrador" && (

                  <button

                    className="botao-novo-paciente"

                    onClick={() => {

                      setMostrarFormulario(!mostrarFormulario);

                      setMensagemCadastro("");

                      setTipoMensagemCadastro("");

                    }}

                  >

                    {mostrarFormulario

                      ? "Fechar formulário"

                      : "+ Novo paciente"}

                  </button>

                )}

              </div>

            </div>

            {mensagemCadastro && (

              <p className={`mensagem-cadastro ${tipoMensagemCadastro}`}>

                {mensagemCadastro}

              </p>

            )}

            {mostrarFormulario &&

              usuario.perfil === "Administrador" && (

                <form

                  className="formulario-paciente"

                  onSubmit={cadastrarPaciente}

                >

                  <div className="formulario-cabecalho">

                    <div>

                      <h3>Novo paciente</h3>

                      <p>Preencha os dados para realizar o cadastro.</p>

                    </div>

                    <span>♙</span>

                  </div>

                  <div className="campos-paciente">

                    <div className="campo-paciente campo-completo">

                      <label htmlFor="nomePaciente">

                        Nome completo *

                      </label>

                      <input

                        id="nomePaciente"

                        type="text"

                        placeholder="Digite o nome do paciente"

                        value={novoPaciente.nome}

                        onChange={(e) =>

                          setNovoPaciente({

                            ...novoPaciente,

                            nome: e.target.value,

                          })

                        }

                        required

                      />

                    </div>

                    <div className="campo-paciente">

                      <label htmlFor="emailPaciente">E-mail</label>

                      <input

                        id="emailPaciente"

                        type="email"

                        placeholder="exemplo@email.com"

                        value={novoPaciente.email}

                        onChange={(e) =>

                          setNovoPaciente({

                            ...novoPaciente,

                            email: e.target.value,

                          })

                        }

                      />

                    </div>

                    <div className="campo-paciente">

                      <label htmlFor="telefonePaciente">Telefone</label>

                      <input

                        id="telefonePaciente"

                        type="tel"

                        placeholder="(00) 00000-0000"

                        value={novoPaciente.telefone}

                        onChange={(e) =>

                          setNovoPaciente({

                            ...novoPaciente,

                            telefone: e.target.value,

                          })

                        }

                      />

                    </div>

                    <div className="campo-paciente">

                      <label htmlFor="nascimentoPaciente">

                        Data de nascimento

                      </label>

                      <input

                        id="nascimentoPaciente"

                        type="date"

                        value={novoPaciente.data_nascimento}

                        onChange={(e) =>

                          setNovoPaciente({

                            ...novoPaciente,

                            data_nascimento: e.target.value,

                          })

                        }

                      />

                    </div>

                  </div>

                  <div className="formulario-acoes">

                    <button

                      type="button"

                      className="botao-cancelar"

                      onClick={() => setMostrarFormulario(false)}

                      disabled={carregandoCadastro}

                    >

                      Cancelar

                    </button>

                    <button

                      type="submit"

                      className="botao-salvar-paciente"

                      disabled={carregandoCadastro}

                    >

                      {carregandoCadastro

                        ? "Salvando..."

                        : "Salvar paciente"}

                    </button>

                  </div>

                </form>

              )}

            <div className="filtros-listagem">
              <input aria-label="Buscar paciente" placeholder="Buscar por nome, e-mail ou telefone..." value={buscaPaciente} onChange={(e) => setBuscaPaciente(e.target.value)} />
              <select aria-label="Filtrar pacientes por situação" value={filtroStatusPaciente} onChange={(e) => setFiltroStatusPaciente(e.target.value)}>
                <option value="todos">Todas as situações</option><option value="ativo">Ativos</option><option value="inativo">Inativos</option><option value="bloqueado">Bloqueados</option>
              </select>
            </div>

            {erroDados && (

              <p className="mensagem-erro">{erroDados}</p>

            )}

            {carregandoDados ? (

              <p>Carregando pacientes...</p>

            ) : pacientesFiltrados.length === 0 ? (

              <div className="estado-vazio">

                <span>♙</span>

                <strong>Nenhum paciente cadastrado</strong>

                <p>

                  {usuario.perfil === "Administrador"

                    ? "Clique em Novo paciente para adicionar o primeiro cadastro."

                    : "Os pacientes vinculados aparecerão nesta área."}

                </p>

              </div>

            ) : (

              <div className="tabela-responsiva">

                <table>

                  <thead>

                    <tr>

                      <th>Paciente</th>

                      <th>E-mail</th>

                      <th>Situação</th>

                      {usuario.perfil === "Administrador" && (

                        <th>Ações</th>

                      )}

                    </tr>

                  </thead>

                  <tbody>

                    {pacientesFiltrados.map((paciente) => {

                      const ativo =

                        paciente.status.toLowerCase() === "ativo";

                      return (

                        <tr key={paciente.id}>

                          <td>

                            <strong>{paciente.nome}</strong>

                          </td>

                          <td>

                            {paciente.email || "Não informado"}

                          </td>

                          <td>
                            <span className={`status-paciente status-${paciente.status.toLowerCase()}`}>
                              {paciente.status}
                            </span>
                          </td>

                          {usuario.perfil === "Administrador" && (

                            <td>
                              <div className="acoes-pacientes-linha">
                                <button type="button" className="botao-editar" onClick={() => editarPaciente(paciente)} disabled={alterandoStatusPaciente === paciente.id}>Editar</button>
                                {paciente.status.toLowerCase() === "bloqueado" ? (
                                  <button type="button" className="botao-reativar-paciente" onClick={() => alternarBloqueioPaciente(paciente)} disabled={alterandoStatusPaciente === paciente.id}>Desbloquear</button>
                                ) : (
                                  <button type="button" className="botao-bloquear" onClick={() => alternarBloqueioPaciente(paciente)} disabled={alterandoStatusPaciente === paciente.id}>Bloquear</button>
                                )}
                                <button type="button" className={ativo ? "botao-desativar-paciente" : "botao-reativar-paciente"} onClick={() => alterarStatusPaciente(paciente)} disabled={alterandoStatusPaciente === paciente.id || paciente.status.toLowerCase() === "bloqueado"}>
                                  {alterandoStatusPaciente === paciente.id ? "Aguarde..." : ativo ? "Desativar" : "Reativar"}
                                </button>
                              </div>
                            </td>

                          )}

                        </tr>

                      );

                    })}

                  </tbody>

                </table>

              </div>

            )}

          </section>

        ) : pagina === "Psicólogos" ? (
          /* PSICÓLOGOS */
          <section className="painel-card tabela-pacientes">
            <div className="painel-card-titulo">
              <div>
                <h3>Profissionais cadastrados</h3>
                <p>Consulte e gerencie os dados dos psicólogos do sistema.</p>
              </div>

              <div className="acoes-pacientes">
                <button
                  className="botao-atualizar"
                  onClick={carregarDados}
                  disabled={carregandoDados}
                >
                  <span
                    className={
                      carregandoDados
                        ? "icone-atualizar girando"
                        : "icone-atualizar"
                    }
                  >
                    ↻
                  </span>
                  {carregandoDados ? "Atualizando..." : "Atualizar lista"}
                </button>

                {usuario.perfil === "Administrador" && (
                  <button
                    className="botao-novo-paciente"
                    type="button"
                    onClick={() => {
                      setMostrarFormularioPsicologo(!mostrarFormularioPsicologo);
                      setMensagemPsicologo("");
                      setTipoMensagemPsicologo("");
                    }}
                  >
                    {mostrarFormularioPsicologo
                      ? "Fechar formulário"
                      : "+ Novo psicólogo"}
                  </button>
                )}
              </div>
            </div>

            {mensagemPsicologo && (
              <p className={`mensagem-cadastro ${tipoMensagemPsicologo}`}>
                {mensagemPsicologo}
              </p>
            )}

            {mostrarFormularioPsicologo &&
              usuario.perfil === "Administrador" && (
                <form
                  className="formulario-paciente"
                  onSubmit={cadastrarPsicologo}
                >
                  <div className="formulario-cabecalho">
                    <div>
                      <h3>Novo psicólogo</h3>
                      <p>Preencha os dados profissionais e de acesso.</p>
                    </div>
                    <span>♧</span>
                  </div>

                  <div className="campos-paciente">
                    <div className="campo-paciente campo-completo">
                      <label htmlFor="nomePsicologo">Nome completo *</label>
                      <input
                        id="nomePsicologo"
                        type="text"
                        placeholder="Digite o nome completo"
                        value={novoPsicologo.nome}
                        onChange={(e) =>
                          setNovoPsicologo({
                            ...novoPsicologo,
                            nome: e.target.value,
                          })
                        }
                        required
                      />
                    </div>

                    <div className="campo-paciente">
                      <label htmlFor="emailPsicologo">E-mail *</label>
                      <input
                        id="emailPsicologo"
                        type="email"
                        placeholder="profissional@email.com"
                        value={novoPsicologo.email}
                        onChange={(e) =>
                          setNovoPsicologo({
                            ...novoPsicologo,
                            email: e.target.value,
                          })
                        }
                        required
                      />
                    </div>

                    <div className="campo-paciente">
                      <label htmlFor="senhaPsicologo">Senha de acesso *</label>
                      <input
                        id="senhaPsicologo"
                        type="password"
                        placeholder="Mínimo de 12 caracteres"
                        value={novoPsicologo.senha}
                        onChange={(e) =>
                          setNovoPsicologo({
                            ...novoPsicologo,
                            senha: e.target.value,
                          })
                        }
                        minLength={12}
                        required
                      />
                    </div>

                    <div className="campo-paciente">
                      <label htmlFor="crpPsicologo">CRP *</label>
                      <input
                        id="crpPsicologo"
                        type="text"
                        placeholder="Ex.: 03/12345"
                        value={novoPsicologo.crp}
                        onChange={(e) =>
                          setNovoPsicologo({
                            ...novoPsicologo,
                            crp: e.target.value,
                          })
                        }
                        required
                      />
                    </div>

                    <div className="campo-paciente">
                      <label htmlFor="areaPsicologo">Área de atuação *</label>
                      <input
                        id="areaPsicologo"
                        type="text"
                        placeholder="Ex.: Psicologia clinica"
                        value={novoPsicologo.area_atuacao}
                        onChange={(e) =>
                          setNovoPsicologo({
                            ...novoPsicologo,
                            area_atuacao: e.target.value,
                          })
                        }
                        required
                      />
                    </div>

                    <div className="campo-paciente">
                      <label htmlFor="telefonePsicologo">Telefone *</label>
                      <input
                        id="telefonePsicologo"
                        type="tel"
                        placeholder="(00) 00000-0000"
                        value={novoPsicologo.telefone}
                        onChange={(e) =>
                          setNovoPsicologo({
                            ...novoPsicologo,
                            telefone: e.target.value,
                          })
                        }
                        required
                      />
                    </div>
                  </div>

                  <div className="formulario-acoes">
                    <button
                      type="button"
                      className="botao-cancelar"
                      onClick={() => setMostrarFormularioPsicologo(false)}
                      disabled={carregandoCadastroPsicologo}
                    >
                      Cancelar
                    </button>

                    <button
                      type="submit"
                      className="botao-salvar-paciente"
                      disabled={carregandoCadastroPsicologo}
                    >
                      {carregandoCadastroPsicologo
                        ? "Salvando..."
                        : "Salvar psicólogo"}
                    </button>
                  </div>
                </form>
              )}

            <div className="filtros-listagem">
              <input aria-label="Buscar psicólogo" placeholder="Buscar por nome, e-mail ou CRP..." value={buscaPsicologo} onChange={(e) => setBuscaPsicologo(e.target.value)} />
              <select aria-label="Filtrar psicólogos por situação" value={filtroStatusPsicologo} onChange={(e) => setFiltroStatusPsicologo(e.target.value)}>
                <option value="todos">Todas as situações</option><option value="ativo">Ativos</option><option value="inativo">Inativos</option>
              </select>
            </div>

            {erroDados && (
              <p className="mensagem-erro">{erroDados}</p>
            )}

            {carregandoDados ? (
              <p>Carregando profissionais...</p>
            ) : psicologosFiltrados.length === 0 ? (
              <div className="estado-vazio">
                <span>♧</span>
                <strong>Nenhum psicólogo cadastrado</strong>
                <p>
                  {usuario.perfil === "Administrador"
                    ? "Clique em Novo psicólogo para adicionar o primeiro profissional."
                    : "Os profissionais aparecerão nesta área."}
                </p>
              </div>
            ) : (
              <div className="tabela-responsiva">
                <table>
                  <thead>
                    <tr>
                      <th>Profissional</th>
                      <th>E-mail</th>
                      <th>CRP</th>
                      <th>Área de atuação</th>
                      <th>Situação</th>
                      {usuario.perfil === "Administrador" && <th>Ações</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {psicologosFiltrados.map((psicologo) => (
                      <tr key={psicologo.id}>
                        <td>
                          <strong>{psicologo.nome}</strong>
                        </td>
                        <td>{psicologo.email || "Não informado"}</td>
                        <td>{psicologo.crp || "Não informado"}</td>
                        <td>
                          {psicologo.area_atuacao || "Não informada"}
                        </td>
                        <td><span className={`status-paciente status-${psicologo.status.toLowerCase()}`}>{psicologo.status}</span></td>
                        {usuario.perfil === "Administrador" && (
                          <td><div className="acoes-pacientes-linha">
                            <button type="button" className="botao-editar" onClick={() => editarPsicologo(psicologo)} disabled={alterandoPsicologo === psicologo.id}>Editar</button>
                            <button type="button" className={psicologo.status.toLowerCase() === "ativo" ? "botao-desativar-paciente" : "botao-reativar-paciente"} onClick={() => alterarStatusPsicologo(psicologo)} disabled={alterandoPsicologo === psicologo.id}>{alterandoPsicologo === psicologo.id ? "Aguarde..." : psicologo.status.toLowerCase() === "ativo" ? "Desativar" : "Reativar"}</button>
                          </div></td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ) : pagina === "Vínculos" ? (

          /* VÍNCULOS */

          <section className="painel-card tabela-pacientes">

            <div className="painel-card-titulo">

              <div>

                <h3>Vínculos profissionais</h3>

                <p>

                  Gerencie as relações entre pacientes e psicólogos.

                </p>

              </div>

              <button

                className="botao-atualizar"

                onClick={carregarDados}

                disabled={carregandoDados}

              >

                ↻{" "}

                {carregandoDados ? "Atualizando..." : "Atualizar lista"}

              </button>

            </div>

            {usuario.perfil === "Administrador" && (

              <form

                className="formulario-paciente"

                onSubmit={cadastrarVinculo}

              >

                <div className="formulario-cabecalho">

                  <div>

                    <h3>Novo vínculo</h3>

                    <p>

                      Associe um paciente a um profissional.

                    </p>

                  </div>

                  <span>⇄</span>

                </div>

                <div className="campos-paciente">

                  <div className="campo-paciente">

                    <label htmlFor="pacienteVinculo">

                      Paciente *

                    </label>

                    <select

                      id="pacienteVinculo"

                      value={novoVinculo.paciente_id}

                      onChange={(e) =>

                        setNovoVinculo({

                          ...novoVinculo,

                          paciente_id: e.target.value,

                        })

                      }

                      required

                    >

                      <option value="">Selecione o paciente</option>

                      {pacientes

                        .filter(

                          (paciente) =>

                            paciente.status.toLowerCase() === "ativo"

                        )

                        .map((paciente) => (

                          <option

                            key={paciente.id}

                            value={paciente.id}

                          >

                            {paciente.nome}

                          </option>

                        ))}

                    </select>

                  </div>

                  <div className="campo-paciente">

                    <label htmlFor="psicologoVinculo">

                      Psicólogo *

                    </label>

                    <select

                      id="psicologoVinculo"

                      value={novoVinculo.psicologo_id}

                      onChange={(e) =>

                        setNovoVinculo({

                          ...novoVinculo,

                          psicologo_id: e.target.value,

                        })

                      }

                      required

                    >

                      <option value="">Selecione o psicólogo</option>

                      {psicologos

                        .filter(

                          (psicologo) =>

                            psicologo.status.toLowerCase() === "ativo"

                        )

                        .map((psicologo) => (

                          <option

                            key={psicologo.id}

                            value={psicologo.id}

                          >

                            {psicologo.nome} — {psicologo.crp}

                          </option>

                        ))}

                    </select>

                  </div>

                </div>

                <div className="formulario-acoes">

                  <button

                    type="submit"

                    className="botao-salvar-paciente"

                    disabled={carregandoVinculo}

                  >

                    {carregandoVinculo

                      ? "Salvando..."

                      : "Criar vínculo"}

                  </button>

                </div>

              </form>

            )}

            {mensagemVinculo && (

              <p className={`mensagem-cadastro ${tipoMensagemVinculo}`}>

                {mensagemVinculo}

              </p>

            )}

            {erroDados && (

              <p className="mensagem-erro">{erroDados}</p>

            )}

            {carregandoDados ? (

              <p>Carregando vínculos...</p>

            ) : vinculos.length === 0 ? (

              <div className="estado-vazio">

                <span>⇄</span>

                <strong>Nenhum vínculo cadastrado</strong>

                <p>

                  Cadastre um vínculo para relacionar pacientes e psicólogos.

                </p>

              </div>

            ) : (

              <div className="tabela-responsiva">

                <table>

                  <thead>

                    <tr>

                      <th>Paciente</th>

                      <th>Psicólogo</th>

                      <th>Situação</th>

                      {usuario.perfil === "Administrador" && (

                        <th>Ações</th>

                      )}

                    </tr>

                  </thead>

                  <tbody>

                    {vinculos.map((vinculo) => (

                      <tr key={vinculo.id}>

                        <td>

                          <strong>{vinculo.nome_paciente}</strong>

                        </td>

                        <td>{vinculo.nome_psicologo}</td>

                        <td>

                          <span className="status-paciente">

                            {vinculo.status}

                          </span>

                        </td>

                        {usuario.perfil === "Administrador" && (

                          <td>

                            <div className="acoes-pacientes-linha">

                              {vinculo.status.toLowerCase() === "ativo" && (

                                <button

                                  type="button"

                                  className="botao-encerrar-vinculo"

                                  onClick={() => encerrarVinculo(vinculo)}

                                  disabled={encerrandoVinculo === vinculo.id}

                                >

                                  {encerrandoVinculo === vinculo.id

                                    ? "Aguarde..."

                                    : "Encerrar vínculo"}

                                </button>

                              )}

                              {vinculo.status.toLowerCase() === "encerrado" && (

                                <button

                                  type="button"

                                  className="botao-reativar-paciente"

                                  onClick={() => reativarVinculo(vinculo)}

                                  disabled={encerrandoVinculo === vinculo.id}

                                >

                                  {encerrandoVinculo === vinculo.id

                                    ? "Aguarde..."

                                    : "Reativar"}

                                </button>

                              )}

                              {vinculo.status.toLowerCase() !== "excluido" && (

                                <button

                                  type="button"

                                  className="botao-desativar-paciente"

                                  onClick={() => excluirVinculo(vinculo)}

                                  disabled={encerrandoVinculo === vinculo.id}

                                >

                                  {encerrandoVinculo === vinculo.id

                                    ? "Aguarde..."

                                    : "Excluir"}

                                </button>

                              )}

                              {vinculo.status.toLowerCase() === "excluido" && (

                                <span>Registro excluído</span>

                              )}

                            </div>

                          </td>

                        )}

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            )}

          </section>

        ) : pagina === "Agenda" ? (

          /* AGENDA */

          <section className="painel-card tabela-pacientes">

            <div className="painel-card-titulo">

              <div>

                <h3>Agenda de atendimentos</h3>

                <p>

                  Consulte os horários e compromissos registrados.

                </p>

              </div>

              <div className="acoes-pacientes">

                <button

                  className="botao-atualizar"

                  onClick={carregarDados}

                  disabled={carregandoDados}

                >

                  ↻{" "}

                  {carregandoDados

                    ? "Atualizando..."

                    : "Atualizar agenda"}

                </button>

                <button

                  className="botao-novo-paciente"

                  onClick={() => {

                    setMostrarFormularioAgenda(

                      !mostrarFormularioAgenda

                    );

                    setMensagemAgenda("");

                  }}

                >

                  {mostrarFormularioAgenda

                    ? "Fechar formulário"

                    : "+ Novo agendamento"}

                </button>

              </div>

            </div>

            {mensagemAgenda && (

              <p className="mensagem-cadastro">

                {mensagemAgenda}

              </p>

            )}

            {mensagemConfirmacao && (

              <p className={`mensagem-cadastro ${tipoMensagemConfirmacao}`}>

                {mensagemConfirmacao}

              </p>

            )}

            {mostrarFormularioAgenda && (

              <form

                className="formulario-paciente"

                onSubmit={cadastrarAgendamento}

              >

                <div className="formulario-cabecalho">

                  <div>

                    <h3>Novo agendamento</h3>

                    <p>

                      Informe o vínculo e o horário do atendimento.

                    </p>

                  </div>

                  <span>▦</span>

                </div>

                <div className="campos-paciente">

                  <div className="campo-paciente campo-completo">

                    <label htmlFor="vinculoAgendamento">

                      Paciente e psicólogo *

                    </label>

                    <select

                      id="vinculoAgendamento"

                      value={novoAgendamento.vinculo_id}

                      onChange={(e) =>

                        setNovoAgendamento({

                          ...novoAgendamento,

                          vinculo_id: e.target.value,

                        })

                      }

                      required

                    >

                      <option value="">Selecione o vínculo</option>

                      {vinculos

                        .filter(

                          (vinculo) =>

                            vinculo.status.toLowerCase() === "ativo"

                        )

                        .map((vinculo) => (

                          <option

                            key={vinculo.id}

                            value={vinculo.id}

                          >

                            {vinculo.nome_paciente} —{" "}

                            {vinculo.nome_psicologo}

                          </option>

                        ))}

                    </select>

                  </div>

                  <div className="campo-paciente">

                    <label htmlFor="dataAgendamento">

                      Data do atendimento *

                    </label>

                    <input

                      id="dataAgendamento"

                      type="date"

                      value={novoAgendamento.data}

                      onChange={(e) =>

                        setNovoAgendamento({

                          ...novoAgendamento,

                          data: e.target.value,

                        })

                      }

                      required

                    />

                  </div>

                  <div className="campo-paciente">

                    <label htmlFor="inicioAgendamento">

                      Horário de início *

                    </label>

                    <input

                      id="inicioAgendamento"

                      type="time"

                      value={novoAgendamento.inicio}

                      onChange={(e) =>

                        setNovoAgendamento({

                          ...novoAgendamento,

                          inicio: e.target.value,

                        })

                      }

                      required

                    />

                  </div>

                  <div className="campo-paciente">

                    <label htmlFor="fimAgendamento">

                      Horário de término *

                    </label>

                    <input

                      id="fimAgendamento"

                      type="time"

                      value={novoAgendamento.fim}

                      onChange={(e) =>

                        setNovoAgendamento({

                          ...novoAgendamento,

                          fim: e.target.value,

                        })

                      }

                      required

                    />

                  </div>

                  <div className="campo-paciente campo-completo">

                    <label htmlFor="observacaoAgendamento">

                      Observação administrativa

                    </label>

                    <input

                      id="observacaoAgendamento"

                      type="text"

                      placeholder="Observações sobre o agendamento (opcional)"

                      value={

                        novoAgendamento.observacao_administrativa

                      }

                      onChange={(e) =>

                        setNovoAgendamento({

                          ...novoAgendamento,

                          observacao_administrativa: e.target.value,

                        })

                      }

                    />

                  </div>

                </div>

                <div className="formulario-acoes">

                  <button

                    type="button"

                    className="botao-cancelar"

                    onClick={() =>

                      setMostrarFormularioAgenda(false)

                    }

                    disabled={carregandoAgendamento}

                  >

                    Cancelar

                  </button>

                  <button

                    type="submit"

                    className="botao-salvar-paciente"

                    disabled={carregandoAgendamento}

                  >

                    {carregandoAgendamento

                      ? "Salvando..."

                      : "Salvar agendamento"}

                  </button>

                </div>

              </form>

            )}

            <div className="filtros-listagem">
              <input aria-label="Buscar agendamento" placeholder="Buscar por paciente ou psicólogo..." value={buscaAgendamento} onChange={(e) => setBuscaAgendamento(e.target.value)} />
              <select aria-label="Filtrar agendamentos por situação" value={filtroStatusAgendamento} onChange={(e) => setFiltroStatusAgendamento(e.target.value)}>
                <option value="todos">Todas as situações</option><option value="pendente">Pendentes</option><option value="confirmado">Confirmados</option><option value="realizado">Realizados</option><option value="cancelado">Cancelados</option>
              </select>
            </div>

            {erroDados && (

              <p className="mensagem-erro">{erroDados}</p>

            )}

            {carregandoDados ? (

              <p>Carregando agendamentos...</p>

            ) : agendamentosFiltrados.length === 0 ? (

              <div className="estado-vazio">

                <span>▦</span>

                <strong>Nenhum agendamento registrado</strong>

                <p>

                  Os atendimentos cadastrados aparecerão nesta área.

                </p>

              </div>

            ) : (

              <div className="tabela-responsiva">

                <table>

                  <thead>

                    <tr>

                      <th>Paciente</th>

                      <th>Psicólogo</th>

                      <th>Data</th>

                      <th>Horário</th>

                      <th>Situação</th>

                      <th>Ação</th>

                    </tr>

                  </thead>

                  <tbody>

                    {agendamentosFiltrados.map((agendamento) => (

                      <tr key={agendamento.id}>

                        <td>

                          <strong>

                            {agendamento.nome_paciente}

                          </strong>

                        </td>

                        <td>{agendamento.nome_psicologo}</td>

                        <td>

                          {formatarData(agendamento.inicio)}

                        </td>

                        <td>

                          {formatarHora(agendamento.inicio)}

                          {" - "}

                          {formatarHora(agendamento.fim)}

                        </td>

                        <td>

                          <span className="status-paciente">

                            {agendamento.status}

                          </span>

                        </td>

                        <td>
                          <div className="acoes-pacientes-linha">
                            {usuario.perfil === "Psicologo" && agendamento.status.toLowerCase() === "pendente" && (
                              <button type="button" className="botao-salvar-paciente botao-confirmar-agendamento" onClick={() => confirmarAgendamento(agendamento.id)} disabled={confirmandoAgendamento === agendamento.id || alterandoAgendamento === agendamento.id}>
                                {confirmandoAgendamento === agendamento.id ? "Confirmando..." : "✓ Confirmar"}
                              </button>
                            )}
                            {agendamento.status.toLowerCase() === "confirmado" && (
                              <button type="button" className="botao-reativar-paciente" onClick={() => alterarStatusAgendamento(agendamento.id, "realizar")} disabled={alterandoAgendamento === agendamento.id}>
                                {alterandoAgendamento === agendamento.id ? "Aguarde..." : "Realizar"}
                              </button>
                            )}
                            {(agendamento.status.toLowerCase() === "pendente" || agendamento.status.toLowerCase() === "confirmado") && (
                              <button type="button" className="botao-desativar-paciente" onClick={() => alterarStatusAgendamento(agendamento.id, "cancelar")} disabled={alterandoAgendamento === agendamento.id}>
                                Cancelar
                              </button>
                            )}
                            {!["pendente", "confirmado"].includes(agendamento.status.toLowerCase()) && <span>—</span>}
                          </div>
                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            )}

          </section>

        ) : pagina === "Auditoria" &&

          usuario.perfil === "Administrador" ? (

          /* AUDITORIA - SOMENTE ADMINISTRADOR */

          <section className="painel-card tabela-pacientes">

            <div className="painel-card-titulo">

              <div>

                <h3>Histórico de atividades</h3>

                <p>

                  Consulte as ações realizadas pelos usuários no sistema.

                </p>

              </div>

              <button

                className="botao-atualizar"

                onClick={carregarLogs}

                disabled={carregandoLogs}

              >

                <span

                  className={

                    carregandoLogs

                      ? "icone-atualizar girando"

                      : "icone-atualizar"

                  }

                >

                  ↻

                </span>

                {carregandoLogs

                  ? "Atualizando..."

                  : "Atualizar histórico"}

              </button>

            </div>

            <div className="secao-cabecalho">

              <div>

                <h2>Registros de auditoria</h2>

                <p>

                  {logs.length} registro(s) encontrado(s)

                </p>

              </div>

              <span className="periodo">

                Acesso administrativo

              </span>

            </div>

            {erroLogs && (

              <div className="mensagem-erro">

                {erroLogs}

                <button

                  type="button"

                  onClick={carregarLogs}

                  disabled={carregandoLogs}

                >

                  Tentar novamente

                </button>

              </div>

            )}

            {carregandoLogs ? (

              <div className="estado-vazio">

                <strong>Carregando histórico...</strong>

                <p>Aguarde enquanto buscamos os registros.</p>

              </div>

            ) : logs.length === 0 && !erroLogs ? (

              <div className="estado-vazio">

                <span>▤</span>

                <strong>Nenhuma atividade registrada</strong>

                <p>

                  Quando houver ações no sistema, elas aparecerão

                  nesta área.

                </p>

              </div>

            ) : logs.length > 0 ? (

              <div className="tabela-responsiva">

                <table>

                  <thead>

                    <tr>

                      <th>Código</th>

                      <th>Usuário</th>

                      <th>Ação</th>

                      <th>Entidade</th>

                      <th>ID do registro</th>

                      <th>Detalhes</th>

                      <th>Data e hora</th>

                    </tr>

                  </thead>

                  <tbody>

                    {logs.map((log) => (

                      <tr key={log.id}>

                        <td>

                          <strong>#{log.id}</strong>

                        </td>

                        <td>

                          {log.usuario_id ?? "Sistema"}

                        </td>

                        <td>

                          <span className="status-paciente">

                            {formatarAcao(log.acao)}

                          </span>

                        </td>

                        <td>{log.entidade}</td>

                        <td>

                          {log.entidade_id ?? "—"}

                        </td>

                        <td>

                          {log.detalhes || "Sem detalhes"}

                        </td>

                        <td>

                          {formatarDataHora(log.criado_em)}

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            ) : null}

          </section>

        ) : (

          /* DEMAIS PÁGINAS */

          <section className="pagina-em-construcao">

            <span className="pagina-icone">

              {paginas.find((item) => item.nome === pagina)?.icone}

            </span>

            <h2>{pagina}</h2>

            <p>

              Esta área está sendo preparada. Em breve,

              você poderá gerenciar {pagina.toLowerCase()}

              diretamente pelo PsiGestão.

            </p>

            <button onClick={() => setPagina("Visão geral")}>

              Voltar ao painel

            </button>

          </section>

        )}

        <footer className="rodape-dashboard">

          PsiGestão © 2026 · Gestão inteligente e organizada

        </footer>

      </section>

    </main>

  );

}

export default App;
