
const TIPOS = [
  { id: 'b2b', nome: 'Empresa', selo: 'contrato corporativo', desc: 'A empresa contrata para os próprios colaboradores. Gestor do contrato, supervisões por área e usuários com dispositivo.', exemplo: 'trabalho em campo, operação isolada, segurança do trabalho' },
  { id: 'b2b2c', nome: 'Prestador de serviço', selo: 'monitoramento terceirizado', desc: 'A empresa cuida das pessoas e terceiriza o monitoramento com a gente. Ela contrata em nome de quem mora ou é atendido lá, e cada responsável acompanha só a sua pessoa.', exemplo: 'residencial sênior, casa de repouso, home care, clínica' },
  { id: 'b2c', nome: 'Família', selo: 'contrato direto', desc: 'A família contrata para uma pessoa. Um responsável, familiares convidados e um dispositivo.', exemplo: 'pessoa idosa em casa, cuidado domiciliar' },
];

const PLANO_FAMILIA = { id: 'familia', nome: 'Plano Família', desc: 'Monitoramento 24 horas, botão de emergência, sensor de queda, localização e bem-estar recorrente.', preco: 'R$ 199', valor: 199 };

const PLANOS = [
  { id: 'essencial', nome: 'Essencial', desc: 'Botão de emergência, localização e atendimento 24 horas.', preco: 'R$ 79', valor: 79 },
  { id: 'completo', nome: 'Completo', desc: 'Tudo do Essencial, mais sensor de queda, bem-estar recorrente e mobilização.', preco: 'R$ 119', valor: 119 },
  { id: 'medida', nome: 'Sob medida', desc: 'Escopo definido em proposta. O valor por licença é o que o comercial negociou e lança aqui.', preco: 'negociado', valor: 0 },
];

const SERVICOS = [
  { id: 'mon24', nome: 'Monitoramento 24 horas', desc: 'Central recebe e atende todo alarme do contrato.', fixo: true, selo: 'sempre incluído' },
  { id: 'queda', nome: 'Sensor de queda', desc: 'Alarme automático por detecção de queda, com as três sensibilidades.' },
  { id: 'bem', nome: 'Bem-estar recorrente', desc: 'Ligações programadas de acompanhamento, com roteiro e desfecho registrados.' },
  { id: 'mob', nome: 'Mobilização', desc: 'Acionamento de rede de apoio, ambulância e órgãos públicos durante o atendimento.' },
  { id: 'lia', nome: 'LIA', desc: 'Atendimento assistido por voz nas chamadas de bem-estar e na triagem inicial.' },
];

const FLAGS = [
  { id: 'porUsuario', nome: 'Cobrança por usuário', desc: 'A medição passa a detalhar consumo por usuário. Não muda o valor, só abre o detalhamento na fatura.' },
  { id: 'terceiro', nome: 'Faturar para outro CNPJ', desc: 'A nota sai no nome de um pagador diferente do contratante.' },
  { id: 'carencia', nome: 'Carência de 30 dias', desc: 'A primeira fatura só é gerada um mês depois do início da operação.' },
];

const PERM = [
  { id: 'cadastrar', nome: 'Cadastrar usuário', desc: 'Criar novo usuário e completar a ficha, sem passar pelo Pós-venda.' },
  { id: 'convidar', nome: 'Convidar Inspetor', desc: 'Dar acesso de leitura a quem acompanha sem operar.' },
  { id: 'inativar', nome: 'Inativar usuário', desc: 'Suspender o acesso de um usuário do próprio contrato. Reversível.' },
];

const ETAPAS = ['Tipo de cliente', 'Identificação', 'Plano e licenças', 'Cobrança', 'Serviços', 'Primeiro acesso', 'Revisão'];

const AJUDA = [
  'O tipo define a estrutura de acesso do ambiente: quem administra, quem supervisiona e o que cada um vê.',
  'Os dados do contrato assinado. O nome do ambiente é o que a operação vê em todo alarme.',
  'Licença é o direito de um usuário ter dispositivo ativo. Ela é do contrato, não da pessoa.',
  'Como a fatura é gerada. Os marcadores mudam o detalhamento, não o valor.',
  'O que a central faz por este contrato. Serviço desligado não aparece no ambiente do cliente.',
  'O ambiente nasce com uma pessoa dentro. Ela recebe o convite e define a própria senha.',
  'Confira antes de criar. Depois de criado, alterações de plano e licença ficam registradas na auditoria.',
];

class Component extends DCLogic {
  componentDidMount() {
    this._crono = setInterval(() => {
      const s = this.state;
      if (!s.recontatoEm && (s.screen !== 'atendimento' || s.caseStatus === 'encerrado')) return;
      this.setState({ cronoTick: (s.cronoTick || 0) + 1 });
    }, 1000);
    this._navTecla = (ev) => {
      if (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp') return;
      if (!this._navFoco || !this._navOrdem) return;
      const t = ev.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || ''))) return;
      const i = this._navOrdem.indexOf(this._navFoco);
      if (i < 0) return;
      const prox = this._navOrdem[ev.key === 'ArrowDown' ? i + 1 : i - 1];
      if (!prox) return;
      ev.preventDefault();
      this._navFoco = prox;
      const fn = this._navGo && this._navGo[prox];
      if (fn) fn();
    };
    document.addEventListener('keydown', this._navTecla);

    this._fechaColMenu = (ev) => {
      const alvo = ev.target;
      const fecha = {};
      if (this.state.colMenu && !(alvo && alvo.closest && alvo.closest('[data-colmenu]'))) fecha.colMenu = null;
      const dentroPopover = alvo && alvo.closest && alvo.closest('[data-popover]');
      if (this.state.periodoAberto && !dentroPopover) fecha.periodoAberto = null;
      if (this.state.relCampoAberto && !dentroPopover) fecha.relCampoAberto = null;
      if (this.state.atendSitAberto && !dentroPopover) fecha.atendSitAberto = false;
      if (this.state.supAberto && !dentroPopover) fecha.supAberto = false;
      if (this.state.tecAberto && !dentroPopover) fecha.tecAberto = false;
      if (this.state.recontatoAberto && !dentroPopover) fecha.recontatoAberto = false;
      if (this.state.cmdAberto && !dentroPopover) fecha.cmdAberto = false;
      if (this.state.escalaDrop && !dentroPopover) fecha.escalaDrop = false;
      if (this.state.supFiltroMenu && !dentroPopover) fecha.supFiltroMenu = false;
      if (Object.keys(fecha).length) this.setState(fecha);
    };
    document.addEventListener('mousedown', this._fechaColMenu, true);
    const params = new URLSearchParams(window.location.search);
    const role = params.get('role') || 'admin';
    this.setState({ role, entrou: !!params.get('role') });
    this.sincronizarAlarmeSonoro();
  }

  componentDidUpdate() {
    this.sincronizarAlarmeSonoro();
    this.ancorarPainelLia();
    if (this._liaEl && this._liaSig !== this._liaSigAplicada) {
      this._liaSigAplicada = this._liaSig;
      this._liaEl.scrollTop = this._liaEl.scrollHeight;
    }
  }
  componentWillUnmount() {
    if (this._crono) clearInterval(this._crono); this.pararAlarmeSonoro(); }

  deveTocarAlarme() {
    const s = this.state;
    if (this.props.somDeAlarme === false) return false;
    if (!s.operatorAvailable || s.incomingAlarmDismissed) return false;
    if (s.soundSnoozedUntil && s.soundSnoozedUntil > Date.now()) return false;
    return true;
  }

  sincronizarAlarmeSonoro() {
    const deve = this.deveTocarAlarme();
    if (deve && !this._alarmeTocando) this.tocarAlarmeSonoro();
    if (!deve && this._alarmeTocando) this.pararAlarmeSonoro();
  }

  tocarAlarmeSonoro() {
    this._alarmeTocando = true;
    const ciclo = () => {
      if (!this._alarmeTocando) return;
      this.bipe(0); this.bipe(0.22);
      this._alarmeTimer = setTimeout(ciclo, 1400);
    };
    ciclo();
  }

  pararAlarmeSonoro() {
    this._alarmeTocando = false;
    if (this._alarmeTimer) { clearTimeout(this._alarmeTimer); this._alarmeTimer = null; }
    this.setState(st => (st.alarmeSoando ? { alarmeSoando: false } : null));
  }

  bipe(atraso) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!this._audioCtx) this._audioCtx = new Ctx();
      const ctx = this._audioCtx;
      if (ctx.state === 'suspended') ctx.resume();
      const t0 = ctx.currentTime + atraso;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(atraso ? 660 : 880, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.12, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.17);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.19);
      if (!this.state.alarmeSoando) this.setState({ alarmeSoando: true });
    } catch (e) { /* áudio indisponível no ambiente */ }
  }

  avatarPaleta = [
    { bg: '#6F61D3', fg: '#fff' },
    { bg: '#241E3D', fg: '#fff' },
    { bg: '#39B54A', fg: '#fff' },
    { bg: '#1D6FB8', fg: '#fff' },
    { bg: '#B15E00', fg: '#fff' },
    { bg: '#5949C2', fg: '#fff' },
  ];

  corDoAvatar(nome) {
    const t = String(nome || '');
    let soma = 0;
    for (let i = 0; i < t.length; i++) soma += t.charCodeAt(i);
    return this.avatarPaleta[soma % this.avatarPaleta.length];
  }

  iniciaisDe(nome) {
    const p = String(nome || '').trim().split(/\s+/).filter(Boolean);
    if (!p.length) return '?';
    return (p.length === 1 ? p[0].slice(0, 2) : p[0][0] + p[p.length - 1][0]).toUpperCase();
  }

  roleProfiles = {
    admin: { nome: 'Fernanda Costa', initials: 'FC', label: 'Administração' },
    operador: { nome: 'Camila Duarte', initials: 'CD', label: 'Monitoramento' },
    suporte: { nome: 'Rafael Lima', initials: 'RL', label: 'Suporte técnico' },
    comercial: { nome: 'Letícia Barros', initials: 'LB', label: 'Vendas' },
    posvenda: { nome: 'Diego Moreira', initials: 'DM', label: 'Pós-venda' },
    cliente_b2b_gestor: { nome: 'Eduardo Salgado', initials: 'ES', label: 'Gestor do contrato', grupo: 'Mineração Vale Sul' },
    cliente_b2b_supervisor: { nome: 'Patrícia Andrade', initials: 'PA', label: 'Supervisora', grupo: 'Mineração Vale Sul' },
    cliente_b2b2c_cliente: { nome: 'Bianca Ferreira', initials: 'BF', label: 'Responsável', grupo: 'Residencial Vida Plena' },
    cliente_b2c_familiar: { nome: 'Renata Ramos', initials: 'RR', label: 'Familiar', parente: 'Otávio Ramos' },
    cliente_novo: { nome: 'Marina Alves', initials: 'MA', label: 'Responsável', parente: 'Dulce Pacheco', grupo: 'Família Pacheco' },
    cliente_b2b_usuario: { nome: 'João Tadeu', initials: 'JT', label: 'Usuário' },
    cliente_b2c_usuaria: { nome: 'Otávio Ramos', initials: 'OR', label: 'Usuário' },
    cliente_b2b2c_usuaria: { nome: 'José Francisco', initials: 'JF', label: 'Usuário' },
  };

  roleNavAllowed = {
    cliente_novo: ['painel'],
    cliente_b2b_gestor: ['painel', 'alarmes', 'atendimento', 'bemEstar', 'usuarios', 'dispositivos', 'relatorios', 'mensagens'],
    cliente_b2b_supervisor: ['painel', 'alarmes', 'atendimento', 'bemEstar', 'usuarios', 'mensagens'],
    cliente_b2b2c_cliente: ['painel', 'alarmes', 'atendimento', 'bemEstar', 'usuarios', 'mensagens'],
    cliente_b2c_familiar: ['painel', 'alarmes', 'atendimento', 'bemEstar', 'mensagens'],
    cliente_b2b_usuario: ['painel', 'mensagens'],
    cliente_b2c_usuaria: ['painel', 'mensagens'],
    cliente_b2b2c_usuaria: ['painel', 'mensagens'],
    operador: ['painel', 'alarmes', 'atendimento', 'bemEstar'],
    suporte: ['painel', 'dispositivos', 'usuarios', 'relatorios', 'suporte', 'auditoria'],
    comercial: ['painel', 'dispositivos', 'usuarios', 'clientes', 'relatorios'],
    posvenda: ['painel', 'alarmes', 'atendimento', 'bemEstar', 'suporte', 'usuarios', 'clientes', 'dispositivos', 'mobilizacoes', 'financeiro', 'mensagens'],
  };

  demoUsers = [
    { id: 'US-9001', nome: 'Usuário Demonstração 1', tipo: 'Usuário', grupo: 'Grupo Demonstração', dispositivo: 'EV07B0078', status: 'Ativo' },
    { id: 'US-9002', nome: 'Usuário Demonstração 2', tipo: 'Usuário', grupo: 'Grupo Demonstração', dispositivo: 'EV040099', status: 'Ativo' },
    { id: 'US-9003', nome: 'Familiar Demonstração', tipo: 'Familiar', grupo: 'Grupo Demonstração', dispositivo: '—', status: 'Ativo' },
    { id: 'US-9004', nome: 'Supervisor Demonstração', tipo: 'Supervisor', grupo: 'Indústria Demonstração', dispositivo: '—', status: 'Ativo' },
    { id: 'US-9005', nome: 'Usuário Demonstração 3', tipo: 'Usuário', grupo: 'Indústria Demonstração', dispositivo: 'SPTXN0053', status: 'Ativo' },
  ];

  state = {
    ...({ selected: 'admin', dropdownOpen: false }),
    ...({
    etapa: 0, tipo: 'b2b', plano: 'completo', licencas: 25,
    razao: '', doc: '', ambiente: '', contato: '', telefone: '',
    responsavel: 'Letícia Barros', vigencia: '24 meses', inicio: '',
    forma: 'Faturamento em nota', vencimento: 'Dia 10',
    flags: { porUsuario: true }, servicos: { queda: true, bem: true, mob: true },
    gestorNome: '', gestorEmail: '', perm: { cadastrar: true }
  }),
    role: 'admin',
    entrou: false,
    screen: 'painel',
    usuariosTab: 'usuarios',
    regraScope: 'cliente',
    collapsed: false,
    obsText: '',
    planoStatus: null,
    planoNotaDrafts: {},
    aiActive: true,
    showLegend: false,
    selectedMapMarker: null,
    revelaJustificativa: '', casoAtivo: 'AL-1042',
    startPopup: false,
    liaLidas: {},
    liaAba: 'inicio',
    ajudaTopico: null,
    perfilForm: null,
    saidaPendente: null,
    trocarFoto: false,
    fotoAvatar: false,
    confirmar: null,
    liaSugeridoPara: {},
    fator2FA: 'app',
    codigo2FA: '',
    sessoesEncerradas: {},
    formSalvo: false,
    formCepAviso: null,
    ajudaBusca: '',
    metricaLia: null,
    metricaPeriodo: '7d',
    selectedRoutePoi: null,
    selectedDevices: {},
    operatorAvailable: false,
    incomingAlarmDismissed: false,
    alarmeSoando: false,
    bemEstarChamada: null,
    bemEstarEtapa: 0,
    bemEstarRespostas: {},
    bemEstarNotas: {},
    bemEstarSemResposta: false,
    bemEstarAvisarFamiliar: true,
    bemEstarDesfecho: null,
    bemEstarStatus: {},
    bemEstarSel: {},
    bemEstarMenu: null,
    ativacaoAberta: null,
    ativacaoEtapa: {},
    ativacaoChecks: {},
    ativacaoSel: {},
    recEstado: {},
    testeSlot: null,
    testeConfirmado: false,
    testeCom: 'consultora',
    testeRemarcacoes: 0,
    paradosDecisao: {},
    expandedThread: null,
    mensagensSelected: null,
    readThreads: {},
    showNewChatPopup: false,
    newChatQuery: '',
    adHocThread: null,
    readNotifications: {},
    expandedDevice: null,
    openDeviceMenu: null,
    expandedMob: null,
    openMobMenu: null,
    mobTab: 'mobilizacoes',
    showDesmobForm: false,
    expandedDesmob: null,
    openDesmobMenu: null,
    selectedDesmob: {},
    nd: { fornecedor: '', modelo: '', ident: '', firmware: '', hardware: '', radio: '', sim: '', grupo: '', usuario: '' },
    ndSaved: false,
    dispTab: 'dispositivos',
    expandedLaudo: null,
    selectedUsers: {},
    openUserMenu: null,
    openAlarmMenu: null,
    openAtMenu: null,
    selectedAlarmes: {},
    selectedAtendimentos: {},
    selectedTickets: {},
    colMenu: null,
    vistaClientes: 'lista',
    vistaOperadores: 'lista',
    vistaComunicados: 'lista',
    vistaMedicao: 'lista',
    medicaoAberta: null,
    medNova: null,
    medicoesNovas: [],
    selectedMedicoes: {},
    cmNovoAberto: false,
    selectedComunicados: {},
    selectedClientes: {},
    selectedAuditoria: {},
    audTab: 'casos',
    casoNovo: null,
    casosNovos: [],
    casoAberto: null,
    selectedCasos: {},
    colFilter: {},
    beNovas: [],
    beNovo: null,
    selectedOperadores: {},
    selectedMobilizacoes: {},
    showSwapOperator: false,
    trocaTurno: null,
    trocaPara: '',
    trocaEtapa: 1,
    trocaAutorizada: false,
    supportRequested: false,
    search: { suporte: '', auditoria: '', dispositivos: '', usuarios: '', alarmes: '', atendimentos: '', operadores: '', mobilizacoes: '', bemEstar: '', ativacao: '', cobranca: '', laudos: '', casos: '', comunicados: '', escala: '', solicitacoes: '', medicao: '' },
    sort: { casos: { key: null, dir: 'asc' }, comunicados: { key: null, dir: 'asc' }, medicao: { key: null, dir: 'asc' }, suporte: { key: null, dir: 'asc' }, auditoria: { key: null, dir: 'asc' }, dispositivos: { key: null, dir: 'asc' }, simcards: { key: null, dir: 'asc' }, acessorios: { key: null, dir: 'asc' }, laudos: { key: null, dir: 'asc' }, usuarios: { key: null, dir: 'asc' }, alarmes: { key: null, dir: 'asc' }, atendimentos: { key: null, dir: 'asc' }, operadores: { key: null, dir: 'asc' }, mobilizacoes: { key: null, dir: 'asc' } },
    page: { casos: 1, comunicados: 1, medicao: 1, suporte: 1, auditoria: 1, dispositivos: 1, usuarios: 1, alarmes: 1, atendimentos: 1, operadores: 1, mobilizacoes: 1, simcards: 1, acessorios: 1, laudos: 1, bemEstar: 1, ativacao: 1, cobranca: 1 },
    selectedSimcards: {},
    selectedAcessorios: {},
    selectedLaudos: {},
    fichaDevice: 'EV07B0091',
    fichaUser: 'US-3001',
    contatoAcao: null,
    showUserEdit: false,
    showFichaMedica: false,
    showLia: false,
    liaPos: null,
    liaDragging: false,
    liaDraft: '',
    gravandoAudio: false,
    audioAberto: null,
    audioTempo: '0:03',
    liaThread: null,
    liaVista: 'conversa',
    liaEscalados: {},
    liaNovas: [],
    painelTab: 'fila',
    fmCondicoes: {},
    fmAlergias: {},
    fmBusca: '',
    showPoiModal: false,
    fichaMenu: false,
    laudoFichaId: 'LD-0230',
    showLaudoForm: false,
    laudoDraft: null,
    laudoSaved: false,
    showFichaEdit: false,
    fichaEdit: null,
    fichaEditSaved: false,
    historyOpen: true,
    obsDraft: '',
    obsExtra: {},
    showStatusPicker: false,
    statusPickerFor: null,
    statusPickerKind: 'dispositivo',
    statusChanged: null,
    logModal: null,
    supFiltro: 'abertos',
    supTab: 'tickets',
    cmRascunho: null,
    telDiscar: '',
    telProvedor: 'zenvia',
    discadorAberto: false,
    discManual: '',
    discPos: null,
    discMotivo: '',
    discEmChamada: null,
    vozAtiva: {},
    vozMudoOn: {},
    revelados: {},
    justificados: {},
    revelaJustificativa: '',
    pedirJustificativa: false,
    telEmChamada: null,
    cmNovos: [],
    cmPublicado: null,
    expandedTicket: null,
    openTicketMenu: null,
    auditFiltro: 'todos',
    auditExpandida: null,
    openAuditMenu: null,
    openMedMenu: null,
    openCasoMenu: null,
    exporSemUso: {},
    relTab: 'relatorios',
    relForm: {},
    relGerado: null,
    perfilTab: 'dados',
    finTab: 'faturas',
    finCancelar: false,
    clienteView: 'painel',
    compartilhar: null,
    notifConfig: false,
    notifSujo: false,
    notifSaidaPendente: false,
    notifCanais: {},
    compartilharFeito: null,
    finMotivoCancel: '',
    transferirGestor: false,
    transfEtapa: 1,
    transfPara: '',
    temaEscuro: false,
    idioma: 'pt',
    doisFatores: true,
    medicaoView: 'atual',
    showChecklist: false,
    metricModal: null,
    reportAberto: null,
    rotaDestino: null,
    caseStatus: null,
    reportFormato: 'Excel',
    reportPeriodo: 'mes',
    reportGerado: false,
    metricPeriodo: '24h',
    opTab: 'operadores',
    escalaMesNum: new Date().getMonth() + 1,
    escalaCalendario: false,
    periodo: {},
    periodoCal: {},
    periodoAberto: null,
    escalaCalMes: null,
    escalaCalAno: null,
    escalaDe: null,
    escalaAte: null,
    escalaAno: new Date().getFullYear(),
    escalaSel: {},
    escalaDrop: false,
    escalaConfig: false,
    escalaSecao: null,
    checkMarcados: {},
    auditPeriodo: '7 dias',
    openOpMenu: null,
    openSimMenu: null,
    catTab: 'fornecedores',
    expandedForn: null,
    showFornForm: false,
    showModeloForm: false,
    openAcessorioMenu: null,
    openLaudoMenu: null,
    showSupportPanel: false,
    showMapModal: false,
    trajectoryFor: null,
    selectedTrajectoryPoint: null,
    openHeaderMenu: null,
    soundSnoozedUntil: null,
    observations: [],
  };


  cobrancaContratos = [
    { id: 'CT-2205', cliente: 'Marcos Duarte Lima', grupo: 'Família Duarte Lima', dias: 8, valor: 'R$ 199,00', vencimento: '14/08', estagio: 'atraso', canal: 'WhatsApp e e-mail', dispositivos: 1 },
    { id: 'CT-2201', cliente: 'Renata Ramos', grupo: 'Família Ramos', dias: 34, valor: 'R$ 199,00', vencimento: '19/07', estagio: 'amarelo', canal: 'WhatsApp, e-mail e faixa no sistema', dispositivos: 1 },
    { id: 'CT-2144', cliente: 'Nilza Aparecida Lemos', grupo: 'Família Lemos', dias: 63, valor: 'R$ 398,00', vencimento: '20/06', estagio: 'rescisao', canal: 'Carta registrada e e-mail', dispositivos: 2 },
    { id: 'CT-2098', cliente: 'Sebastião Queiroz Pinto', grupo: 'Família Queiroz', dias: 96, valor: 'R$ 597,00', vencimento: '18/05', estagio: 'vermelho', canal: 'Todos os canais e contatos de emergência', dispositivos: 1 },
    { id: 'CT-2402', cliente: 'Solange Vilela Braga', grupo: 'Família Vilela', dias: 3, valor: 'R$ 249,00', vencimento: '19/08', estagio: 'atraso', canal: 'WhatsApp', dispositivos: 1 },
  ];



  ativacaoEtapas = [
    { k: 'acordo', l: 'De acordo', dono: 'Comercial', gatilho: 'Kommo · negócio ganho' },
    { k: 'contrato', l: 'Contrato', dono: 'Comercial', gatilho: 'Autentique · assinatura detectada' },
    { k: 'pagamento', l: 'Pagamento', dono: 'Financeiro', gatilho: 'IUGU · primeira cobrança paga' },
    { k: 'ficha', l: 'Ficha', dono: 'Cliente', gatilho: 'Ficha · 10 seções concluídas' },
    { k: 'preparacao', l: 'Preparação', dono: 'Logística', gatilho: 'Checklist técnico concluído' },
    { k: 'envio', l: 'Envio', dono: 'Logística', gatilho: 'Correios · objeto entregue' },
    { k: 'teste', l: 'Teste guiado', dono: 'Comercial', gatilho: 'Dispositivo · alarme de teste recebido' },
    { k: 'bemestar', l: 'Bem-estar', dono: 'Bem-estar', gatilho: 'Janela definida com o cliente' },
    { k: 'ativo', l: 'Ativo', dono: '—', gatilho: 'Serviço em operação' },
  ];

  ativacaoEtapasPJ = [
    { k: 'reuniao', l: 'Reunião inicial', dono: 'Comercial', gatilho: 'Kommo · reunião registrada' },
    { k: 'analise', l: 'Análise técnica', dono: 'Suporte', gatilho: 'Laudo de ambiente concluído' },
    { k: 'proposta', l: 'Proposta', dono: 'Comercial', gatilho: 'Kommo · proposta enviada' },
    { k: 'testes', l: 'Perfil de testes', dono: 'Suporte', gatilho: 'Critérios de saída atingidos' },
    { k: 'pedido', l: 'Pedido do cliente', dono: 'Comercial', gatilho: 'Pedido ou ordem de serviço anexada' },
    { k: 'contrato', l: 'Contrato do cliente', dono: 'Jurídico', gatilho: 'Contrato assinado e anexado' },
    { k: 'compra', l: 'Compra e configuração', dono: 'Logística', gatilho: 'Equipamentos cadastrados' },
    { k: 'fichas', l: 'Fichas dos usuários', dono: 'Cliente', gatilho: 'Todas as fichas recebidas' },
    { k: 'envio', l: 'Associação e envio', dono: 'Logística', gatilho: 'Correios · objeto entregue' },
    { k: 'ativo', l: 'Ativo', dono: '—', gatilho: 'Serviço em operação' },
  ];

  ativacaoCriterios = [
    { c: 'Alarmes recebidos no período de teste', meta: '100% dos disparos', res: '18 de 18 disparos' },
    { c: 'Tempo médio de resposta da central', meta: 'até 40 segundos', res: '27 segundos' },
    { c: 'Autonomia de bateria em turno de 12h', meta: 'acima de 30% no fim do turno', res: '41% no fim do turno' },
    { c: 'Adesão dos supervisores ao protocolo', meta: 'acima de 80%', res: '72% · pendente' },
  ];

  recomendacoesAtendimento = {
    'Família Ramos': { texto: 'Falar com a Renata só por WhatsApp — ela não atende chamada de número desconhecido. O Gustavo pode ser acionado a qualquer hora, inclusive de madrugada.',
      whatsapp: ['Renata Ramos'], atenderComo: null, autor: 'Camila Duarte · pós-venda', quando: '14/08/26' },
    'Mineração Vale Sul': { texto: 'Atender como “Vale Sul Segurança”. O contrato é terceirizado e o trabalhador não sabe que o monitoramento é da LifeLink. Nunca mencionar a LifeLink na ligação.',
      whatsapp: [], atenderComo: 'Vale Sul Segurança', autor: 'Eduardo Salgado · gestor do contrato', quando: '02/08/26' },
    'Residencial Vida Plena': { texto: 'Avisar a enfermagem do residencial antes de acionar o SAMU. O ramal da portaria funciona 24h.',
      whatsapp: [], atenderComo: 'Vida Plena Assistência', autor: 'Bianca Ferreira · responsável', quando: '21/07/26' },
  };

  ativacoesPJ = [
    { id: 'AV-3042', empresa: 'Mineração Vale Sul', contato: 'Eduardo Salgado · gestor do contrato', kommo: '5120', etapa: 'fichas', dias: 6,
      unidades: 'Roncador e Minas Rio', dispositivos: 48, fichasRecebidas: 31, fichasTotal: 48, cidade: 'Roncador · MG',
      pedido: 'OS 88421 · anexada em 12/08', contrato: 'Contrato do cliente · anexado em 14/08',
      prazo: '24 meses', reajuste: 'IPCA anual', sla: 'resposta em 60s', multa: '20% do saldo',
      atenderComo: 'Vale Sul Segurança', recomendacao: 'Nunca mencionar a LifeLink na ligação. O trabalhador não sabe que o monitoramento é terceirizado.' },
    { id: 'AV-3041', empresa: 'Residencial Vida Plena', contato: 'Bianca Ferreira · responsável', kommo: '5112', etapa: 'testes', dias: 11,
      unidades: 'Corinto', dispositivos: 24, fichasRecebidas: 0, fichasTotal: 24, cidade: 'Corinto · MG',
      pedido: 'aguardando pedido', contrato: 'aguardando contrato',
      prazo: 'a definir', reajuste: 'a definir', sla: 'a definir', multa: 'a definir' },
    { id: 'AV-3040', empresa: 'Cooperativa Serra Azul', contato: 'Marcos Vinícius Teles · suprimentos', kommo: '5098', etapa: 'pedido', dias: 3,
      unidades: 'Sede e três filiais', dispositivos: 12, fichasRecebidas: 0, fichasTotal: 12, cidade: 'Ouro Branco · MG',
      pedido: 'em aprovação interna', contrato: 'minuta em revisão',
      prazo: '12 meses', reajuste: 'IGPM anual', sla: 'resposta em 90s', multa: '15% do saldo' },
    { id: 'AV-3039', empresa: 'Transportadora Norte Linha', contato: 'Cláudia Bittencourt · SESMT', kommo: '5081', etapa: 'analise', dias: 8,
      unidades: 'Pátio de Palmas', dispositivos: 30, fichasRecebidas: 0, fichasTotal: 30, cidade: 'Palmas · TO',
      pedido: 'aguardando pedido', contrato: 'aguardando contrato',
      prazo: 'a definir', reajuste: 'a definir', sla: 'a definir', multa: 'a definir' },
    { id: 'AV-3038', empresa: 'Usina Campo Verde', contato: 'Renan Piscitelli · engenharia', kommo: '5074', etapa: 'ativo', dias: 0,
      unidades: 'Usina e canavial', dispositivos: 62, fichasRecebidas: 62, fichasTotal: 62, cidade: 'Uberaba · MG',
      pedido: 'OS 87110 · anexada em 02/07', contrato: 'Contrato do cliente · anexado em 05/07',
      prazo: '36 meses', reajuste: 'IPCA anual', sla: 'resposta em 45s', multa: '25% do saldo',
      atenderComo: 'Campo Verde Saúde', recomendacao: 'Acionar a brigada da usina antes do SAMU. Ramal da guarita atende 24h.' },
  ];

  ativacaoPreparacao = [
    'Avaliar endereço e cobertura da operadora',
    'Definir modelo do dispositivo',
    'Configurar e atualizar firmware',
    'Testar na giga (sinal, botão, áudio, bateria)',
    'Cadastrar usuário e associar dispositivo',
    'Embalar com acessórios do plano',
    'Emitir etiqueta e agendar coleta',
  ];

  ativacaoEvidencias = [
    'Alarme de teste recebido pela central',
    'Localização válida no mapa',
    'Áudio bidirecional confirmado',
  ];

  ativacoes = [
    { id: 'AV-2108', responsavel: 'Marina Alves Pacheco', usuario: 'Dulce Alves Pacheco', kommo: '4821', etapa: 'ficha', dias: 3,
      cidade: 'Vitória · ES', operadora: 'Vivo', plano: 'Monitoramento 24h · R$ 199,00', acessorios: 'Pulseira x1', fichaSecoes: 6 },
    { id: 'AV-2107', responsavel: 'Teresa Vasconcelos Prado', usuario: 'Alzira Vasconcelos Prado', kommo: '4817', etapa: 'preparacao', dias: 1,
      cidade: 'Vila Velha · ES', operadora: 'Claro', plano: 'Monitoramento 24h · R$ 199,00', acessorios: 'Protetor x1 · Pulseira x1', fichaSecoes: 10 },
    { id: 'AV-2106', responsavel: 'Otacílio Bandeira Nunes', usuario: 'Aurora Bandeira Nunes', kommo: '4809', etapa: 'envio', dias: 2,
      cidade: 'Serra · ES', operadora: 'Vivo', plano: 'Monitoramento 24h · R$ 199,00', acessorios: 'Bracelete x1 · Clip x1', fichaSecoes: 10 },
    { id: 'AV-2105', responsavel: 'Solange Vilela Braga', usuario: 'Anselmo Vilela Braga', kommo: '4802', etapa: 'teste', dias: 1,
      cidade: 'Belo Horizonte · MG', operadora: 'TIM', plano: 'Monitoramento 24h · R$ 199,00', acessorios: '—', fichaSecoes: 10 },
    { id: 'AV-2104', responsavel: 'Adelina Moraes Tavares', usuario: 'Adelina Moraes Tavares', kommo: '4798', etapa: 'pagamento', dias: 8,
      cidade: 'Corinto · MG', operadora: 'Oi', plano: 'Monitoramento 24h · R$ 199,00', acessorios: '—', fichaSecoes: 0 },
    { id: 'AV-2103', responsavel: 'Sebastião Queiroz Pinto', usuario: '—', kommo: '4795', etapa: 'contrato', dias: 11,
      cidade: 'Palmas · TO', operadora: 'não informada', plano: 'Monitoramento 24h · R$ 199,00', acessorios: '—', fichaSecoes: 0 },
    { id: 'AV-2102', responsavel: 'Ercília Damasceno Rios', usuario: '—', kommo: '4790', etapa: 'acordo', dias: 2,
      cidade: 'Roncador · MG', operadora: 'não informada', plano: 'Monitoramento 24h · R$ 199,00', acessorios: '—', fichaSecoes: 0 },
    { id: 'AV-2101', responsavel: 'Nilza Aparecida Lemos', usuario: 'Nilza Aparecida Lemos Sobral', kommo: '4781', etapa: 'bemestar', dias: 1,
      cidade: 'Vitória · ES', operadora: 'Vivo', plano: 'Monitoramento 24h · R$ 199,00', acessorios: '—', fichaSecoes: 10 },
    { id: 'AV-2099', responsavel: 'Renata Ramos', usuario: 'Pedro José Ramos', kommo: '4774', etapa: 'ativo', dias: 0,
      cidade: 'Belo Horizonte · MG', operadora: 'Vivo', plano: 'Monitoramento 24h · R$ 199,00', acessorios: 'Clip x1', fichaSecoes: 10 },
  ];

  novoRegistroTipos = {
    simcard: { titulo: 'Novo SIM card', sub: 'linha de dados do dispositivo', acao: 'Cadastrar', feito: 'SIM card cadastrado',
      nota: 'O SIM card fica disponível no estoque até ser vinculado a um dispositivo na ficha dele.',
      campos: [
        { k: 'linha', l: 'LINHA *', tipo: 'texto', ph: '(00) 00000-0000' },
        { k: 'operadora', l: 'OPERADORA', tipo: 'select', opcoes: ['Vivo', 'Claro', 'TIM', 'Oi', 'Multi-operadora'] },
        { k: 'iccid', l: 'ICCID', tipo: 'texto', ph: '19 dígitos impressos no cartão' },
        { k: 'plano', l: 'PLANO', tipo: 'select', opcoes: ['Dados M2M 50MB', 'Dados M2M 200MB', 'Dados + voz', 'Internacional'] },
        { k: 'grupo', l: 'GRUPO', tipo: 'grupos', ph: 'Deixe vazio para estoque' },
      ] },
    acessorio: { titulo: 'Novo acessório', sub: 'carregador, cordão, base ou suporte', acao: 'Cadastrar', feito: 'Acessório cadastrado',
      nota: 'Acessórios entram no estoque e podem ser enviados junto de uma mobilização.',
      campos: [
        { k: 'tipo', l: 'TIPO *', tipo: 'select', opcoes: ['Carregador', 'Cordão', 'Base de carga', 'Suporte de cinto', 'Cabo USB'] },
        { k: 'modelo', l: 'MODELO COMPATÍVEL', tipo: 'select', opcoes: ['EV04', 'EV07B', 'EV07BX', 'GEN3', 'GEN4', 'GENX', 'Universal'] },
        { k: 'quantidade', l: 'QUANTIDADE', tipo: 'texto', ph: 'ex: 20' },
        { k: 'fornecedor', l: 'FORNECEDOR', tipo: 'texto', ph: 'Quem forneceu o lote' },
        { k: 'grupo', l: 'GRUPO', tipo: 'grupos', ph: 'Deixe vazio para estoque' },
      ] },
    chamado: { titulo: 'Abrir chamado', sub: 'suporte técnico ou dúvida de operação', acao: 'Abrir chamado', feito: 'Chamado aberto',
      nota: 'O chamado entra na fila do suporte com o seu nome como solicitante e prazo pela prioridade escolhida.',
      campos: [
        { k: 'titulo', l: 'TÍTULO *', tipo: 'texto', ph: 'Resuma o problema em uma linha' },
        { k: 'prioridade', l: 'PRIORIDADE', tipo: 'select', opcoes: ['Baixa', 'Média', 'Alta', 'Crítica'] },
        { k: 'origem', l: 'ORIGEM', tipo: 'select', opcoes: ['Operação', 'Cliente', 'Técnico', 'LIA'] },
        { k: 'dispositivo', l: 'DISPOSITIVO', tipo: 'dispositivos', ph: 'Opcional' },
        { k: 'descricao', l: 'DESCRIÇÃO', tipo: 'area', ph: 'O que aconteceu, quando e com quem…' },
      ] },
    equipe: { titulo: 'Novo usuário da equipe', sub: 'acesso interno da plataforma', acao: 'Enviar convite', feito: 'Convite enviado',
      nota: 'O acesso é a soma das funções. Marcar mais de uma função é normal: hoje a mesma pessoa acumula Vendas e Pós-venda.',
      campos: [
        { k: 'nome', l: 'NOME COMPLETO *', tipo: 'texto', ph: 'Nome como está no documento' },
        { k: 'email', l: 'E-MAIL CORPORATIVO', tipo: 'texto', ph: 'nome@lifelink.com.br' },
        { k: 'funcao', l: 'FUNÇÃO PRINCIPAL', tipo: 'select', opcoes: ['Monitoramento', 'Suporte técnico', 'Vendas', 'Pós-venda', 'Supervisão de monitoramento', 'Supervisão técnica', 'Supervisão comercial', 'Administração'] },
        { k: 'supervisao', l: 'SUPERVISÃO RESPONSÁVEL', tipo: 'select', opcoes: ['Cláudia Menezes', 'Rafael Duarte', 'Letícia Barros', 'Sem supervisão definida'] },
      ] },
    cliente: { titulo: 'Novo cliente', sub: 'o contrato completo é lançado depois, em Clientes', acao: 'Criar cliente', feito: 'Cliente criado sem contrato ativo',
      nota: 'O cliente nasce sem contrato ativo: já dá para cadastrar usuário, mas nenhum dispositivo é ativado antes de Vendas lançar plano e licenças.',
      campos: [
        { k: 'nome', l: 'NOME DO CLIENTE *', tipo: 'texto', ph: 'como aparece na plataforma e em todo alarme' },
        { k: 'tipo', l: 'TIPO', tipo: 'select', opcoes: ['Empresa', 'Prestador de serviço', 'Família'] },
        { k: 'documento', l: 'CNPJ OU CPF', tipo: 'texto', ph: 'de quem assina o contrato' },
        { k: 'responsavel', l: 'RESPONSÁVEL COMERCIAL', tipo: 'select', opcoes: ['Letícia Barros', 'Diego Moreira'] },
      ] },
    usuario: { titulo: 'Novo usuário', sub: 'pessoa monitorada, familiar ou responsável', acao: 'Cadastrar', feito: 'Usuário cadastrado',
      nota: 'O convite de acesso é enviado por e-mail depois do cadastro. Sem dispositivo vinculado, a pessoa entra como contato.',
      campos: [
        { k: 'nome', l: 'NOME COMPLETO *', tipo: 'texto', ph: 'Nome como está no documento' },
        { k: 'tipo', l: 'TIPO', tipo: 'select', opcoes: ['Usuário', 'Familiar', 'Contato de emergência', 'Gestor do contrato', 'Inspetor'] },
        { k: 'grupo', l: 'GRUPO', tipo: 'grupos', ph: 'Selecione…' },
        { k: 'dispositivo', l: 'DISPOSITIVO', tipo: 'dispositivos', ph: 'Opcional' },
        { k: 'telefone', l: 'TELEFONE', tipo: 'texto', ph: '(00) 00000-0000' },
        { k: 'email', l: 'E-MAIL', tipo: 'texto', ph: 'para o convite de acesso' },
      ] },
    operador: { titulo: 'Novo operador', sub: 'acesso à central de monitoramento', acao: 'Cadastrar', feito: 'Operador cadastrado',
      nota: 'O operador só passa a receber alarmes depois de entrar em plantão pela primeira vez.',
      campos: [
        { k: 'nome', l: 'NOME COMPLETO *', tipo: 'texto', ph: 'Nome como está no documento' },
        { k: 'perfil', l: 'PERFIL', tipo: 'select', opcoes: ['Operador', 'Supervisor', 'Operador em treinamento'] },
        { k: 'supervisor', l: 'SUPERVISOR', tipo: 'select', opcoes: ['Larissa Nunes', 'Marcos Lima'] },
        { k: 'plantao', l: 'PLANTÃO', tipo: 'select', opcoes: ['06h–18h', '18h–06h', 'Sob escala'] },
        { k: 'email', l: 'E-MAIL CORPORATIVO', tipo: 'texto', ph: 'nome@lifelink.com.br' },
      ] },
    mobilizacao: { titulo: 'Nova mobilização', sub: 'envio de equipamento ao cliente', acao: 'Registrar', feito: 'Mobilização registrada',
      nota: 'A mobilização fica em trânsito até o cliente confirmar o recebimento na plataforma.',
      campos: [
        { k: 'dispositivo', l: 'DISPOSITIVO *', tipo: 'dispositivos', ph: 'Selecione…' },
        { k: 'tipo', l: 'TIPO', tipo: 'select', opcoes: ['Mobilização', 'Troca em campo', 'Reposição de acessório'] },
        { k: 'grupo', l: 'GRUPO DE DESTINO', tipo: 'grupos', ph: 'Selecione…' },
        { k: 'transportadora', l: 'TRANSPORTADORA', tipo: 'texto', ph: 'ex: Correios · Sedex' },
        { k: 'rastreio', l: 'CÓDIGO DE RASTREIO', tipo: 'texto', ph: 'Deixe em branco se entregue em mãos' },
        { k: 'previsao', l: 'PREVISÃO DE ENTREGA', tipo: 'data' },
      ] },
  };

  bemEstarChamadas = [
    { id: 'BE-2044', usuario: 'José Francisco', idade: 71, grupo: 'Residencial Vida Plena', dispositivo: 'SPTXB0044', telefone: '(38) 99871-4402', dia: '20/08/26', janela: '09:00', frequencia: 'Semanal', status: 'Agendada', responsavel: 'Bianca Souza', ultima: '02/08/26 · sem intercorrência' },
    { id: 'BE-2043', usuario: 'Antônio Ferreira', idade: 68, grupo: 'Residencial Vida Plena', dispositivo: 'EV07B0033', telefone: '(38) 99456-2233', dia: '20/08/26', janela: '09:40', frequencia: 'Semanal', status: 'Agendada', responsavel: 'Bianca Souza', ultima: '01/08/26 · orientado a procurar a UBS' },
    { id: 'BE-2042', usuario: 'Pedro José', idade: 84, grupo: 'Família Ramos', dispositivo: 'EV07B0078', telefone: '(31) 99888-2211', dia: '20/08/26', janela: '10:15', frequencia: 'Quinzenal', status: 'Sem resposta', responsavel: 'LIA', ultima: '26/07/26 · sem intercorrência' },
    { id: 'BE-2041', usuario: 'José Maria', idade: 79, grupo: 'Família Maria Silva', dispositivo: 'EV040099', telefone: '(34) 99123-4455', dia: '20/08/26', janela: '11:00', frequencia: 'Semanal', status: 'Agendada', responsavel: 'Felipe Torres', ultima: '02/08/26 · sem intercorrência' },
    { id: 'BE-2040', usuario: 'Beatriz Nunes', idade: 76, grupo: 'Família Nunes', dispositivo: 'EV040110', telefone: '(11) 98123-7788', dia: '20/08/26', janela: '14:30', frequencia: 'Mensal', status: 'Agendada', responsavel: 'Felipe Torres', ultima: '10/07/26 · sem intercorrência' },
    { id: 'BE-2039', usuario: 'Marco Antonio', idade: 66, grupo: 'Residencial Vida Plena', dispositivo: 'SPGN40145', telefone: '(38) 99444-1290', dia: '19/08/26', janela: '15:20', frequencia: 'Semanal', status: 'Conduzida pela LIA', responsavel: 'LIA', ultima: '25/07/26 · sem intercorrência' },
    { id: 'BE-2038', usuario: 'Renata Ramos', idade: 58, grupo: 'Família Ramos', dispositivo: 'EV07B0078', telefone: '(31) 99777-3300', dia: '19/08/26', janela: '11:40', frequencia: 'Mensal', status: 'Realizada', responsavel: 'Bianca Souza', ultima: '05/07/26 · sem intercorrência' },
    { id: 'BE-2037', usuario: 'João Tadeu', idade: 47, grupo: 'Mineração Vale Sul', dispositivo: 'SPTXN0053', telefone: '+1 838-877-1122', dia: '19/08/26', janela: '08:10', frequencia: 'Semanal', status: 'Realizada', responsavel: 'Felipe Torres', ultima: '28/07/26 · sem intercorrência' },
    { id: 'BE-2036', usuario: 'Lucas Andrade', idade: 39, grupo: 'Mineração Vale Sul', dispositivo: 'EV7BX0069', telefone: '(38) 99777-4411', dia: '20/08/26', janela: '16:00', frequencia: 'Semanal', status: 'Reagendada', responsavel: 'Felipe Torres', ultima: '13/08/26 · sem intercorrência' },
    { id: 'BE-2035', usuario: 'Antônio Ferreira', idade: 68, grupo: 'Residencial Vida Plena', dispositivo: 'EV07B0033', telefone: '(38) 99456-2233', dia: '19/08/26', janela: '09:40', frequencia: 'Semanal', status: 'Realizada', responsavel: 'LIA', ultima: '12/08/26 · sem intercorrência' },
  ];

  bemEstarRoteiro = [
    { titulo: 'Identificação', pergunta: 'Confirme com quem você está falando e avise que a ligação fica registrada no acompanhamento.',
      opcoes: ['Identidade confirmada', 'Atendeu o cuidador', 'Não quis conversar agora'] },
    { titulo: 'Como está hoje', pergunta: 'Pergunte como a pessoa está se sentindo desde a última ligação.',
      opcoes: ['Bem, sem queixa', 'Dor ou desconforto', 'Tristeza ou desânimo', 'Confusão ou sonolência'] },
    { titulo: 'Medicação e alimentação', pergunta: 'Confirme se a medicação do dia foi tomada e se as refeições estão em dia.',
      opcoes: ['Medicação em dia', 'Esqueceu uma dose', 'Remédio acabando', 'Comeu pouco'] },
    { titulo: 'Mobilidade e casa', pergunta: 'Verifique deslocamento, equilíbrio e se houve queda ou quase-queda no período.',
      opcoes: ['Anda sem ajuda', 'Tontura ou desequilíbrio', 'Houve queda', 'Casa sem obstáculos'] },
    { titulo: 'Rede de apoio', pergunta: 'Confirme quem passa na casa nos próximos dias e se a pessoa quer que alguém seja avisado.',
      opcoes: ['Tem visita marcada', 'Vai ficar sozinho', 'Pediu para avisar familiar', 'Nada a registrar'] },
  ];

  bemEstarTentativasLia = [
    { quando: 'Agora', canal: 'Áudio pelo próprio dispositivo' },
    { quando: 'Em 10 min', canal: 'Ligação para o telefone do usuário' },
    { quando: 'Em 30 min', canal: 'Ligação para o contato de apoio' },
  ];

  bemEstarDesfechos = ['Sem intercorrência', 'Avisar familiar', 'Abrir atendimento', 'Reagendar chamada'];

  auditCasos = [
    { id: 'AU-0031', abertura: '18/08/26', hora: '09:20', origem: 'Reclamação de cliente', reclamante: 'Renata Ramos (familiar)',
      usuario: 'Otávio Ramos', dispositivo: 'EV07B0078', grupo: 'Família Ramos', responsavel: 'Larissa Nunes (Supervisão de monitoramento)',
      status: 'Em apuração', janela: '17/08/26 21:00 a 18/08/26 03:00',
      relato: 'A familiar relatou que o usuário caiu no banheiro por volta das 22h e que ninguém da central ligou para prestar socorro.',
      conclusao: 'Em apuração. O alarme de queda foi recebido às 22h04 e a triagem da LIA classificou como possível falso positivo por ausência de movimento posterior.',
      responsabilidade: 'A definir. A escala mostra operadora única no turno, com dois atendimentos simultâneos no mesmo minuto.',
      ressarcimento: 'Não aplicável — sem dano patrimonial.',
      evidencias: [
        { hora: '22:04', fonte: 'Alarme', texto: 'Queda detectada no EV07B0078 · confiança média · local Rua Pernambuco, 1120' },
        { hora: '22:04', fonte: 'LIA', texto: 'Triagem automática classificou como possível falso positivo e enfileirou para confirmação humana' },
        { hora: '22:06', fonte: 'Ligação', texto: 'Tentativa de contato com o usuário · sem resposta após 45 segundos' },
        { hora: '22:07', fonte: 'Escala', texto: 'Camila Duarte era a única operadora em plantão, com dois atendimentos abertos' },
        { hora: '22:31', fonte: 'Atendimento', texto: 'Caso encerrado como sem intercorrência, sem contato com familiar' },
        { hora: '22:31', fonte: 'Log', texto: 'Triagem alterada de Na fila para Resolvido por Camila Duarte' },
        { hora: '22:04', fonte: 'Localização', texto: 'Última posição dentro do ponto de interesse Casa · sem deslocamento nas 5 horas seguintes' },
        { hora: '22:04', fonte: 'Dispositivo', texto: 'Bateria em 82% e sinal CSQ 24 · nenhuma falha técnica no período' },
      ] },
    { id: 'AU-0030', abertura: '11/08/26', hora: '15:48', origem: 'Alarme sem atendimento no prazo', reclamante: 'Detectado pela operação',
      usuario: 'João Tadeu', dispositivo: 'SPTXN0053', grupo: 'Mineração Vale Sul', responsavel: 'Rafael Nogueira (Supervisão de suporte)',
      status: 'Concluída', janela: '10/08/26 13:00 a 10/08/26 15:00',
      relato: 'Alarme de sinal fraco ficou 42 minutos sem triagem, acima do limite de 15 minutos previsto no contrato.',
      conclusao: 'Procedente. O alarme técnico não gerou aviso sonoro porque a regra de escalonamento estava configurada só para emergências.',
      responsabilidade: 'Falha de configuração da plataforma, não do operador. Regra corrigida em 12/08.',
      ressarcimento: 'Não aplicável — sem dano ao equipamento nem ao usuário.',
      evidencias: [
        { hora: '13:58', fonte: 'Alarme', texto: 'Sinal de operadora abaixo do limiar no SPTXN0053' },
        { hora: '13:58', fonte: 'Log', texto: 'Alarme técnico registrado sem acionamento de aviso sonoro' },
        { hora: '13:58', fonte: 'Dispositivo', texto: 'CSQ 8 por 42 minutos · limiar contratado é 12' },
        { hora: '14:40', fonte: 'Atendimento', texto: 'Primeira triagem humana, 42 minutos após o evento' },
        { hora: '12/08', fonte: 'Log', texto: 'Regra de escalonamento alterada para incluir alarmes técnicos por Marina Prado' },
      ] },
    { id: 'AU-0029', abertura: '05/08/26', hora: '10:12', origem: 'Sinistro com dano patrimonial', reclamante: 'Helena Maria (Supervisora)',
      usuario: 'José Francisco', dispositivo: 'SPTXB0044', grupo: 'Residencial Vida Plena', responsavel: 'Bruno Salles (Suporte técnico)',
      status: 'Concluída', janela: '22/04/26 a 05/08/26',
      relato: 'Equipamento devolvido com carcaça trincada e botão SOS com curso irregular. Cliente contesta a cobrança de indenização.',
      conclusao: 'Procedente em parte. O laudo LD-0231 atesta dano por impacto, incompatível com uso normal.',
      responsabilidade: 'Do cliente, conforme cláusula de conservação do contrato.',
      ressarcimento: 'Indenização de R$ 1.280,00 lançada na medição de agosto.',
      evidencias: [
        { hora: '22/04', fonte: 'Movimentação', texto: 'Desmobilização MV-900-01 recebida no almoxarifado LifeLink BH' },
        { hora: '22/04', fonte: 'Laudo', texto: 'LD-0231 · resultado Irreparável · dano por impacto · marcado para indenização' },
        { hora: '23/04', fonte: 'Log', texto: 'Marcador A ser indenizado aplicado ao SPTXB0044 por Bruno Salles' },
        { hora: '05/08', fonte: 'Cobrança', texto: 'Indenização incluída na medição do período por Letícia Barros' },
      ] },
    { id: 'AU-0028', abertura: '28/07/26', hora: '17:05', origem: 'Pedido LGPD do titular', reclamante: 'Dulce Alves Pacheco',
      usuario: 'Dulce Alves Pacheco', dispositivo: 'EV040121', grupo: 'Família Pacheco', responsavel: 'Fernanda Costa (Administração)',
      status: 'Improcedente', janela: '01/07/26 a 28/07/26',
      relato: 'Titular questionou quem acessou seu histórico de localização no mês.',
      conclusao: 'Improcedente quanto a acesso indevido. Os três acessos no período foram de operadores em atendimento ativo, todos com justificativa registrada.',
      responsabilidade: 'Nenhuma. Relatório de acessos enviado ao titular em 30/07.',
      ressarcimento: 'Não aplicável.',
      evidencias: [
        { hora: '04/07', fonte: 'Log', texto: 'Acesso ao histórico de localização por Camila Duarte · justificativa: atendimento AL-1038' },
        { hora: '19/07', fonte: 'Log', texto: 'Acesso ao histórico de localização por Rodrigo Alves · justificativa: atendimento AL-1041' },
        { hora: '26/07', fonte: 'Log', texto: 'Acesso aos números de contato por Marina Prado · justificativa: chamado CH-0409' },
        { hora: '30/07', fonte: 'Relatório', texto: 'Relatório de acessos do titular gerado e enviado por Fernanda Costa' },
      ] },
  ];
  auditCasoStatus = {
    'Aberta': { bg: '#EAF3FE', fg: '#1D6FB8' },
    'Em apuração': { bg: '#FFF3D6', fg: '#8A5B00' },
    'Concluída': { bg: '#E8F7EC', fg: '#0A7A2E' },
    'Improcedente': { bg: '#F3F4F9', fg: '#6B6E79' },
  };
  auditGatilhos = ['Reclamação de cliente', 'Incidente identificado pela operação', 'Alarme sem atendimento no prazo',
    'Exigência contratual ou de cliente PJ', 'Pedido LGPD do titular', 'Suspeita de uso indevido de acesso', 'Sinistro com dano patrimonial'];
  auditFonteCores = {
    'Alarme': { bg: '#FDE9E4', fg: '#D6431B' }, 'Atendimento': { bg: '#FFF3D6', fg: '#8A5B00' },
    'Ligação': { bg: '#EAF3FE', fg: '#1D6FB8' }, 'Log': { bg: '#F3F4F9', fg: '#6B6E79' },
    'Escala': { bg: '#F0EDFB', fg: '#5949C2' }, 'LIA': { bg: '#F0EDFB', fg: '#5949C2' },
    'Laudo': { bg: '#E8F7EC', fg: '#0A7A2E' }, 'Movimentação': { bg: '#EAF3FE', fg: '#1D6FB8' },
    'Cobrança': { bg: '#FDEBE6', fg: '#B03318' }, 'Relatório': { bg: '#F3F4F9', fg: '#6B6E79' },
    'Localização': { bg: '#EAF3FE', fg: '#1D6FB8' }, 'Dispositivo': { bg: '#FFF3D6', fg: '#8A5B00' },
  };

  titles = {
    painel: 'Painel', dispositivos: 'Dispositivos', usuarios: 'Usuários', clientes: 'Clientes', alarmes: 'Alarmes',
    atendimento: 'Atendimento', atendimentosList: 'Atendimentos', bemEstar: 'Bem-estar', operadores: 'Operadores', mobilizacoes: 'Movimentações',
    relatorios: 'Relatórios', suporte: 'Suporte', auditoria: 'Auditoria', regras: 'Parâmetros', mensagens: 'Mensagens',
  };
  hiddenScreens = { meuPerfil: 'Meu perfil', financeiro: 'Faturamento', novoDispositivo: 'Novo dispositivo', dispositivoFicha: 'Ficha do dispositivo', laudoFicha: 'Laudo técnico', usuarioFicha: 'Ficha do usuário', ativacao: 'Ativações em andamento', telefonia: 'Parâmetros', clienteFicha: 'Ficha do cliente', configuracoes: 'Configurações', novoContrato: 'Contrato do cliente' };

  equipe = [
    { id: 1, nome: 'Fernanda Costa', email: 'fernanda@lifelink.com.br', f: ['Administração'], sup: '—', acesso: 'Hoje, 08:12', sit: 'Ativo', det: 'acesso total' },
    { id: 2, nome: 'Cláudia Menezes', email: 'claudia@lifelink.com.br', f: ['Supervisão de monitoramento', 'Monitoramento'], sup: '—', acesso: 'Hoje, 07:40', sit: 'Ativo', det: 'supervisiona 6 pessoas' },
    { id: 3, nome: 'Camila Duarte', email: 'camila@lifelink.com.br', f: ['Monitoramento'], sup: 'Cláudia Menezes', acesso: 'Hoje, 06:02', sit: 'Em plantão', det: 'turno até 14:00' },
    { id: 4, nome: 'Bruno Salles', email: 'bruno@lifelink.com.br', f: ['Monitoramento'], sup: 'Cláudia Menezes', acesso: 'Ontem, 22:15', sit: 'Ativo' },
    { id: 5, nome: 'Helena Castro', email: 'helena@lifelink.com.br', f: ['Monitoramento'], sup: 'Cláudia Menezes', acesso: '—', sit: 'Convite pendente', det: 'enviado há 2 dias' },
    { id: 6, nome: 'Rafael Duarte', email: 'rafael.duarte@lifelink.com.br', f: ['Supervisão técnica', 'Suporte técnico'], sup: '—', acesso: 'Hoje, 09:03', sit: 'Ativo', det: 'supervisiona 3 pessoas' },
    { id: 7, nome: 'Rafael Lima', email: 'rafael.lima@lifelink.com.br', f: ['Suporte técnico'], sup: 'Rafael Duarte', acesso: 'Hoje, 08:55', sit: 'Ativo' },
    { id: 8, nome: 'Letícia Barros', email: 'leticia@lifelink.com.br', f: ['Supervisão comercial', 'Vendas', 'Pós-venda'], sup: '—', acesso: 'Hoje, 09:41', sit: 'Ativo', det: '28 contratos na carteira' },
    { id: 9, nome: 'Diego Moreira', email: 'diego@lifelink.com.br', f: ['Pós-venda'], sup: '—', acesso: 'Ontem, 18:30', sit: 'Férias', det: 'coberto por Letícia até 22/08' },
    { id: 10, nome: 'Tiago Moraes', email: 'tiago@lifelink.com.br', f: ['Suporte técnico'], sup: 'Rafael Duarte', acesso: '14/08, 17:20', sit: 'Inativo', det: 'desde 15/08' },
  ];

  mascararFone(t) {
    if (!t || typeof t !== 'string') return t;
    const fim = t.replace(/\D/g, '').slice(-4);
    return '(••) •••••-' + fim;
  }

  mascararFundo(valor, chave) {
    const chaves = { nome: 1, usuario: 1, usuarioRef: 1, usuarioCadastrado: 1, local: 1, endereco: 1, contato: 1, vinculo: 1, responsavel: 1, cliente: 1, titular: 1, supervisor: 1, supervisorCadastrado: 1, relacao: 1, autor: 0 };
    if (typeof valor === 'string') {
      if (chave === 'numero' || chave === 'linha' || chave === 'telefone') return this.mascararFone(valor);
      if (chave === 'cpf' || chave === 'doc') return '•••.•••.•••-' + valor.replace(/\D/g, '').slice(-2);
      if (chave === 'email') return valor.replace(/^[^@]+/, '••••••');
      if (chave === 'lat' || chave === 'lng') return '••,•••••';
      return chaves[chave] ? this.mascarar(valor) : valor;
    }
    if (Array.isArray(valor)) return valor.map(v => this.mascararFundo(v, chave));
    if (valor && typeof valor === 'object') {
      const out = {};
      Object.keys(valor).forEach(k => { out[k] = this.mascararFundo(valor[k], k); });
      return out;
    }
    return valor;
  }

  aplicarDemo(on) {
    const campos = ['users', 'alarmsData', 'atendimentosData', 'bemEstarChamadas', 'casosPorId', 'casoBase', 'userFichas', 'devices', 'tickets', 'medicaoLinhas', 'ligacoesRecentes', 'campoLogs', 'laudos', 'cobrancaContratos', 'ativacoes', 'ativacoesPJ'];
    if (on && !this._semDemo) {
      this._semDemo = {};
      campos.forEach(k => { this._semDemo[k] = this[k]; });
      campos.forEach(k => { this[k] = this.mascararFundo(this._semDemo[k], k); });
    } else if (!on && this._semDemo) {
      campos.forEach(k => { this[k] = this._semDemo[k]; });
      this._semDemo = null;
    }
    if (typeof document !== 'undefined' && document.body) document.body.setAttribute('data-demo', on ? '1' : '0');
  }

  configSecoes = [
    { k: 'equipe', nome: 'Equipe', desc: 'quem da nossa equipe entra na plataforma e com quais funções' },
    { k: 'acesso', nome: 'Regras de acesso', desc: 'o que cada função pode fazer dentro da plataforma' },
    { k: 'catalogo', nome: 'Catálogo de dispositivos', desc: 'fornecedores e modelos que podem ser cadastrados' },
    { k: 'automaticas', nome: 'Notificações automáticas', desc: 'quais eventos disparam aviso e por quais canais' },
    { k: 'demo', nome: 'Modo demonstração', desc: 'dados reais com identidade mascarada, para apresentar sem exposição' },
    { k: 'voz', nome: 'Parâmetros de voz', desc: 'telefonia, gravação e roteamento das chamadas da central' },
  ];

  mascarar(texto) {
    if (!texto || typeof texto !== 'string') return texto;
    return texto.split(' ').map((p, i) => (i === 0 || p.length < 3 ? p : p[0] + '•••')).join(' ');
  }

  clienteEstados = { 'Grupo Demonstração': 'Rascunho', 'Indústria Demonstração': 'Contrato ou OS' };

  clienteValores = { 'Mineração Vale Sul': 68.5, 'Residencial Vida Plena': 94, 'Indústria Demonstração': 72 };

  clienteEtapasFamilia = [
    { nome: 'Rascunho', dono: 'Vendas' },
    { nome: 'Contrato assinado', dono: 'Cliente' },
    { nome: 'Pago', dono: 'Cliente · checkout' },
    { nome: 'Em preparação', dono: 'Suporte técnico' },
    { nome: 'Em trânsito', dono: 'Logística' },
    { nome: 'Em uso', dono: 'Operação' },
  ];

  clienteEtapasEmpresa = [
    { nome: 'Rascunho', dono: 'Vendas' },
    { nome: 'Contrato ou OS', dono: 'Cliente' },
    { nome: 'Lançado no ERP', dono: 'Vendas' },
    { nome: 'Em preparação', dono: 'Suporte técnico' },
    { nome: 'Em trânsito', dono: 'Logística' },
    { nome: 'Em uso', dono: 'Operação' },
  ];

  clienteEtapas = [
    { nome: 'Rascunho', dono: 'Vendas' },
    { nome: 'Contrato assinado', dono: 'Cliente' },
    { nome: 'Pago', dono: 'Financeiro' },
    { nome: 'Em preparação', dono: 'Suporte técnico' },
    { nome: 'Em trânsito', dono: 'Logística' },
    { nome: 'Em uso', dono: 'Operação' },
  ];

  clienteBola = {
    'Rascunho': 'a bola está com Vendas: falta lançar plano e licenças',
    'Contrato assinado': 'a bola está com o cliente: aguardando o primeiro pagamento',
    'Pago': 'a bola está com o Suporte técnico: dispositivos a preparar',
    'Em preparação': 'a bola está com o Suporte técnico: equipamento em teste',
    'Em trânsito': 'a bola está com o cliente: aguardando confirmação de recebimento',
    'Em uso': 'ninguém trava nada: contrato em operação normal',
    'Contrato ou OS': 'a bola está com o cliente: aguardando contrato assinado ou ordem de serviço',
    'Lançado no ERP': 'a bola está com Vendas: lançar no ERP libera o preparo, sem esperar o pagamento',
  };

  clienteResponsavel = {
    'Mineração Vale Sul': 'Letícia Barros',
    'Residencial Vida Plena': 'Diego Moreira',
    'Família Ramos': 'Letícia Barros',
    'Família Maria Silva': 'Diego Moreira',
    'Família Nunes': 'Letícia Barros',
  };

  ausencias = { 'Diego Moreira': { de: '15/08', ate: '22/08', substituto: 'Letícia Barros' } };

  csqVals(csq, dispositivo) {
    const offc = '#DCDDE4';
    if (/^(SP|BI)/.test(dispositivo || '')) {
      return { csqShow: false, csqSat: true, csq: null, csqBars: 0, csqColor: '#9FA1AC',
        csqB1: offc, csqB2: offc, csqB3: offc, csqB4: offc,
        csqTextStyle: { display: 'none' },
        csqSatStyle: { font: "700 9px 'Vin Mono',monospace", color: '#6B6E79', background: '#F3F4F9', padding: '1px 5px', borderRadius: 4, flex: 'none', letterSpacing: '.04em' } };
    }
    const n = csq == null ? 0 : csq;
    const bars = n >= 20 ? 4 : n >= 15 ? 3 : n >= 10 ? 2 : n >= 2 ? 1 : 0;
    const cor = bars >= 3 ? '#0AA83B' : bars === 2 ? '#B15E00' : '#D6431B';
    const off = '#DCDDE4';
    return { csqShow: true, csqSat: false, csq: n, csqBars: bars, csqColor: cor,
      csqB1: bars >= 1 ? cor : off, csqB2: bars >= 2 ? cor : off, csqB3: bars >= 3 ? cor : off, csqB4: bars >= 4 ? cor : off,
      csqTextStyle: { font: "700 10px 'Vin Mono',monospace", color: cor, flex: 'none' },
      csqSatStyle: { display: 'none' } };
  }

  prefsAvisoVals() {
    const s = this.state || {};
    const quem = s.pvAberto;
    if (!quem) return null;
    const u = (this.users || []).find(x => x.nome === quem) || {};
    const todosCanais = s.pvCanais || {};
    const todosEventos = s.pvEventos || {};
    const todosSilencio = s.pvSilencio || {};
    const canais = todosCanais[quem] || { app: true, email: true };
    const eventos = todosEventos[quem] || { alarme: true, desfecho: true };
    const trilha = (on) => ({ width: 38, height: 22, flex: 'none', borderRadius: 11, background: on ? '#6F61D3' : '#DFE0EA', padding: 3, display: 'flex', justifyContent: on ? 'flex-end' : 'flex-start', cursor: 'pointer' });
    const bola = { width: 16, height: 16, borderRadius: '50%', background: '#fff' };
    const linha = (i) => ({ display: 'flex', gap: 12, alignItems: 'center', padding: '13px 15px', borderTop: i === 0 ? 'none' : '1px solid #EFF0F6' });
    const ehInspetor = u.tipo === 'Inspetor';
    return {
      quem: quem,
      sub: (u.tipo || '—') + ' · ' + (u.grupo || '—'),
      intro: ehInspetor
        ? 'Inspetor acompanha sem operar: recebe o que aconteceu, nunca um pedido de ação.'
        : 'Escolha por onde esta pessoa é avisada e do que ela é avisada. Alarme em curso mostra só status e horário; o relato completo chega na conclusão.',
      canais: [
        { k: 'app', nome: 'Aplicativo', desc: 'Aviso na tela do celular, com som.' },
        { k: 'email', nome: 'E-mail', desc: 'Resumo escrito, com o histórico do atendimento.' },
        { k: 'whats', nome: 'Mensagem de texto', desc: 'Para quem não instala aplicativo.' },
        { k: 'ligacao', nome: 'Ligação da central', desc: 'A central liga em alarme crítico. Vale só para contato de emergência.' },
      ].map((c, i) => {
        const on = !!canais[c.k];
        return {
          nome: c.nome, desc: c.desc, rowStyle: linha(i), trilhaStyle: trilha(on), bolaStyle: bola,
          toggle: () => { const m = { ...canais }; if (m[c.k]) delete m[c.k]; else m[c.k] = true; this.setState({ pvCanais: { ...todosCanais, [quem]: m } }); },
        };
      }),
      eventos: [
        { k: 'alarme', nome: 'Alarme aberto', desc: 'Na hora em que a central recebe.' },
        { k: 'desfecho', nome: 'Desfecho do atendimento', desc: 'Quando a central conclui e escreve o que houve.' },
        { k: 'bemEstar', nome: 'Chamada de bem-estar', desc: 'Resultado de cada ligação de acompanhamento.' },
        { k: 'semSinal', nome: 'Dispositivo sem comunicação', desc: 'Aparelho descarregado ou fora de área por muito tempo.' },
      ].map((c, i) => {
        const on = !!eventos[c.k];
        return {
          nome: c.nome, desc: c.desc, rowStyle: linha(i), trilhaStyle: trilha(on), bolaStyle: bola,
          toggle: () => { const m = { ...eventos }; if (m[c.k]) delete m[c.k]; else m[c.k] = true; this.setState({ pvEventos: { ...todosEventos, [quem]: m } }); },
        };
      }),
      silencio: todosSilencio[quem] || 'Sem silêncio: avisa a qualquer hora',
      setSilencio: (e) => this.setState({ pvSilencio: { ...todosSilencio, [quem]: e.target.value } }),
      nota: 'Silêncio nunca vale para alarme crítico: SOS e queda avisam sempre, em qualquer horário.',
      fechar: () => this.setState({ pvAberto: null }),
      salvar: () => this.setState({ pvAberto: null }),
    };
  }

  carteiraVals() {
    const s = this.state || {};
    const quem = s.ctAberto;
    if (!quem) return null;
    const p = (this.equipe || []).find(x => x.nome === quem) || {};
    const temCarteira = (p.f || []).some(f => f === 'Vendas' || f === 'Pós-venda' || f === 'Supervisão comercial');
    const contratos = Object.keys(this.clienteResponsavel).filter(c => this.clienteResponsavel[c] === quem);
    const lancadas = s.ctAusencias || {};
    const ausencia = Object.prototype.hasOwnProperty.call(lancadas, quem) ? lancadas[quem] : this.ausencias[quem];
    const mesmasFuncoes = (this.equipe || []).filter(x => x.nome !== quem && (x.f || []).some(f => (p.f || []).indexOf(f) > -1)).map(x => x.nome);
    const comerciais = (this.equipe || []).filter(x => x.nome !== quem && (x.f || []).some(f => f === 'Vendas' || f === 'Pós-venda' || f === 'Supervisão comercial')).map(x => x.nome);
    const colegas = mesmasFuncoes.length ? mesmasFuncoes : comerciais;
    return {
      quem: quem,
      sub: (p.f || []).join(' · '),
      temCarteira: temCarteira,
      semCarteira: !temCarteira,
      contratos: contratos.map((c, i) => ({
        nome: c,
        rowStyle: { display: 'flex', gap: 12, alignItems: 'center', padding: '12px 15px', borderTop: i === 0 ? 'none' : '1px solid #F3F4F9' },
        realocar: () => this.setState({ ctRealocar: c, ctDestino: comerciais[0] || '' }),
      })),
      totalContratos: contratos.length + (contratos.length === 1 ? ' contrato nesta carteira' : ' contratos nesta carteira'),
      vazio: contratos.length === 0,
      realocando: s.ctRealocar || '',
      destino: s.ctDestino || (comerciais[0] || ''),
      setDestino: (e) => this.setState({ ctDestino: e.target.value }),
      colegas: colegas.map(n => ({ nome: n })),
      destinoColegas: comerciais.map(n => ({ nome: n })),
      confirmarRealocar: () => this.setState({ ctRealocar: null }),
      cancelarRealocar: () => this.setState({ ctRealocar: null }),
      temAusencia: !!ausencia,
      ausenciaLabel: ausencia ? 'Ausente de ' + ausencia.de + ' até ' + ausencia.ate + ', coberto por ' + ausencia.substituto : '',
      de: s.ctDe || '', setDe: (e) => this.setState({ ctDe: e.target.value }),
      ate: s.ctAte || '', setAte: (e) => this.setState({ ctAte: e.target.value }),
      substituto: s.ctSub || (colegas[0] || ''),
      setSubstituto: (e) => this.setState({ ctSub: e.target.value }),
      lancar: () => this.setState({ ctAusencias: { ...lancadas, [quem]: { de: s.ctDe || 'hoje', ate: s.ctAte || 'sem data de volta', substituto: s.ctSub || (colegas[0] || 'a definir') } }, ctDe: '', ctAte: '' }),
      encerrarAusencia: () => this.setState({ ctAusencias: { ...lancadas, [quem]: null } }),
      fechar: () => this.setState({ ctAberto: null, ctRealocar: null }),
    };
  }

  supervisoesVals() {
    const s = this.state || {};
    const cliente = s.clienteAberto || (this.groups[0] || {}).nome || '—';
    const nomes = this.clienteSupervisoes[cliente] || [];
    const gSup = (this.groups || []).find(x => x.nome === cliente) || {};
    const usuarios = (this.users || []).filter(u => u.grupo === cliente && u.tipo === 'Usuário');
    const totalMembros = parseInt(gSup.membros, 10) || usuarios.length;
    const responsaveis = { 'Turno da manhã': 'Patrícia Andrade', 'Turno da noite': 'Rita Camargo', 'Frota e campo': 'Alan Peixoto', 'Ala A': 'Bianca Ferreira', 'Ala B': 'Sônia Prado', 'Home care': 'a definir' };
    const porSup = (i) => usuarios.filter((u, k) => nomes.length ? k % nomes.length === i : false);
    const modal = s.svAberto;
    return {
      vazio: nomes.length === 0,
      lista: nomes.map((n, i) => {
        const gente = porSup(i);
        const quantos = nomes.length ? Math.floor(totalMembros / nomes.length) + (i < totalMembros % nomes.length ? 1 : 0) : 0;
        const semResp = (responsaveis[n] || 'a definir') === 'a definir';
        return {
          nome: n,
          responsavel: responsaveis[n] || 'a definir',
          respStyle: { fontSize: 12.5, fontWeight: 600, color: semResp ? '#B0341B' : '#4B4D57' },
          contagem: quantos + (quantos === 1 ? ' usuário' : ' usuários'),
          temNomes: gente.length > 0,
          pessoas: gente.slice(0, 3).map(u => u.nome).join(', ') + (gente.length > 3 ? ' e mais ' + (gente.length - 3) : ''),
          rowStyle: { display: 'flex', gap: 14, alignItems: 'center', padding: '14px 18px', borderTop: i === 0 ? 'none' : '1px solid #F3F4F9' },
          realocar: () => this.setState({ svAberto: { tipo: 'realocar', nome: n }, svDestino: (nomes.find(x => x !== n) || 'Criar nova supervisão') }),
          encerrar: () => this.setState({ svAberto: { tipo: 'encerrar', nome: n }, svDestino: (nomes.find(x => x !== n) || 'Criar nova supervisão') }),
        };
      }),
      semSupervisao: totalMembros && nomes.length === 0 ? (totalMembros === 1 ? '1 usuário responde direto ao Gestor.' : totalMembros + ' usuários respondem direto ao Gestor.') + ' Criar supervisões distribui esse acompanhamento.' : '',
      abrirNova: () => this.setState({ svAberto: { tipo: 'nova' }, svNome: '', svResp: 'a definir' }),

      modalAberto: !!modal,
      modalTitulo: !modal ? '' : (modal.tipo === 'nova' ? 'Nova supervisão' : (modal.tipo === 'realocar' ? 'Realocar usuários de ' + modal.nome : 'Encerrar ' + modal.nome)),
      ehNova: !!modal && modal.tipo === 'nova',
      ehRealocar: !!modal && modal.tipo === 'realocar',
      ehEncerrar: !!modal && modal.tipo === 'encerrar',
      cliente: cliente,
      nome: s.svNome || '',
      setNome: (e) => this.setState({ svNome: e.target.value }),
      resp: s.svResp || 'a definir',
      setResp: (e) => this.setState({ svResp: e.target.value }),
      respOpcoes: ['a definir'].concat(Object.values(responsaveis).filter(v => v !== 'a definir')).map(n => ({ nome: n })),
      destino: s.svDestino || '',
      setDestino: (e) => this.setState({ svDestino: e.target.value }),
      destinoOpcoes: nomes.filter(n => !modal || n !== modal.nome).concat(['Criar nova supervisão']).map(n => ({ nome: n })),
      textoModal: !modal ? '' : (modal.tipo === 'nova'
        ? 'A supervisão é o recorte de quem vê quem dentro do contrato. Depois de criada, mova usuários para ela pela ficha de cada um.'
        : (modal.tipo === 'realocar'
          ? 'Escolha para onde vai cada usuário. Usuário sempre tem uma supervisão: não existe ficar sem.'
          : 'Encerrar apaga o recorte, não as pessoas. Os usuários precisam de destino antes, senão ficariam órfãos.')),
      acaoLabel: !modal ? '' : (modal.tipo === 'nova' ? 'Criar supervisão' : (modal.tipo === 'realocar' ? 'Realocar' : 'Encerrar supervisão')),
      acaoStyle: { height: 38, padding: '0 18px', fontSize: 12.5, fontWeight: 700, color: '#fff', border: 'none', borderRadius: 9, flex: 'none', cursor: 'pointer', background: modal && modal.tipo === 'encerrar' ? '#B0341B' : '#6F61D3' },
      confirmar: () => this.setState({ svAberto: null }),
      fechar: () => this.setState({ svAberto: null }),
    };
  }

  regrasAcessoVals() {
    const s = this.state || {};
    const funcoes = ['Monitoramento', 'Suporte técnico', 'Vendas', 'Pós-venda', 'Supervisões'];
    const base = {
      'Atender e encerrar alarme': [1, 0, 0, 1, 1],
      'Conduzir bem-estar': [1, 0, 0, 1, 1],
      'Abrir mobilização': [1, 1, 0, 1, 1],
      'Cadastrar e configurar dispositivo': [0, 1, 0, 0, 1],
      'Dar baixa em dispositivo': [0, 1, 0, 0, 1],
      'Criar cliente e lançar contrato': [0, 0, 1, 0, 1],
      'Cadastrar usuário do cliente': [0, 1, 0, 1, 1],
      'Ler ficha médica e plano de ação': [1, 1, 1, 1, 1],
      'Consultar financeiro e medição': [0, 0, 1, 1, 1],
      'Ler auditoria': [0, 1, 0, 0, 1],
    };
    const mudancas = s.raMudancas || {};
    const ehAdmin = s.role === 'admin';
    return {
      funcoes: funcoes.map(n => ({ nome: n })),
      editavel: ehAdmin,
      nota: ehAdmin
        ? 'Administração pode alterar. A mudança vale no próximo carregamento de tela de cada pessoa e fica na auditoria com quem mexeu.'
        : 'Somente Administração altera estas regras. Aqui você consulta.',
      linhas: Object.keys(base).map((acao, i) => ({
        acao: acao,
        rowStyle: { display: 'flex', alignItems: 'center', padding: '11px 16px', borderTop: i === 0 ? 'none' : '1px solid #F3F4F9' },
        celulas: base[acao].map((v, j) => {
          const chave = acao + '|' + j;
          const on = mudancas[chave] !== undefined ? mudancas[chave] : !!v;
          return {
            marca: on ? '✓' : '—',
            alternar: ehAdmin ? () => this.setState({ raMudancas: { ...mudancas, [chave]: !on } }) : () => {},
            style: { width: 100, flex: 'none', textAlign: 'center', fontSize: 13, fontWeight: 700, color: on ? '#6F61D3' : '#C2C4CE', cursor: ehAdmin ? 'pointer' : 'default' },
          };
        }),
      })),
      restrito: [
        'Excluir e anonimizar registro',
        'Criar e inativar login da equipe',
        'Alterar parâmetros da plataforma',
        'Alterar estas regras de acesso',
      ].map((t, i) => ({ texto: t, rowStyle: { display: 'flex', gap: 10, alignItems: 'center', padding: '10px 16px', borderTop: i === 0 ? 'none' : '1px solid #F3F4F9' } })),
    };
  }

  paramsUsuVals() {
    const s = this.state || {};
    const nome = s.puAberto;
    if (!nome) return null;
    const u = (this.users || []).find(x => x.nome === nome) || {};
    const sens = s.puSens || 'Herdado do cliente';
    const cerca = s.puCerca || 'Herdada do cliente';
    const seg = (on) => ({ flex: 1, textAlign: 'center', padding: '9px 0', fontSize: 12, fontWeight: 700, borderRadius: 8, cursor: 'pointer', border: '1.5px solid ' + (on ? '#6F61D3' : '#E7E8F0'), background: on ? '#F2F0FC' : '#fff', color: on ? '#5949C2' : '#6B6E79' });
    const herdado = (v) => v.indexOf('Herdad') === 0;
    const selo = (v) => ({ display: 'inline-block', width: 96, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 10, fontWeight: 700, padding: '3px 0', borderRadius: 5, flex: 'none', color: herdado(v) ? '#9FA1AC' : '#5949C2', background: herdado(v) ? '#F3F4F9' : '#F0EDFB' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' });
    return {
      nome: nome,
      sub: (u.tipo || 'usuário') + ' · ' + (u.grupo || '—') + (u.dispositivo && u.dispositivo !== '—' ? ' · ' + u.dispositivo : ' · sem dispositivo'),
      sensOpcoes: ['Herdado do cliente', 'Baixa', 'Média', 'Alta'].map(n => ({ nome: n === 'Herdado do cliente' ? 'Herdado' : n, escolher: () => this.setState({ puSens: n }), btnStyle: seg(sens === n) })),
      sensSelo: herdado(sens) ? 'herdado' : 'definido aqui',
      sensSeloStyle: selo(sens),
      sensNota: herdado(sens) ? 'Segue o que estiver valendo para o cliente. Se o cliente mudar, este usuário muda com ele.' : 'Vale para todos os dispositivos desta pessoa e ignora o valor do cliente.',
      cercaOpcoes: ['Herdada do cliente', 'Própria desta pessoa', 'Sem cerca'].map(n => ({ nome: n, escolher: () => this.setState({ puCerca: n }), btnStyle: seg(cerca === n) })),
      cercaSelo: herdado(cerca) ? 'herdado' : 'definido aqui',
      cercaSeloStyle: selo(cerca),
      cercaPropria: cerca === 'Própria desta pessoa',
      bemEstar: s.puBemEstar || 'Semanal, pela manhã',
      setBemEstar: (e) => this.setState({ puBemEstar: e.target.value }),
      pois: [
        { tipo: 'Casa', nome: 'Rua Pernambuco, 1120', fonte: 'cadastrado na ficha' },
        { tipo: 'Saúde', nome: 'UBS Savassi', fonte: 'sugerido pela LIA' },
      ].map((p, i) => ({
        tipo: p.tipo, nome: p.nome, fonte: p.fonte,
        rowStyle: { display: 'flex', gap: 10, alignItems: 'center', padding: '11px 15px', borderTop: i === 0 ? 'none' : '1px solid #F3F4F9' },
        tipoStyle: { display: 'inline-block', width: 76, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 10.5, fontWeight: 700, padding: '3px 0', borderRadius: 5, color: '#5949C2', background: '#F0EDFB', flex: 'none' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
      })),
      fechar: () => this.setState({ puAberto: null }),
      salvar: () => this.setState({ puAberto: null }),
      irParaDispositivo: () => this.setState({ puAberto: null, pdAberto: u.dispositivo && u.dispositivo !== '—' ? u.dispositivo : null }),
      temDispositivo: !!(u.dispositivo && u.dispositivo !== '—'),
    };
  }

  clienteSupervisoes = {
    'Mineração Vale Sul': ['Turno da manhã', 'Turno da noite', 'Frota e campo'],
    'Residencial Vida Plena': ['Ala A', 'Ala B', 'Home care'],
    'Indústria Demonstração': ['Turno da manhã', 'Turno da noite'],
  };

  conviteVals() {
    const s = this.state || {};
    if (!s.cvAberto) return null;
    const cliente = s.clienteAberto || (this.groups[0] || {}).nome || '—';
    const gCli = (this.groups || []).find(x => x.nome === cliente) || {};
    const ehFamilia = gCli.modelo === 'B2C';
    const supervisoes = this.clienteSupervisoes[cliente] || [];
    const usuariosDoCliente = (this.users || []).filter(u => u.grupo === cliente && u.tipo === 'Usuário').map(u => u.nome);
    const todosPapeis = [
      { id: 'gestor', nome: ehFamilia ? 'Responsável' : 'Gestor do contrato', selo: 'contrato inteiro', desc: ehFamilia ? 'Responde pelo contrato da família: cadastra, convida familiares e fala com a central.' : 'Administra o ambiente: cadastra usuário, cria supervisão e responde pelo contrato.' },
      { id: 'supervisor', nome: 'Supervisora', selo: 'uma supervisão', desc: 'Acompanha e opera os usuários da supervisão que responde.' },
      { id: 'inspetor', nome: 'Inspetor', selo: 'somente leitura', desc: 'Lê o que acontece no alcance indicado. Não opera, não escreve.' },
      { id: 'familiar', nome: 'Familiar', selo: 'um usuário', desc: 'Acompanha uma pessoa específica e recebe aviso de alarme.' },
    ];
    const papeis = ehFamilia ? todosPapeis.filter(p => p.id === 'gestor' || p.id === 'familiar') : todosPapeis;
    const escopos = {
      gestor: { rotulo: 'ALCANCE', ajuda: ehFamilia ? 'O Responsável alcança o contrato inteiro da família.' : 'O Gestor sempre alcança o contrato inteiro. Não há recorte.', opcoes: ['Todo o contrato'] },
      supervisor: { rotulo: 'SUPERVISÃO QUE VAI RESPONDER', ajuda: supervisoes.length ? 'Para responder por mais de uma, convide e some as demais na ficha.' : 'Este cliente ainda não tem supervisão. Crie a primeira aqui.', opcoes: supervisoes.concat(['Criar nova supervisão']) },
      inspetor: { rotulo: 'O QUE VAI ACOMPANHAR', ajuda: 'Aparece na auditoria como quem consultou, nunca como quem agiu.', opcoes: ['Todo o contrato'].concat(supervisoes) },
      familiar: { rotulo: 'USUÁRIO QUE VAI ACOMPANHAR', ajuda: usuariosDoCliente.length ? 'Vê só esta pessoa, mesmo que o contrato tenha centenas.' : 'Este cliente ainda não tem usuário cadastrado.', opcoes: usuariosDoCliente.length ? usuariosDoCliente : ['Nenhum usuário cadastrado'] },
    };
    const resumos = {
      gestor: ['Todos os usuários, dispositivos e supervisões do contrato.', 'Contrato, plano, licenças e faturas.', 'Alarme de qualquer usuário, do disparo ao desfecho.'],
      supervisor: ['Os usuários da supervisão que responde, e mais ninguém.', 'Alarme e atendimento dessas pessoas, com o canal da central.', 'Ficha médica e plano de ação dos seus usuários.'],
      inspetor: ['O que acontece no alcance indicado, em modo leitura.', 'Histórico de alarme, atendimento e bem-estar concluídos.', 'Nenhum botão de ação: não encerra, não escreve, não convida.'],
      familiar: ['Uma pessoa só: localização, alarme e desfecho.', 'Aviso na hora do alarme.', 'Nada do contrato: sem plano, sem fatura, sem outros usuários.'],
    };
    const perms = [
      { id: 'cadastrar', nome: 'Cadastrar usuário', desc: 'Criar usuário e completar a ficha dentro da própria supervisão.' },
      { id: 'convidar', nome: 'Convidar Inspetor', desc: 'Dar acesso de leitura a quem acompanha sem operar.' },
      { id: 'inativar', nome: 'Inativar usuário', desc: 'Suspender o acesso de um usuário da própria supervisão. Reversível.' },
    ];
    const papelEscolhido = s.cvPapel || 'supervisor';
    const papel = papeis.some(p => p.id === papelEscolhido) ? papelEscolhido : papeis[0].id;
    const cfg = escopos[papel];
    const perm = s.cvPerm || { cadastrar: true };
    const radio = (on) => ({ width: 18, height: 18, flex: 'none', marginTop: 1, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1.5px solid ' + (on ? '#6F61D3' : '#D5D7E2') });
    const caixa = (on) => ({ width: 18, height: 18, flex: 'none', marginTop: 1, borderRadius: 5, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1.5px solid ' + (on ? '#6F61D3' : '#D5D7E2'), background: on ? '#6F61D3' : '#fff' });
    return {
      cliente: cliente,
      papeis: papeis.map(p => {
        const on = p.id === papel;
        return {
          nome: p.nome, desc: p.desc, selo: p.selo,
          escolher: () => this.setState({ cvPapel: p.id }),
          cardStyle: { display: 'flex', gap: 12, alignItems: 'flex-start', padding: '13px 15px', borderRadius: 12, cursor: 'pointer', border: '1.5px solid ' + (on ? '#6F61D3' : '#E7E8F0'), background: on ? '#FAFAFE' : '#fff' },
          boxStyle: radio(on),
          dotStyle: { width: 9, height: 9, borderRadius: '50%', background: on ? '#6F61D3' : 'transparent' },
          seloStyle: { fontSize: 10, fontWeight: 700, letterSpacing: '.03em', borderRadius: 5, padding: '2px 6px', whiteSpace: 'nowrap', color: on ? '#5949C2' : '#9FA1AC', background: on ? '#F0EDFB' : '#F3F4F9' },
        };
      }),
      nome: s.cvNome || '', setNome: (e) => this.setState({ cvNome: e.target.value }),
      email: s.cvEmail || '', setEmail: (e) => this.setState({ cvEmail: e.target.value }),
      rotuloEscopo: cfg.rotulo,
      ajudaEscopo: cfg.ajuda,
      opcoesEscopo: cfg.opcoes.map(n => ({ nome: n })),
      escopo: (s.cvEscopo || {})[papel] || cfg.opcoes[0],
      setEscopo: (e) => this.setState({ cvEscopo: { ...(s.cvEscopo || {}), [papel]: e.target.value } }),
      mostraPermissoes: papel === 'supervisor',
      permissoes: perms.map((p, i) => {
        const on = !!perm[p.id];
        return {
          nome: p.nome, desc: p.desc,
          toggle: () => { const m = { ...perm }; if (m[p.id]) delete m[p.id]; else m[p.id] = true; this.setState({ cvPerm: m }); },
          rowStyle: { display: 'flex', gap: 12, alignItems: 'flex-start', padding: '13px 15px', cursor: 'pointer', background: on ? '#FAFAFE' : '#fff', borderTop: i === 0 ? 'none' : '1px solid #EFF0F6' },
          boxStyle: caixa(on),
          markStyle: { color: '#fff', display: on ? 'block' : 'none' },
        };
      }),
      resumo: resumos[papel].map(t => ({ texto: t })),
      fechar: () => this.setState({ cvAberto: false }),
      enviar: () => this.setState({ cvAberto: false, compartilharFeito: 'Convite enviado' }),
    };
  }

  opsVals() {
    const s = this.state || {};
    const alvo = s.opAlvo;
    if (!alvo) return null;
    const ops = {
      inativar: {
        titulo: 'Inativar o registro', label: 'Inativar acesso', cor: '#6F61D3', confirma: false, palavra: '',
        texto: 'O usuário sai da operação hoje e volta com um clique quando você quiser. Nada é apagado.',
        tituloEfeitos: 'O QUE PARA E O QUE SEGUE', vocab: ['segue', 'para'],
        efeitos: [
          { ok: false, texto: 'O dispositivo para de gerar alarme e sai do painel da central.' },
          { ok: false, texto: 'A licença é liberada e pode ser associada a outra pessoa.' },
          { ok: false, texto: 'Familiares perdem o acesso enquanto durar a inativação.' },
          { ok: true, texto: 'Histórico de alarme, atendimento e bem-estar continua íntegro no nome dele.' },
        ],
        rotuloMotivo: 'MOTIVO DA INATIVAÇÃO',
        motivos: ['Saiu da empresa', 'Contrato encerrado', 'Internação ou afastamento', 'Óbito', 'A pedido do cliente', 'Outro'],
        rodape: 'Reativar depois não pede aprovação de ninguém.',
      },
      anonimizar: {
        titulo: 'Anonimizar o registro', label: 'Anonimizar em definitivo', cor: '#B0341B', confirma: true, palavra: 'ANONIMIZAR',
        texto: 'Use quando o cliente exerce o direito de eliminação mas a operação precisa manter o histórico. A pessoa passa a ser um código.',
        tituloEfeitos: 'O QUE FICA E O QUE SAI', vocab: ['fica', 'sai'],
        efeitos: [
          { ok: false, texto: 'Nome, documento, telefone, endereço, ficha médica e plano de ação são apagados em definitivo.' },
          { ok: false, texto: 'Gravações de áudio e anexos do atendimento são apagados.' },
          { ok: true, texto: 'Alarmes, atendimentos e desfechos continuam, atribuídos a um código anônimo.' },
          { ok: true, texto: 'Medição, faturamento e relatórios do período não mudam de número.' },
        ],
        rotuloMotivo: 'BASE DA SOLICITAÇÃO',
        motivos: ['Pedido de eliminação do titular', 'Determinação judicial', 'Fim do prazo de retenção', 'Encerramento de contrato'],
        rodape: 'Não há como desfazer nem restaurar de backup.',
      },
      excluir: {
        titulo: 'Excluir o registro', label: 'Excluir em definitivo', cor: '#B0341B', confirma: true, palavra: 'EXCLUIR',
        texto: 'Só é permitida em cadastro criado por engano. Se houver atendimento no histórico, a exclusão apaga esse histórico junto.',
        tituloEfeitos: 'O QUE SERÁ APAGADO', vocab: ['fica', 'sai'],
        efeitos: [
          { ok: false, texto: 'O usuário, a ficha, os familiares convidados e as associações de dispositivo.' },
          { ok: false, texto: 'Atendimentos, chamadas de bem-estar e mensagens trocadas com a central.' },
          { ok: false, texto: 'A contagem do período muda: relatórios já enviados deixam de fechar.' },
          { ok: true, texto: 'A auditoria guarda que houve exclusão, por quem e quando.' },
        ],
        rotuloMotivo: 'JUSTIFICATIVA',
        motivos: ['Cadastro duplicado', 'Criado por engano', 'Teste ou demonstração', 'Determinação judicial'],
        rodape: 'Se o objetivo é atender pedido de privacidade, prefira anonimizar.',
      },
    };
    const ordem = ['inativar', 'anonimizar', 'excluir'];
    const ehAdmin = s.role === 'admin';
    const tipo = s.opTipo;
    const op = tipo ? ops[tipo] : null;
    const liberado = op ? (!op.confirma || (s.opDigitado || '').trim().toUpperCase() === op.palavra) : false;
    return {
      alvo: alvo,
      escolhendo: !tipo,
      lista: ordem.map((k, i) => {
        const o = ops[k];
        const bloqueado = o.confirma && !ehAdmin;
        return {
          nome: k === 'inativar' ? 'Inativar' : (k === 'anonimizar' ? 'Anonimizar' : 'Excluir'),
          selo: o.confirma ? 'irreversível' : 'reversível',
          desc: o.texto,
          quem: bloqueado ? 'Somente Administração. Seu perfil não executa esta operação.' : (o.confirma ? 'Somente Administração.' : 'Gestor, Supervisora com permissão, Pós-venda e Administração.'),
          acao: k === 'inativar' ? 'Inativar' : (k === 'anonimizar' ? 'Anonimizar' : 'Excluir'),
          abrir: bloqueado ? () => {} : () => this.setState({ opTipo: k, opMotivo: o.motivos[0], opDigitado: '' }),
          rowStyle: { display: 'flex', gap: 16, alignItems: 'flex-start', padding: '15px 18px', borderTop: i === 0 ? 'none' : '1px solid #EFF0F6' },
          seloStyle: { fontSize: 10, fontWeight: 700, letterSpacing: '.03em', borderRadius: 5, padding: '2px 6px', whiteSpace: 'nowrap', color: o.confirma ? '#B0341B' : '#0A7A2F', background: o.confirma ? '#FBEDE9' : '#E6F7EA' },
          btnStyle: { height: 34, padding: '0 14px', fontSize: 12, fontWeight: 700, borderRadius: 9, flex: 'none', marginTop: 2, background: '#fff', border: '1px solid ' + (bloqueado ? '#EFF0F6' : (o.confirma ? '#F2D7D0' : '#E7E8F0')), color: bloqueado ? '#C2C4CE' : (o.confirma ? '#B0341B' : '#4B4D57'), cursor: bloqueado ? 'not-allowed' : 'pointer' },
        };
      }),
      titulo: op ? op.titulo : 'Encerrar o registro',
      texto: op ? op.texto : 'São três operações diferentes, com consequências diferentes. Só a primeira volta atrás.',
      tituloEfeitos: op ? op.tituloEfeitos : '',
      efeitos: op ? op.efeitos.map((e, i) => ({
        texto: e.texto,
        marca: op.vocab[e.ok ? 0 : 1],
        marcaStyle: { display: 'inline-block', width: 42, textAlign: 'center', flex: 'none', marginTop: 1, fontSize: 9.5, fontWeight: 700, letterSpacing: '.03em', padding: '2px 0', borderRadius: 5, color: e.ok ? '#0A7A2F' : '#B0341B', background: e.ok ? '#E6F7EA' : '#FBEDE9' },
        rowStyle: { display: 'flex', gap: 10, alignItems: 'flex-start', padding: '11px 15px', borderTop: i === 0 ? 'none' : '1px solid #F3F4F9' },
      })) : [],
      rotuloMotivo: op ? op.rotuloMotivo : '',
      motivos: op ? op.motivos.map(m => ({ nome: m })) : [],
      motivo: s.opMotivo || '',
      setMotivo: (e) => this.setState({ opMotivo: e.target.value }),
      pedeConfirmacao: !!op && op.confirma,
      palavra: op ? op.palavra : '',
      digitado: s.opDigitado || '',
      setDigitado: (e) => this.setState({ opDigitado: e.target.value }),
      inputStyle: { border: '1px solid ' + (liberado ? '#0A7A2F' : '#E7E8F0'), borderRadius: 9, height: 40, padding: '0 12px', fontSize: 13, width: '100%' },
      rodape: op ? op.rodape : 'Toda operação destas fica na auditoria com quem executou, quando e com qual justificativa.',
      confirmarLabel: op ? op.label : '',
      confirmarStyle: { height: 38, padding: '0 18px', fontSize: 12.5, fontWeight: 700, color: '#fff', border: 'none', borderRadius: 9, flex: 'none', background: liberado ? (op ? op.cor : '#6F61D3') : '#D8DAE4', cursor: liberado ? 'pointer' : 'not-allowed' },
      confirmar: () => { if (liberado) this.setState({ opAlvo: null, opTipo: null }); },
      voltar: () => this.setState({ opTipo: null, opDigitado: '' }),
      fechar: () => this.setState({ opAlvo: null, opTipo: null, opDigitado: '' }),
    };
  }

  paramsDispVals() {
    const s = this.state || {};
    const id = s.pdAberto;
    if (!id) return null;
    const d = (this.devices || []).find(x => x.id === id) || {};
    const sens = s.pdSens || 'Média';
    const cercaOn = s.pdCerca !== undefined ? s.pdCerca : true;
    const seg = (on) => ({ flex: 1, textAlign: 'center', padding: '9px 0', fontSize: 12.5, fontWeight: 700, borderRadius: 8, cursor: 'pointer', border: '1.5px solid ' + (on ? '#6F61D3' : '#E7E8F0'), background: on ? '#F2F0FC' : '#fff', color: on ? '#5949C2' : '#6B6E79' });
    return {
      id: id,
      sub: (d.modelo || 'dispositivo') + (d.usuario ? ' · ' + d.usuario : '') + (d.grupo ? ' · ' + d.grupo : ''),
      sensOpcoes: ['Baixa', 'Média', 'Alta'].map(n => ({
        nome: n,
        escolher: () => this.setState({ pdSens: n }),
        btnStyle: seg(sens === n),
      })),
      sensNota: sens === 'Alta' ? 'Dispara com impacto leve. Mais alarme falso, menos queda perdida.'
        : sens === 'Baixa' ? 'Dispara só com impacto forte. Menos alarme falso, risco de perder queda leve.'
        : 'Equilíbrio recomendado para uso urbano e trabalho em campo.',
      escalonamento: s.pdEscala || '30 segundos',
      setEscalonamento: (e) => this.setState({ pdEscala: e.target.value }),
      cercaOn: cercaOn,
      toggleCerca: () => this.setState({ pdCerca: !cercaOn }),
      cercaTrilhaStyle: { width: 38, height: 22, flex: 'none', borderRadius: 11, background: cercaOn ? '#6F61D3' : '#DFE0EA', padding: 3, display: 'flex', justifyContent: cercaOn ? 'flex-end' : 'flex-start', cursor: 'pointer' },
      cercaBolaStyle: { width: 16, height: 16, borderRadius: '50%', background: '#fff' },
      janela: s.pdJanela || 'Seg–Dom, 08h–22h',
      setJanela: (e) => this.setState({ pdJanela: e.target.value }),
      tolerancia: s.pdTolerancia || 'Fora por mais de 15 min',
      setTolerancia: (e) => this.setState({ pdTolerancia: e.target.value }),
      pois: [
        { tipo: 'Casa', nome: 'Rua Pernambuco, 1120', fonte: 'cadastrado na ficha' },
        { tipo: 'Trabalho', nome: 'Pátio Roncador · portão 3', fonte: 'importado por KML' },
        { tipo: 'Saúde', nome: 'UBS Savassi', fonte: 'sugerido pela LIA' },
      ].map((p, i) => ({
        tipo: p.tipo, nome: p.nome, fonte: p.fonte,
        rowStyle: { display: 'flex', gap: 10, alignItems: 'center', padding: '11px 15px', borderTop: i === 0 ? 'none' : '1px solid #F3F4F9' },
        tipoStyle: { display: 'inline-block', width: 76, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 10.5, fontWeight: 700, padding: '3px 0', borderRadius: 5, color: '#5949C2', background: '#F0EDFB', flex: 'none' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
      })),
      fechar: () => this.setState({ pdAberto: null }),
      salvar: () => this.setState({ pdAberto: null }),
    };
  }

  configVals() {
    const s = this.state || {};
    const sec = s.cgSec || 'equipe';
    const badge = (cor, fundo, largura) => ({ display: 'inline-block', width: largura, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 11, fontWeight: 700, padding: '4px 0', borderRadius: 6, color: cor, background: fundo, maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' });
    const sitCor = { 'Ativo': ['#0A7A2F', '#E6F7EA'], 'Em plantão': ['#5949C2', '#F0EDFB'], 'Convite pendente': ['#8A6A00', '#FFF6D9'], 'Férias': ['#1E76B0', '#E4F2FB'], 'Inativo': ['#6B6E79', '#F3F4F9'] };
    const termos = String(s.cgBusca || '').split(/\s*&\s*|\s+/).map(t => t.trim().toLowerCase()).filter(Boolean);
    const lista = this.equipe.filter(p => {
      if (!termos.length) return true;
      const campos = [p.nome, p.email, p.f.join(' '), p.supervisao, p.situacao].map(x => String(x || '').toLowerCase());
      return termos.every(t => campos.some(c => c.includes(t)));
    });

    return {
      secoes: this.configSecoes.map((c, i) => ({
        nome: c.nome, desc: c.desc,
        ir: () => this.setState({ cgSec: c.k }),
        rowStyle: { display: 'block', padding: '12px 16px', cursor: 'pointer', borderTop: i === 0 ? 'none' : '1px solid #F3F4F9', background: sec === c.k ? '#FAFAFE' : '#fff' },
        nomeStyle: { fontSize: 12.5, fontWeight: 700, color: sec === c.k ? '#5949C2' : '#4B4D57' },
      })),
      ehEquipe: sec === 'equipe',
      ehAcesso: sec === 'acesso',
      ehCatalogo: sec === 'catalogo',
      ehAutomaticas: sec === 'automaticas',
      ehDemo: sec === 'demo',
      demoLigado: !!s.demoModo,
      toggleDemo: () => { const on = !s.demoModo; this.aplicarDemo(on); this.setState({ demoModo: on }); },
      demoTrilhaStyle: { width: 44, height: 26, flex: 'none', borderRadius: 13, background: s.demoModo ? '#6F61D3' : '#DFE0EA', padding: 3, display: 'flex', justifyContent: s.demoModo ? 'flex-end' : 'flex-start', cursor: 'pointer' },
      demoBolaStyle: { width: 20, height: 20, borderRadius: '50%', background: '#fff' },
      demoItens: [
        { texto: 'Nome de pessoa aparece mascarado em toda tela: alarme, atendimento, bem-estar, dispositivo, ticket, ligação, medição e cadastro.' },
        { texto: 'Nome de cliente aparece mascarado nas telas de cadastro — Clientes, ficha do cliente e lista de usuários. Nas telas de operação ele continua legível, porque é o que a central usa para achar o contrato.' },
        { texto: 'Telefone das chamadas de bem-estar sai mascarado, só com os quatro últimos dígitos.' },
        { texto: 'Coordenada, endereço, documento e e-mail saem mascarados, e o recorte do mapa aparece desfocado.' },
        { texto: 'Alarmes, atendimentos, medição e estatística continuam reais.' },
        { texto: 'Nada de escrever: cadastrar, convidar e criar ficam fora do ar enquanto durar a demonstração.' },
        { texto: 'Mapa e coordenadas mascarados; o deslocamento real dos pontos exige o mapa ler latitude e longitude por usuário.' },
      ],
      ehVoz: sec === 'voz',
      busca: s.cgBusca || '',
      setBusca: (e) => this.setState({ cgBusca: e.target.value }),
      total: lista.length + (lista.length === 1 ? ' pessoa' : ' pessoas'),
      pessoas: lista.map(p => {
        const c = sitCor[p.sit] || sitCor['Ativo'];
        return {
          nome: p.nome, email: p.email, supervisao: p.sup, acesso: p.acesso, situacao: p.sit,
          abrirCarteira: () => this.setState({ ctAberto: p.nome, ctRealocar: null }),
          funcao: p.f.length > 1 ? p.f[0] + ' +' + (p.f.length - 1) : p.f[0],
          funcaoNota: p.f.length > 1 ? p.f.slice(1).join(' · ') : '',
          detalhe: p.det || '',
          badgeStyle: badge(c[0], c[1], 128),
          detalheStyle: { width: 128, textAlign: 'right', fontSize: 10, color: '#9FA1AC', marginTop: 3 },
        };
      }),
      abrirNovaPessoa: () => this.abrirNovoRegistro('equipe'),
      irParaVoz: () => this.setScreen('telefonia'),
    };
  }

  fichaClienteVals() {
    const s = this.state || {};
    const nome = s.clienteAberto || (this.groups[0] || {}).nome || '—';
    const g = this.groups.find(x => x.nome === nome) || {};
    const estado = this.clienteEstados[nome] || 'Em uso';
    const etapasTipo = g.modelo === 'B2C' ? this.clienteEtapasFamilia : this.clienteEtapasEmpresa;
    const idx = Math.max(0, etapasTipo.findIndex(e => e.nome === estado));
    const aba = (s.cfAba === 'Supervisões' && g.modelo === 'B2C') ? 'Usuários' : (s.cfAba || 'Usuários');
    const pessoas = (this.users || []).filter(u => u.grupo === nome);
    const membros = parseInt(g.membros, 10) || pessoas.length;
    const usados = membros;
    const contratadas = usados + 4;
    const ehFamiliaCli = g.modelo === 'B2C';
    const valorLic = this.clienteValores[nome] || (ehFamiliaCli ? 199 : 119);
    const mensal = usados * valorLic;
    const origemValor = ehFamiliaCli ? 'valor do plano, vindo do checkout' : 'valor negociado, lançado com o contrato';
    const moeda = (v) => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });

    const linha = (i, extra) => ({ display: 'flex', gap: 12, alignItems: 'center', padding: '12px 18px', borderTop: i === 0 ? 'none' : '1px solid #F3F4F9', ...(extra || {}) });
    const badge = (cor, fundo, largura) => ({ display: 'inline-block', width: largura, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 11, fontWeight: 700, padding: '4px 0', borderRadius: 6, color: cor, background: fundo, flex: 'none', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' });
    const sitCor = { 'Ativo': ['#0A7A2F', '#E6F7EA'], 'Em ativação': ['#8A6A00', '#FFF6D9'], 'Inativo': ['#6B6E79', '#F3F4F9'], 'Suspenso': ['#B0341B', '#FBEDE9'] };

    return {
      nome: s.demoModo ? this.mascarar(nome) : nome,
      subtitulo: (g.modelo || '—') + ' · ' + (g.tipo || '—') + ' · gestor ' + (s.demoModo ? this.mascarar(g.gestor || 'a definir') : (g.gestor || 'a definir')) + ' · ' + (g.contrato || 'sem contrato'),
      estado: estado,
      estadoBadgeStyle: badge('#5949C2', '#F0EDFB', 150),
      bola: this.clienteBola[estado] || '',

      etapas: etapasTipo.map((e, i) => {
        const feita = i < idx, atual = i === idx;
        return {
          nome: e.nome,
          dono: atual ? e.dono + ' · agora' : (feita ? 'concluído' : e.dono),
          marca: feita ? '✓' : String(i + 1),
          cardStyle: { minWidth: 0, padding: '11px 13px', borderRadius: 11, border: '1.5px solid ' + (atual ? '#6F61D3' : '#EFF0F6'), background: atual ? '#FAFAFE' : '#fff' },
          numStyle: { width: 19, height: 19, flex: 'none', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, background: feita ? '#E9E6FA' : (atual ? '#6F61D3' : '#F3F4F9'), color: atual ? '#fff' : (feita ? '#5949C2' : '#9FA1AC') },
          nomeStyle: { fontSize: 12, fontWeight: 700, lineHeight: 1.25, minWidth: 0, color: atual ? '#24262B' : (feita ? '#4B4D57' : '#9FA1AC') },
        };
      }),

      indicadores: [
        { rotulo: 'LICENÇAS', valor: usados + ' de ' + contratadas, nota: (contratadas - usados) + ' livres, prontas para associar' },
        { rotulo: 'CADASTROS', valor: String(membros), nota: 'monitorados neste contrato' },
        { rotulo: 'MEDIÇÃO', valor: g.medicaoLabel || '—', nota: 'período usado no faturamento' },
        { rotulo: 'MENSALIDADE', valor: moeda(mensal), nota: moeda(valorLic) + ' por licença · ' + origemValor },
      ],

      fluxoNota: g.modelo === 'B2C'
        ? 'Fluxo família: o pagamento no checkout é a porta. Sem ele, nada é preparado.'
        : 'Fluxo empresa: o contrato ou a ordem de serviço libera o preparo. O faturamento corre em paralelo, mês a mês.',
      abas: (g.modelo === 'B2C' ? ['Usuários', 'Contrato e licenças', 'Cobrança', 'Histórico'] : ['Usuários', 'Supervisões', 'Contrato e licenças', 'Cobrança', 'Histórico']).map(n => ({
        nome: n,
        ir: () => this.setState({ cfAba: n }),
        btnStyle: { height: 34, padding: '0 14px', fontSize: 12, fontWeight: 700, borderRadius: 9, cursor: 'pointer', whiteSpace: 'nowrap', border: '1px solid ' + (aba === n ? '#6F61D3' : '#E7E8F0'), background: aba === n ? '#F2F0FC' : '#fff', color: aba === n ? '#5949C2' : '#6B6E79' },
      })),
      ehUsuarios: aba === 'Usuários',
      ehSupervisoes: aba === 'Supervisões',
      ehContrato: aba === 'Contrato e licenças',
      ehCobranca: aba === 'Cobrança',
      ehHistorico: aba === 'Histórico',

      pessoas: pessoas.map(u => {
        const c = sitCor[u.status] || sitCor['Ativo'];
        return { id: u.id, nome: u.nome, perfil: u.tipo, dispositivo: u.dispositivo, situacao: u.status, badgeStyle: badge(c[0], c[1], 122) };
      }),
      rodapePessoas: pessoas.length + ' de ' + membros + ' cadastros · a lista completa, de todos os clientes, fica em Usuários',

      contrato: [
        { rotulo: 'Modelo', valor: (g.modelo || '—') + ' · ' + (g.tipo || '—') },
        { rotulo: 'Licenças', valor: contratadas + ' contratadas · ' + usados + ' em uso · ' + (contratadas - usados) + ' livres' },
        { rotulo: 'Valor por licença', valor: moeda(valorLic) + ' · ' + origemValor },
        { rotulo: 'Contrato', valor: g.contrato || 'sem contrato lançado' },
        { rotulo: 'Gestor do contrato', valor: g.gestor || 'a convidar' },
        { rotulo: 'Responsável comercial', valor: 'Letícia Barros' },
        { rotulo: 'Período de medição', valor: g.medicaoLabel || '—' },
      ].map((r, i) => ({ rotulo: r.rotulo, valor: r.valor, rowStyle: linha(i, { alignItems: 'baseline' }) })),

      servicos: [
        { nome: 'Monitoramento 24 horas', on: true },
        { nome: 'Sensor de queda', on: true },
        { nome: 'Bem-estar recorrente', on: estado === 'Em uso' },
        { nome: 'Mobilização', on: true },
        { nome: 'LIA', on: true },
      ].map((sv, i) => ({
        nome: sv.nome,
        marca: sv.on ? 'ativo' : 'desligado',
        marcaStyle: sv.on ? badge('#0A7A2F', '#E6F7EA', 78) : badge('#6B6E79', '#F3F4F9', 78),
        rowStyle: linha(i),
      })),

      risco: [
        { nome: 'Suspender o contrato', desc: 'Para o monitoramento de todos os cadastros e mantém tudo no lugar. Volta com um clique.', acao: 'Suspender', destrutivo: false },
        { nome: 'Encerrar o contrato', desc: 'Encerra a vigência, libera as ' + contratadas + ' licenças e inativa os ' + membros + ' cadastros. Histórico e faturas continuam.', acao: 'Encerrar', destrutivo: true },
      ].map((r, i) => ({
        nome: r.nome, desc: r.desc, acao: r.acao,
        rowStyle: linha(i, { borderTopColor: '#FBEDE9' }),
        btnStyle: { height: 34, padding: '0 14px', fontSize: 12, fontWeight: 700, borderRadius: 9, cursor: 'pointer', flex: 'none', background: '#fff', border: '1px solid ' + (r.destrutivo ? '#F2D7D0' : '#E7E8F0'), color: r.destrutivo ? '#B0341B' : '#4B4D57' },
      })),

      cobranca: [
        { rotulo: 'Forma', valor: 'Faturamento em nota' },
        { rotulo: 'Vencimento', valor: 'Dia 10' },
        { rotulo: 'Marcadores', valor: 'Cobrança por usuário' },
        { rotulo: 'Pagador', valor: 'o próprio contratante' },
      ].map((r, i) => ({ rotulo: r.rotulo, valor: r.valor, rowStyle: linha(i, { alignItems: 'baseline' }) })),

      faturas: [
        { competencia: 'Agosto de 2026', detalhe: usados + ' licenças · vence 10/09', valor: moeda(mensal), sit: 'Em aberto' },
        { competencia: 'Julho de 2026', detalhe: usados + ' licenças', valor: moeda(mensal), sit: 'Paga' },
        { competencia: 'Junho de 2026', detalhe: Math.max(0, usados - 2) + ' licenças', valor: moeda(Math.max(0, usados - 2) * valorLic), sit: 'Paga' },
      ].map((f, i) => ({
        competencia: f.competencia, detalhe: f.detalhe, valor: f.valor, situacao: f.sit,
        badgeStyle: f.sit === 'Paga' ? badge('#0A7A2F', '#E6F7EA', 84) : badge('#8A6A00', '#FFF6D9', 84),
        rowStyle: linha(i),
      })),

      historico: [
        { quando: 'Hoje, 09:41', oque: 'Medição do período fechada em ' + (g.medicaoLabel || '—'), quem: 'rotina automática' },
        { quando: '02/09', oque: 'Convite enviado ao gestor ' + (g.gestor || '—'), quem: 'Letícia Barros · Vendas' },
        { quando: '28/08', oque: 'Licenças ajustadas para ' + contratadas, quem: 'Letícia Barros · Vendas' },
        { quando: '10/08', oque: 'Fatura de julho paga', quem: 'integração com o ERP' },
        { quando: 'Início', oque: 'Cliente criado como ' + (g.modelo || '—'), quem: 'Letícia Barros · Vendas' },
      ].map((h, i) => ({ quando: h.quando, oque: h.oque, quem: h.quem, rowStyle: linha(i, { alignItems: 'flex-start' }) })),
    };
  }

  navBase = { display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 8, fontSize: 13.5, fontWeight: 600, cursor: 'pointer', color: '#4B4D57' };
  navBaseCollapsed = { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0, padding: '10px', borderRadius: 8, fontSize: 13.5, fontWeight: 600, cursor: 'pointer', color: '#4B4D57' };
  navActive = { background: '#EDE9FA', color: '#4A3BB5', fontWeight: 700, boxShadow: 'inset 3px 0 0 #6F61D3' };

  tabBase = { background: 'transparent', border: 'none', borderRadius: 7, padding: '6px 14px', fontSize: 12, fontWeight: 700, color: '#6B6E79', cursor: 'pointer', minWidth: 0, textAlign: 'center', whiteSpace: 'nowrap', lineHeight: '20px', flex: 'none' };
  tabActive = { background: '#fff', border: 'none', color: '#5949C2', boxShadow: '0 1px 3px rgba(36,30,61,.16)' };
  tabRail = { display: 'flex', gap: 2, background: '#F3F4F9', borderRadius: 9, padding: 3, flex: 'none' };

  diasSemUsoPorDispositivo = { 'SPTXN0053': 41, 'EV7BX0069': 12, 'EV040099': 6, 'SPGN40145': 96 };

  devices = [
    { ativacao: '11/03/26', horaAtivacao: '15:44', cadastradoPor: 'Camila Duarte', id: 'EV07B0078', modelo: 'EV07B', usuario: 'Pedro José', grupo: 'Família Ramos', groupType: 'familiar', status: 'Em uso', marcadores: [], bateriaPct: 82, linha: '(31) 99888-2211', serial: '359871100223344', operadora: 'Vivo', ssid: '8955010188990077254', responsavel: 'Renata Ramos' },
    { ativacao: '18/03/26', horaAtivacao: '09:30', cadastradoPor: 'Camila Duarte', id: 'EV040099', modelo: 'EV04', usuario: 'José Maria', grupo: 'Família Maria Silva', groupType: 'familiar', status: 'Em uso', marcadores: [], bateriaPct: 64, linha: '(34) 99123-4455', serial: '359872200334455', operadora: 'Claro', ssid: '8955031044556677881', responsavel: 'Ana Maria Silva' },
    { ativacao: '22/04/26', horaAtivacao: '09:22', cadastradoPor: 'Bruno Salles', id: 'SPTXN0053', modelo: 'GENX', usuario: 'João Tadeu', grupo: 'Mineração Vale Sul', groupType: 'empresa', status: 'Em uso', marcadores: [], bateriaPct: 21, linha: '+1 838-877-1122', serial: '0-2828107', supervisor: 'Maria Eduarda', supervisao: 'Roncador', centroCusto: '14F0210037', corredor: 'Minas Rio' },
    { ativacao: '05/05/26', horaAtivacao: '11:10', cadastradoPor: 'Bruno Salles', id: 'SPGN40145', modelo: 'GEN4', usuario: 'Marco Antonio', grupo: 'Residencial Vida Plena', groupType: 'empresa', status: 'Em uso', marcadores: [], bateriaPct: 91, linha: '—', serial: '0-2828114', supervisor: 'Helena Maria', supervisao: 'Corinto', centroCusto: '13F0110128', corredor: 'Minas Bahia' },
    { ativacao: '05/05/26', horaAtivacao: '11:26', cadastradoPor: 'Bruno Salles', id: 'SPTXB0044', modelo: 'GENX', usuario: 'José Francisco', grupo: 'Residencial Vida Plena', groupType: 'empresa', status: 'Em uso', marcadores: [], bateriaPct: 45, linha: '+1 387-766-5544', serial: '0-2828121', supervisor: 'Helena Maria', supervisao: 'Corinto', centroCusto: '13F0110136', corredor: 'Minas Bahia' },
    { ativacao: '19/05/26', horaAtivacao: '16:02', cadastradoPor: 'Marina Prado', id: 'EV040110', modelo: 'EV04', usuario: 'Beatriz Nunes', grupo: 'Família Nunes', groupType: 'familiar', status: 'Em uso', marcadores: [], bateriaPct: 73, linha: '(11) 98123-7788', serial: '359871122334455', operadora: 'TIM', ssid: '8955024411223344556', responsavel: 'Carlos Nunes' },
    { ativacao: '02/06/26', horaAtivacao: '08:48', cadastradoPor: 'Marina Prado', id: 'EV07B0033', modelo: 'EV07B', usuario: 'Antônio Ferreira', grupo: 'Residencial Vida Plena', groupType: 'empresa', status: 'Em uso', marcadores: [], bateriaPct: 58, linha: '(38) 99456-2233', serial: '359873311224455', operadora: 'Oi', ssid: '8955014466778899001', supervisor: 'Helena Maria', supervisao: 'Corinto', centroCusto: '13F0110142', corredor: 'Minas Bahia' },
    { ativacao: '02/06/26', horaAtivacao: '09:05', cadastradoPor: 'Bruno Salles', id: 'EV7BX0069', modelo: 'EV07BX', usuario: 'Lucas Andrade', grupo: 'Mineração Vale Sul', groupType: 'empresa', status: 'Em uso', marcadores: [], bateriaPct: 14, linha: '(38) 99777-4411', serial: '359873344556677', operadora: 'Vivo', ssid: '8955010122334455718', supervisor: 'Maria Eduarda', supervisao: 'Roncador', centroCusto: '14F0210041', corredor: 'Minas Rio' },
    { ativacao: '14/07/26', horaAtivacao: '10:33', cadastradoPor: 'Bruno Salles', id: 'SPGN40172', modelo: 'GEN4', usuario: 'Disponível', grupo: 'Mineração Vale Sul', groupType: 'estoque', status: 'Em uso', marcadores: [], bateriaPct: 100, linha: '—', serial: '0-2828161', emTransito: 'MB-899' },
    { ativacao: '14/07/26', horaAtivacao: '10:41', cadastradoPor: 'Bruno Salles', id: 'SPGN30201', modelo: 'GEN3', usuario: 'Disponível', grupo: '—', groupType: 'estoque', status: 'Em estoque', marcadores: [], bateriaPct: 100, linha: '—', serial: '0-2828138' },
    { ativacao: '14/07/26', horaAtivacao: '10:47', cadastradoPor: 'Bruno Salles', id: 'SPGN40167', modelo: 'GEN4', usuario: 'Disponível', grupo: '—', groupType: 'estoque', status: 'Em estoque', marcadores: [], bateriaPct: 100, linha: '—', serial: '0-2828155' },
    { ativacao: '21/07/26', horaAtivacao: '13:12', cadastradoPor: 'Marina Prado', id: 'SPGN30215', modelo: 'GEN3', usuario: 'Disponível', grupo: '—', groupType: 'estoque', status: 'Em configuração', marcadores: [], bateriaPct: 100, linha: '—', serial: '0-2828142' },
    { id: 'EV07B0102', modelo: 'EV07B', usuario: 'Disponível', grupo: '—', groupType: 'estoque', status: 'Em teste', marcadores: [], bateriaPct: 96, linha: '(31) 99012-5566', serial: '359874455667788', operadora: 'Vivo', ssid: '8955010133445566772' },
    { id: 'EV040121', modelo: 'EV04', usuario: 'Disponível', grupo: '—', groupType: 'estoque', status: 'Em teste', marcadores: ['Giga de teste'], bateriaPct: 88, linha: '(31) 99655-0912', serial: '359874466778899', operadora: 'Claro', ssid: '8955031055667788992' },
    { id: 'SPGN40158', modelo: 'GEN4', usuario: 'Disponível', grupo: 'Mineração Vale Sul', groupType: 'estoque', status: 'Em manutenção externa', marcadores: [], bateriaPct: null, linha: '—', serial: '0-2828149' },
    { id: 'EV07B0091', modelo: 'EV07B', usuario: 'Disponível', grupo: 'Família Ramos', groupType: 'estoque', status: 'Em manutenção interna', marcadores: ['A ser indenizado'], bateriaPct: 34, linha: '(31) 99433-8821', serial: '359873377889900', operadora: 'TIM', ssid: '8955024477889900113' },
    { id: 'EV040088', modelo: 'EV04', usuario: 'Disponível', grupo: 'Residencial Vida Plena', groupType: 'estoque', status: 'Em análise', marcadores: [], bateriaPct: 52, linha: '(31) 99340-1187', serial: '359872244556611', operadora: 'Vivo', ssid: '8955010199887766553' },
    { id: 'SPGN30177', modelo: 'GEN3', usuario: 'Disponível', grupo: 'Mineração Vale Sul', groupType: 'estoque', status: 'Em análise', marcadores: [], bateriaPct: null, linha: '—', serial: '0-2828072' },
    { id: 'EV07B0115', modelo: 'EV07B', usuario: 'Disponível', grupo: 'Mineração Vale Sul', groupType: 'estoque', status: 'Em análise', marcadores: [], bateriaPct: 18, linha: '(38) 99512-7043', serial: '359873399001144', operadora: 'Claro', ssid: '8955031077889900221' },
    { id: 'EV040097', modelo: 'EV04', usuario: 'Disponível', grupo: '—', groupType: 'estoque', status: 'Em estoque', marcadores: ['Indenizado'], bateriaPct: 100, linha: '(38) 99201-4478', serial: '359872299001122', operadora: 'Oi', ssid: '8955014488990011224' },
    { id: 'SPGN30188', modelo: 'GEN3', usuario: 'Disponível', grupo: 'Residencial Vida Plena', groupType: 'estoque', status: 'Perdido', marcadores: [], bateriaPct: null, linha: '—', serial: '0-2828095' },
    { id: 'EV07B0044', modelo: 'EV07B', usuario: 'Disponível', grupo: '—', groupType: 'estoque', status: 'Baixado', marcadores: ['Indenizado'], bateriaPct: null, linha: '—', serial: '359872255667788' },
    { id: 'SPTXN0031', modelo: 'GENX', usuario: 'Disponível', grupo: '—', groupType: 'estoque', status: 'Em estoque', marcadores: ['Desativado'], bateriaPct: 100, linha: '+1 838-455-9021', serial: '0-2828088' },
  ];
  imeiModels = ['EV04', 'EV07BX', 'EV07B'];

  deviceStatusColors = {
    'Recebido do fornecedor': { bg: '#F1F1F5', fg: '#4B4D57' },
    'Em cadastro': { bg: '#F1F1F5', fg: '#6B6E79' },
    'Aguardando coleta': { bg: '#FFF6D9', fg: '#8A6A00' },
    'Em trânsito': { bg: '#F2F0FC', fg: '#5949C2' },
    'Entregue': { bg: '#EAF3FE', fg: '#1D6FB8' },
    'Aguardando teste guiado': { bg: '#FFF3D6', fg: '#B15E00' },
    'Em devolução': { bg: '#FEF0E5', fg: '#C24A13' },
    'Recebido de volta': { bg: '#EAF3FE', fg: '#1D6FB8' },
    'Em análise': { bg: '#FFF3D6', fg: '#B15E00' },
    'Baixado': { bg: '#F1F1F5', fg: '#6B6E79' },
    'Em configuração': { bg: '#FFF3D6', fg: '#B15E00' },
    'Em teste': { bg: '#F2F0FC', fg: '#5949C2' },
    'Em estoque': { bg: '#EAF3FE', fg: '#1D6FB8' },
    'Em uso': { bg: '#E8FBEA', fg: '#0AA83B' },
    'Em manutenção interna': { bg: '#FFF3D6', fg: '#B15E00' },
    'Em manutenção externa': { bg: '#FFE9D6', fg: '#A34700' },
    'Perdido': { bg: '#FDE9E4', fg: '#D6431B' },
    'Baixado': { bg: '#F1F1F5', fg: '#6B6E79' },
  };
  deviceLogs = {
    'EV07B0091': [
      { data: '22/04/25', hora: '14:12', autor: 'Bruno Salles', perfil: 'Suporte técnico', acao: 'Status alterado de Em teste para Em manutenção interna', tipo: 'status' },
      { data: '22/04/25', hora: '14:10', autor: 'Bruno Salles', perfil: 'Suporte técnico', acao: 'Marcador "A ser indenizado" adicionado', tipo: 'marcador' },
      { data: '20/04/25', hora: '09:38', autor: 'LIA', perfil: 'Agente IA', acao: 'Laudo LD-0230 emitido — mau uso identificado', tipo: 'laudo' },
      { data: '20/04/25', hora: '08:02', autor: 'Renata Ramos', perfil: 'Familiar', acao: 'Devolução registrada na mobilização MB-898', tipo: 'mobilizacao' },
      { data: '18/03/25', hora: '16:45', autor: 'Sistema', perfil: '—', acao: 'Firmware atualizado de 2.14.1 para 2.14.3', tipo: 'config' },
      { data: '02/02/25', hora: '11:20', autor: 'Marina Prado', perfil: 'Suporte técnico', acao: 'SIM card 8955024477889900113 associado', tipo: 'config' },
      { data: '02/02/25', hora: '10:04', autor: 'Marina Prado', perfil: 'Suporte técnico', acao: 'Alocado ao usuário Pedro José · Família Ramos', tipo: 'alocacao' },
      { data: '28/01/25', hora: '15:31', autor: 'Marina Prado', perfil: 'Suporte técnico', acao: 'Checklist de testes concluído — 12 de 12 itens', tipo: 'teste' },
      { data: '27/01/25', hora: '09:15', autor: 'Marina Prado', perfil: 'Suporte técnico', acao: 'Dispositivo cadastrado', tipo: 'cadastro' },
    ],
    'EV07B0078': [
      { data: '21/04/25', hora: '07:12', autor: 'Sistema', perfil: '—', acao: 'Bateria carregada — 82%', tipo: 'config' },
      { data: '14/04/25', hora: '10:26', autor: 'Camila Duarte', perfil: 'Monitoramento', acao: 'Teste de botão SOS solicitado ao familiar e confirmado', tipo: 'teste' },
      { data: '02/03/25', hora: '09:40', autor: 'Sistema', perfil: '—', acao: 'Firmware atualizado de 2.14.1 para 2.14.3', tipo: 'config' },
      { data: '11/02/25', hora: '14:18', autor: 'Marina Prado', perfil: 'Suporte técnico', acao: 'Sensibilidade do sensor de queda ajustada para média', tipo: 'config' },
      { data: '05/02/25', hora: '08:55', autor: 'Marina Prado', perfil: 'Suporte técnico', acao: 'Status alterado de Em estoque para Em uso', tipo: 'status' },
      { data: '05/02/25', hora: '08:50', autor: 'Marina Prado', perfil: 'Suporte técnico', acao: 'Alocado ao usuário Pedro José · Família Ramos', tipo: 'alocacao' },
      { data: '04/02/25', hora: '16:30', autor: 'Marina Prado', perfil: 'Suporte técnico', acao: 'SIM card 8955010188990077254 associado', tipo: 'config' },
      { data: '30/01/25', hora: '11:02', autor: 'Bruno Salles', perfil: 'Suporte técnico', acao: 'Checklist de testes concluído — 12 de 12 itens', tipo: 'teste' },
      { data: '29/01/25', hora: '10:15', autor: 'Bruno Salles', perfil: 'Suporte técnico', acao: 'Dispositivo cadastrado', tipo: 'cadastro' },
    ],
    'EV07B0102': [
      { data: '22/04/25', hora: '11:48', autor: 'Bruno Salles', perfil: 'Suporte técnico', acao: 'Checklist de testes em andamento — 8 de 12 itens', tipo: 'teste' },
      { data: '22/04/25', hora: '09:20', autor: 'Bruno Salles', perfil: 'Suporte técnico', acao: 'Status alterado de Em configuração para Em teste', tipo: 'status' },
      { data: '21/04/25', hora: '17:05', autor: 'Bruno Salles', perfil: 'Suporte técnico', acao: 'SIM card 8955010133445566772 associado', tipo: 'config' },
      { data: '21/04/25', hora: '16:40', autor: 'Bruno Salles', perfil: 'Suporte técnico', acao: 'Dispositivo cadastrado', tipo: 'cadastro' },
    ],
  };
  modelImageIds = { EV04: 'ev04', EV07B: 'ev07b', EV07BX: 'ev07bx', GEN3: 'gen3', GEN4: 'gen4', GENX: 'genx', Neo: 'twig-neo', One: 'twig-one' };

  deviceAlarms = {
    'EV07B0091': [
      { id: 'AL-0987', tipo: 'Queda', data: '19/04/25', hora: '21:14', desfecho: 'Falso positivo' },
      { id: 'AL-0954', tipo: 'SOS', data: '02/04/25', hora: '08:47', desfecho: 'Resolvido' },
    ],
    'EV07B0078': [
      { id: 'AL-1042', tipo: 'Queda', data: '22/04/25', hora: '10:38', desfecho: 'Em atendimento' },
      { id: 'AL-1021', tipo: 'Cerca virtual', data: '17/04/25', hora: '16:02', desfecho: 'Resolvido' },
      { id: 'AL-0996', tipo: 'SOS', data: '05/04/25', hora: '19:25', desfecho: 'Resolvido' },
    ],
  };
  deviceObs = {
    'EV07B0091': [
      { data: '22/04/25', hora: '14:20', autor: 'Bruno Salles', texto: 'Carcaça trincada na lateral direita e tela com fissura. Aparelho liga e transmite, mas o botão SOS ficou com curso irregular. Encaminhado para avaliação de indenização.' },
      { data: '19/03/25', hora: '10:52', autor: 'Camila Duarte', texto: 'Familiar relatou que o botão SOS exige pressão firme. Testado em bancada, dentro do especificado pelo fabricante.' },
    ],
    'EV07B0078': [
      { data: '14/04/25', hora: '10:31', autor: 'Camila Duarte', texto: 'Filha do usuário confirmou recebimento do carregador extra. Orientada sobre a rotina de carga a cada dois dias.' },
    ],
    'EV07B0102': [
      { data: '22/04/25', hora: '11:50', autor: 'Bruno Salles', texto: 'Pendente teste de autonomia de bateria e de precisão do GPS em ambiente fechado antes de liberar para estoque.' },
    ],
  };
  userLogs = {
    'US-3001': [
      { data: '10/08/25', hora: '10:47', autor: 'Camila Duarte', perfil: 'Monitoramento', acao: 'Atendimento AT-5042 iniciado a partir do alarme AL-1042', tipo: 'atendimento' },
      { data: '10/08/25', hora: '10:43', autor: 'LIA', perfil: 'Agente IA', acao: 'Triagem concluída — escalado para operador humano', tipo: 'triagem' },
      { data: '10/08/25', hora: '10:42', autor: 'Sistema', perfil: '—', acao: 'Alarme de SOS recebido do dispositivo EV07B0078', tipo: 'alarme' },
      { data: '02/07/25', hora: '15:20', autor: 'Marina Prado', perfil: 'Suporte técnico', acao: 'Contato de emergência Carla Ramos (neta) adicionado', tipo: 'contato' },
      { data: '18/05/25', hora: '09:12', autor: 'Camila Duarte', perfil: 'Monitoramento', acao: 'Ficha médica atualizada — uso de anticoagulante registrado', tipo: 'ficha' },
      { data: '05/08/25', hora: '15:57', autor: 'Marina Prado', perfil: 'Suporte técnico', acao: 'Dispositivo EV07B0078 alocado ao usuário', tipo: 'alocacao' },
      { data: '04/02/25', hora: '16:30', autor: 'Marina Prado', perfil: 'Suporte técnico', acao: 'Incluído no grupo Família Ramos', tipo: 'grupo' },
      { data: '04/02/25', hora: '16:05', autor: 'Marina Prado', perfil: 'Suporte técnico', acao: 'Usuário cadastrado', tipo: 'cadastro' },
    ],
    'US-3002': [
      { data: '10/08/25', hora: '10:52', autor: 'Camila Duarte', perfil: 'Monitoramento', acao: 'Contatada durante o atendimento AT-5042', tipo: 'contato' },
      { data: '02/07/25', hora: '15:18', autor: 'Marina Prado', perfil: 'Suporte técnico', acao: 'Definida como contato de emergência principal de Otávio Ramos', tipo: 'contato' },
      { data: '04/02/25', hora: '16:12', autor: 'Marina Prado', perfil: 'Suporte técnico', acao: 'Acesso ao aplicativo liberado', tipo: 'acesso' },
      { data: '04/02/25', hora: '16:08', autor: 'Marina Prado', perfil: 'Suporte técnico', acao: 'Usuária cadastrada como familiar', tipo: 'cadastro' },
    ],
  };
  alarmLogs = {
    'AL-1042': [
      { data: '10/08/25', hora: '10:47', autor: 'Camila Duarte', perfil: 'Monitoramento', acao: 'Atendimento AT-5042 iniciado', tipo: 'atendimento' },
      { data: '10/08/25', hora: '10:45', autor: 'Camila Duarte', perfil: 'Monitoramento', acao: 'Atendimento aceito pela operadora', tipo: 'atendimento' },
      { data: '10/08/25', hora: '10:43', autor: 'LIA', perfil: 'Agente IA', acao: 'Escalado para operador humano — áudio inconclusivo', tipo: 'triagem' },
      { data: '10/08/25', hora: '10:42', autor: 'LIA', perfil: 'Agente IA', acao: 'Triagem automática iniciada', tipo: 'triagem' },
      { data: '10/08/25', hora: '10:42', autor: 'Sistema', perfil: '—', acao: 'Alarme recebido · Savassi, BH · bateria 82%', tipo: 'alarme' },
    ],
    'AL-1038': [
      { data: '09/08/25', hora: '09:44', autor: 'LIA', perfil: 'Agente IA', acao: 'Resolvido sem escalonamento — usuário confirmou bem-estar', tipo: 'triagem' },
      { data: '09/08/25', hora: '09:41', autor: 'LIA', perfil: 'Agente IA', acao: 'Contato telefônico realizado com o usuário', tipo: 'contato' },
      { data: '09/08/25', hora: '09:40', autor: 'Sistema', perfil: '—', acao: 'Check-in recebido · Corinto, MG', tipo: 'alarme' },
    ],
  };
  atendimentoLogs = {
    'AT-5042': [
      { data: '10/08/25', hora: '10:58', autor: 'Camila Duarte', perfil: 'Monitoramento', acao: 'Observação registrada: usuário consciente, aguardando SAMU', tipo: 'observacao' },
      { data: '10/08/25', hora: '10:54', autor: 'Camila Duarte', perfil: 'Monitoramento', acao: 'Plano de ação — etapa 3 concluída: acionar SAMU', tipo: 'atendimento' },
      { data: '10/08/25', hora: '10:52', autor: 'Camila Duarte', perfil: 'Monitoramento', acao: 'Ligação para Renata Ramos (filha) · 2min 14s', tipo: 'contato' },
      { data: '10/08/25', hora: '10:48', autor: 'Camila Duarte', perfil: 'Monitoramento', acao: 'Ligação para Otávio Ramos · sem resposta', tipo: 'contato' },
      { data: '10/08/25', hora: '10:47', autor: 'Camila Duarte', perfil: 'Monitoramento', acao: 'Atendimento iniciado', tipo: 'atendimento' },
      { data: '10/08/25', hora: '10:43', autor: 'LIA', perfil: 'Agente IA', acao: 'Repasse da triagem — transcrição anexada', tipo: 'triagem' },
    ],
    'AT-5040': [
      { data: '10/08/25', hora: '10:19', autor: 'LIA', perfil: 'Agente IA', acao: 'Atendimento encerrado — supervisor notificado', tipo: 'atendimento' },
      { data: '10/08/25', hora: '10:16', autor: 'LIA', perfil: 'Agente IA', acao: 'Mensagem enviada ao supervisor Maria Eduarda', tipo: 'contato' },
      { data: '10/08/25', hora: '10:14', autor: 'LIA', perfil: 'Agente IA', acao: 'Contato com o usuário — saída de cerca confirmada como deslocamento autorizado', tipo: 'contato' },
      { data: '10/08/25', hora: '10:12', autor: 'LIA', perfil: 'Agente IA', acao: 'Atendimento assumido pela triagem automática', tipo: 'triagem' },
    ],
  };
  tickets = [
    { id: 'CH-0412', abertura: '12/08/25', hora: '15:04', origem: 'Supervisão', prioridade: 'Alta', status: 'Na fila',
      titulo: 'Sinal fraco recorrente no corredor Minas Rio', dispositivo: 'SPTXN0053', usuario: 'João Tadeu', grupo: 'Mineração Vale Sul',
      solicitante: 'Alerta automático de supervisão', responsavel: 'Bruno Salles', categoria: 'Conectividade',
      descricao: 'Sinal da operadora abaixo de -105 dBm por mais de 6 horas consecutivas. Dispositivo transmitiu posição com atraso médio de 22 minutos.',
      ultimaAcao: 'Aguardando retorno da operadora sobre cobertura na região.' },
    { id: 'CH-0411', abertura: '12/08/25', hora: '11:20', origem: 'Supervisão', prioridade: 'Média', status: 'Em atendimento',
      titulo: 'Bateria crítica sem recarga há 3 dias', dispositivo: 'EV7BX0069', usuario: 'Lucas Andrade', grupo: 'Mineração Vale Sul',
      solicitante: 'Alerta automático de supervisão', responsavel: 'LIA', categoria: 'Bateria',
      descricao: 'Bateria em 14% e sem evento de recarga desde 09/08. Usuário não respondeu às duas mensagens automáticas.',
      ultimaAcao: 'LIA acionou o supervisor da unidade por mensagem.' },
    { id: 'CH-0410', abertura: '11/08/25', hora: '16:52', origem: 'Cliente', prioridade: 'Média', status: 'Em atendimento',
      titulo: 'Dúvida sobre rotina de carga do aparelho', dispositivo: 'EV07B0078', usuario: 'Otávio Ramos', grupo: 'Família Ramos',
      solicitante: 'Renata Ramos (familiar)', responsavel: 'Marina Prado', categoria: 'Dúvida de uso',
      descricao: 'Familiar pergunta com que frequência o aparelho precisa ser carregado e se pode ficar na base durante a noite.',
      ultimaAcao: 'Enviado guia rápido de carga; aguardando confirmação de leitura.' },
    { id: 'CH-0409', abertura: '11/08/25', hora: '09:15', origem: 'Interno', prioridade: 'Baixa', status: 'Na fila',
      titulo: 'Divergência de centro de custo no relatório mensal', dispositivo: '—', usuario: '—', grupo: 'Mineração Vale Sul',
      solicitante: 'Camila Duarte (Operações)', responsavel: 'Rafael Nogueira', categoria: 'Relatórios',
      descricao: 'Relatório de agosto trouxe dois aparelhos no centro 14F0210031 depois da realocação orçamentária.',
      ultimaAcao: 'Verificando data de corte do relatório.' },
    { id: 'CH-0408', abertura: '09/08/25', hora: '14:38', origem: 'Cliente', prioridade: 'Alta', status: 'Resolvido',
      titulo: 'Botão SOS exigindo pressão firme', dispositivo: 'EV07B0091', usuario: '—', grupo: 'Família Ramos',
      solicitante: 'Renata Ramos (familiar)', responsavel: 'Bruno Salles', categoria: 'Defeito de hardware',
      descricao: 'Familiar relatou que o botão de emergência precisa de força acima do normal para acionar.',
      ultimaAcao: 'Aparelho desmobilizado e laudo LD-0230 emitido — substituição autorizada.' },
    { id: 'CH-0407', abertura: '08/08/25', hora: '10:22', origem: 'Supervisão', prioridade: 'Alta', status: 'Resolvido',
      titulo: 'Aparelho sem comunicação há 48 horas', dispositivo: 'SPGN40158', usuario: '—', grupo: 'Mineração Vale Sul',
      solicitante: 'Alerta automático de supervisão', responsavel: 'Marina Prado', categoria: 'Conectividade',
      descricao: 'Nenhuma transmissão recebida desde 06/08. Módulo de rádio sem resposta a comandos remotos.',
      ultimaAcao: 'Encaminhado ao fornecedor em manutenção externa — laudo LD-0229.' },
    { id: 'CH-0406', abertura: '07/08/25', hora: '17:41', origem: 'Interno', prioridade: 'Média', status: 'Resolvido',
      titulo: 'Operadora sem cobertura no corredor', dispositivo: 'EV07B0115', usuario: 'Lucas Andrade', grupo: 'Mineração Vale Sul',
      solicitante: 'Bruno Salles (Suporte)', responsavel: 'Bruno Salles', categoria: 'Conectividade',
      descricao: 'Cobertura Vivo insuficiente no trecho sul do corredor. Avaliada troca de operadora.',
      ultimaAcao: 'SIM card trocado para Claro em 02/08 — sinal estabilizado.' },
    { id: 'CH-0405', abertura: '05/08/25', hora: '08:55', origem: 'Cliente', prioridade: 'Baixa', status: 'Resolvido',
      titulo: 'Solicitação de troca de titular do aparelho', dispositivo: 'EV07B0078', usuario: 'Otávio Ramos', grupo: 'Família Ramos',
      solicitante: 'Renata Ramos (familiar)', responsavel: 'Marina Prado', categoria: 'Cadastro',
      descricao: 'Família solicitou transferir o aparelho de Pedro José para Otávio Ramos.',
      ultimaAcao: 'Titularidade transferida e registrada na auditoria.' },
  ];
  ticketStatusStyle = {
    'Na fila': { bg: '#FEECEA', fg: '#D6431B' },
    'Em atendimento': { bg: '#FFF3D6', fg: '#B15E00' },
    'Resolvido': { bg: '#E8FBEA', fg: '#0AA83B' },
  };
  ticketOrigemStyle = {
    'Supervisão': { bg: '#EAF3FE', fg: '#1D6FB8' },
    'Cliente': { bg: '#F2F0FC', fg: '#5949C2' },
    'Interno': { bg: '#F1F1F5', fg: '#6B6E79' },
  };
  ticketPrioridadeStyle = {
    'Alta': { bg: '#FDE9E4', fg: '#D6431B' },
    'Média': { bg: '#FFF3D6', fg: '#B15E00' },
    'Baixa': { bg: '#F1F1F5', fg: '#6B6E79' },
  };

  pessoasVigencia = {
    'P-1': [{ ate: '12/08/25', nome: 'Otavio Ramos' }, { ate: null, nome: 'Otávio Ramos' }],
    'P-2': [{ ate: null, nome: 'Renata Ramos' }],
    'P-3': [{ ate: null, nome: 'Pedro José' }],
    'P-4': [{ ate: null, nome: 'João Tadeu' }],
    'P-5': [{ ate: null, nome: 'José Francisco' }],
    'P-6': [{ ate: null, nome: 'Lucas Andrade' }],
  };
  aparelhoTitular = {
    'EV07B0078': [{ ate: '05/08/25', pessoa: 'P-3' }, { ate: null, pessoa: 'P-1' }],
    'EV07B0091': [{ ate: '20/04/25', pessoa: 'P-3' }, { ate: null, pessoa: null }],
    'EV07B0102': [{ ate: null, pessoa: null }],
    'EV07B0115': [{ ate: null, pessoa: 'P-6' }],
    'SPTXN0053': [{ ate: null, pessoa: 'P-4' }],
    'SPTXB0044': [{ ate: null, pessoa: 'P-5' }],
  };
  refEntidade = {
    'EV07B0078': { aparelho: 'EV07B0078' },
    'EV07B0091': { aparelho: 'EV07B0091' },
    'EV07B0102': { aparelho: 'EV07B0102' },
    'EV07B0115': { aparelho: 'EV07B0115' },
    'SPTXN0053': { aparelho: 'SPTXN0053' },
    'US-3001': { pessoa: 'P-1' },
    'US-3002': { pessoa: 'P-2' },
    'US-3002': {
      monitorado: false,
      nascimento: '22/07/1979', idade: '46 anos', cpf: '039.554.812-77', contrato: 'CT-2201', desde: '04/02/2025',
      endereco: 'Rua Pium-í, 780 · Cruzeiro, Belo Horizonte · MG',
      telefone: '(31) 99814-2205', email: 'renata.ramos@gmail.com',
      vinculo: 'Filha de Otávio Ramos · contato de emergência 1º',
      permissoes: ['Recebe alarmes do grupo por mensagem', 'Acompanha localização durante atendimento', 'Vê histórico de atendimentos do grupo'],
      acesso: 'Aplicativo do familiar · liberado em 04/02/2025',
    },
    'US-3003': {
      monitorado: false,
      nascimento: '08/11/1982', idade: '42 anos', cpf: '771.203.994-18', contrato: 'CT-2318', desde: '02/02/2025',
      endereco: 'Unidade Minas Rio · Conceição do Mato Dentro · MG',
      telefone: '(38) 99612-7740', email: 'henrique.jose@valesul.com.br',
      vinculo: 'Supervisor da Mineração Vale Sul · corredor Minas Rio',
      permissoes: ['Recebe alarmes de toda a unidade', 'Solicita mobilização e devolução de equipamentos', 'Consulta relatórios do grupo', 'Aprova troca de titularidade de dispositivo'],
      acesso: 'Plataforma web · perfil supervisor cliente',
    },
    'US-3005': {
      monitorado: false,
      nascimento: '30/01/1975', idade: '50 anos', cpf: '512.660.371-24', contrato: 'CT-2318', desde: '11/03/2025',
      endereco: 'Unidade Minas Rio · Conceição do Mato Dentro · MG',
      telefone: '(38) 99530-8814', email: 'valdeir.antonio@valesul.com.br',
      vinculo: 'Inspetor de segurança do trabalho · Mineração Vale Sul',
      permissoes: ['Consulta alarmes e atendimentos da unidade', 'Emite relatórios de conformidade', 'Sem permissão de alteração cadastral'],
      acesso: 'Plataforma web · perfil inspetor, somente leitura',
    },
    'US-3004': { pessoa: 'P-4' },
    'AL-1042': { aparelho: 'EV07B0078' },
    'AL-1038': { aparelho: 'SPTXB0044' },
    'AT-5042': { aparelho: 'EV07B0078' },
    'AT-5040': { aparelho: 'SPTXN0053' },
  };

  ctxVigencias = {
    'EV07B0078': [
      { ate: '05/08/25', dispositivo: 'EV07B0078', usuario: 'Pedro José' },
      { ate: null, dispositivo: 'EV07B0078', usuario: 'Otávio Ramos' },
    ],
    'EV07B0091': [
      { ate: '20/04/25', dispositivo: 'EV07B0091', usuario: 'Pedro José' },
      { ate: null, dispositivo: 'EV07B0091', usuario: '—' },
    ],
    'EV07B0102': [{ ate: null, dispositivo: 'EV07B0102', usuario: '—' }],
    'EV07B0115': [{ ate: null, dispositivo: 'EV07B0115', usuario: 'Lucas Andrade' }],
    'SPTXN0053': [{ ate: null, dispositivo: 'SPTXN0053', usuario: 'João Tadeu' }],
    'US-3001': [
      { ate: '12/08/25', dispositivo: 'EV07B0078', usuario: 'Otavio Ramos' },
      { ate: null, dispositivo: 'EV07B0078', usuario: 'Otávio Ramos' },
    ],
    'US-3002': [{ ate: null, dispositivo: '—', usuario: 'Renata Ramos' }],
    'US-3004': [{ ate: null, dispositivo: 'SPTXN0053', usuario: 'João Tadeu' }],
    'AL-1042': [{ ate: null, dispositivo: 'EV07B0078', usuario: 'Otávio Ramos' }],
    'AL-1038': [{ ate: null, dispositivo: 'SPTXB0044', usuario: 'José Francisco' }],
    'AT-5042': [{ ate: null, dispositivo: 'EV07B0078', usuario: 'Otávio Ramos' }],
    'AT-5040': [{ ate: null, dispositivo: 'SPTXN0053', usuario: 'João Tadeu' }],
  };

  escalaPessoas = {
    camila:  { nome: 'Camila Duarte',   fg: '#1E76B0', bg: '#DDF0FC' },
    marina:  { nome: 'Marina Prado',    fg: '#03876A', bg: '#D9F7EE' },
    rafael:  { nome: 'Rafael Nogueira', fg: '#8A6A00', bg: '#FFF3CC' },
    bruno:   { nome: 'Bruno Salles',    fg: '#4B3EA8', bg: '#E9E6FA' },
    helena:  { nome: 'Helena Castro',   fg: '#C22C4B', bg: '#FCE1E7' },
    tiago:   { nome: 'Tiago Moraes',    fg: '#0A8A05', bg: '#DFF7DE' },
  };
  escalaReservistas = ['tiago', 'helena'];
  escalaTurnos = { diurno: '07–19', noturno: '19–07' };
  escalaMeses = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
  escalaAnos = [2025, 2026];
  escalaPadrao = [
    ['camila', 'bruno'],
    ['marina', 'rafael'],
  ];
  escalaPostos = { diurno: 1, noturno: 1 };
  escalaFeriados = {
    '2025-8': { 15: 'Assunção de Nossa Senhora' },
    '2025-9': { 7: 'Independência' },
    '2025-10': { 12: 'Nossa Senhora Aparecida', 15: 'Dia do Professor', 28: 'Dia do Servidor' },
    '2025-11': { 2: 'Finados', 15: 'Proclamação da República', 20: 'Consciência Negra' },
    '2025-12': { 25: 'Natal' },
  };
  escalaFerias = [
    { pessoa: 'camila', de: '2025-8-18', ate: '2025-8-27', reservista: 'tiago' },
  ];
  escalaAssociacoes = [
    { dia: 'Quarta', turno: 'Diurno', posto: 'Posto 1', pessoa: 'camila', de: '01/08/25', ate: '—' },
    { dia: 'Sexta', turno: 'Noturno', posto: 'Posto 1', pessoa: 'tiago', de: '01/08/25', ate: '31/10/25' },
  ];

  checklistItens = [
    { grupo: 'Recebimento', label: 'Conferência física da embalagem e acessórios' },
    { grupo: 'Recebimento', label: 'Número de série confere com a nota fiscal' },
    { grupo: 'Recebimento', label: 'Sem avaria aparente na carcaça' },
    { grupo: 'Energia', label: 'Carga completa em até 4 horas' },
    { grupo: 'Energia', label: 'Autonomia mínima de 24 horas em uso normal' },
    { grupo: 'Energia', label: 'Indicador de bateria fraca dispara no limite correto' },
    { grupo: 'Comunicação', label: 'Registro na rede e transmissão de posição' },
    { grupo: 'Comunicação', label: 'Latência de transmissão dentro do especificado' },
    { grupo: 'Comunicação', label: 'Reconexão automática após perda de sinal' },
    { grupo: 'Emergência', label: 'Botão SOS aciona alarme no painel' },
    { grupo: 'Emergência', label: 'Sensor de queda dispara nas três sensibilidades' },
    { grupo: 'Emergência', label: 'Áudio bidirecional audível nas duas pontas' },
  ];
  checklistExecucoes = {
    'EV07B0102': { tecnico: 'Bruno Salles', inicio: '22/04/25', concluido: null, feitos: 8, obs: 'Pendente teste de autonomia e de precisão do GPS em ambiente fechado.' },
    'EV040121': { tecnico: 'Marina Prado', inicio: '18/04/25', concluido: null, feitos: 5, obs: 'Giga de teste permanente — checklist reexecutado a cada versão de firmware.' },
    'SPGN30215': { tecnico: 'Bruno Salles', inicio: '21/04/25', concluido: null, feitos: 2, obs: 'Aguardando ativação do plano satelital para seguir com os testes de comunicação.' },
    'EV07B0078': { tecnico: 'Bruno Salles', inicio: '29/01/25', concluido: '30/01/25', feitos: 12, obs: 'Todos os itens aprovados na primeira execução.' },
    'EV07B0091': { tecnico: 'Marina Prado', inicio: '27/01/25', concluido: '28/01/25', feitos: 12, obs: 'Aprovado. Botão SOS com curso normal na data do teste.' },
  };

  campoLogs = [
    { data: '12/08/25', hora: '14:22', autor: 'Marina Prado', perfil: 'Suporte técnico', tipo: 'ficha', entidade: 'usuario', refId: 'US-3001',
      dispositivo: 'EV07B0078', usuario: 'Otávio Ramos',
      acao: 'Nome do usuário alterado', campo: 'Nome', de: 'Otavio Ramos', para: 'Otávio Ramos' },
    { data: '12/08/25', hora: '11:05', autor: 'Bruno Salles', perfil: 'Suporte técnico', tipo: 'config', entidade: 'dispositivo', refId: 'SPTXN0053',
      dispositivo: 'SPTXN0053', usuario: 'João Tadeu',
      acao: 'Linha do eSIM alterada', campo: 'Linha', de: '+1 838-877-1100', para: '+1 838-877-1122' },
    { data: '11/08/25', hora: '16:48', autor: 'Camila Duarte', perfil: 'Monitoramento', edital: true, tipo: 'ficha', entidade: 'usuario', refId: 'US-3001',
      dispositivo: 'EV07B0078', usuario: 'Otávio Ramos',
      acao: 'Contato de emergência alterado', campo: 'Contato principal', de: 'Gustavo Ramos (genro)', para: 'Renata Ramos (filha)' },
    { data: '11/08/25', hora: '09:33', autor: 'Marina Prado', perfil: 'Suporte técnico', tipo: 'config', entidade: 'dispositivo', refId: 'EV07B0078',
      dispositivo: 'EV07B0078', usuario: 'Otávio Ramos',
      acao: 'Sensibilidade do sensor de queda alterada', campo: 'Sensibilidade', de: 'Alta', para: 'Média' },
    { data: '08/08/25', hora: '10:14', autor: 'Rafael Nogueira', perfil: 'Administração', tipo: 'grupo', entidade: 'usuario', refId: 'US-3004',
      dispositivo: 'SPTXN0053', usuario: 'João Tadeu',
      acao: 'Centro de custo alterado', campo: 'Centro de custo', de: '14F0210031', para: '14F0210037' },
    { data: '05/08/25', hora: '15:57', autor: 'Marina Prado', perfil: 'Suporte técnico', tipo: 'alocacao', entidade: 'dispositivo', refId: 'EV07B0078',
      dispositivo: 'EV07B0078', usuario: 'Pedro José',
      acao: 'Usuário alocado ao dispositivo alterado', campo: 'Usuário', de: 'Pedro José', para: 'Otávio Ramos' },
    { data: '02/08/25', hora: '08:41', autor: 'Bruno Salles', perfil: 'Suporte técnico', tipo: 'config', entidade: 'dispositivo', refId: 'EV07B0115',
      dispositivo: 'EV07B0115', usuario: 'Lucas Andrade',
      acao: 'Operadora do SIM card alterada', campo: 'Operadora', de: 'Vivo', para: 'Claro' },
  ];

  logTipoColors = {
    status: { bg: '#EAF3FE', fg: '#1D6FB8' }, marcador: { bg: '#FDE9E4', fg: '#D6431B' },
    alarme: { bg: '#FEECEA', fg: '#D6431B' }, contato: { bg: '#E8FBEA', fg: '#0AA83B' },
    triagem: { bg: '#F2F0FC', fg: '#5949C2' }, atendimento: { bg: '#FFF3D6', fg: '#B15E00' },
    ficha: { bg: '#F1F1F5', fg: '#6B6E79' }, acesso: { bg: '#EAF3FE', fg: '#1D6FB8' },
    grupo: { bg: '#E8FBEA', fg: '#0AA83B' }, observacao: { bg: '#F1F1F5', fg: '#6B6E79' },
    laudo: { bg: '#FFF3D6', fg: '#B15E00' }, mobilizacao: { bg: '#F2F0FC', fg: '#5949C2' },
    config: { bg: '#F1F1F5', fg: '#6B6E79' }, alocacao: { bg: '#E8FBEA', fg: '#0AA83B' },
    teste: { bg: '#F2F0FC', fg: '#5949C2' }, cadastro: { bg: '#F1F1F5', fg: '#6B6E79' },
  };
  logTipoLabels = {
    status: 'Situação', marcador: 'Marcador', laudo: 'Laudo', mobilizacao: 'Movimentação',
    alarme: 'Alarme', contato: 'Contato', triagem: 'Triagem', atendimento: 'Atendimento',
    ficha: 'Ficha', acesso: 'Acesso', grupo: 'Grupo', observacao: 'Observação',
    config: 'Configuração', alocacao: 'Alocação', teste: 'Teste', cadastro: 'Cadastro',
  };

  laudoStatusDestino = { 'Funcionando': 'Em estoque', 'Reparável': 'Em manutenção interna', 'Irreparável': 'Baixadoial' };

  deviceLifecycle = [
    'Recebido do fornecedor', 'Em cadastro', 'Em configuração', 'Em teste', 'Em estoque',
    'Aguardando coleta', 'Em trânsito', 'Entregue', 'Aguardando teste guiado', 'Em uso',
    'Em devolução', 'Recebido de volta', 'Em análise',
    'Em manutenção interna', 'Em manutenção externa',
    'Baixado', 'Perdido',
  ];
  deviceFases = {
    'Recebido do fornecedor': 'Entrada', 'Em cadastro': 'Entrada', 'Em configuração': 'Entrada',
    'Em teste': 'Entrada', 'Em estoque': 'Entrada',
    'Aguardando coleta': 'Saída', 'Em trânsito': 'Saída', 'Entregue': 'Saída',
    'Aguardando teste guiado': 'Saída', 'Em uso': 'Saída',
    'Em devolução': 'Retorno', 'Recebido de volta': 'Retorno', 'Em análise': 'Retorno',
    'Em manutenção interna': 'Pós-análise', 'Em manutenção externa': 'Pós-análise',
    'Baixado': 'Encerramento', 'Perdido': 'Exceção',
  };
  statusPickerKinds = {
    dispositivo: { titulo: 'Alterar situação do dispositivo', destrutivos: ['Perdido', 'Baixado'] },
    simcard: { titulo: 'Alterar situação do SIM card', destrutivos: ['Cancelado'] },
    acessorio: { titulo: 'Alterar situação do acessório', destrutivos: ['Baixa patrimonial'] },
    mobilizacao: { titulo: 'Alterar situação da mobilização', destrutivos: [] },
    usuario: { titulo: 'Alterar situação do usuário', destrutivos: ['Inativo'] },
  };
  marcadorColors = {
    'A ser indenizado': { bg: '#FDE9E4', fg: '#D6431B' },
    'Indenizado': { bg: '#E8FBEA', fg: '#0AA83B' },
    'Giga de teste': { bg: '#F2F0FC', fg: '#5949C2' },
    'Desativado': { bg: '#F1F1F5', fg: '#6B6E79' },
  };

  fornecedorDados = {
    'Eview': { pais: 'China', contato: 'Ariel Zhang', email: 'ariel@eviewgps.com', garantia: '12 meses', desde: '03/2023' },
    'Globalstar': { pais: 'Estados Unidos', contato: 'Marcelo Prado', email: 'mprado@globalstar.com', garantia: '24 meses', desde: '08/2021' },
    'Twig': { pais: 'Finlândia', contato: 'Petri Ahonen', email: 'petri.ahonen@twigcom.com', garantia: '24 meses', desde: '05/2026' },
    'Moko': { pais: 'China', contato: 'Lily Chen', email: 'lily@mokosmart.com', garantia: '12 meses', desde: '07/2026' },
    'BlueIot': { pais: 'China', contato: 'Wei Liu', email: 'wei.liu@blueiot.com', garantia: '12 meses', desde: '07/2026' },
  };
  modeloDados = {
    'EV04': { rede: 'Celular 4G', bateria: '1000 mAh', autonomia: '3 dias', sos: 'Sim', queda: 'Sim', mensagens: 'Não', ip: 'IP67' },
    'EV07B': { rede: 'Celular 4G', bateria: '1500 mAh', autonomia: '5 dias', sos: 'Sim', queda: 'Sim', mensagens: 'Não', ip: 'IP67' },
    'EV07BX': { rede: 'Celular 4G', bateria: '2000 mAh', autonomia: '7 dias', sos: 'Sim', queda: 'Sim', mensagens: 'Não', ip: 'IP68' },
    'GEN3': { rede: 'Satelital', bateria: 'Pilhas AAA', autonomia: '120 dias', sos: 'Sim', queda: 'Não', mensagens: 'Não', ip: 'IP67' },
    'GEN4': { rede: 'Satelital', bateria: 'Recarregável', autonomia: '30 dias', sos: 'Sim', queda: 'Não', mensagens: 'Não', ip: 'IP68' },
    'GENX': { rede: 'Satelital', bateria: 'Recarregável', autonomia: '21 dias', sos: 'Sim', queda: 'Sim', mensagens: 'Sim', ip: 'IP68' },
    'Neo': { rede: 'Celular 4G', bateria: '1400 mAh', autonomia: '4 dias', sos: 'Sim', queda: 'Sim', mensagens: 'Sim', ip: 'IP67' },
    'One': { rede: 'Celular 4G', bateria: '1200 mAh', autonomia: '3 dias', sos: 'Sim', queda: 'Não', mensagens: 'Não', ip: 'IP65' },
  };

  fornecedores = [
    { nome: 'Eview', prefixo: 'EV', rede: 'celular', ident: 'IMEI', modelos: [
      { codigo: 'EV04', cod: '04' }, { codigo: 'EV07B', cod: '07B' }, { codigo: 'EV07BX', cod: '7BX' },
    ] },
    { nome: 'Globalstar', prefixo: 'SP', rede: 'satelite', ident: 'ESN', modelos: [
      { codigo: 'GEN3', cod: 'GN3' }, { codigo: 'GEN4', cod: 'GN4' }, { codigo: 'GENX', cod: 'TXN' },
    ] },
    { nome: 'Twig', prefixo: 'TW', rede: 'celular', ident: 'IMEI', modelos: [
      { codigo: 'Neo', cod: 'NEO' }, { codigo: 'One', cod: 'ONE' },
    ] },
    { nome: 'Moko', prefixo: 'MK', rede: 'celular', ident: 'IMEI', modelos: [] },
    { nome: 'BlueIot', prefixo: 'BI', rede: 'ble', ident: 'MAC', modelos: [] },
  ];

  simcards = [
    { iccid: '8955010122334455718', operadora: 'Vivo', modelo: 'IoT', plano: 'Dados 50MB + Voz', linha: '(38) 99777-4411', status: 'Associado', dispositivo: 'EV7BX0069' },
    { iccid: '8955010122334455701', operadora: 'Vivo', modelo: 'IoT', plano: 'Dados 50MB + Voz', linha: '(38) 99812-3344', status: 'Disponível', dispositivo: '—' },
    { iccid: '8955031099887766423', operadora: 'Claro', modelo: 'IoT', plano: 'Dados 100MB', linha: '(31) 99745-8890', status: 'Disponível', dispositivo: '—' },
    { iccid: '8955024455667788190', operadora: 'TIM', modelo: 'Convencional', plano: 'Dados 200MB + Voz', linha: '(31) 98120-4457', status: 'Disponível', dispositivo: '—' },
    { iccid: '8955014477220099365', operadora: 'Oi', modelo: 'IoT', plano: 'Dados 50MB', linha: '(38) 99633-1027', status: 'Disponível', dispositivo: '—' },
    { iccid: '8955010188990077254', operadora: 'Vivo', modelo: 'Convencional', plano: 'Dados 200MB + Voz', linha: '(31) 99188-7742', status: 'Associado', dispositivo: 'EV07B0078' },
    { iccid: '8955039911002288607', operadora: 'Claro', modelo: 'IoT', plano: 'Dados 100MB', linha: '(31) 98455-2201', status: 'Cancelado', dispositivo: '—' },
  ];
  simStatusStyle = {
    'Disponível': { bg: '#E8FBEA', fg: '#0AA83B' }, 'Associado': { bg: '#EAF3FE', fg: '#1D6FB8' },
    'Cancelado': { bg: '#F1F1F5', fg: '#6B6E79' }, 'Bloqueado': { bg: '#FFF3D6', fg: '#B15E00' },
  };

  tiposAcessorio = [
    { tipo: 'Lanyard', compativel: ['EV04', 'EV07B', 'EV7BX'] },
    { tipo: 'Capa de proteção', compativel: ['EV07B', 'EV7BX', 'SPTXN'] },
    { tipo: 'Dock station', compativel: ['EV07B', 'EV7BX'] },
    { tipo: 'Cabo magnético', compativel: ['EV04', 'EV07B', 'EV7BX', 'SPTXN'] },
    { tipo: 'Fonte', compativel: ['EV04', 'EV07B', 'EV7BX', 'SPTXN'] },
    { tipo: 'Pulseira', compativel: ['EV04'] },
    { tipo: 'Bracelete', compativel: ['EV04', 'EV7BX'] },
    { tipo: 'Clip', compativel: ['EV07B', 'SPTXN'] },
  ];
  compatibilidadeDe(tipo) {
    const t = (this.tiposAcessorio || []).find(x => x.tipo === tipo);
    if (!t) return { label: '—', resumo: '—' };
    const total = this.deviceModels ? this.deviceModels.length : 4;
    return { label: t.compativel.join(', '),
      resumo: t.compativel.length >= total ? 'todos os modelos' : t.compativel.length + ' de ' + total + ' modelos' };
  }
  acessorios = [
    { id: 'AC-LN0142', tipo: 'Lanyard', modelo: 'Cordão reforçado', status: 'Em uso', dispositivo: 'SPTXN0053', grupo: 'Mineração Vale Sul' },
    { id: 'AC-CP0088', tipo: 'Capa de proteção', modelo: 'IP67 silicone', status: 'Em uso', dispositivo: 'SPTXN0053', grupo: 'Mineração Vale Sul' },
    { id: 'AC-DK0019', tipo: 'Dock station', modelo: 'Base 4 slots', status: 'Em estoque', dispositivo: '—', grupo: '—' },
    { id: 'AC-CB0231', tipo: 'Cabo magnético', modelo: 'USB-C 1,2m', status: 'Em uso', dispositivo: 'EV07B0078', grupo: 'Família Ramos' },
    { id: 'AC-FT0207', tipo: 'Fonte', modelo: 'Bivolt 5V 2A', status: 'Em estoque', dispositivo: '—', grupo: '—' },
    { id: 'AC-PL0064', tipo: 'Pulseira', modelo: 'Silicone ajustável', status: 'Em manutenção', dispositivo: '—', grupo: '—' },
    { id: 'AC-BR0033', tipo: 'Bracelete', modelo: 'Tecido antialérgico', status: 'Em uso', dispositivo: 'EV7BX0069', grupo: 'Mineração Vale Sul' },
    { id: 'AC-CL0155', tipo: 'Clip', modelo: 'Metálico cinto', status: 'Baixa patrimonial', dispositivo: '—', grupo: '—' },
  ];
  acessorioStatusStyle = {
    'Em uso': { bg: '#EAF3FE', fg: '#1D6FB8' }, 'Em estoque': { bg: '#E8FBEA', fg: '#0AA83B' },
    'Em manutenção': { bg: '#FFF3D6', fg: '#B15E00' }, 'Baixa patrimonial': { bg: '#F1F1F5', fg: '#6B6E79' },
  };

  laudos = [
    { id: 'LD-0231', data: '22/04/25', dispositivo: 'SPTXB0044', modelo: 'GENX', grupo: 'Residencial Vida Plena', mobilizacao: 'MB-900',
      usuarioCadastrado: 'José Francisco', supervisorCadastrado: 'Helena Maria', supervisaoCadastrada: 'Corinto',
      solicitanteNome: 'Helena Maria', solicitanteData: '18/04/25', solicitanteEmail: 'helena.maria@vidaplena.com.br',
      relatoData: '16/04/25', relatoDescricao: 'Dispositivo devolvido por término do contrato do usuário. Sem falha relatada.',
      avaliadorNome: 'Bruno Salles', avaliacaoData: '22/04/25',
      diagnostico: 'Apesar do desgaste do chassi, o dispositivo retornou em condições operacionais plenas.',
      causaRaiz: 'Não se aplica. Sem danos — devolvido por encerramento de uso.',
      pecasAfetadas: 'Chassi, desgaste natural de uso',
      resultado: 'Funcionando', substituicao: 'Não', indenizar: false,
      registrosObs: 'Não há avarias a registrar.' },
    { id: 'LD-0230', data: '20/04/25', dispositivo: 'EV07B0091', modelo: 'EV07B', grupo: 'Família Ramos', mobilizacao: 'MB-898',
      usuarioCadastrado: 'Pedro José', supervisorCadastrado: '—', supervisaoCadastrada: '—',
      solicitanteNome: 'Renata Ramos', solicitanteData: '15/04/25', solicitanteEmail: 'renata.ramos@gmail.com',
      relatoData: '14/04/25', relatoDescricao: 'Usuário deixou o aparelho cair da mesa. Tela trincou e o botão SOS passou a exigir pressão irregular.',
      avaliadorNome: 'Bruno Salles', avaliacaoData: '20/04/25',
      diagnostico: 'Carcaça deformada e tela com fissura por impacto. Curso do botão SOS comprometido, sem garantia de acionamento confiável.',
      causaRaiz: 'Impacto mecânico por queda. Fora de cobertura de garantia.',
      pecasAfetadas: 'Carcaça frontal, display, conjunto do botão SOS',
      resultado: 'Irreparável', substituicao: 'Sim', indenizar: true,
      registrosObs: 'Duas fotos enviadas pela familiar e três registros de bancada.' },
    { id: 'LD-0229', data: '18/04/25', dispositivo: 'SPGN40158', modelo: 'GEN4', grupo: 'Mineração Vale Sul', mobilizacao: 'MB-894',
      usuarioCadastrado: 'João Tadeu', supervisorCadastrado: 'Maria Eduarda', supervisaoCadastrada: 'Roncador',
      solicitanteNome: 'Maria Eduarda', solicitanteData: '10/04/25', solicitanteEmail: 'maria.eduarda@valesul.com.br',
      relatoData: '08/04/25', relatoDescricao: 'Aparelho parou de enviar posição durante o turno. Usuário relatou luz de GPS apagada.',
      avaliadorNome: 'Marina Prado', avaliacaoData: '18/04/25',
      diagnostico: 'Módulo de rádio sem transmissão. Bateria e botões operacionais. Falha interna do módulo, sem indício de mau uso.',
      causaRaiz: 'Falha de componente dentro do período de garantia do fornecedor.',
      pecasAfetadas: 'Módulo de rádio satelital',
      resultado: 'Reparável', substituicao: 'Não', indenizar: false,
      registrosObs: 'Registros de bancada com o módulo exposto.' },
    { id: 'LD-0228', data: '15/04/25', dispositivo: 'EV040097', modelo: 'EV04', grupo: 'Residencial Vida Plena', mobilizacao: 'MB-890',
      usuarioCadastrado: 'Antônio Ferreira', supervisorCadastrado: 'Helena Maria', supervisaoCadastrada: 'Corinto',
      solicitanteNome: 'Helena Maria', solicitanteData: '11/04/25', solicitanteEmail: 'helena.maria@vidaplena.com.br',
      relatoData: '09/04/25', relatoDescricao: 'Troca preventiva de aparelho por atualização de firmware pendente.',
      avaliadorNome: 'Marina Prado', avaliacaoData: '15/04/25',
      diagnostico: 'Sem avarias. Firmware atualizado para 2.14.3 e aparelho liberado para estoque.',
      causaRaiz: 'Não se aplica.',
      pecasAfetadas: 'Nenhuma',
      resultado: 'Funcionando', substituicao: 'Não', indenizar: false,
      registrosObs: 'Sem registros necessários.' },
  ];
  laudoResultStyle = {
    'Funcionando': { bg: '#E8FBEA', fg: '#0AA83B' },
    'Reparável': { bg: '#FFF3D6', fg: '#B15E00' },
    'Irreparável': { bg: '#FDE9E4', fg: '#D6431B' },
  };


  users = [
    { cadastro: '04/02/26', horaCadastro: '10:12', responsavel: 'Camila Duarte', id: 'US-3006', nome: 'Eduardo Salgado', tipo: 'Gestor', grupo: 'Mineração Vale Sul', dispositivo: '—', status: 'Ativo' },
    { cadastro: '11/03/26', horaCadastro: '15:40', responsavel: 'Camila Duarte', id: 'US-3001', nome: 'Otávio Ramos', tipo: 'Usuário', grupo: 'Família Ramos', dispositivo: 'EV07B0078', status: 'Ativo' },
    { cadastro: '11/03/26', horaCadastro: '15:52', responsavel: 'Camila Duarte', id: 'US-3002', nome: 'Renata Ramos', tipo: 'Familiar', grupo: 'Família Ramos', dispositivo: '—', status: 'Ativo' },
    { cadastro: '22/04/26', horaCadastro: '09:05', responsavel: 'Bruno Salles', id: 'US-3003', nome: 'Henrique José', tipo: 'Supervisor', grupo: 'Mineração Vale Sul', dispositivo: '—', status: 'Ativo' },
    { cadastro: '22/04/26', horaCadastro: '09:18', responsavel: 'Bruno Salles', id: 'US-3004', nome: 'João Tadeu', tipo: 'Usuário', grupo: 'Mineração Vale Sul', dispositivo: 'SPTXN0053', status: 'Ativo' },
    { cadastro: '06/05/26', horaCadastro: '14:27', responsavel: 'Marina Prado', id: 'US-3005', nome: 'Valdeir Antonio', tipo: 'Inspetor', grupo: 'Mineração Vale Sul', dispositivo: '—', status: 'Ativo' },
  ];
  liaSugestoesInterna = [
    'Por que o SPTXN0053 está com sinal fraco?',
    'Resuma os atendimentos do meu plantão',
    'Qual o protocolo para queda sem resposta?',
    'Quais aparelhos precisam de atenção hoje?',
  ];
  liaSugestoesCliente = [
    'Como vejo os alarmes do meu grupo?',
    'Como solicito a troca de um equipamento?',
    'Onde acompanho meus chamados?',
    'Como cadastro um contato de emergência?',
  ];
  liaThreadsInternas = [
    { id: 'LT-1', titulo: 'Sinal fraco', quem: 'LIA', quando: 'agora', estado: 'lia', ultima: 'Posso abrir a solicitação de troca no CH-0412?', naoLidas: 0,
      atalhos: [{ tipo: 'artigo', label: 'Como avaliar cobertura de operadora' }, { tipo: 'local', label: 'Abrir Parâmetros do dispositivo', destino: 'regras' }],
      msgs: [
        { de: 'lia', texto: 'Sou a LIA. Posso ajudar com uso da plataforma, diagnóstico técnico de aparelhos e apoio durante um atendimento. O que você precisa?', hora: '15:02' },
        { de: 'eu', texto: 'Por que o SPTXN0053 está com sinal fraco?', hora: '15:03' },
        { de: 'lia', texto: 'O aparelho está no corredor Minas Rio, onde a cobertura da operadora cai abaixo de -105 dBm em três trechos. Nas últimas 24 horas ele transmitiu com atraso médio de 22 minutos.\n\nEm agosto, dois casos idênticos na mesma unidade foram resolvidos com troca de SIM para a Claro. Há um ticket aberto para este aparelho: CH-0412.', hora: '15:03' },
        { de: 'eu', texto: 'Vale trocar o SIM então?', hora: '15:04' },
        { de: 'lia', texto: 'Sim, é o caminho com histórico de sucesso aqui. Há 2 SIM cards Claro disponíveis em estoque. Posso abrir a solicitação de troca no ticket CH-0412 para o Bruno executar?', hora: '15:04' },
      ] },
    { id: 'LT-2', titulo: 'Padrão de queda nos GEN3', quando: '11:20', estado: 'humano', responsavel: 'Bruno Salles', ultima: 'Vou revisar o lote de janeiro e te respondo hoje.', naoLidas: 1,
      msgs: [
        { de: 'eu', texto: 'Os GEN3 estão falhando mais que os outros modelos?', hora: '11:12' },
        { de: 'lia', texto: 'Sim. Nos últimos 90 dias, os GEN3 respondem por 3 dos 4 laudos de falha de módulo de rádio, todos do lote recebido em janeiro. A taxa é 4,2× a dos GEN4 no mesmo período.\n\nIsso sugere defeito de lote, não desgaste de uso. Recomendo acionar a Globalstar em garantia — mas essa decisão é do suporte técnico, então vou transferir.', hora: '11:14' },
        { de: 'sistema', texto: 'LIA transferiu esta conversa para Bruno Salles · Suporte técnico', hora: '11:14' },
        { de: 'humano', texto: 'Boa, já tinha desconfiado disso. Vou revisar o lote de janeiro e te respondo hoje.', hora: '11:20', autor: 'Bruno Salles' },
      ] },
    { id: 'LT-3', titulo: 'Como exportar relatório em KML', quando: 'ontem', estado: 'resolvido', ultima: 'Resolvido — obrigada!', naoLidas: 0,
      msgs: [
        { de: 'eu', texto: 'Consigo exportar o rastreio para abrir no Google Earth?', hora: '16:40' },
        { de: 'lia', texto: 'Sim. Em Relatórios, escolha Relatório de rastreio e selecione o formato KML — é o único relatório que oferece essa opção, porque é o único com dados de trajeto.', hora: '16:41' },
        { de: 'eu', texto: 'Resolvido — obrigada!', hora: '16:42' },
      ] },
  ];
  liaThreadsCliente = [
    { id: 'LC-1', titulo: 'Botão de emergência', quem: 'Marina Prado · Suporte', quando: 'agora', estado: 'chamado', chamado: 'CH-0413', ultima: 'Chamado CH-0413 aberto, retorno em até 4h.', naoLidas: 1,
      atalhos: [{ tipo: 'artigo', label: 'O que fazer se o botão SOS não responder' }, { tipo: 'local', label: 'Acompanhar em Suporte', destino: 'suporte' }],
      msgs: [
        { de: 'lia', texto: 'Sou a LIA. Posso explicar como usar a plataforma e onde encontrar cada informação. Para questões técnicas dos equipamentos, abro um chamado com a equipe LifeLink.', hora: '14:50' },
        { de: 'eu', texto: 'O botão de emergência está falhando, o que pode ser?', hora: '14:52' },
        { de: 'lia', texto: 'Diagnóstico de equipamento é feito pela equipe técnica, não por mim. Já registrei o relato e abri o chamado CH-0413 com prioridade alta.\n\nEnquanto isso, oriente o usuário a manter o aparelho carregado e testar o botão uma vez ao dia.', hora: '14:52' },
        { de: 'sistema', texto: 'Chamado CH-0413 aberto na equipe técnica LifeLink · retorno por e-mail em até 4h', hora: '14:53' },
        { de: 'lia', texto: 'Você acompanha o andamento em Suporte, aqui na plataforma. A equipe técnica responde pelo canal de atendimento e eu aviso aqui quando houver retorno.', hora: '14:53', atalhos: [{ tipo: 'artigo', label: 'O que fazer se o botão SOS falhar' }, { tipo: 'local', label: 'Acompanhar em Suporte', destino: 'suporte' }] },
      ] },
    { id: 'LC-2', titulo: 'Como solicitar troca de equipamento', quando: '10:15', estado: 'lia', ultima: 'Depois de recebido emitimos o laudo técnico.', naoLidas: 0,
      msgs: [
        { de: 'eu', texto: 'Como solicito a troca de um equipamento?', hora: '10:14' },
        { de: 'lia', texto: 'No menu Mobilizações, aba Desmobilizações, use o botão Registrar. Você descreve o que está acontecendo, anexa fotos do aparelho e informa o código de rastreio do envio.\n\nDepois de recebido, nossa equipe emite o laudo técnico e você acompanha o resultado na mesma tela.', hora: '10:15' },
      ] },
  ];

  condicoesCatalogo = [
    { grupo: 'Cardiovascular', itens: ['Hipertensão arterial', 'Fibrilação atrial', 'Insuficiência cardíaca', 'Arritmia', 'Marca-passo', 'Infarto prévio', 'AVC prévio'] },
    { grupo: 'Metabólico', itens: ['Diabetes tipo 1', 'Diabetes tipo 2', 'Obesidade', 'Hipotireoidismo', 'Doença renal crônica'] },
    { grupo: 'Neurológico e cognitivo', itens: ['Alzheimer', 'Demência', 'Parkinson', 'Epilepsia', 'Depressão', 'Transtorno de ansiedade'] },
    { grupo: 'Respiratório', itens: ['DPOC', 'Asma', 'Apneia do sono', 'Uso de oxigênio domiciliar'] },
    { grupo: 'Osteomuscular', itens: ['Osteoartrose', 'Osteoporose', 'Fratura de fêmur prévia', 'Prótese de quadril', 'Histórico de quedas'] },
    { grupo: 'Sensorial', itens: ['Baixa visão', 'Cegueira', 'Deficiência auditiva', 'Uso de aparelho auditivo'] },
  ];
  alergiasCatalogo = ['Dipirona', 'Penicilina', 'Ácido acetilsalicílico', 'Anti-inflamatórios', 'Iodo', 'Látex', 'Frutos do mar', 'Sulfa'];
  sanguineoOpcoes = ['A+', 'A−', 'B+', 'B−', 'AB+', 'AB−', 'O+', 'O−', 'Não informado'];

  userFichas = {
    'US-3006': {
      monitorado: false,
      nascimento: '17/05/1981', idade: '44 anos', cpf: '408.912.335-60', contrato: 'CT-2318', desde: '01/07/2025',
      endereco: 'Unidade Minas Rio · Conceição do Mato Dentro · MG',
      telefone: '(38) 99704-2280', email: 'eduardo.salgado@valesul.com.br',
      vinculo: 'Gestor do contrato · Segurança e Saúde do Trabalho · Mineração Vale Sul',
      permissoes: [
        'Vê todos os dados do grupo, incluindo ficha médica e localização',
        'Cria usuários e associa aos equipamentos disponíveis do contrato',
        'Recebe a medição mensal do período 21 ao 20',
        'Acessa faturamento, nota fiscal e cancelamento',
        'Não cadastra nem descadastra dispositivo — patrimônio é da LifeLink',
      ],
      acesso: 'Plataforma web · perfil gestor do contrato',
    },
    'US-3001': {
      monitorado: true,
      nascimento: '14/03/1948', idade: '77 anos', cpf: '284.117.560-03', contrato: 'CT-2201', desde: '04/02/2025',
      endereco: 'Rua Antônio de Albuquerque, 412 · Savassi, Belo Horizonte · MG',
      convenio: 'Unimed BH', carteirinha: '0 084 117 560 003 1',
      sanguineo: 'A+', peso: '78 kg', altura: '1,72 m',
      condicoes: ['Hipertensão arterial', 'Fibrilação atrial', 'Osteoartrose de joelho'],
      medicos: [
        { nome: 'Dr. Ricardo Salgado', especialidade: 'Cardiologia · médico de referência', celular: '(31) 99401-7788', escritorio: '(31) 3225-4400' },
        { nome: 'Dra. Beatriz Lemos', especialidade: 'Geriatria', celular: '(31) 99887-2210', escritorio: '(31) 3225-4412' },
      ],
      centralConvenio: '0800 704 4444',
      medicacoes: ['Varfarina 5mg — 1x ao dia, noite', 'Losartana 50mg — 2x ao dia', 'Metoprolol 25mg — 1x ao dia'],
      alergias: ['Dipirona', 'Penicilina'],
      restricoes: 'Uso de anticoagulante — risco de sangramento em quedas. Informar sempre ao atendimento móvel.',
      mobilidade: 'Anda com bengala. Sobe escadas com apoio.',
      contatos: [
        { nome: 'Renata Ramos', relacao: 'Filha', celular: '(31) 99814-2205', residencial: '(31) 3287-4410', email: 'renata.ramos@gmail.com', chave: true, ordem: '1º' },
        { nome: 'Gustavo Ramos', relacao: 'Genro', celular: '(31) 99722-1108', residencial: '(31) 3287-4410', email: 'gustavo.ramos@gmail.com', chave: true, ordem: '2º' },
        { nome: 'Carla Ramos', relacao: 'Neta', celular: '(31) 98455-6690', residencial: '—', email: 'carla.ramos@gmail.com', chave: false, ordem: '3º' },
        { nome: 'Sérgio Ramos', relacao: 'Filho', celular: '(31) 99633-7712', residencial: '(31) 3241-9080', email: 'sergio.ramos@outlook.com', chave: false, ordem: '4º' },
        { nome: 'Dona Alzira', relacao: 'Vizinha', celular: '(31) 98120-3345', residencial: '(31) 3287-4402', email: '—', chave: true, ordem: '5º' },
      ],
      plano: [
        'Confirmar consciência e respiração pelo áudio do dispositivo',
        'Ligar para o usuário; se não responder, ligar para Renata Ramos',
        'Havendo suspeita de queda, acionar SAMU informando uso de anticoagulante',
        'Acionar Unimed BH com o número da carteirinha',
        'Registrar observações e manter a familiar informada até a chegada do socorro',
      ],
      poi: [
        { nome: 'Casa da filha Renata', endereco: 'Rua Pium-í, 780 · Cruzeiro', distancia: '1,4 km' },
        { nome: 'Hospital Mater Dei', endereco: 'Rua Gonçalves Dias, 2700 · Santo Agostinho', distancia: '2,1 km' },
      ],
    },
    'US-3002': {
      monitorado: false,
      nascimento: '22/07/1979', idade: '46 anos', cpf: '039.554.812-77', contrato: 'CT-2201', desde: '04/02/2025',
      endereco: 'Rua Pium-í, 780 · Cruzeiro, Belo Horizonte · MG',
      telefone: '(31) 99814-2205', email: 'renata.ramos@gmail.com',
      vinculo: 'Filha de Otávio Ramos · contato de emergência 1º',
      permissoes: ['Recebe alarmes do grupo por mensagem', 'Acompanha localização durante atendimento', 'Vê histórico de atendimentos do grupo'],
      acesso: 'Aplicativo do familiar · liberado em 04/02/2025',
    },
    'US-3003': {
      monitorado: false,
      nascimento: '08/11/1982', idade: '42 anos', cpf: '771.203.994-18', contrato: 'CT-2318', desde: '02/02/2025',
      endereco: 'Unidade Minas Rio · Conceição do Mato Dentro · MG',
      telefone: '(38) 99612-7740', email: 'henrique.jose@valesul.com.br',
      vinculo: 'Supervisor da Mineração Vale Sul · corredor Minas Rio',
      permissoes: ['Recebe alarmes de toda a unidade', 'Solicita mobilização e devolução de equipamentos', 'Consulta relatórios do grupo', 'Aprova troca de titularidade de dispositivo'],
      acesso: 'Plataforma web · perfil supervisor cliente',
    },
    'US-3005': {
      monitorado: false,
      nascimento: '30/01/1975', idade: '50 anos', cpf: '512.660.371-24', contrato: 'CT-2318', desde: '11/03/2025',
      endereco: 'Unidade Minas Rio · Conceição do Mato Dentro · MG',
      telefone: '(38) 99530-8814', email: 'valdeir.antonio@valesul.com.br',
      vinculo: 'Inspetor de segurança do trabalho · Mineração Vale Sul',
      permissoes: ['Consulta alarmes e atendimentos da unidade', 'Emite relatórios de conformidade', 'Sem permissão de alteração cadastral'],
      acesso: 'Plataforma web · perfil inspetor, somente leitura',
    },
    'US-3004': {
      monitorado: true,
      nascimento: '02/09/1986', idade: '38 anos', cpf: '112.844.706-51', contrato: 'CT-2318', desde: '02/02/2025',
      endereco: 'Alojamento Roncador · Unidade Minas Rio · Conceição do Mato Dentro · MG',
      convenio: 'Plano corporativo Mineração Vale Sul', carteirinha: 'VLS-884-2318',
      sanguineo: 'O-', peso: '84 kg', altura: '1,80 m',
      condicoes: ['Nenhuma condição declarada'],
      medicos: [
        { nome: 'Dr. Paulo Fontes', especialidade: 'Medicina do trabalho · médico de referência', celular: '(38) 99712-4408', escritorio: '(38) 3721-8815' },
      ],
      centralConvenio: '0800 721 8800',
      medicacoes: ['Nenhuma medicação contínua'],
      alergias: ['Nenhuma alergia declarada'],
      restricoes: 'Trabalhador solitário em área de mineração. Protocolo corporativo exige acionamento da supervisão em qualquer alarme.',
      mobilidade: 'Sem restrição.',
      contatos: [
        { nome: 'Maria Eduarda', relacao: 'Supervisora da unidade', celular: '(38) 99612-7740', residencial: '—', email: 'maria.eduarda@valesul.com.br', chave: false, ordem: '1º' },
        { nome: 'Centro de controle Roncador', relacao: 'Operação 24h', celular: '(38) 3721-8800', residencial: '—', email: 'controle.roncador@valesul.com.br', chave: false, ordem: '2º' },
        { nome: 'Sandra Tadeu', relacao: 'Esposa', celular: '(38) 99845-3312', residencial: '(38) 3521-7744', email: 'sandra.tadeu@gmail.com', chave: true, ordem: '3º' },
        { nome: 'Henrique José', relacao: 'Supervisor de segurança', celular: '(38) 99530-1122', residencial: '—', email: 'henrique.jose@valesul.com.br', chave: false, ordem: '4º' },
        { nome: 'Ambulatório da unidade', relacao: 'Enfermagem 24h', celular: '(38) 3721-8815', residencial: '—', email: 'ambulatorio@valesul.com.br', chave: false, ordem: '5º' },
      ],
      plano: [
        'Confirmar situação pelo áudio do dispositivo',
        'Acionar a supervisão da unidade antes de qualquer contato familiar',
        'Informar coordenadas ao centro de controle Roncador',
        'Acompanhar até a equipe de resgate interna confirmar chegada ao local',
        'Registrar ocorrência no protocolo corporativo da Vale Sul',
      ],
      poi: [
        { nome: 'Ambulatório da unidade', endereco: 'Portaria 2 · Roncador', distancia: '3,8 km' },
        { nome: 'Heliponto Roncador', endereco: 'Pátio central', distancia: '4,2 km' },
      ],
    },
  };

  tipoColors = {
    'Usuário': { bg: '#F2F0FC', fg: '#5949C2' }, 'Familiar': { bg: '#E8FBEA', fg: '#0AA83B' }, 'Operador': { bg: '#FFF3D6', fg: '#B15E00' },
    'Supervisor': { bg: '#EAF3FE', fg: '#1D6FB8' }, 'Inspetor': { bg: '#FEECEA', fg: '#D6431B' },
    'Gestor': { bg: '#FFE9D6', fg: '#A34700' },
  };

  contratosPorGrupo = {
    'Mineração Vale Sul': { contrato: 'CT-2318', desde: '02/02/2025', contratados: 24, emUso: 22, fidelidadeTotal: 36, fidelidadeRestante: 18,
      responsavel: 'Mineração Vale Sul S.A.', doc: '18.442.907/0001-35', endereco: 'Av. do Contorno, 6594 · Savassi, Belo Horizonte · MG',
      email: 'fiscal@valesul.com.br', valorMes: 1644.00 },
    'Família Ramos': { contrato: 'CT-2201', desde: '04/02/2025', contratados: 2, emUso: 2, fidelidadeTotal: 18, fidelidadeRestante: 7,
      responsavel: 'Renata Ramos', doc: '039.554.812-77', endereco: 'Rua Pium-í, 780 · Cruzeiro, Belo Horizonte · MG',
      email: 'renata.ramos@gmail.com', valorMes: 548.00 },
    'Residencial Vida Plena': { contrato: 'CT-2290', desde: '11/03/2025', contratados: 12, emUso: 10, fidelidadeTotal: 24, fidelidadeRestante: 11,
      responsavel: 'Residencial Vida Plena Ltda', doc: '27.115.883/0001-04', endereco: 'Rua Corinto, 410 · Corinto · MG',
      email: 'financeiro@vidaplena.com.br', valorMes: 822.00 },
    'Família Pacheco': { contrato: 'CT-2410', desde: '10/08/2026', contratados: 1, emUso: 1, fidelidadeTotal: 12, fidelidadeRestante: 12,
      responsavel: 'Marina Alves Pacheco', doc: '118.902.334-06', endereco: 'Rua Chapot Presvot, 215 · Praia do Canto, Vitória · ES',
      email: 'marina.pacheco@gmail.com', valorMes: 199.00 },
  };

  faturas = [
    { id: 'FT-4412', competencia: 'Agosto 2026', vencimento: '10/09/26', valor: 548.00, status: 'A vencer', meio: 'Cartão · final 4471', nf: 'NF 18.442' },
    { id: 'FT-4398', competencia: 'Julho 2026', vencimento: '10/08/26', valor: 548.00, status: 'Paga', meio: 'Cartão · final 4471', nf: 'NF 18.301', pagaEm: '10/08/26' },
    { id: 'FT-4381', competencia: 'Junho 2026', vencimento: '10/07/26', valor: 548.00, status: 'Paga', meio: 'PIX', nf: 'NF 18.155', pagaEm: '09/07/26' },
    { id: 'FT-4360', competencia: 'Maio 2026', vencimento: '10/06/26', valor: 616.50, status: 'Vencida', meio: 'Boleto', nf: 'NF 18.020' },
    { id: 'FT-4344', competencia: 'Abril 2026', vencimento: '10/05/26', valor: 548.00, status: 'Paga', meio: 'Cartão · final 4471', nf: 'NF 17.898', pagaEm: '10/05/26' },
  ];

  faturaStatusStyle = {
    'A vencer': { bg: '#EAF3FE', fg: '#1D6FB8' },
    'Paga': { bg: '#E8FBEA', fg: '#0AA83B' },
    'Vencida': { bg: '#FDE9E4', fg: '#D6431B' },
  };


  etapasCancelamento = [
    { titulo: 'Pedido formal registrado', desc: 'Solicitação enviada pela plataforma ou por e-mail', estado: 'feito' },
    { titulo: 'Postagem do equipamento', desc: 'Anexar o comprovante de postagem dos Correios', estado: 'atual' },
    { titulo: 'Recebimento na LifeLink', desc: 'Conferência do equipamento no endereço da LifeLink', estado: 'pendente' },
    { titulo: 'Laudo de avaliação técnica', desc: 'Verificação do estado e decisão sobre indenização', estado: 'pendente' },
    { titulo: 'Cancelamento concluído', desc: 'Contrato encerrado e cobrança interrompida', estado: 'pendente' },
  ];

  ajudaCores = {
    manuais:      { bg: '#F1F1F5', fg: '#6B6E79' },
    primeiros:    { bg: '#F2F0FC', fg: '#5949C2' },
    atendimento:  { bg: '#FDE9E4', fg: '#D6431B' },
    dispositivos: { bg: '#EAF3FE', fg: '#1D6FB8' },
    tecnico:      { bg: '#FFF3D6', fg: '#B15E00' },
    relatorios:   { bg: '#E8FBEA', fg: '#0AA83B' },
    conta:        { bg: '#F1F1F5', fg: '#6B6E79' },
  };
  ajudaTopicos = [
    { key: 'manuais', nome: 'Manuais dos dispositivos', desc: 'Manuais e guias rápidos de cada modelo', ehManuais: true },
    { key: 'primeiros', nome: 'Primeiros passos', desc: 'Como começar a usar a plataforma', artigos: [
      { titulo: 'Visão geral da plataforma', min: '4 min' },
      { titulo: 'Entendendo o painel inicial', min: '3 min' },
      { titulo: 'Cadastrar usuário e associar equipamento', min: '3 min' },
      { titulo: 'Criar grupo familiar ou empresarial', min: '4 min' },
      { titulo: 'Convidar contatos de emergência', min: '2 min' },
    ] },
    { key: 'atendimento', nome: 'Atendimento de emergência', desc: 'Conduzir um alarme do início ao fim', artigos: [
      { titulo: 'Como iniciar um atendimento de emergência', min: '3 min' },
      { titulo: 'Usando o plano de ação durante a ligação', min: '5 min' },
      { titulo: 'Quando escalar para supervisão', min: '3 min' },
      { titulo: 'Registrar observações e encerrar o caso', min: '3 min' },
      { titulo: 'Traçar rota até a última localização', min: '2 min' },
    ] },
    { key: 'dispositivos', nome: 'Dispositivos e parâmetros', desc: 'Configuração, cercas e sensibilidade', artigos: [
      { titulo: 'Configurar cerca virtual e sensibilidade de queda', min: '5 min' },
      { titulo: 'Enviar comando remoto para o aparelho', min: '3 min' },
      { titulo: 'Ciclo de vida do equipamento', min: '4 min' },
      { titulo: 'Checklist de testes de entrada', min: '4 min' },
    ] },
    { key: 'tecnico', nome: 'Suporte técnico', desc: 'Diagnóstico de falhas e conectividade', artigos: [
      { titulo: 'O que fazer quando o dispositivo não transmite', min: '6 min' },
      { titulo: 'Como avaliar cobertura de operadora', min: '4 min' },
      { titulo: 'Bateria drenando mais rápido que o normal', min: '3 min' },
      { titulo: 'O que fazer se o botão SOS falhar', min: '3 min' },
    ] },
    { key: 'relatorios', nome: 'Relatórios e medição', desc: 'Medição mensal, exportação e envio', artigos: [
      { titulo: 'Interpretar a medição mensal do contrato', min: '4 min' },
      { titulo: 'Configurar período de medição do grupo', min: '3 min' },
      { titulo: 'Agendar envio automático de relatório', min: '3 min' },
      { titulo: 'Exportar em Excel, PDF e KML', min: '2 min' },
    ] },
    { key: 'conta', nome: 'Conta e faturamento', desc: 'Perfil, acesso, faturas e contrato', artigos: [
      { titulo: 'Trocar meio de pagamento', min: '2 min' },
      { titulo: 'Baixar nota fiscal e faturas', min: '2 min' },
      { titulo: 'Transferir a gestão do contrato', min: '4 min' },
      { titulo: 'Ativar verificação em duas etapas', min: '3 min' },
      { titulo: 'Como pedir o encerramento do contrato', min: '5 min' },
    ] },
  ];
  manuaisDispositivo = [
    { modelo: 'EV07B', tipo: 'Manual do usuário', tam: 'PDF · 2,4 MB' },
    { modelo: 'EV04', tipo: 'Manual do usuário', tam: 'PDF · 1,9 MB' },
    { modelo: 'GENX', tipo: 'Manual do usuário', tam: 'PDF · 3,1 MB' },
    { modelo: 'GEN4', tipo: 'Guia rápido', tam: 'PDF · 1,2 MB' },
  ];
  ligacoesRecentes = [
    { id: 'LG-4412', direcao: 'saida', numero: '(31) 99814-2205', contato: 'Renata Ramos', relacao: 'Filha de Otávio Ramos',
      caso: 'AL-1042', inicio: '10:44', duracao: '2m 18s', resultado: 'Atendida', operador: 'Camila Duarte', gravacao: true },
    { id: 'LG-4411', direcao: 'saida', numero: '(31) 3271-8800', contato: 'SAMU 192', relacao: 'Emergência médica',
      caso: 'AL-1042', inicio: '10:41', duracao: '3m 52s', resultado: 'Atendida', operador: 'Camila Duarte', gravacao: true },
    { id: 'LG-4410', direcao: 'saida', numero: '(31) 99722-1108', contato: 'Gustavo Ramos', relacao: 'Genro',
      caso: 'AL-1042', inicio: '10:39', duracao: '—', resultado: 'Não atendida', operador: 'Camila Duarte', gravacao: false },
    { id: 'LG-4409', direcao: 'entrada', numero: '(38) 99612-7740', contato: 'Maria Eduarda', relacao: 'Supervisora Vale Sul',
      caso: 'AL-1039', inicio: '09:12', duracao: '1m 47s', resultado: 'Atendida', operador: 'Rafael Nogueira', gravacao: true },
    { id: 'LG-4408', direcao: 'saida', numero: '(31) 98455-6690', contato: 'Carla Ramos', relacao: 'Neta',
      caso: 'AL-1038', inicio: 'ontem 19:26', duracao: '4m 05s', resultado: 'Atendida', operador: 'LIA', gravacao: true },
  ];
  canaisAlerta = [
    { nome: 'TCP', desc: 'Canal primário do dispositivo — evento chega em segundos', latencia: '2–5 s', st: 'ok', uso: '98,2%' },
    { nome: 'SMS', desc: 'Reserva quando o TCP não confirma entrega', latencia: '15–40 s', st: 'ok', uso: '1,6%' },
    { nome: 'Voz', desc: 'Chamada automática ao plantão em SOS sem confirmação', latencia: '30–60 s', st: 'atencao', uso: '0,2%' },
  ];
  provedoresVoz = [
    { key: 'zenvia', nome: 'Zenvia', pais: 'Brasil', numero: 'DDD do cliente', api: 'Discagem, gravação e status', st: 'ativo' },
    { key: 'twilio', nome: 'Twilio', pais: 'Global', numero: 'Número nacional via parceiro', api: 'Voice API e gravação', st: 'reserva' },
    { key: 'totalvoice', nome: 'TotalVoice', pais: 'Brasil', numero: 'DDD do cliente', api: 'Chamadas e gravação por REST', st: 'reserva' },
  ];

  comunicadosPublicados = [
    { id: 'CM-0041', titulo: 'Versão 2.4 disponível', tipo: 'versao', publico: 'Todos', data: '22/08/26', hora: '09:12',
      autor: 'Fernanda Costa', canais: 'App, e-mail', alcance: 1412, lidos: 986,
      texto: 'Chat da LIA com abas de ajuda e novidades, medição com valor pago sem utilização e perfil Gestor do contrato.' },
    { id: 'CM-0040', titulo: 'Firmware GEN4 v2.3.1 disponível', tipo: 'melhoria', publico: 'Mineração Vale Sul', data: '22/08/26', hora: '08:40',
      autor: 'Bruno Salles', canais: 'App, e-mail', alcance: 24, lidos: 19,
      texto: 'Nova versão de firmware para os GEN4, com correção na leitura de bateria.' },
    { id: 'CM-0039', titulo: 'Mudança nos termos de uso', tipo: 'aviso', publico: 'Todos', data: '05/08/26', hora: '14:02',
      autor: 'Camila Duarte', canais: 'App, e-mail, WhatsApp', alcance: 1412, lidos: 1180,
      texto: 'Os termos foram atualizados para refletir o tratamento de dados de saúde na ficha médica.' },
    { id: 'CM-0038', titulo: 'Janela de manutenção em 28/08', tipo: 'aviso', publico: 'Todos', data: '26/07/26', hora: '17:30',
      autor: 'Fernanda Costa', canais: 'App, e-mail, WhatsApp', alcance: 1412, lidos: 1402,
      texto: 'A plataforma fica indisponível por até duas horas, das 2h às 4h. Alarmes seguem sendo atendidos pela equipe de plantão.' },
  ];
  comunicadoPublicos = ['Todos', 'Equipe interna', 'Operadores', 'Clientes',
    'Mineração Vale Sul', 'Residencial Vida Plena', 'Família Ramos',
    'Modelo EV04', 'Modelo EV07B', 'Modelo EV7BX', 'Modelo SPTXN', 'Modelo GENX'];

  novidadeTipos = {
    versao:       { label: 'Nova versão',       bg: '#241E3D', fg: '#fff',    accent: '#241E3D' },
    funcionalidade: { label: 'Funcionalidade',  bg: '#F2F0FC', fg: '#5949C2', accent: '#6F61D3' },
    melhoria:     { label: 'Melhoria',          bg: '#EAF3FE', fg: '#1D6FB8', accent: '#1D6FB8' },
    relatorio:    { label: 'Relatórios',        bg: '#E8FBEA', fg: '#0AA83B', accent: '#39B54A' },
    uso:          { label: 'Mudança de uso',    bg: '#FFF3D6', fg: '#B15E00', accent: '#B15E00' },
    aviso:        { label: 'Aviso',             bg: '#FDE9E4', fg: '#D6431B', accent: '#D6431B' },
  };
  novidadesPlataforma = [
    { titulo: 'Versão 2.4 disponível', data: '22/08/26', tipo: 'versao', versao: '2.4',
      texto: 'Chat da LIA com abas de ajuda e novidades, medição com valor pago sem utilização e perfil Gestor do contrato. Veja as notas completas da versão.' },
    { titulo: 'Medição mensal com valor pago sem utilização', data: '19/08/26', tipo: 'relatorio',
      texto: 'A medição passa a mostrar quanto foi pago por equipamento sem uso no período, com a distribuição por dias sem uso.' },
    { titulo: 'Compartilhar documentos por WhatsApp', data: '15/08/26', tipo: 'funcionalidade',
      texto: 'Laudos, medições e relatórios agora podem ser enviados por WhatsApp além de e-mail.' },
    { titulo: 'Ajuda e Manuais saíram do menu lateral', data: '12/08/26', tipo: 'uso',
      texto: 'Os dois agora ficam no chat da LIA, junto das conversas. O menu lateral encurtou de doze para dez itens.' },
    { titulo: 'Gestor do contrato', data: '08/08/26', tipo: 'funcionalidade',
      texto: 'Novo perfil que administra o contrato, cria usuários e recebe a medição, sem mexer em patrimônio.' },
    { titulo: 'Versão 2.3 disponível', data: '01/08/26', tipo: 'versao', versao: '2.3',
      texto: 'Auditoria com vigências, laudo técnico no padrão do formulário de avaria e escala de plantões com calendário.' },
    { titulo: 'Firmware GEN4 v2.3.1 disponível', data: '22/08/26', tipo: 'melhoria',
      texto: 'Nova versão de firmware para os GEN4, com correção na leitura de bateria. Pode ser aplicada em massa pelo menu Dispositivos.' },
    { titulo: 'Mudança nos termos de uso', data: '05/08/26', tipo: 'aviso',
      texto: 'Os termos foram atualizados para refletir o tratamento de dados de saúde na ficha médica. A nova versão entra em vigor em 01/09.' },
    { titulo: 'Janela de manutenção em 28/08, das 2h às 4h', data: '26/07/26', tipo: 'aviso',
      texto: 'A plataforma fica indisponível por até duas horas. Alarmes seguem sendo recebidos e atendidos normalmente pela equipe de plantão.' },
  ];

  seriesLia = {
    resolucao: { titulo: 'Resolvidos pela LIA', unidade: '%', cor: '#6F61D3',
      series: { '24h': [38,41,44,40,45,42,39,43,46,42,44,42], '7d': [36,39,41,43,40,44,42], '30d': [31,34,33,36,38,37,39,41,40,42,43,42] } },
    resposta: { titulo: 'Tempo médio de resposta', unidade: 's', cor: '#1D6FB8',
      series: { '24h': [31,29,27,26,28,25,24,26,27,25,26,27], '7d': [34,32,30,29,28,27,27], '30d': [42,40,38,37,35,34,33,31,30,29,28,27] } },
  };

  tiposNotificacao = [
    { key: 'sistema', grupo: 'difusao', nome: 'Atualização de sistema', desc: 'Nova versão publicada e o que mudou', email: true, plataforma: true, whatsapp: false },
    { key: 'funcionalidade', grupo: 'difusao', nome: 'Nova funcionalidade', desc: 'Recurso novo disponível na plataforma', email: false, plataforma: true, whatsapp: false },
    { key: 'janela', grupo: 'difusao', nome: 'Janela de manutenção', desc: 'Plataforma indisponível em horário programado', email: true, plataforma: true, whatsapp: true },
    { key: 'firmware', grupo: 'difusao', nome: 'Firmware disponível', desc: 'Nova versão de firmware para um modelo', email: true, plataforma: true, whatsapp: false },
    { key: 'termos', grupo: 'difusao', nome: 'Mudança de termos', desc: 'Alteração em contrato ou política de privacidade', email: true, plataforma: true, whatsapp: false },
    { key: 'alarme', grupo: 'pessoal', nome: 'Alarme atribuído a você', desc: 'Emergência escalada para o seu atendimento', email: false, plataforma: true, whatsapp: true },
    { key: 'escala', grupo: 'pessoal', nome: 'Mudança na sua escala', desc: 'Alteração no seu plantão', email: true, plataforma: true, whatsapp: true },
    { key: 'preventiva', grupo: 'pessoal', nome: 'Ação em dispositivo seu', desc: 'Manutenção recomendada em aparelho do seu grupo', email: true, plataforma: true, whatsapp: false },
    { key: 'acesso', grupo: 'pessoal', nome: 'Novo acesso à sua conta', desc: 'Entrada de dispositivo ou local desconhecido', email: true, plataforma: true, whatsapp: true },
    { key: 'medicao', grupo: 'pessoal', nome: 'Medição gerada', desc: 'Medição mensal do contrato disponível', email: true, plataforma: true, whatsapp: false },
    { key: 'fatura', grupo: 'pessoal', nome: 'Fatura disponível', desc: 'Nova fatura emitida ou pagamento confirmado', email: true, plataforma: true, whatsapp: true },
  ];

  sessoesAtivas = [
    { dispositivo: 'Chrome · Windows 11', local: 'Belo Horizonte, MG', ip: '177.94.22.108', quando: 'agora', atual: true },
    { dispositivo: 'Safari · iPhone 14', local: 'Belo Horizonte, MG', ip: '189.40.117.62', quando: 'há 2 horas', atual: false },
    { dispositivo: 'Chrome · macOS', local: 'Nova Lima, MG', ip: '200.155.8.41', quando: 'há 3 dias', atual: false },
  ];

  medicaoTipos = {
    'RASTREIO': { bg: '#F2F0FC', fg: '#5949C2' },
    'SOS': { bg: '#FDE9E4', fg: '#D6431B' },
    'QUEDA': { bg: '#FFF3D6', fg: '#B15E00' },
    'AJUDA': { bg: '#EAF3FE', fg: '#1D6FB8' },
    'SEM MOVIMENTO': { bg: '#FFE9D6', fg: '#A34700' },
    'BATERIA FRACA': { bg: '#FFF3D6', fg: '#B15E00' },
    'HEARTBEAT': { bg: '#EFF0F4', fg: '#6B6E79' },
    'CERCA VIRTUAL': { bg: '#EAF3FE', fg: '#1D6FB8' },
  };

  medicaoLinhas = [
    { dispositivo: 'vli_spgn30251', esn: '0-2820590', auth: '20247033', corredor: 'Centro Sudeste Paulista', supervisao: 'Uberaba', centroCusto: '13F0110131',
      supervisor: 'Wilson Franco Neto', usuario: 'Felipe Humberto Marques de Carvalho', ultimoDado: '18/08/26 13:43', tipo: 'RASTREIO', bateriaFraca: true, diasSemUso: 1, valorMensal: 68.50 },
    { dispositivo: 'vli_spgn30228', esn: '0-2828084', auth: '07176826', corredor: 'Centro Leste', supervisao: 'Belo Horizonte', centroCusto: '13F0110525',
      supervisor: 'Alex William José Gomes Ferreira', usuario: 'Deivson Willian', ultimoDado: '18/08/26 13:38', tipo: 'CERCA VIRTUAL', bateriaFraca: false, diasSemUso: 1, valorMensal: 68.50 },
    { dispositivo: 'vli_spgn30401', esn: '0-3049901', auth: '33333604', corredor: 'Minas Bahia', supervisao: 'Alagoinhas', centroCusto: '13F0110136',
      supervisor: 'Suedilson Costa Nascimento', usuario: 'Crispim Vieira de Oliveira', ultimoDado: '04/05/26 11:10', tipo: 'HEARTBEAT', bateriaFraca: false, semUso: true, diasSemUso: 107, valorMensal: 68.50 },
    { dispositivo: 'vli_sptxn0011', esn: '0-2941079', auth: '41902277', corredor: 'Minas Rio', supervisao: 'Roncador', centroCusto: '14F0210037',
      supervisor: 'Maria Eduarda Prado', usuario: 'João Tadeu Rezende', ultimoDado: '19/08/26 08:12', tipo: 'SOS', bateriaFraca: false, diasSemUso: 0, valorMensal: 68.50 },
    { dispositivo: 'vli_spgn30188', esn: '0-2828095', auth: '19004412', corredor: 'Centro Leste', supervisao: 'Corinto', centroCusto: '13F0110142',
      supervisor: 'Helena Maria Bastos', usuario: 'Antônio Ferreira Lima', ultimoDado: '19/08/26 07:55', tipo: 'HEARTBEAT', bateriaFraca: false, diasSemUso: 0, valorMensal: 68.50 },
    { dispositivo: 'vli_sptxb0044', esn: '0-2828121', auth: '22871500', corredor: 'Minas Bahia', supervisao: 'Corinto', centroCusto: '13F0110136',
      supervisor: 'Helena Maria Bastos', usuario: 'José Francisco Alves', ultimoDado: '18/08/26 22:04', tipo: 'SEM MOVIMENTO', bateriaFraca: false, diasSemUso: 1, valorMensal: 68.50 },
    { dispositivo: 'vli_spgn40145', esn: '0-2828114', auth: '30118207', corredor: 'Minas Rio', supervisao: 'Roncador', centroCusto: '14F0210041',
      supervisor: 'Maria Eduarda Prado', usuario: 'Lucas Andrade Reis', ultimoDado: '17/08/26 16:31', tipo: 'AJUDA', bateriaFraca: false, diasSemUso: 2, valorMensal: 68.50 },
    { dispositivo: 'vli_spgn30215', esn: '0-2828142', auth: '28004119', corredor: 'Centro Sudeste Paulista', supervisao: 'Uberaba', centroCusto: '13F0110131',
      supervisor: 'Wilson Franco Neto', usuario: 'Sem usuário associado', ultimoDado: '02/07/26 09:20', tipo: 'HEARTBEAT', bateriaFraca: false, semUso: true, diasSemUso: 48, valorMensal: 68.50 },
  ];

  medicoesGeradas = [
    { id: 'MD-2608', periodo: '21/07/26 a 20/08/26', geradaEm: '21/08/26 06:00', disponibilizados: 8, usados: 6, envio: 'Automático', destinatario: 'eduardo.salgado@valesul.com.br' },
    { id: 'MD-2607', periodo: '21/06/26 a 20/07/26', geradaEm: '21/07/26 06:00', disponibilizados: 8, usados: 7, envio: 'Automático', destinatario: 'eduardo.salgado@valesul.com.br' },
    { id: 'MD-2606', periodo: '21/05/26 a 20/06/26', geradaEm: '21/06/26 06:00', disponibilizados: 7, usados: 7, envio: 'Automático', destinatario: 'eduardo.salgado@valesul.com.br' },
    { id: 'MD-2605', periodo: '21/04/26 a 20/05/26', geradaEm: '22/05/26 09:14', disponibilizados: 7, usados: 6, envio: 'Manual', destinatario: 'Baixado por Camila Duarte' },
    { id: 'MD-2604', periodo: '21/03/26 a 20/04/26', geradaEm: '21/04/26 06:00', disponibilizados: 7, usados: 5, envio: 'Automático', destinatario: 'claudia.ferraz@valesul.com.br' },
  ];

  groups = [
    { nome: 'Família Ramos', tipo: 'Familiar', modelo: 'B2C', membros: 4,
      gestor: 'Renata Ramos', medicaoDe: 4, medicaoAte: 3, medicaoLabel: 'dia 4 ao dia 3', exporSemUso: false, contrato: 'CT-2201' },
    { nome: 'Mineração Vale Sul', tipo: 'Empresarial', modelo: 'B2B', membros: 86,
      gestor: 'Eduardo Salgado (SST)', medicaoDe: 21, medicaoAte: 20, medicaoLabel: 'dia 21 ao dia 20', exporSemUso: true, contrato: 'CT-2318' },
    { nome: 'Residencial Vida Plena', tipo: 'Empresarial', modelo: 'B2B2C', membros: 32,
      gestor: 'Bianca Ferreira', medicaoDe: 1, medicaoAte: 30, medicaoLabel: 'dia 1 ao dia 30', exporSemUso: false, contrato: 'CT-2290' },
    { nome: 'Família Duarte Lima', tipo: 'Familiar', modelo: 'B2C', membros: 3,
      gestor: 'Marcos Duarte', medicaoDe: 15, medicaoAte: 14, medicaoLabel: 'dia 15 ao dia 14', exporSemUso: false, contrato: 'CT-2205' },
    { nome: 'Família Pacheco', tipo: 'Familiar', modelo: 'B2C', membros: 2,
      gestor: 'Marina Alves Pacheco', medicaoDe: 10, medicaoAte: 9, medicaoLabel: 'dia 10 ao dia 9', exporSemUso: false, contrato: 'CT-2410' },
  ];

  gestorVigencias = {
    'Mineração Vale Sul': [
      { de: '02/02/25', ate: '30/06/25', nome: 'Cláudia Ferraz (SST)', motivo: 'Saída da empresa' },
      { de: '01/07/25', ate: null, nome: 'Eduardo Salgado (SST)', motivo: null },
    ],
    'Família Ramos': [
      { de: '04/02/25', ate: null, nome: 'Renata Ramos', motivo: null },
    ],
  };

  alarmsData = [
    { id: 'AL-1042', tipo: 'SOS', usuario: 'Otávio Ramos', grupo: 'Família Ramos', dispositivo: 'EV07B0078', data: '10/08/26', hora: '10:42', local: 'Savassi, BH', triagem: 'Na fila', sev: 'critica', bateria: 82, csq: 24 },
    { id: 'AL-1041', tipo: 'Queda', usuario: 'José Maria', grupo: 'Família Maria Silva', dispositivo: 'EV040099', data: '10/08/26', hora: '10:31', local: 'Araguari, MG', triagem: 'Triagem LIA', sev: 'alta', bateria: 34, csq: 17 },
    { id: 'AL-1040', tipo: 'Cerca virtual', usuario: 'João Tadeu', grupo: 'Mineração Vale Sul', dispositivo: 'SPTXN0053', data: '10/08/26', hora: '10:12', local: 'Roncador, MG', triagem: 'Resolvido', sev: 'baixa', bateria: 91, csq: 11, operador: 'LIA' },
    { id: 'AL-1039', tipo: 'Ajuda', usuario: 'Marco Antonio', grupo: 'Mineração Vale Sul', dispositivo: 'SPGN40145', data: '10/08/26', hora: '09:58', local: 'Palmas, TO', triagem: 'Em atendimento', sev: 'media', bateria: 15, csq: 6, operador: 'Felipe Torres' },
    { id: 'AL-1038', tipo: 'Check-in', usuario: 'José Francisco', grupo: 'Residencial Vida Plena', dispositivo: 'SPTXB0044', data: '09/08/26', hora: '09:40', local: 'Corinto, MG', triagem: 'Resolvido', sev: 'baixa', bateria: 58, csq: 21, operador: 'LIA' },
  ];
  atendimentosData = [
    { duracao: '8m 12s', desfecho: 'Ambulância acionada', canal: 'Ligação + app', id: 'AT-5042', usuario: 'Otávio Ramos', grupo: 'Família Ramos', dispositivo: 'EV07B0078', tipo: 'SOS', data: '10/08/26', hora: '10:42', operador: 'Camila Duarte', status: 'Em atendimento' },
    { duracao: '2m 40s', desfecho: 'Falso positivo', canal: 'Ligação', id: 'AT-5040', usuario: 'João Tadeu', grupo: 'Mineração Vale Sul', dispositivo: 'SPTXN0053', tipo: 'Cerca virtual', data: '10/08/26', hora: '10:12', operador: 'LIA', status: 'Resolvido' },
    { duracao: '5m 05s', desfecho: 'Orientado por telefone', canal: 'Ligação', id: 'AT-5039', usuario: 'Marco Antonio', grupo: 'Residencial Vida Plena', dispositivo: 'SPGN40145', tipo: 'Ajuda', data: '09/08/26', hora: '17:58', operador: 'Felipe Torres', status: 'Resolvido' },
    { duracao: '1m 22s', desfecho: 'Sem intercorrência', canal: 'Áudio no dispositivo', id: 'AT-5038', usuario: 'José Francisco', grupo: 'Residencial Vida Plena', dispositivo: 'SPTXB0044', tipo: 'Check-in', data: '09/08/26', hora: '09:40', operador: 'LIA', status: 'Resolvido' },
    { duracao: '11m 48s', desfecho: 'Familiar acionado', canal: 'Ligação + WhatsApp', id: 'AT-4890', usuario: 'Renata Ramos', grupo: 'Família Ramos', dispositivo: 'EV07B0078', tipo: 'SOS', data: '28/07/26', hora: '15:10', operador: 'Bianca Souza', status: 'Resolvido' },
  ];
  atendimentoStatusStyle = {
    'Em atendimento': { bg: '#FFF3D6', fg: '#B15E00' }, 'Na fila': { bg: '#FEECEA', fg: '#D6431B' }, 'Resolvido': { bg: '#E8FBEA', fg: '#0AA83B' },
  };
  tipoBadge = {
    SOS: { bg: '#FEECEA', fg: '#D6431B' }, Queda: { bg: '#FFF3D6', fg: '#B15E00' },
    'Cerca virtual': { bg: '#EAF3FE', fg: '#1D6FB8' }, Ajuda: { bg: '#FEF0E5', fg: '#C24A13' },
    'Check-in': { bg: '#E8FBEA', fg: '#0AA83B' },
  };
  triagemBadge = {
    'Na fila': { bg: '#FEECEA', fg: '#D6431B' }, 'Triagem LIA': { bg: '#F2F0FC', fg: '#5949C2' },
    'Resolvido': { bg: '#E8FBEA', fg: '#0AA83B' }, 'Em atendimento': { bg: '#FFF3D6', fg: '#B15E00' },
  };

  operators = [
    { id: 'OP-201', nome: 'Camila Duarte', supervisor: 'Larissa Nunes', plantao: '07h–19h', turno: 'diurno', emAtendimento: 'AL-1042', status: 'Em atendimento', st: 'busy' },
    { id: 'OP-202', nome: 'Rodrigo Alves', supervisor: 'Larissa Nunes', plantao: '07h–19h', turno: 'diurno', emAtendimento: '—', status: 'Disponível', st: 'ok' },
    { id: 'OP-203', nome: 'Bianca Souza', supervisor: 'Larissa Nunes', plantao: '19h–07h', turno: 'noturno', emAtendimento: '—', status: 'Pausa', st: 'pause' },
    { id: 'OP-204', nome: 'Felipe Torres', supervisor: 'Marcos Lima', plantao: '19h–07h', turno: 'noturno', emAtendimento: 'AL-1039', status: 'Em atendimento', st: 'busy' },
  ];
  operatorStatusStyle = {
    ok: { bg: '#E8FBEA', fg: '#0AA83B' }, busy: { bg: '#FFF3D6', fg: '#B15E00' }, pause: { bg: '#EAF3FE', fg: '#1D6FB8' },
  };

  desmobPendentes = [
    { id: 'SL-0106', abertura: '19/08/26', hora: '08:20', tipoPedido: 'Mobilização', origem: 'Cliente', solicitante: 'Eduardo Salles (gestor)',
      dispositivo: 'a definir', usuario: 'Amanda Reis', grupo: 'Mineração Vale Sul', motivo: 'Novo colaborador na frente de lavra',
      avaria: 'Pedido de dois aparelhos para a equipe que entra no turno da noite a partir da próxima semana.',
      rastreio: '—', transportadora: '—', fotos: 0, status: 'Aguardando' },
    { id: 'SL-0105', abertura: '18/08/26', hora: '14:05', tipoPedido: 'Mobilização', origem: 'Interno', solicitante: 'Camila Duarte (pós-venda)',
      dispositivo: 'a definir', usuario: 'José Francisco', grupo: 'Residencial Vida Plena', motivo: 'Troca por modelo com localização',
      avaria: 'Familiar pediu upgrade para modelo com GPS. Envio do novo antes de recolher o atual.',
      rastreio: '—', transportadora: '—', fotos: 0, status: 'Aguardando' },
    { id: 'DM-0104', abertura: '18/08/26', hora: '09:42', origem: 'Cliente', solicitante: 'Renata Ramos (familiar)',
      dispositivo: 'EV07B0078', usuario: 'Otávio Ramos', grupo: 'Família Ramos', motivo: 'Defeito no equipamento',
      avaria: 'A tela ficou piscando e o aparelho desligou sozinho duas vezes esta semana. O botão de emergência continua respondendo.',
      rastreio: 'BR512877340SP', transportadora: 'Correios · Sedex', fotos: 2, status: 'Aguardando' },
    { id: 'DM-0103', abertura: '17/08/26', hora: '16:15', origem: 'Cliente', solicitante: 'Maria Eduarda (supervisora)',
      dispositivo: 'SPTXN0053', usuario: 'João Tadeu', grupo: 'Mineração Vale Sul', motivo: 'Troca preventiva',
      avaria: 'Aparelho sem falha aparente. Solicitação de troca por fim de ciclo do contrato da unidade.',
      rastreio: 'BR512877299SP', transportadora: 'Jadlog', fotos: 1, status: 'Em trânsito' },
    { id: 'DM-0102', abertura: '15/08/26', hora: '11:08', origem: 'Equipe interna', solicitante: 'Bruno Salles (suporte)',
      dispositivo: 'EV040121', usuario: '—', grupo: '—', motivo: 'Recebido sem aviso prévio',
      avaria: 'Caixa chegou no almoxarifado sem solicitação registrada. Remetente identificado pela etiqueta como Residencial Vida Plena.',
      rastreio: '—', transportadora: 'Entrega em mãos', fotos: 0, status: 'Recebido' },
  ];
  desmobStatusStyle = {
    'Aguardando': { bg: '#FFF3D6', fg: '#B15E00' },
    'Em trânsito': { bg: '#F2F0FC', fg: '#5949C2' },
    'Recebido': { bg: '#E8FBEA', fg: '#0AA83B' },
  };

  mobilizations = [
    { id: 'MB-901', data: '22/04/25', tipo: 'Mobilização', grupo: 'Mineração Vale Sul', centro: 'Centro Leste', status: 'Entregue',
      rastreio: 'BR394821005SP', solicitante: 'Maria Eduarda (Supervisora)', autorizador: 'Camila Duarte (Operações LL)', recebedor: 'Almoxarifado Roncador', dispositivos: ['SPTXN0201', 'SPTXN0202', 'SPTXN0203', 'SPTXN0204', 'SPTXN0205'] },
    { id: 'MB-900', data: '22/04/25', tipo: 'Desmobilização', grupo: 'Residencial Vida Plena', centro: 'Minas Rio', status: 'Recebido',
      rastreio: 'BR394820994SP', solicitante: 'Helena Maria (Supervisora)', autorizador: 'Camila Duarte (Operações LL)', recebedor: 'Almoxarifado LifeLink BH', dispositivos: ['SPTXB0044'] },
    { id: 'MB-899', data: '21/04/25', tipo: 'Mobilização', grupo: 'Mineração Vale Sul', centro: 'Centro Sudeste Paulista', status: 'Em rota',
      rastreio: 'BR394820881SP', solicitante: 'Maria Eduarda (Supervisora)', autorizador: 'Rafael Nogueira (Operações LL)', recebedor: 'Pendente', dispositivos: ['SPTXN0206', 'SPTXN0207', 'SPTXN0208', 'SPTXN0209', 'SPTXN0210', 'SPTXN0211', 'SPTXN0212', 'SPTXN0213', 'SPTXN0214', 'SPTXN0215'] },
    { id: 'MB-895', data: '17/04/25', tipo: 'Desmobilização', grupo: 'Mineração Vale Sul', centro: 'Minas Rio', status: 'Recebido',
      rastreio: 'BR394820688SP', solicitante: 'Maria Eduarda (Supervisora)', autorizador: 'Rafael Nogueira (Operações LL)', recebedor: 'Almoxarifado LifeLink BH', dispositivos: ['SPGN30177', 'EV07B0115'] },
    { id: 'MB-897', data: '21/04/25', tipo: 'Desmobilização', grupo: 'Residencial Vida Plena', centro: 'Minas Bahia', status: 'Recebido',
      rastreio: 'BR394820803SP', solicitante: 'Helena Maria (Supervisora)', autorizador: 'Camila Duarte (Operações LL)', recebedor: 'Almoxarifado LifeLink BH', dispositivos: ['EV040088'] },
    { id: 'MB-898', data: '20/04/25', tipo: 'Desmobilização', grupo: 'Família Ramos', centro: 'Centro Leste', status: 'Recebido',
      rastreio: 'BR394820750SP', solicitante: 'Renata Ramos (Familiar)', autorizador: 'Camila Duarte (Operações LL)', recebedor: 'Almoxarifado LifeLink BH', dispositivos: ['EV07B0091'] },
  ];
  mobStatusStyle = {
    Entregue: { bg: '#E8FBEA', fg: '#0AA83B' }, Recebido: { bg: '#EAF3FE', fg: '#1D6FB8' }, 'Em rota': { bg: '#FFF3D6', fg: '#B15E00' },
  };

  reportCatalogo = [
    { id: 'RL-ALM', nome: 'Alarmes recebidos', desc: 'Todos os alarmes com tipo, data, hora, local, dispositivo e usuário.',
      formatos: ['Excel', 'CSV', 'PDF'], escopo: 'Cliente, grupo ou usuário',
      lia: 'Volume 14% acima da média do mês anterior, concentrado em quedas noturnas na Residencial Vida Plena. Vale revisar a sensibilidade do sensor nos quartos.' },
    { id: 'RL-ATD', nome: 'Atendimentos realizados', desc: 'Registro completo com operador, desfecho, duração e observações.',
      formatos: ['Excel', 'CSV', 'PDF'], escopo: 'Operador, cliente ou período',
      lia: 'Dos 84 atendimentos do mês, 42% foram encerrados por mim sem escalonamento. Os 6 casos mais longos envolveram acionamento de SAMU.' },
    { id: 'RL-TMP', nome: 'Tempo de atendimento', desc: 'Tempo entre chegada do alarme, início e encerramento do atendimento.',
      formatos: ['Excel', 'CSV', 'PDF'], escopo: 'Operador ou plantão',
      lia: 'Tempo médio de resposta em 27 segundos. O plantão noturno de quarta está 41 segundos acima da média — coincide com turno de operador único.' },
    { id: 'RL-USR', nome: 'Usuários monitorados', desc: 'Ficha, grupo, dispositivo alocado e histórico de alarmes por usuário.',
      formatos: ['Excel', 'CSV', 'PDF'], escopo: 'Cliente ou grupo',
      lia: '3 usuários sem nenhum alarme em 90 dias e 2 com ficha médica incompleta. Sugiro contato do pós-venda para revisar o cadastro.' },
    { id: 'RL-DEV', nome: 'Dispositivos', desc: 'Situação do parque: status, bateria, conectividade e alocação.',
      formatos: ['Excel', 'CSV', 'PDF'], escopo: 'Modelo, fornecedor ou cliente',
      lia: '4 aparelhos com bateria crítica há mais de 48 horas e 1 sem comunicação desde 06/08. Os GEN3 do lote de janeiro concentram as falhas.' },
    { id: 'RL-RST', nome: 'Rastreio de posições', desc: 'Trajeto completo com latitude, longitude, altitude e horário.',
      formatos: ['Excel', 'CSV', 'PDF', 'KML'], escopo: 'Dispositivo e período',
      lia: 'Trajetos dentro das cercas virtuais configuradas. Uma saída de cerca em 17/08 foi identificada como deslocamento autorizado ao hospital.' },
    { id: 'RL-SUP', nome: 'Supervisão de dispositivos', desc: 'Alertas técnicos, tickets abertos e tempo de resolução.',
      formatos: ['Excel', 'CSV', 'PDF'], escopo: 'Cliente ou responsável técnico',
      lia: 'Sinal fraco no corredor Minas Rio é responsável por 3 dos 5 tickets abertos. Trocar a operadora resolveu casos idênticos em agosto.' },
    { id: 'RL-MOB', nome: 'Mobilizações e laudos', desc: 'Envios, devoluções, laudos emitidos e indenizações.',
      formatos: ['Excel', 'CSV', 'PDF'], escopo: 'Cliente ou período',
      lia: '2 laudos com indenização pendente de confirmação do financeiro, somando R$ 1.840 em equipamentos com mau uso identificado.' },
  ];

  reports = [
    { nome: 'Alarmes por período' }, { nome: 'Tempo de atendimento' }, { nome: 'Atendimentos por operador' },
    { nome: 'Dispositivos por situação' }, { nome: 'Desempenho da LIA' },
  ];

  pois = [
    { nome: 'UPA Savassi', tipo: 'UPA', fonte: 'Manual' },
    { nome: '3º Batalhão de Bombeiros', tipo: 'Bombeiros', fonte: 'KML' },
    { nome: 'Hospital Vera Cruz', tipo: 'Hospital', fonte: 'Manual' },
    { nome: 'Delegacia Savassi', tipo: 'Polícia', fonte: 'KML' },
  ];
  poiTypeStyle = {
    UPA: { bg: '#FEECEA', fg: '#D6431B' }, Bombeiros: { bg: '#FFF3D6', fg: '#B15E00' },
    Hospital: { bg: '#EAF3FE', fg: '#1D6FB8' }, Polícia: { bg: '#F2F0FC', fg: '#5949C2' },
  };

  casosPorId = {
    'AL-1042': {
      finalizado: false,
    },
    'AL-1041': {
      tipo: 'Queda', status: 'Triagem LIA', finalizado: false,
      usuario: { nome: 'José Maria', idade: 84, grupo: 'Família Maria Silva', tipoCliente: 'B2C',
        condicoes: ['Alzheimer estágio inicial', 'Osteoporose'],
        medicamentos: ['Donepezila 10mg — 1x/dia, noite', 'Alendronato 70mg — 1x/semana'],
        contatoEmergencia: { nome: 'Ana Maria Silva (filha)', telefone: '(34) 99123-4455' }, convenio: 'SAMU 192' },
      contatosExtras: ['Pedro Silva (neto)'],
      dispositivo: { id: 'EV040099', bateria: '34%' },
      local: { endereco: 'Praça Tubal Vilela, 88 — Centro, Araguari MG', data: '10/08/2026', horario: '10:31', dataServidor: '10/08/2026', horarioServidor: '10:31' },
      residencia: { endereco: 'Rua Rui Barbosa, 1204 — Centro, Araguari MG', coords: '-18.64712,-48.18903' },
      gps: { lat: '-18.64518', lng: '-48.19240', alt: '918m' },
      triagemIA: { status: 'Em triagem pela LIA', duracao: '12s', operador: 'LIA',
        motivo: 'Impacto compatível com queda. Aguardando resposta do usuário antes de escalar.',
        transcript: [
          { de: 'LIA', texto: 'Olá José, detectamos uma possível queda. Você consegue me responder?', color: '#5949C2' },
          { de: 'José Maria', texto: 'Eu caí... mas acho que consigo levantar.', color: '#24262B' },
          { de: 'LIA', texto: 'Fique parado por um instante. Sente dor em algum lugar?', color: '#5949C2' },
        ] },
      planoDeAcao: [
        'Manter contato por voz e avaliar orientação e dor.',
        'Alzheimer: confirmar identidade e localização com pergunta simples.',
        'Havendo dor ou confusão, acionar o contato de emergência.',
        'Sem resposta em 60s, escalar para operador humano.',
      ],
      poisProximosRaw: [
        { nome: 'UPA Araguari', dist: '1,6 km', top: '32%', left: '34%', color: '#3FA9F5' },
        { nome: 'Bombeiros Araguari', dist: '2,8 km', top: '18%', left: '62%', color: '#F15A24' },
      ],
    },
    'AL-1040': {
      tipo: 'Cerca virtual', status: 'Resolvido', finalizado: true,
      usuario: { nome: 'João Tadeu', idade: 38, grupo: 'Mineração Vale Sul', tipoCliente: 'B2B',
        condicoes: ['Nenhuma condição declarada'],
        medicamentos: ['Nenhuma medicação contínua'],
        contatoEmergencia: { nome: 'Maria Eduarda (supervisora)', telefone: '(38) 99612-7740' }, convenio: 'Centro de controle Roncador' },
      contatosExtras: ['Sandra Tadeu (esposa)'],
      dispositivo: { id: 'SPTXN0053', bateria: '91%' },
      local: { endereco: 'Corredor Minas Rio — Roncador, Conceição do Mato Dentro MG', data: '10/08/2026', horario: '10:12', dataServidor: '10/08/2026', horarioServidor: '10:12' },
      residencia: { endereco: 'Alojamento Roncador — Portaria 2', coords: '-19.03811,-43.42690' },
      gps: { lat: '-19.03920', lng: '-43.42145', alt: '742m' },
      triagemIA: { status: 'Resolvido', duracao: '54s', operador: 'LIA',
        motivo: 'Saída de cerca virtual durante turno. Trabalhador confirmou deslocamento autorizado.',
        transcript: [
          { de: 'LIA', texto: 'João, você saiu da área do corredor Minas Rio. Está tudo bem?', color: '#5949C2' },
          { de: 'João Tadeu', texto: 'Tudo certo, fui até a oficina buscar peça, com autorização do supervisor.', color: '#24262B' },
          { de: 'LIA', texto: 'Obrigada. Registrei o deslocamento autorizado e avisei a supervisão.', color: '#5949C2' },
        ] },
      planoDeAcao: [
        'Confirmar por voz se a saída da cerca foi intencional.',
        'Havendo autorização, registrar e notificar a supervisão da unidade.',
        'Sem confirmação, seguir protocolo corporativo e acionar centro de controle.',
        'Encerrar registrando o motivo do deslocamento.',
      ],
      poisProximosRaw: [
        { nome: 'Ambulatório da unidade', dist: '3,8 km', top: '28%', left: '36%', color: '#3FA9F5' },
        { nome: 'Heliponto Roncador', dist: '4,2 km', top: '16%', left: '66%', color: '#F15A24' },
      ],
    },
    'AL-1038': {
      tipo: 'Check-in', status: 'Resolvido', finalizado: true,
      usuario: { nome: 'José Francisco', idade: 71, grupo: 'Residencial Vida Plena', tipoCliente: 'B2B2C',
        condicoes: 'Diabetes tipo 2, catarata em olho esquerdo', medicacoes: 'Metformina 850mg, Insulina NPH',
        alergias: 'Nenhuma declarada', convenio: 'Plano Residencial Vida Plena',
        contatoEmergencia: { nome: 'Helena Maria', relacao: 'Supervisora da unidade' },
        endereco: 'Residencial Vida Plena · Corinto · MG' },
      dispositivo: { id: 'SPTXB0044', modelo: 'GENX', bateria: 45 },
      local: { data: '09/08/25', horario: '18:40', dataServidor: '09/08/25', horarioServidor: '18:40',
        endereco: 'Residencial Vida Plena · Corinto · MG', lat: '-18,38104', lng: '-44,45620', alt: '682 m' },
      contatosExtras: ['Centro de enfermagem'],
      triagemIA: { status: 'Resolvido', resumo: 'Check-in periódico confirmado pelo usuário. Sem queixa, sem necessidade de acionamento.' },
      plano: [
        { titulo: 'Confirmar bem-estar pelo áudio do dispositivo', detalhe: 'Usuário respondeu e confirmou que está bem' },
        { titulo: 'Registrar o check-in no protocolo da unidade', detalhe: 'Registro concluído pela LIA' },
      ],
      transcricao: [
        { de: 'LIA', texto: 'Seu Zé Francisco, é a LIA da LifeLink. Recebemos seu check-in. Está tudo bem por aí?', color: '#5949C2' },
        { de: 'José Francisco', texto: 'Tudo bem, filha. Só apertei pra avisar que tomei o remédio.', color: '#4B4D57' },
        { de: 'LIA', texto: 'Que ótimo. Registrei aqui. Qualquer coisa, aperte o botão de novo.', color: '#5949C2' },
      ],
    },
    'AL-1039': {
      tipo: 'Sem movimento', status: 'Finalizado', finalizado: true,
      usuario: { nome: 'Marco Antonio', idade: 81, grupo: 'Residencial Vida Plena', tipoCliente: 'B2B2C',
        condicoes: ['Insuficiência cardíaca', 'DPOC', 'Mobilidade reduzida'],
        medicamentos: ['Furosemida 40mg — 1x/dia', 'Salbutamol inalatório — se necessário', 'Carvedilol 6,25mg — 2x/dia'],
        contatoEmergencia: { nome: 'Helena Maria (supervisora)', telefone: '(38) 99745-8890' }, convenio: 'SAMU 192' },
      contatosExtras: ['Enfermagem da unidade (24h)'],
      dispositivo: { id: 'SPGN40145', bateria: '91%' },
      local: { endereco: 'Residencial Vida Plena — Ala B, quarto 12, Corinto MG', data: '09/08/2026', horario: '22:48', dataServidor: '09/08/2026', horarioServidor: '22:48' },
      residencia: { endereco: 'Residencial Vida Plena — Rua Corinto, 410', coords: '-18.37522,-44.45610' },
      gps: { lat: '-18.37498', lng: '-44.45702', alt: '682m' },
      triagemIA: { status: 'Finalizado com socorro acionado', duracao: '1min 12s', operador: 'Rafael Nogueira',
        motivo: 'Ausência de movimento por 40 minutos em horário atípico. Escalado e confirmado episódio de dispneia.',
        transcript: [
          { de: 'LIA', texto: 'Marco Antonio, não detectamos movimento há um tempo. Você está bem?', color: '#5949C2' },
          { de: 'Sistema', texto: 'Sem resposta em 20s — escalado para operador humano.', color: '#9FA1AC' },
          { de: 'Rafael Nogueira', texto: 'Contatei a enfermagem da unidade, que foi ao quarto.', color: '#24262B' },
          { de: 'Sistema', texto: 'Enfermagem confirmou dispneia. SAMU acionado às 22:56. Caso encerrado às 23:41.', color: '#9FA1AC' },
        ] },
      planoDeAcao: [
        'Confirmar consciência e respiração por voz.',
        'Acionar a enfermagem da unidade, que fica no local 24h.',
        'DPOC com dispneia: acionar SAMU sem aguardar novo contato.',
        'Registrar horário de cada acionamento e comunicar a supervisão.',
      ],
      poisProximosRaw: [
        { nome: 'Enfermagem da unidade', dist: '40 m', top: '34%', left: '32%', color: '#3FA9F5' },
        { nome: 'Hospital Municipal de Corinto', dist: '2,4 km', top: '20%', left: '60%', color: '#3FA9F5' },
        { nome: 'Bombeiros Corinto', dist: '3,1 km', top: '14%', left: '68%', color: '#F15A24' },
      ],
    },
  };

  casoBase = {
    contatosExtras: ['Gustavo Ramos (genro)', 'Carla Ramos (neta)'],
    comChave: ['Renata Ramos', 'Gustavo Ramos'],
    tipo: 'SOS',
    status: 'Em atendimento',
    usuario: {
      nome: 'Otávio Ramos', idade: 78, grupo: 'Família Ramos', tipoCliente: 'B2C',
      sangue: 'O+', genero: 'Masculino',
      condicoes: ['Hipertensão arterial', 'Diabetes tipo 2', 'Marca-passo', 'Uso de anticoagulante'],
      medicamentos: ['Losartana 50mg — 1x/dia', 'Metformina 850mg — 2x/dia', 'Varfarina 5mg — 1x/dia'],
      alergias: ['Dipirona', 'Penicilina'],
      plano: { operadora: 'Unimed BH', carteirinha: '0063 8842 1177 04', remocao: 'coberta · remoção própria' },
      medico: { nome: 'Dr. Almir Santana', especialidade: 'cardiologia', telefone: '(31) 3241-7788' },
      mobilidade: 'anda com bengala',
      contatoEmergencia: { nome: 'Renata Ramos (filha)', telefone: '(31) 99888-2211' },
    },
    dispositivo: { id: 'EV07B0078', bateria: '82%' },
    local: { endereco: 'Rua das Acácias, 245 — Savassi, Belo Horizonte MG', data: '10/08/2026', horario: '10:42', dataServidor: '10/08/2026', horarioServidor: '10:43' },
    residencia: { endereco: 'Rua Antônio de Albuquerque, 412 — Savassi, Belo Horizonte MG', coords: '-19.93648,-43.93012' },
    gps: { lat: '-19.93142', lng: '-43.93825', alt: '852m' },
    trajetoWaypointsRaw: [
      { top: '78%', left: '18%' }, { top: '64%', left: '26%' }, { top: '52%', left: '36%' }, { top: '44%', left: '46%' },
    ],
    poisProximosRaw: [
      { nome: 'UPA Savassi', dist: '1,2 km', top: '30%', left: '30%', color: '#3FA9F5' },
      { nome: 'Corpo de Bombeiros 3º BBM', dist: '2,0 km', top: '15%', left: '58%', color: '#F15A24' },
      { nome: 'Casa da filha (Renata Ramos)', dist: '0,8 km', top: '28%', left: '64%', color: '#3FA9F5' },
    ],
    triagemIA: {
      status: 'Escalado para operador', duracao: '38s', operador: 'Camila Duarte',
      motivo: 'Queda detectada + ausência de resposta por voz após 2 tentativas.',
      transcript: [
        { de: 'LIA', texto: 'Olá Otávio, identificamos uma possível queda. Você está bem?', color: '#5949C2' },
        { de: 'Sistema', texto: 'Sem resposta em 15s.', color: '#9FA1AC' },
        { de: 'LIA', texto: 'Otávio, se estiver me ouvindo, diga "estou bem" ou pressione o botão do dispositivo.', color: '#5949C2' },
        { de: 'Sistema', texto: 'Sem resposta — escalado para operador humano.', color: '#9FA1AC' },
      ],
    },
    planoDeAcao: [
      'Confirmar consciência e respiração via contato por voz.',
      'Sem resposta em 60s: contatar o contato de emergência.',
      'Sem resposta em 3min: acionar SAMU/Bombeiros e enviar localização.',
      'Registrar todas as tentativas com horário.',
    ],
  };

  get casoDemo() {
    const id = (this.state && this.state.casoAtivo) || 'AL-1042';
    const over = this.casosPorId[id] || {};
    const base = this.casoBase;
    return { ...base, ...over, id,
      usuario: (() => {
        const u = over.usuario || base.usuario;
        const b = base.usuario;
        const seed = String(u.nome || '').length;
        const tipos = ['A+', 'O+', 'B+', 'AB+', 'A−', 'O−'];
        return { ...u,
          sangue: u.sangue || tipos[seed % tipos.length],
          alergias: u.alergias || (seed % 3 === 0 ? ['Dipirona'] : seed % 3 === 1 ? ['Penicilina', 'Sulfa'] : ['nenhuma registrada']),
          plano: u.plano || (u.convenio
            ? { operadora: u.convenio, carteirinha: '—', remocao: 'confirmar cobertura com a operadora' }
            : { operadora: 'sem plano registrado', carteirinha: '—', remocao: 'remoção pública (SAMU)' }),
          medico: u.medico || { nome: 'não informado', especialidade: '—', telefone: '—' },
          mobilidade: u.mobilidade || 'sem restrição registrada',
          condicoes: u.condicoes || b.condicoes,
          medicamentos: u.medicamentos || b.medicamentos,
        };
      })(),
      dispositivo: over.dispositivo || base.dispositivo,
      local: over.local || base.local,
      residencia: over.residencia || base.residencia,
      gps: over.gps || base.gps,
      triagemIA: over.triagemIA || base.triagemIA,
      planoDeAcao: over.planoDeAcao || base.planoDeAcao,
      poisProximosRaw: over.poisProximosRaw || base.poisProximosRaw,
      trajetoWaypointsRaw: over.trajetoWaypointsRaw || base.trajetoWaypointsRaw,
      contatosExtrasBase: base.contatosExtras,
      contatosExtras: over.contatosExtras || base.contatosExtras || [],
      finalizado: !!over.finalizado,
    };
  }

  mascaraTel(v) {
    const d = String(v == null ? '' : v).replace(/\D/g, '').slice(0, 11);
    if (!d) return '';
    if (d.length <= 2) return '(' + d;
    if (d.length <= 6) return '(' + d.slice(0,2) + ') ' + d.slice(2);
    if (d.length <= 10) return '(' + d.slice(0,2) + ') ' + d.slice(2,6) + '-' + d.slice(6);
    return '(' + d.slice(0,2) + ') ' + d.slice(2,7) + '-' + d.slice(7);
  }

  baixarPdf(nome, titulo, resumo, linhas) {
    try {
      const esc = (t) => String(t == null ? '' : t).replace(/[\\()]/g, (m) => '\\' + m).slice(0, 110);
      const fmt = (t) => esc(t).replace(/[^\x20-\x7E]/g, (ch) => {
        const map = { 'á':'a','à':'a','â':'a','ã':'a','é':'e','ê':'e','í':'i','ó':'o','ô':'o','õ':'o','ú':'u','ç':'c','Á':'A','À':'A','Â':'A','Ã':'A','É':'E','Ê':'E','Í':'I','Ó':'O','Ô':'O','Õ':'O','Ú':'U','Ç':'C','·':'-','—':'-','–':'-','º':'o','ª':'a','✓':'ok','₂':'2' };
        return map[ch] || ' ';
      });
      const partes = [];
      partes.push('BT /F2 17 Tf 56 786 Td (ADA+ | LifeLink) Tj ET');
      partes.push('0.435 0.380 0.827 rg 56 776 m 120 776 l 120 779 l 56 779 l f 0 g');
      partes.push('BT /F2 13 Tf 56 742 Td (' + fmt(titulo) + ') Tj ET');
      if (resumo) partes.push('BT /F1 9.5 Tf 56 726 Td (' + fmt(resumo) + ') Tj ET');
      let y = 700;
      (linhas || []).forEach((l) => {
        if (y < 64) return;
        partes.push('BT /F1 8.5 Tf 56 ' + y + ' Td (' + fmt(l) + ') Tj ET');
        y -= 12;
      });
      partes.push('BT /F1 7.5 Tf 56 44 Td (Gerado pela plataforma ADA+ - LifeLink Monitoramento) Tj ET');
      const conteudo = partes.join('\n');
      const objs = [
        '<< /Type /Catalog /Pages 2 0 R >>',
        '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
        '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Contents 4 0 R >>',
        '<< /Length ' + conteudo.length + ' >>\nstream\n' + conteudo + '\nendstream',
        '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
        '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
      ];
      let pdf = '%PDF-1.4\n';
      const offs = [];
      objs.forEach((o, i) => { offs.push(pdf.length); pdf += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
      const xref = pdf.length;
      pdf += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n';
      offs.forEach((o) => { pdf += String(o).padStart(10, '0') + ' 00000 n \n'; });
      pdf += 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF';
      this.baixarArquivo(nome, pdf, 'application/pdf');
    } catch (e) { this.setState({ compartilharFeito: 'Nao foi possivel gerar o PDF' }); }
  }

  baixarArquivo(nome, conteudo, mime) {
    try {
      const blob = new Blob([conteudo], { type: mime || 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = nome;
      document.body.appendChild(a); a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      this.setState({ compartilharFeito: 'Arquivo ' + nome + ' baixado' });
    } catch (e) { this.setState({ compartilharFeito: 'Nao foi possivel baixar' }); }
  }

  todosUsuarios() {
    const etapaLabel = {}; (this.ativacaoEtapas || []).forEach(e => { etapaLabel[e.k] = e.l; });
    const emAtivacao = (this.ativacoes || []).filter(a => a.etapa !== 'ativo').map(a => ({
      id: a.id, nome: a.usuario !== '—' ? a.usuario : a.responsavel, tipo: 'Usuário',
      grupo: 'Família ' + (a.responsavel.split(' ').slice(-1)[0]), dispositivo: '—',
      status: 'Em ativação', etapaAtivacao: etapaLabel[a.etapa] || a.etapa, ativacaoId: a.id,
    }));
    return (this.users || []).concat(emAtivacao);
  }
  idDoUsuario(nome) {
    if (!nome) return '';
    const norm = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    const alvo = norm(nome);
    const u = this.todosUsuarios().find(x => norm(x.nome) === alvo);
    return u ? u.id : '';
  }
  grupoDoUsuario(nome) {
    if (!nome) return '';
    const norm = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    const alvo = norm(nome);
    const u = this.todosUsuarios().find(x => norm(x.nome) === alvo);
    if (u) return u.grupo;
    const d = (this.devices || []).find(x => norm(x.usuario) === alvo);
    return d && d.grupo && d.grupo !== '—' ? d.grupo : '';
  }
  iniciarArrasteMapa(ev) {
    if (!ev) return;
    const pos = this.state.mapaPos || { x: null, y: null };
    const cx = ev.clientX, cy = ev.clientY;
    const base = pos.x == null
      ? (() => { const el = document.querySelector('[data-janela-mapa]');
          const r = el ? el.getBoundingClientRect() : { left: 120, top: 80 };
          return { x: r.left, y: r.top }; })()
      : pos;
    this._arrasteMapa = { dx: cx - base.x, dy: cy - base.y };
    this.setState({ mapaPos: base });
    const mover = (e) => {
      const d = this._arrasteMapa; if (!d) return;
      const larg = window.innerWidth, alt = window.innerHeight;
      this.setState({ mapaPos: {
        x: Math.min(Math.max(0, e.clientX - d.dx), Math.max(0, larg - 200)),
        y: Math.min(Math.max(0, e.clientY - d.dy), Math.max(0, alt - 60)) } });
    };
    const soltar = () => {
      this._arrasteMapa = null;
      document.removeEventListener('mousemove', mover);
      document.removeEventListener('mouseup', soltar);
    };
    document.addEventListener('mousemove', mover);
    document.addEventListener('mouseup', soltar);
    if (ev.preventDefault) ev.preventDefault();
  }

  bipRecontato() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      this._audioCtx = this._audioCtx || new Ctx();
      const ctx = this._audioCtx;
      [0, 0.28].forEach((atraso) => {
        const osc = ctx.createOscillator(); const gan = ctx.createGain();
        osc.frequency.value = 880; osc.type = 'sine';
        gan.gain.setValueAtTime(0.0001, ctx.currentTime + atraso);
        gan.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + atraso + 0.02);
        gan.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + atraso + 0.2);
        osc.connect(gan); gan.connect(ctx.destination);
        osc.start(ctx.currentTime + atraso); osc.stop(ctx.currentTime + atraso + 0.22);
      });
    } catch (e) { /* som é plano B; silêncio não bloqueia o atendimento */ }
  }

  desfechosAtendimento = ['Falso positivo', 'Orientado por telefone', 'Sem intercorrência',
    'Familiar acionado', 'Ambulância acionada', 'Bombeiros acionados',
    'Sem contato com ninguém', 'Encaminhado ao suporte técnico'];

  gestorDe(cliente) {
    const g = (this.groups || []).find(x => x.nome === cliente);
    return g && g.gestor ? g.gestor : '—';
  }

  paradoLabel(d) {
    if (!d || d.status !== 'Em uso' || d.usuario === 'Disponível') return null;
    const dias = this.diasSemUsoPorDispositivo[d.id] || 0;
    return dias >= 5 ? 'Sem uso há ' + dias + ' dias' : null;
  }
  situacaoFinanceira(grupo) {
    const c = this.cobrancaContratos.find(x => x.grupo === grupo);
    if (!c) return { label: 'Em dia', detalhe: null, tom: 'ok', estagio: 'ok' };
    const mapa = { atraso: 'Em atraso', amarelo: 'Cartão amarelo', vermelho: 'Cartão vermelho', rescisao: 'Em rescisão' };
    return { label: mapa[c.estagio] || 'Em atraso', detalhe: c.dias + ' dias · ' + c.valor,
      estagio: c.estagio, tom: c.estagio === 'atraso' ? 'aviso' : 'critico' };
  }

  csvDaMedicao() {
    const cab = ['dispositivo', 'esn', 'usuario_atual', 'supervisor', 'corredor', 'supervisao', 'centro_de_custo', 'ultimo_dado', 'tipo_recebido', 'dias_sem_uso', 'bateria_fraca'];
    const linhas = this.medicaoLinhas.map(l => [l.dispositivo, l.esn, l.usuario, l.supervisor, l.corredor, l.supervisao, l.centroCusto, l.ultimoDado, l.tipo, l.diasSemUso, l.bateriaFraca ? 'SIM' : 'NAO']);
    const aspas = String.fromCharCode(34);
    const quebra = String.fromCharCode(10);
    return [cab].concat(linhas).map(r => r.map(c => aspas + String(c).split(aspas).join(aspas + aspas) + aspas).join(';')).join(quebra);
  }

  navSujo() {
    const st = this.state || {};
    return !!(st.perfilForm && !st.formSalvo);
  }
  get scrollportStyle() {
    const s = this.state || {};
    const base = { flex: 1, padding: '14px 28px 24px', minHeight: 0 };
    return s.screen === 'atendimento'
      ? { ...base, overflow: 'hidden', display: 'flex', flexDirection: 'column' }
      : { ...base, overflow: 'auto' };
  }

  topoDaTela() {
    if (typeof requestAnimationFrame !== 'function') return;
    requestAnimationFrame(() => {
      const el = document.querySelector('[data-scrollport]');
      if (el && el.scrollTop) el.scrollTop = 0;
    });
  }
  menusFechados() {
    return { openAlarmMenu: null, openAtMenu: null, bemEstarMenu: null, openTicketMenu: null,
      openUserMenu: null, openClienteMenu: null, openDeviceMenu: null, openSimMenu: null,
      openAcessorioMenu: null, openOpMenu: null, openMobMenu: null, openDesmobMenu: null,
      openCasoMenu: null, openAudMenu: null, openLaudoMenu: null, openMedMenu: null,
      openCmMenu: null, openAuditMenu: null, openAcessorioMenu: null, colMenu: null,
      expAlarme: null, expAtendimento: null, expBemEstar: null, expUsuario: null,
      expCliente: null, expOperador: null, expMedicao: null, expLaudo: null,
      expSimcard: null, expAcessorio: null, expComunicado: null, relCampoAberto: null };
  }
  setScreen(s) {
    const atual = this.state.screen;
    if (s === atual) return;
    if (this.navSujo() && s !== 'perfil') { this.setState({ saidaPendente: { destino: s, extra: null } }); return; }
    const pilha = (this.state.navPilha || []).concat([{ screen: atual, fichaDevice: this.state.fichaDevice, fichaUser: this.state.fichaUser, laudoFichaId: this.state.laudoFichaId, dispTab: this.state.dispTab, opTab: this.state.opTab, usuariosTab: this.state.usuariosTab, mobTab: this.state.mobTab }]).slice(-12);
    this.topoDaTela();
    this.setState({ ...this.menusFechados(), screen: s, navPilha: pilha, compartilharFeito: null });
  }
  navPara(tela, extra, raiz) {
    const atual = this.state.screen;
    if (this.navSujo() && tela !== 'perfil') { this.setState({ saidaPendente: { destino: tela, extra: extra || null, raiz: !!raiz } }); return; }
    if (raiz) { this.topoDaTela(); this.setState({ ...this.menusFechados(), ...(extra || {}), screen: tela, navPilha: [], compartilharFeito: null }); return; }
    const pilha = (this.state.navPilha || []).concat([{ screen: atual, fichaDevice: this.state.fichaDevice, fichaUser: this.state.fichaUser, laudoFichaId: this.state.laudoFichaId, dispTab: this.state.dispTab, opTab: this.state.opTab, usuariosTab: this.state.usuariosTab, mobTab: this.state.mobTab }]).slice(-12);
    this.topoDaTela();
    this.setState({ ...this.menusFechados(), ...(extra || {}), screen: tela, navPilha: atual === tela ? (this.state.navPilha || []) : pilha, compartilharFeito: atual === tela ? this.state.compartilharFeito : null });
  }
  irParaRaiz(tela, extra) {
    if (tela === this.state.screen && !(extra && Object.keys(extra).length)) return;
    this.navPara(tela, extra, true);
  }
  navVoltar() {
    const pilha = (this.state.navPilha || []).slice();
    const anterior = pilha.pop();
    if (!anterior) return;
    this.setState({ ...anterior, navPilha: pilha });
  }

  systemNotifications = [
    { id: 'n1', titulo: 'Alarme atribuído a você', detalhe: 'AL-1042 · SOS de Otávio Ramos aguardando início de atendimento', hora: 'há 4 min', unread: true },
    { id: 'n2', titulo: 'Sua escala mudou', detalhe: 'Você foi incluída no plantão 18h–06h de sexta, 29/08', hora: 'há 1h', unread: true },
    { id: 'n3', titulo: 'Novo acesso à sua conta', detalhe: 'Entrada em Belo Horizonte · Chrome · 22/08 às 09:14', hora: 'ontem', unread: false },
    { id: 'n4', titulo: 'Medição de agosto gerada', detalhe: 'Mineração Vale Sul · período 21/07 a 20/08 · pronta para envio', hora: '2 dias atrás', unread: false },
  ];

  messageThreadsRaw = [
    { id: 't2', tipo: 'Supervisor', nome: 'Henrique José', dispositivo: 'SPTXN0053', usuarioRef: 'João Tadeu', grupo: 'Mineração Vale Sul', ultimaMsg: 'Podem verificar o sinal do dispositivo do João?', hora: '09:32', unread: true,
      mensagens: [
        { de: 'supervisor', texto: 'Podem verificar o sinal do dispositivo do João? Está caindo direto.', hora: '09:32' },
      ] },
    { id: 't3', tipo: 'Dispositivo', nome: 'José Francisco', dispositivo: 'SPTXB0044', usuarioRef: 'José Francisco', grupo: 'Residencial Vida Plena', ultimaMsg: 'Ok, obrigado!', hora: 'ontem', unread: false,
      mensagens: [
        { de: 'operador', operadorNome: 'Camila Duarte', texto: 'Sua bateria está baixa, pode carregar o dispositivo?', hora: '14:02', lido: true },
        { de: 'dispositivo', texto: 'Ok, obrigado!', hora: '14:05' },
      ] },
    { id: 't4', tipo: 'Familiar', nome: 'Renata Ramos', dispositivo: 'EV07B0078', usuarioRef: 'Otávio Ramos', grupo: 'Família Ramos', ultimaMsg: 'Obrigada por avisar!', hora: 'ontem', unread: false,
      mensagens: [
        { de: 'LIA', texto: 'Olá Renata, aqui é a LIA, assistente virtual da LifeLink. Recebemos um alerta de emergência do dispositivo do Sr. Otávio Ramos e já iniciamos o atendimento. Por favor, mantenha-se disponível pelo telefone — entraremos em contato caso seja necessário.', hora: '10:43', lido: true },
        { de: 'operador', operadorNome: 'Camila Duarte', texto: 'Renata, aqui é a Camila, da central de atendimento. Já falamos com o seu pai e está tudo bem, foi um susto sem gravidade. Pode ficar tranquila.', hora: '10:51', lido: true },
        { de: 'familiar', texto: 'Obrigada por avisar!', hora: '10:53' },
      ] },
    { id: 't5', tipo: 'Grupo', nome: 'Contatos de emergência · Otávio Ramos', dispositivo: 'EV07B0078', usuarioRef: 'Otávio Ramos', grupo: 'Família Ramos', ultimaMsg: 'Gustavo Ramos: Já estou a caminho.', hora: 'ontem', unread: false,
      mensagens: [
        { de: 'operador', operadorNome: 'Camila Duarte', texto: 'Otávio sofreu uma queda leve, já está sendo atendido. Local: Rua das Acácias, 245.', hora: '10:48', lido: true },
        { de: 'Renata Ramos (filha)', texto: 'Meu Deus, já estou indo!', hora: '10:50' },
        { de: 'Gustavo Ramos (genro)', texto: 'Já estou a caminho.', hora: '10:52' },
        { de: 'Carla Ramos (neta)', texto: 'Avisem se precisar de algo, estou perto.', hora: '10:54' },
      ] },
  ];
  threadTipoColor = {
    Dispositivo: { bg: '#F2F0FC', fg: '#5949C2' }, Supervisor: { bg: '#EAF3FE', fg: '#1D6FB8' }, Familiar: { bg: '#E8FBEA', fg: '#0AA83B' }, Grupo: { bg: '#FFF3D6', fg: '#B15E00' },
  };

  planoStatusFor(caso) {
    return this.state.planoStatus || caso.planoDeAcao.map(() => ({ status: 'pendente', nota: '' }));
  }

  setStepStatus(i, status) {
    const caso = this.casoDemo;
    const arr = this.planoStatusFor(caso).slice();
    const draft = this.state.planoNotaDrafts[i] || '';
    arr[i] = { status, nota: draft };
    this.setState({ planoStatus: arr, planoNotaDrafts: { ...this.state.planoNotaDrafts, [i]: '' } });
  }

  setSearch(key, val) { this.setState({ search: { ...this.state.search, [key]: val }, page: { ...this.state.page, [key]: 1 } }); }
  setPage(key, val) { this.setState({ page: { ...this.state.page, [key]: val } }); }
  paginate(key, list, pageSize) {
    const s = this.state;
    const total = list.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const page = Math.min(s.page[key] || 1, totalPages);
    const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
    const to = Math.min(page * pageSize, total);
    return {
      items: list.slice((page - 1) * pageSize, page * pageSize),
      page, totalPages, total, from, to,
      canPrev: page > 1, canNext: page < totalPages,
      prevFn: () => this.setPage(key, Math.max(1, page - 1)),
      nextFn: () => this.setPage(key, Math.min(totalPages, page + 1)),
      prevBtnStyle: { background: '#fff', border: '1px solid #E7E8F0', borderRadius: 7, padding: '6px 12px', fontSize: 12, fontWeight: 600, cursor: page > 1 ? 'pointer' : 'default', color: page > 1 ? '#4B4D57' : '#C9CBD4' },
      nextBtnStyle: { background: '#fff', border: '1px solid #E7E8F0', borderRadius: 7, padding: '6px 12px', fontSize: 12, fontWeight: 600, cursor: page < totalPages ? 'pointer' : 'default', color: page < totalPages ? '#4B4D57' : '#C9CBD4' },
    };
  }

  ancorarPainelLia() {
    const raiz = document.documentElement.style;
    raiz.setProperty('--lia-traco', this.state.aiActive ? '#39B54A' : 'rgba(255,255,255,.35)');
    const pos = this.state.liaPos;
    if (!pos) {
      ['--lia-b', '--lia-r', '--lia-l', '--lia-t'].forEach(v => raiz.removeProperty(v));
      return;
    }
    const larguraPainel = 352, alturaPainel = 520, balao = 48, folga = 12;
    const esquerda = Math.min(Math.max(folga, pos.left + balao - larguraPainel), window.innerWidth - larguraPainel - folga);
    const acima = pos.top - alturaPainel - folga;
    const topo = acima >= folga ? acima : Math.min(pos.top + balao + folga, window.innerHeight - alturaPainel - folga);
    raiz.setProperty('--lia-l', Math.round(esquerda) + 'px');
    raiz.setProperty('--lia-t', Math.round(Math.max(folga, topo)) + 'px');
    raiz.setProperty('--lia-b', 'auto');
    raiz.setProperty('--lia-r', 'auto');
  }

  abrirNovoRegistro(tipo) {
    if (this.state && this.state.demoModo) return;
    const t = this.novoRegistroTipos[tipo];
    const draft = {};
    (t.campos || []).forEach(c => { if (c.tipo === 'select') draft[c.k] = c.opcoes[0]; });
    this.setState({ novoRegistro: tipo, nrDraft: draft });
  }

  abrirChamadaBemEstar(id) {
    this.setState({
      bemEstarChamada: id, bemEstarEtapa: 0, bemEstarRespostas: {}, bemEstarNotas: {},
      bemEstarSemResposta: false, bemEstarDesfecho: null, bemEstarMenu: null,
    });
  }

  toggleHeaderMenu(name) {
    this.setState({ openHeaderMenu: this.state.openHeaderMenu === name ? null : name });
  }

  snooze(minutes) {
    this.setState({ soundSnoozedUntil: Date.now() + minutes * 60000, openHeaderMenu: null });
    if (this._snoozeTimer) clearTimeout(this._snoozeTimer);
    this._snoozeTimer = setTimeout(() => this.forceUpdate(), minutes * 60000 + 300);
  }
  unsnooze() { this.setState({ soundSnoozedUntil: null, openHeaderMenu: null }); }

  setStepNotaDraft(i, val) {
    this.setState({ planoNotaDrafts: { ...this.state.planoNotaDrafts, [i]: val } });
  }


perfis = [
    { titulo: 'Equipe interna', itens: [
      { id: 'admin', nome: 'Fernanda Costa', papel: 'Administração', initials: 'FC', avatarBg: '#6F61D3' },
      { id: 'operador', nome: 'Camila Duarte', papel: 'Monitoramento', initials: 'CD', avatarBg: '#0AA83B' },
      { id: 'suporte', nome: 'Rafael Lima', papel: 'Suporte técnico', initials: 'RL', avatarBg: '#1D6FB8' },
      { id: 'comercial', nome: 'Letícia Barros', papel: 'Vendas', initials: 'LB', avatarBg: '#B15E00' },
      { id: 'posvenda', nome: 'Diego Moreira', papel: 'Pós-venda', initials: 'DM', avatarBg: '#5949C2' },
    ]},
    { titulo: 'Clientes — empresas', itens: [
      { id: 'cliente_b2b_gestor', nome: 'Eduardo Salgado', papel: 'Gestor do contrato — Mineração Vale Sul', initials: 'ES', avatarBg: '#A34700' },
      { id: 'cliente_b2b_supervisor', nome: 'Patrícia Andrade', papel: 'Supervisora — Mineração Vale Sul', initials: 'PA', avatarBg: '#B15E00' },
      { id: 'cliente_b2b_usuario', nome: 'João Tadeu', papel: 'Usuário monitorado — Mineração Vale Sul', initials: 'JT', avatarBg: '#6B6E79' },
    ]},
    { titulo: 'Clientes — famílias', itens: [
      { id: 'cliente_b2c_usuaria', nome: 'Otávio Ramos', papel: 'Usuário monitorado', initials: 'OR', avatarBg: '#6B6E79' },
      { id: 'cliente_b2c_familiar', nome: 'Renata Ramos', papel: 'Familiar — filha de Otávio', initials: 'RR', avatarBg: '#D6431B' },
      { id: 'cliente_novo', nome: 'Marina Alves', papel: 'Responsável — aguardando o dispositivo', initials: 'MA', avatarBg: '#5949C2' },
    ]},
    { titulo: 'Clientes — prestadores de serviço', itens: [
      { id: 'cliente_b2b2c_cliente', nome: 'Bianca Ferreira', papel: 'Responsável — Residencial Vida Plena', initials: 'BF', avatarBg: '#B15E00' },
      { id: 'cliente_b2b2c_usuaria', nome: 'José Francisco', papel: 'Usuário monitorado — Residencial Vida Plena', initials: 'JF', avatarBg: '#6B6E79' },
    ]},
  ];

  select(id) { this.setState({ selected: id, dropdownOpen: false }); }
  toggleDropdown() { this.setState({ dropdownOpen: !this.state.dropdownOpen }); }

  rvLogin() {
    const s = this.state;
    let selectedItem = null;
    const groups = this.perfis.map(g => ({
      titulo: g.titulo,
      perfis: g.itens.map(p => {
        const isSelected = p.id === s.selected;
        if (isSelected) selectedItem = p;
        return {
          ...p,
          isSelected,
          rowStyle: {
            display: 'flex', alignItems: 'center', gap: 10, padding: '9px 14px', cursor: 'pointer',
            background: isSelected ? '#FAF9FE' : '#fff',
          },
          select: () => this.select(p.id),
        };
      }),
    }));
    return {
      groups,
      toggleDropdown: () => this.toggleDropdown(),
      dropdownOpen: s.dropdownOpen,
      chevronTransform: s.dropdownOpen ? 'rotate(180deg)' : 'none',
      selectedInitials: selectedItem ? selectedItem.initials : '',
      selectedAvatarBg: selectedItem ? selectedItem.avatarBg : '#6F61D3',
      selectedNome: selectedItem ? selectedItem.nome : '',
      selectedPapel: selectedItem ? selectedItem.papel : '',
      selectedGreeting: selectedItem ? `Olá, ${selectedItem.nome}!` : 'Selecione um perfil',
      entrarFn: (e) => {
        if (e && e.preventDefault) e.preventDefault();
        if (this.props.aoEntrar) { this.props.aoEntrar(s.selected); return; }
        this.setState({ entrou: true, role: s.selected, screen: 'painel', navPilha: [] });
      },
      entrarHref: (() => {
        const arq = (typeof window !== 'undefined' && window.location && window.location.pathname)
          ? window.location.pathname.split('/').pop() || ''
          : 'ada.lifelink.dc.html';
        const atual = (typeof window !== 'undefined' && window.location.search) ? window.location.search.slice(1) : '';
        const extras = atual.split('&').filter(p => p && !/^role=/.test(p)).join('&');
        return arq + '?role=' + s.selected + (extras ? '&' + extras : '');
      })(),
    };
  }

moeda(v) {
    return 'R$ ' + v.toLocaleString('pt-BR');
  }

  planoAtual() {
    if (this.state.tipo === 'b2c') return PLANO_FAMILIA;
    return PLANOS.find(p => p.id === this.state.plano) || PLANOS[1];
  }

  nomePapel() {
    return this.state.tipo === 'b2b' ? 'Gestor do contrato' : (this.state.tipo === 'b2b2c' ? 'Gestor do prestador' : 'Responsável');
  }

  toggleMapa(chave, id) {
    this.setState(st => {
      const m = Object.assign({}, st[chave]);
      if (m[id]) delete m[id]; else m[id] = true;
      const out = {}; out[chave] = m; return out;
    });
  }

  rvNovo() {
    const st = this.state;
    const etapa = st.etapa;
    const tipo = TIPOS.find(t => t.id === st.tipo);
    const plano = this.planoAtual();
    const lic = parseInt(st.licencas, 10) || 0;
    const ehFamilia = st.tipo === 'b2c';
    const valorLic = ehFamilia ? plano.valor : (parseFloat((st.valorLicenca || '').replace(',', '.')) || 0);
    const total = valorLic * lic;

    const trilha = on => 'width:38px;height:22px;flex:none;border-radius:11px;background:' + (on ? '#6F61D3' : '#DFE0EA') + ';padding:3px;display:flex;justify-content:' + (on ? 'flex-end' : 'flex-start');
    const bola = 'width:16px;height:16px;border-radius:50%;background:#fff';
    const caixa = on => 'width:18px;height:18px;flex:none;margin-top:1px;border-radius:5px;display:flex;align-items:center;justify-content:center;border:1.5px solid ' + (on ? '#6F61D3' : '#D5D7E2') + ';background:' + (on ? '#6F61D3' : '#fff');
    const linha = (on, primeira) => 'display:flex;gap:12px;align-items:flex-start;padding:13px 15px;cursor:pointer;background:' + (on ? '#FAFAFE' : '#fff') + ';border-top:' + (primeira ? 'none' : '1px solid #EFF0F6');

    const escolhaCard = (on, extra) => 'display:flex;gap:12px;align-items:flex-start;padding:14px 15px;border-radius:12px;cursor:pointer;border:1.5px solid ' + (on ? '#6F61D3' : '#E7E8F0') + ';background:' + (on ? '#FAFAFE' : '#fff') + ';' + (extra || '');
    const radio = on => 'width:18px;height:18px;flex:none;margin-top:1px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:1.5px solid ' + (on ? '#6F61D3' : '#D5D7E2');
    const ponto = on => 'width:9px;height:9px;border-radius:50%;background:' + (on ? '#6F61D3' : 'transparent');

    const valores = [
      tipo.nome,
      st.ambiente || (st.razao || 'não preenchido'),
      plano.nome + ' · ' + lic + ' licenças',
      st.forma + ' · ' + st.vencimento,
      Object.keys(st.servicos).length + 1 + ' serviços ativos',
      st.gestorNome || 'a convidar',
      total ? this.moeda(total) + '/mês' : 'proposta sob medida'
    ];

    const etapas = ETAPAS.map((nome, i) => ({
      nome: nome,
      num: i + 1,
      valor: valores[i],
      ir: () => this.setState({ etapa: i }),
      rowStyle: 'display:flex;gap:11px;align-items:flex-start;padding:11px 16px;cursor:pointer;border-top:' + (i === 0 ? 'none' : '1px solid #F3F4F9') + ';background:' + (i === etapa ? '#FAFAFE' : '#fff'),
      numStyle: 'width:20px;height:20px;flex:none;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:10.5px;font-weight:700;background:' + (i < etapa ? '#E9E6FA' : (i === etapa ? '#6F61D3' : '#F3F4F9')) + ';color:' + (i === etapa ? '#fff' : (i < etapa ? '#5949C2' : '#9FA1AC')),
      nomeStyle: 'font-size:12.5px;font-weight:' + (i === etapa ? '700' : '600') + ';color:' + (i === etapa ? '#24262B' : '#4B4D57')
    }));

    const revisao = ETAPAS.slice(0, 6).map((nome, i) => ({
      rotulo: nome,
      valor: valores[i],
      editar: () => this.setState({ etapa: i }),
      rowStyle: 'display:flex;gap:12px;align-items:baseline;padding:12px 15px;border-top:' + (i === 0 ? 'none' : '1px solid #F3F4F9')
    }));

    return {
      cabecalhoSub: st.ambiente || st.razao || 'rascunho sem nome',
      barraStyle: 'height:100%;background:#6F61D3;width:' + Math.round(((etapa + 1) / 7) * 100) + '%',
      etapaNum: etapa + 1,
      etapaTitulo: ETAPAS[etapa],
      etapaAjuda: AJUDA[etapa],
      etapas: etapas,

      ehTipo: etapa === 0,
      ehIdentificacao: etapa === 1,
      ehPlano: etapa === 2,
      ehCobranca: etapa === 3,
      ehServicos: etapa === 4,
      ehAcesso: etapa === 5,
      ehRevisao: etapa === 6,

      tipos: TIPOS.map(t => {
        const on = t.id === st.tipo;
        return {
          nome: t.nome, selo: t.selo, desc: t.desc, exemplo: t.exemplo,
          escolher: () => this.setState({ tipo: t.id }),
          cardStyle: escolhaCard(on), boxStyle: radio(on), dotStyle: ponto(on)
        };
      }),

      rotuloNome: ehFamilia ? 'NOME DO CONTRATANTE' : 'RAZÃO SOCIAL',
      phNome: ehFamilia ? 'quem assina o contrato' : 'como consta no CNPJ',
      rotuloDoc: ehFamilia ? 'CPF' : 'CNPJ',
      phDoc: ehFamilia ? '000.000.000-00' : '00.000.000/0000-00',
      razao: st.razao, setRazao: e => this.setState({ razao: e.target.value }),
      doc: st.doc, setDoc: e => this.setState({ doc: e.target.value }),
      ambiente: st.ambiente, setAmbiente: e => this.setState({ ambiente: e.target.value }),
      contato: st.contato, setContato: e => this.setState({ contato: e.target.value }),
      telefone: st.telefone, setTelefone: e => this.setState({ telefone: e.target.value }),
      responsavel: st.responsavel, setResponsavel: e => this.setState({ responsavel: e.target.value }),

      pedeValor: !ehFamilia,
      valorLicenca: st.valorLicenca || '',
      setValorLicenca: e => this.setState({ valorLicenca: (e.target.value || '').replace(/[^0-9,.]/g, '') }),
      valorNota: ehFamilia
        ? 'No fluxo família o valor vem do plano, cobrado no checkout.'
        : 'No fluxo empresa o valor é negociado e lançado junto do contrato ou da ordem de serviço.',
      planos: (ehFamilia ? [PLANO_FAMILIA] : PLANOS).map(p => {
        const on = ehFamilia || p.id === st.plano;
        return {
          nome: p.nome, desc: p.desc, preco: ehFamilia ? p.preco : 'negociado',
          escolher: () => this.setState({ plano: p.id }),
          cardStyle: escolhaCard(on, 'align-items:center'), boxStyle: radio(on), dotStyle: ponto(on)
        };
      }),
      licencas: String(st.licencas),
      setLicencas: e => this.setState({ licencas: (e.target.value || '').replace(/[^0-9]/g, '') }),
      menosLicenca: () => this.setState({ licencas: Math.max(1, lic - 1) }),
      maisLicenca: () => this.setState({ licencas: lic + 1 }),
      vigencia: st.vigencia, setVigencia: e => this.setState({ vigencia: e.target.value }),
      inicio: st.inicio, setInicio: e => this.setState({ inicio: e.target.value }),
      licencaResumo: lic + (lic === 1 ? ' licença no plano ' : ' licenças no plano ') + plano.nome,
      mensalidade: total ? this.moeda(total) : 'a definir',
      mensalidadeNota: total
        ? plano.nome + ' · ' + lic + ' licenças · ' + this.moeda(valorLic) + ' cada'
        : 'Informe o valor por licença negociado para a mensalidade aparecer aqui.',

      forma: st.forma, setForma: e => this.setState({ forma: e.target.value }),
      vencimento: st.vencimento, setVencimento: e => this.setState({ vencimento: e.target.value }),
      flags: FLAGS.map((f, i) => {
        const on = !!st.flags[f.id];
        return {
          nome: f.nome, desc: f.desc,
          toggle: () => this.toggleMapa('flags', f.id),
          rowStyle: linha(on, i === 0) + 'align-items:center',
          trilhaStyle: trilha(on), bolaStyle: bola
        };
      }),

      servicos: SERVICOS.map((s, i) => {
        const on = s.fixo || !!st.servicos[s.id];
        return {
          nome: s.nome, desc: s.desc, selo: s.selo || '',
          toggle: s.fixo ? () => {} : () => this.toggleMapa('servicos', s.id),
          rowStyle: linha(on, i === 0) + 'align-items:center;cursor:' + (s.fixo ? 'default' : 'pointer'),
          trilhaStyle: trilha(on) + (s.fixo ? ';opacity:.5' : ''), bolaStyle: bola
        };
      }),

      gestorNome: st.gestorNome, setGestorNome: e => this.setState({ gestorNome: e.target.value }),
      gestorEmail: st.gestorEmail, setGestorEmail: e => this.setState({ gestorEmail: e.target.value }),
      tituloPermissoes: 'Permissões adicionais do ' + this.nomePapel(),
      ajudaPermissoes: 'O ' + this.nomePapel() + ' já administra o contrato inteiro. Estas três são as que ele pode repassar depois às supervisões do cliente.',
      permissoes: PERM.map((p, i) => {
        const on = !!st.perm[p.id];
        return {
          nome: p.nome, desc: p.desc,
          toggle: () => this.toggleMapa('perm', p.id),
          rowStyle: linha(on, i === 0), boxStyle: caixa(on),
          markStyle: 'color:#fff;display:' + (on ? 'block' : 'none')
        };
      }),

      revisao: revisao,
      consequencias: [
        { texto: 'O ambiente do cliente é criado com o nome ' + (st.ambiente || '(sem nome)') + ' e entra na carteira de ' + st.responsavel + '.' },
        { texto: (st.gestorNome || 'A pessoa indicada') + ' recebe o convite como ' + this.nomePapel() + ' e define a própria senha.' },
        { texto: lic + ' licenças ficam livres, prontas para associar a usuário e dispositivo.' },
        { texto: 'A primeira fatura é gerada no ' + st.vencimento.toLowerCase() + (st.flags.carencia ? ', respeitando a carência de 30 dias' : '') + '.' }
      ],

      voltar: () => this.setState({ etapa: Math.max(0, etapa - 1) }),
      voltarStyle: 'height:38px;padding:0 16px;font-size:12.5px;font-weight:700;border-radius:9px;border:1px solid #E7E8F0;background:#fff;flex:none;color:' + (etapa === 0 ? '#C2C4CE' : '#4B4D57') + ';cursor:' + (etapa === 0 ? 'default' : 'pointer'),
      avancar: () => this.setState({ etapa: Math.min(6, etapa + 1) }),
      avancarLabel: etapa === 6 ? 'Criar ambiente' : 'Continuar',
      avancarStyle: 'height:38px;padding:0 18px;font-size:12.5px;font-weight:700;color:#fff;border:none;border-radius:9px;background:#6F61D3;cursor:pointer;flex:none',
      notaRodape: etapa === 6 ? 'Criar o ambiente dispara o convite na hora.' : ''
    };
  }

  renderVals() {
    const s = this.state;
    const collapsed = s.collapsed;
    const expanded = !collapsed;
    const irPara = {};
    const navStyles = {};
    const navHover = {};
    Object.keys(this.titles).forEach((k) => {
      irPara[k] = () => this.irParaRaiz(k);
      const base = collapsed ? this.navBaseCollapsed : this.navBase;
      const allowed = this.roleNavAllowed[s.role];
      const hidden = allowed && !allowed.includes(k);
      const active = k === 'atendimento' ? (s.screen === 'atendimento' || s.screen === 'atendimentosList')
        : k === 'dispositivos' ? (s.screen === 'dispositivos' || s.screen === 'novoDispositivo' || s.screen === 'dispositivoFicha' || s.screen === 'laudoFicha') : k === 'usuarios' ? (s.screen === 'usuarios' || s.screen === 'usuarioFicha' || s.screen === 'ativacao' || s.screen === 'cobranca') : k === 'regras' ? (s.screen === 'regras' || s.screen === 'telefonia') : s.screen === k;
      navStyles[k] = { ...base, ...(active ? this.navActive : {}), ...(hidden ? { display: 'none' } : {}) };
      if (!active) navHover[k] = 'background:#F3F1FB;color:#5949C2';
    });
    irPara.atendimento = () => this.irParaRaiz('atendimentosList');
    irPara.alarmes = () => this.irParaRaiz('alarmes', { search: { ...s.search, alarmes: '' }, page: { ...s.page, alarmes: 1 } });
    irPara.novoDispositivo = () => this.setScreen('novoDispositivo');
    irPara.dispositivoFicha = () => this.setScreen('dispositivoFicha');
    irPara.usuarioFicha = () => this.setScreen('usuarioFicha');
    irPara.ativacao = () => this.setScreen('ativacao');
    irPara.telefonia = () => this.setScreen('telefonia');
    irPara.configuracoes = () => this.setScreen('configuracoes');
    irPara.novoContrato = () => this.setScreen('novoContrato');
    navStyles.configuracoes = { ...(collapsed ? this.navBaseCollapsed : this.navBase), ...(s.screen === 'configuracoes' ? this.navActive : {}) };
    irPara.laudoFicha = () => this.setScreen('laudoFicha');

    const ordemNav = ['painel', 'alarmes', 'atendimento', 'bemEstar', 'suporte', 'usuarios', 'clientes',
      'dispositivos', 'mobilizacoes', 'operadores', 'relatorios', 'auditoria', 'configuracoes'];
    const navPermitido = this.roleNavAllowed[s.role];
    const ehInterno = ['admin', 'operador', 'suporte', 'comercial', 'posvenda'].includes(s.role);
    this._navOrdem = ordemNav.filter(k => k === 'configuracoes' ? ehInterno : (!navPermitido || navPermitido.includes(k)));
    this._navGo = irPara;
    this._navOrdem.forEach((k) => {
      const orig = typeof irPara[k] === 'function' ? irPara[k] : () => this.irParaRaiz(k);
      irPara[k] = (e) => { this._navFoco = k; orig(e); };
    });

    const navLabelStyle = { display: expanded ? 'inline' : 'none', whiteSpace: 'nowrap' };
    const sidebarStyle = {
      width: collapsed ? 64 : 208, flex: 'none', background: '#FFFFFF', borderRight: '1px solid #E7E8F0',
      display: 'flex', flexDirection: 'column', padding: collapsed ? '20px 8px' : '20px 16px', gap: 4, height: '100%', minHeight: 0, overflowY: 'auto',
    };
    const sidebarWrapStyle = { position: 'relative', flex: 'none', height: '100%', minHeight: 0 };
    const logoWrapStyle = collapsed
      ? { width: 23, height: 24, overflow: 'hidden', cursor: 'pointer' }
      : { width: 60, height: 24, overflow: 'visible', cursor: 'pointer' };
    const logoImgStyle = collapsed
      ? { height: 24, width: 60, objectFit: 'contain', marginLeft: -37 }
      : { height: 24, width: 60, objectFit: 'contain' };
    const toggleSidebar = () => this.setState({ collapsed: !collapsed });
    const toggleBtnStyle = {
      position: 'absolute', top: 19, right: -13, width: 26, height: 26, borderRadius: '50%',
      background: '#6F61D3', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
      cursor: 'pointer', boxShadow: '0 2px 6px rgba(111,97,211,.4)', border: '2px solid #fff',
      transform: collapsed ? 'rotate(180deg)' : 'none', zIndex: 2,
    };
    const footerJustify = collapsed ? 'center' : 'flex-start';
    const footerLabelStyle = {
      display: expanded ? 'inline-block' : 'none', font: "600 11px 'Vin Mono',monospace", color: '#6B6E79',
      letterSpacing: '.02em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
      flex: '1 1 auto', minWidth: 0,
    };
    const footerCreditStyle = { display: expanded ? 'block' : 'none', fontSize: 10.5, color: '#9FA1AC' };
    const utilNavStyle = { display: 'flex', alignItems: collapsed ? 'center' : 'center', justifyContent: collapsed ? 'center' : 'flex-start', gap: 10, padding: collapsed ? '8px' : '8px 8px', borderRadius: 8, fontSize: 12.5, fontWeight: 600, cursor: 'pointer', color: '#8A8D99' };
    const toggleAiAgent = () => {
      if (s.aiActive) return this.setState({ confirmar: { titulo: 'Desativar a LIA?',
        texto: 'Sem a LIA, todo alarme vai direto para a fila humana, sem triagem automática. Nenhum caso é resolvido sozinho e o tempo de resposta tende a subir. O serviço de monitoramento continua ativo.',
        rotulo: 'Desativar', destrutivo: true, acao: 'lia' } });
      this.setState({ aiActive: true, compartilharFeito: 'LIA reativada · triagem automática retomada' });
    };
    const toggleLegend = () => this.setState({ showLegend: !s.showLegend });
    const openHelp = () => {};
    const openManuais = () => {};
    const openSettings = () => {};
    const openNotifications = () => {};
    const aiMarkStyle = { width: 24, height: 24, borderRadius: 6, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', background: s.aiActive ? '#6F61D3' : '#C9CBD4' , cursor: 'pointer' };
    const aiMarkTextStyle = { font: "700 8px 'Vin Mono',ui-monospace,monospace", color: '#fff', lineHeight: 1, letterSpacing: '.02em' };
    const aiMarkTraceStyle = { position: 'absolute', bottom: 4, left: '50%', transform: 'translateX(-50%)', width: 9, height: 1.5, borderRadius: 1, background: s.aiActive ? '#39B54A' : 'transparent' };
    const aiStatusLabel = s.aiActive ? 'LIA ATIVA' : 'LIA INATIVA';
    const aiSwitchTrackStyle = {
      display: collapsed ? 'none' : 'block', width: 30, height: 17, borderRadius: 20, flex: 'none', cursor: 'pointer',
      background: s.aiActive ? '#6F61D3' : '#D7D9E3', position: 'relative', transition: 'background .15s',
    };
    const aiSwitchThumbStyle = {
      position: 'absolute', top: 2, left: s.aiActive ? 15 : 2, width: 13, height: 13, borderRadius: '50%',
      background: '#fff', transition: 'left .15s', boxShadow: '0 1px 2px rgba(0,0,0,.25)',
    };

    const setUsuariosTab = {
      usuarios: () => this.setState({ usuariosTab: 'usuarios' }),
      grupos: () => this.setState({ usuariosTab: 'grupos' }),
    };
    const setRegraScope = {
      cliente: () => this.setState({ regraScope: 'cliente' }),
      grupo: () => this.setState({ regraScope: 'grupo' }),
      usuario: () => this.setState({ regraScope: 'usuario' }),
      dispositivo: () => this.setState({ regraScope: 'dispositivo' }),
    };
    const regraScopeSamples = {
      cliente: 'Mineração Vale Sul', grupo: 'Família Ramos', usuario: 'Otávio Ramos', dispositivo: 'EV07B0078',
    };
    const regraScopeStyles = {
      cliente: { ...this.tabBase, ...(s.regraScope === 'cliente' ? this.tabActive : {}) },
      grupo: { ...this.tabBase, ...(s.regraScope === 'grupo' ? this.tabActive : {}) },
      usuario: { ...this.tabBase, ...(s.regraScope === 'usuario' ? this.tabActive : {}) },
      dispositivo: { ...this.tabBase, ...(s.regraScope === 'dispositivo' ? this.tabActive : {}) },
    };

    const tabStyles = {
      usuarios: { ...this.tabBase, ...(s.usuariosTab === 'usuarios' ? this.tabActive : {}) },
      grupos: { ...this.tabBase, ...(s.usuariosTab === 'grupos' ? this.tabActive : {}) },
    };

    const dispTabStyles = {};
    const setDispTab = {};
    ['dispositivos', 'simcards', 'acessorios', 'catalogo', 'contrato'].forEach(k => {
      dispTabStyles[k] = { ...this.tabBase, ...(s.dispTab === k ? this.tabActive : {}) };
      setDispTab[k] = () => this.setState({ dispTab: k });
    });
    const dispSearchPlaceholder = { dispositivos: 'Pesquisar dispositivos', simcards: 'Pesquisar SIM cards', acessorios: 'Pesquisar acessórios', laudos: 'Pesquisar laudos', catalogo: 'Pesquisar catálogo' }[s.dispTab];
    const laudosPendentes = 2;

    const criticalOnly = this.props.criticalOnlyFila ?? false;
    const q = (str) => String(str || '').toLowerCase();
    const searchMatch = (query, fields) => {
      const termos = String(query || '').split(/\s*&\s*|\s+/).map(t => q(t)).filter(Boolean);
      if (!termos.length) return true;
      return termos.every(t => fields.some(f => q(f).includes(t)));
    };

    const thBase = { textAlign: 'left', padding: '10px 8px', fontSize: 11, color: '#6B6E79', fontWeight: 700, cursor: 'pointer', userSelect: 'none', lineHeight: 1.25, verticalAlign: 'bottom' };
    const dateKeys = ['data', 'dataHora'];
    const sortValue = (row, key) => {
      const v = row[key];
      if (v == null) return '';
      if (dateKeys.includes(key) && typeof v === 'string' && /\d{2}\/\d{2}/.test(v)) {
        const [d, m, rest] = v.split('/');
        const yy = (rest || '').slice(0, 2);
        const hora = (row.hora || '').replace(':', '');
        return Number('20' + yy + m + d + (hora.padEnd(4, '0')));
      }
      return typeof v === 'number' ? v : String(v).toLowerCase();
    };
    const applySort = (tableKey, list) => {
      const st = s.sort[tableKey] || { key: null };
      const cf = s.colFilter || {};
      Object.keys(cf).forEach(k => {
        if (!cf[k] || k.indexOf(tableKey + '.') !== 0) return;
        const field = k.slice(tableKey.length + 1);
        const needle = q(cf[k]);
        list = list.filter(r => q(sortValue(r, field)).includes(needle));
      });
      if (!st.key) return list;
      const mult = st.dir === 'desc' ? -1 : 1;
      return [...list].sort((a, b) => {
        const av = sortValue(a, st.key), bv = sortValue(b, st.key);
        if (av < bv) return -1 * mult;
        if (av > bv) return 1 * mult;
        return 0;
      });
    };
    const makeSorters = (tableKey, cols) => {
      const st = s.sort[tableKey] || { key: null, dir: 'asc' };
      const out = {};
      Object.entries(cols).forEach(([field, extra]) => {
        const active = st.key === field;
        const ck = tableKey + '.' + field;
        const filtro = (s.colFilter || {})[ck] || '';
        const right = !!(extra && extra.textAlign === 'right');
        const setSort = (dir) => this.setState({
          sort: { ...s.sort, [tableKey]: { key: field, dir } },
          page: { ...s.page, [tableKey]: 1 }, colMenu: null });
        out[field] = {
          arrow: active ? (st.dir === 'asc' ? '↑' : '↓') : ' ',
          style: { ...thBase, ...(extra || {}), position: 'relative', color: active || filtro ? '#4B4D57' : '#6B6E79' },
          labelStyle: { display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer', justifyContent: right ? 'flex-end' : 'flex-start' },
          textStyle: { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 },
          icon: active ? (st.dir === 'asc' ? '↑' : '↓') : (filtro ? '▣' : '▾'),
          iconStyle: { fontSize: 10, flex: 'none', color: active || filtro ? '#6F61D3' : '#B7B9C4' },
          menuOpen: s.colMenu === ck,
          filtro,
          filtroAtivo: !!filtro,
          menuStyle: { position: 'absolute', top: 34, [right ? 'right' : 'left']: 6, width: 214,
            background: '#fff', border: '1px solid #E7E8F0', borderRadius: 12, boxShadow: '0 10px 30px rgba(0,0,0,.16)',
            zIndex: 40, padding: 6, textAlign: 'left', fontWeight: 400, textTransform: 'none', letterSpacing: 'normal' },
          toggleMenu: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ colMenu: s.colMenu === ck ? null : ck }); },
          onClick: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ colMenu: s.colMenu === ck ? null : ck }); },
          sortAsc: () => setSort('asc'),
          sortDesc: () => setSort('desc'),
          setFiltro: (e) => this.setState({ colFilter: { ...(s.colFilter || {}), [ck]: e.target.value }, page: { ...s.page, [tableKey]: 1 } }),
          limpar: () => this.setState({ colFilter: { ...(s.colFilter || {}), [ck]: '' },
            sort: { ...s.sort, [tableKey]: { key: null, dir: 'asc' } }, colMenu: null, page: { ...s.page, [tableKey]: 1 } }),
        };
      });
      return out;
    };
    const notificacoesDoPapel = ['admin', 'operador', 'suporte', 'comercial', 'posvenda'].includes(s.role) ? this.systemNotifications
      : s.role === 'cliente_novo' ? [
      { id: 'n1', titulo: 'Equipamento a caminho', detalhe: 'O aparelho da Dulce saiu para entrega. Você recebe o código de rastreio no WhatsApp.', hora: 'há 1h', unread: true },
      { id: 'n2', titulo: 'Teste guiado agendado', detalhe: 'Sua consultora liga na quinta às 10:00 para o primeiro teste do botão.', hora: 'há 4h', unread: true },
      { id: 'n3', titulo: 'Ficha recebida', detalhe: 'Recebemos as informações da Dulce. Faltam 4 seções para concluir a ficha.', hora: 'ontem', unread: false },
      { id: 'n4', titulo: 'Primeira mensalidade paga', detalhe: 'Pagamento confirmado. A cobrança seguinte vence no dia 10.', hora: 'há 3 dias', unread: false },
      { id: 'n5', titulo: 'Bem-vinda à LifeLink', detalhe: 'Seu contrato foi ativado. A partir daqui você acompanha tudo por aqui.', hora: 'há 3 dias', unread: false },
    ] : [
      { id: 'c1', titulo: 'Bem-estar agendado', detalhe: 'Ligação de acompanhamento marcada para hoje às 10:15', hora: 'há 20 min', unread: true },
      { id: 'c2', titulo: 'Bateria baixa no dispositivo', detalhe: 'O aparelho está com 14% de carga. Coloque na base de carga.', hora: 'há 2h', unread: true },
      { id: 'c3', titulo: 'Relatório de uso disponível', detalhe: 'O relatório do mês já está em Relatórios, com o uso de cada aparelho do grupo.', hora: 'há 3h', unread: true },
      { id: 'c4', titulo: 'Atendimento encerrado', detalhe: 'O alarme de ontem foi resolvido sem necessidade de acionamento', hora: 'ontem', unread: false },
    ];
    const perfilDoPapel = this.roleProfiles[s.role] || {};
    const papelInterno = ['admin', 'operador', 'suporte', 'comercial', 'posvenda'].includes(s.role);
    const meuGrupo = papelInterno ? null : (perfilDoPapel.grupo
      || (perfilDoPapel.parente ? (this.users.find(u => u.nome === perfilDoPapel.parente) || {}).grupo : null)
      || (this.users.find(u => u.nome === perfilDoPapel.nome) || {}).grupo
      || null);
    const noEscopo = (item) => !meuGrupo || item.grupo === meuGrupo;
    const filaBase = (criticalOnly ? this.alarmsData.filter(a => a.sev === 'critica' || a.sev === 'alta') : this.alarmsData).filter(noEscopo);
    const filaSource = filaBase;    const alarmsFila = filaSource.map(a => {
      const bt = this.tipoBadge[a.tipo]; const tb = this.triagemBadge[a.triagem];
      const battColor = a.bateria <= 20 ? '#D6431B' : a.bateria <= 50 ? '#B15E00' : '#0AA83B';
      return {
        ...a,
        local: a.local || a.detalhe || '—',
        operador: a.operador || 'aguardando triagem',
        data: a.data || '—', hora: a.hora || '',
        batteryColor: battColor,
        batteryLabel: a.bateria + '%',
        batteryWidth: Math.max(1, Math.round((a.bateria / 100) * 11)),
        ...this.csqVals(a.csq, a.dispositivo),
        resolved: a.triagem === 'Resolvido',
        openFn: () => this.navPara('atendimento', { revelaJustificativa: '', casoAtivo: a.id }),
        startFn: (e) => { e.stopPropagation(); if (a.triagem !== 'Resolvido') this.setScreen('atendimento'); },
        startLabel: a.triagem === 'Resolvido' ? 'Resolvido' : (['admin', 'operador'].includes(s.role) ? 'Iniciar atendimento' : 'Ver atendimento'),
        startBtnStyle: a.triagem === 'Resolvido'
          ? { background: '#F1F1F5', color: '#B3B5C0', border: 'none', borderRadius: 7, padding: '7px 12px', fontSize: 11.5, fontWeight: 700, cursor: 'default', whiteSpace: 'nowrap' }
          : { background: '#6F61D3', color: '#fff', border: 'none', borderRadius: 7, padding: '7px 12px', fontSize: 11.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' },
        badgeStyle: { background: bt.bg, color: bt.fg, fontSize: 11, fontWeight: 700, padding: '4px 8px', borderRadius: 6, width: 110, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
        triagemBadgeStyle: { background: tb.bg, color: tb.fg, fontSize: 11, fontWeight: 700, padding: '0', borderRadius: 20, width: 118, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', lineHeight: '21px' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
        badgeStyleCompact: { background: bt.bg, color: bt.fg, fontSize: 10, fontWeight: 700, padding: '4px 6px', borderRadius: 6, width: 110, flex: 'none', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', textAlign: 'center' },
        triagemBadgeStyleCompact: { background: tb.bg, color: tb.fg, fontSize: 10, fontWeight: 700, padding: '4px 6px', borderRadius: 20, width: 118, flex: 'none', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', textAlign: 'center' },
        triagemLabel: a.triagem === 'Resolvido' ? 'Resolvido' : a.triagem,
        expandida: s.expAlarme === a.id,
      toggleExpand: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ expAlarme: s.expAlarme === a.id ? null : a.id, openAlarmMenu: null }); },
      menuOpen: s.openAlarmMenu === a.id,
        toggleMenu: (e) => { e.stopPropagation(); this.setState({ openAlarmMenu: s.openAlarmMenu === a.id ? null : a.id }); },
        openLog: (e) => { e.stopPropagation(); this.setState({ logModal: { kind: 'alarme', id: a.id, label: a.id + ' · ' + a.tipo + ' · ' + a.usuario }, openAlarmMenu: null }); },
      selected: !!s.selectedAlarmes[a.id],
        toggleSelect: (e) => { e.stopPropagation(); this.setState({ selectedAlarmes: { ...s.selectedAlarmes, [a.id]: !s.selectedAlarmes[a.id] } }); },
        operador: a.operador || '',
      };
    });
    const triagePriority = { 'Na fila': 0, 'Aguarda operador': 0, 'Em atendimento': 1, 'Triagem LIA': 2, 'Resolvido': 3 };
    const alarmsFilaPainel = [...alarmsFila].sort((x, y) => (triagePriority[x.triagem] ?? 9) - (triagePriority[y.triagem] ?? 9)).slice(0, 5);
    const alarmsListSorted = [...alarmsFila].sort((x, y) => (y.data + y.hora).localeCompare(x.data + x.hora));
    const alarmesEmergencia = alarmsListSorted;
    const closeAlarmMenu = () => this.setState({ openAlarmMenu: null });

    const statusColors = this.deviceStatusColors;
    const devices = this.devices.map(d => ({
      ...d,
      statusStyle: { background: statusColors[d.status].bg, color: statusColors[d.status].fg, cursor: 'pointer', fontSize: 11, fontWeight: 700, padding: '0', borderRadius: 20, width: 118, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', lineHeight: '21px' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
      gestorCliente: this.gestorDe(d.grupo),
      statusOperacional: d.status,
      faseLabel: this.deviceFases[d.status] || '—',
      statusOperacionalStyle: (() => {
        const pal = this.deviceStatusColors[d.status] || { bg: '#F1F1F5', fg: '#6B6E79' };
        return { background: pal.bg, color: pal.fg, cursor: 'pointer', fontSize: 11, fontWeight: 700, padding: '0', borderRadius: 20,
          width: 118, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', lineHeight: '21px', boxSizing: 'border-box',
          maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' }; })(),
      bateriaLabel: d.bateriaPct != null ? d.bateriaPct + '%' : '—',
      tipoEquip: ({ EV04: 'Botão', EV07B: 'Relógio', EV07BX: 'Relógio', GEN3: 'Rastreador', GEN4: 'Rastreador', GENX: 'Rastreador' })[d.modelo] || 'Rastreador',
      tipoEquipStyle: (() => { const cat = ({ EV04: 'Botão', EV07B: 'Relógio', EV07BX: 'Relógio' })[d.modelo] || 'Rastreador';
        const pal = cat === 'Botão' ? { bg: '#FFF3D6', fg: '#8A5B00' } : cat === 'Relógio' ? { bg: '#EAF3FE', fg: '#1D6FB8' } : { bg: '#F2F0FC', fg: '#5949C2' };
        return { background: pal.bg, color: pal.fg, fontSize: 11, fontWeight: 700, padding: '0', lineHeight: '21px', borderRadius: 6, width: 110, boxSizing: 'border-box', display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' }; })(),
      sinalLabel: (() => { const n = (String(d.serial || '').length + d.bateriaPct) % 3;
        return d.status === 'Em uso' ? ['Sinal bom', 'Sinal médio', 'Sinal fraco'][n] : 'Sem sinal'; })(),
      sinalStyle: (() => { const n = (String(d.serial || '').length + d.bateriaPct) % 3;
        const cor = d.status !== 'Em uso' ? '#B7B9C4' : ['#0AA83B', '#B15E00', '#D6431B'][n];
        return { fontSize: 10, fontWeight: 700, color: cor, whiteSpace: 'nowrap' }; })(),
      bateriaTextoStyle: { font: "700 10px 'Vin Mono',monospace", color: d.bateriaPct <= 20 ? '#D6431B' : d.bateriaPct <= 40 ? '#B15E00' : '#6B6E79' },
      atividadeLabel: (() => {
        const dias = this.diasSemUsoPorDispositivo[d.id];
        if (d.status === 'Em uso') {
          if (d.usuario === 'Disponível') return 'alocado, sem usuário vinculado';
          return dias ? 'sem transmitir há ' + dias + (dias === 1 ? ' dia' : ' dias') : 'transmitindo agora';
        }
        if (dias) return 'sem uso há ' + dias + (dias === 1 ? ' dia' : ' dias');
        return 'nunca entrou em uso';
      })(),
      detailLines: [d.emTransito ? 'Em trânsito · ' + d.emTransito : null, this.paradoLabel(d)].concat(d.marcadores || []).filter(Boolean),
      hasDetailLines: !!d.emTransito || !!this.paradoLabel(d) || (d.marcadores || []).length > 0,
      selected: !!s.selectedDevices[d.id],
      toggleSelect: (e) => { e.stopPropagation(); this.setState({ selectedDevices: { ...s.selectedDevices, [d.id]: !s.selectedDevices[d.id] } }); },
      openStatusPicker: (e) => { e.stopPropagation(); this.setState({ showStatusPicker: true, statusPickerFor: d.id, statusPickerKind: 'dispositivo', statusChanged: null, openDeviceMenu: null }); },
      openFicha: (e) => { e.stopPropagation(); this.navPara('dispositivoFicha', { fichaDevice: d.id, openDeviceMenu: null }); },
      openComandos: () => this.setState({ selectedDevices: { ...s.selectedDevices, [d.id]: true } }),
      expanded: s.expandedDevice === d.id,
      toggleExpand: () => this.setState({ expandedDevice: s.expandedDevice === d.id ? null : d.id, openDeviceMenu: null }),
      menuOpen: s.openDeviceMenu === d.id,
      toggleMenu: (e) => { e.stopPropagation(); this.setState({ openDeviceMenu: s.openDeviceMenu === d.id ? null : d.id }); },
      isFamiliar: d.groupType === 'familiar',
      isEmpresa: d.groupType === 'empresa',
      hasBattery: d.bateriaPct != null,
      batteryColor: d.bateriaPct == null ? '#C9CBD4' : d.bateriaPct <= 20 ? '#D6431B' : d.bateriaPct <= 50 ? '#B15E00' : '#0AA83B',
      batteryWidth: d.bateriaPct == null ? 1 : Math.max(1, Math.round((d.bateriaPct / 100) * 11)),
      idLabel: this.imeiModels.includes(d.modelo) ? 'IMEI' : 'ESN',
    })).filter(noEscopo)
      .filter(d => d.groupType !== 'estoque' || ['admin', 'operador', 'suporte'].includes(s.role))
      .filter(d => searchMatch(s.search.dispositivos, [d.id, d.modelo, d.usuario, d.grupo, d.status, d.statusOperacional, d.cadastradoPor, d.sinalLabel, d.atividadeLabel, this.gestorDe(d.grupo), d.bateriaPct, d.serial, d.idLabel, d.linha, d.supervisor, d.supervisao, d.corredor, d.centroCusto, (d.marcadores || []).join(' '), d.emTransito, d.operadora, d.ssid, d.responsavel]));
    const devicesSorted = applySort('dispositivos', devices);
    const fichaRaw = this.devices.find(d => d.id === s.fichaDevice) || this.devices[0];
    const fichaStatusColor = this.deviceStatusColors[fichaRaw.status];
    const ficha = {
      ...fichaRaw,
      idLabel: this.imeiModels.includes(fichaRaw.modelo) ? 'IMEI' : 'ESN',
      statusStyle: { background: fichaStatusColor.bg, color: fichaStatusColor.fg, cursor: 'pointer', fontSize: 12, fontWeight: 700, padding: '5px 12px', borderRadius: 20, display: 'inline-block', whiteSpace: 'nowrap' },
      detailLines: [fichaRaw.emTransito ? 'Em trânsito · ' + fichaRaw.emTransito : null, this.paradoLabel(fichaRaw)].concat(fichaRaw.marcadores || []).filter(Boolean),
      hasDetailLines: !!fichaRaw.emTransito || !!this.paradoLabel(fichaRaw) || (fichaRaw.marcadores || []).length > 0,
      isEmpresa: fichaRaw.groupType === 'empresa',
      isCelular: !!fichaRaw.operadora,
      modelSlotId: 'modelo-' + (this.modelImageIds[fichaRaw.modelo] || 'generico'),
      openStatusPicker: () => this.setState({ showStatusPicker: true, statusPickerFor: fichaRaw.id, statusPickerKind: 'dispositivo', statusChanged: null }),
    };
    const opTabStyles = {};
    const setOpTab = {};
    ['operadores', 'escala'].forEach(k => {
      opTabStyles[k] = { ...this.tabBase, ...(s.opTab === k ? this.tabActive : {}) };
      setOpTab[k] = () => this.setState({ opTab: k });
    });
    const uRaw = this.todosUsuarios().find(u => u.id === s.fichaUser) || this.users[0];
    const uf = this.userFichas[uRaw.id] || null;
    const tc = this.tipoColors[uRaw.tipo] || this.tipoColors['Usuário'];
    const ufDev = this.devices.find(d => d.id === uRaw.dispositivo) || null;
    const uAlarmes = (this.alarmsData || []).filter(a => a.usuario === uRaw.nome).slice(0, 4).map(a => ({
      ...a,
      tipoStyle: { background: this.tipoBadge[a.tipo].bg, color: this.tipoBadge[a.tipo].fg, fontSize: 10, fontWeight: 700,
        padding: '2px 7px', borderRadius: 5, whiteSpace: 'nowrap', width: 84, display: 'inline-block', textAlign: 'center', flex: 'none' },
      openFn: () => this.navPara('atendimento', { revelaJustificativa: '', casoAtivo: a.id }),
    }));
    const uFin = this.situacaoFinanceira(uRaw.grupo);
    const uContrato = (this.groups.find(g => g.nome === uRaw.grupo) || {}).contrato || '—';
    const uAtivacao = this.ativacoes.find(a => a.usuario === uRaw.nome || a.responsavel === uRaw.nome) || null;
    const uAtivacaoEtapa = uAtivacao ? (this.ativacaoEtapas.find(e => e.k === uAtivacao.etapa) || {}).l : null;
    const uTomFin = { ok: { bg: '#F1F1F5', fg: '#6B6E79' }, aviso: { bg: '#FFF3D6', fg: '#B15E00' }, critico: { bg: '#FDE9E4', fg: '#D6431B' } }[uFin.tom];
    const uParado = this.paradoLabel(ufDev);
    const uFicha = {
      cpf: 'a preencher', desde: '—', endereco: 'a preencher', vinculo: uRaw.tipo || '—',
      telefone: 'a preencher', email: 'a preencher', acesso: 'aguardando ativação',
      ...uRaw, ...(uf || {}),
      contratoLabel: uContrato,
      finLabel: uFin.label,
      finDetalhe: uFin.detalhe || 'sem pendência',
      finStyle: { background: uTomFin.bg, color: uTomFin.fg, fontSize: 12, fontWeight: 700, padding: '5px 12px', borderRadius: 20, display: 'inline-block', whiteSpace: 'nowrap' },
      ativacaoEtapa: uAtivacaoEtapa || 'Concluída',
      ativacaoStyle: { background: uAtivacaoEtapa && uAtivacao.etapa !== 'ativo' ? '#F2F0FC' : '#E8FBEA', color: uAtivacaoEtapa && uAtivacao.etapa !== 'ativo' ? '#5949C2' : '#0AA83B',
        fontSize: 12, fontWeight: 700, padding: '5px 12px', borderRadius: 20, display: 'inline-block', whiteSpace: 'nowrap' },
      ativacaoDetalhe: uAtivacao ? uAtivacao.id + ' · ficha ' + uAtivacao.fichaSecoes + '/10' : 'serviço em operação',
      usoLabel: uParado || 'Uso regular',
      usoStyle: { background: uParado ? '#FFF3D6' : '#E8FBEA', color: uParado ? '#B15E00' : '#0AA83B',
        fontSize: 12, fontWeight: 700, padding: '5px 12px', borderRadius: 20, display: 'inline-block', whiteSpace: 'nowrap' },
      irAtivacao: () => this.setState({ screen: 'ativacao', ativacaoAberta: uAtivacao ? uAtivacao.id : null }),
      temFicha: !!uf,
      monitorado: !!(uf && uf.monitorado),
      permissoes: (uf && uf.permissoes) || [],
      subtitulo: uRaw.id + ' · ' + uRaw.grupo + (uf && uf.contrato ? ' · contrato ' + uf.contrato : ''),
      nascimentoLabel: uf && uf.nascimento ? uf.nascimento + ' · ' + uf.idade : '—',
      dispCodigo: ufDev ? ufDev.id + ' · ' + ufDev.modelo : '—',
      dispBateria: ufDev && ufDev.bateriaPct != null ? ufDev.bateriaPct + '%' : 'sem leitura',
      dispLinha: ufDev ? ufDev.linha : '—',
      dispStatusStyle: ufDev ? { background: this.deviceStatusColors[ufDev.status].bg, color: this.deviceStatusColors[ufDev.status].fg,
        fontSize: 11.5, fontWeight: 700, padding: '4px 10px', borderRadius: 20, display: 'inline-block', whiteSpace: 'nowrap' } : {},
      local: ufDev && !['Perdido', 'Baixado', 'Em manutenção externa'].includes(ufDev.status)
        ? { lat: '-19,93214', lng: '-43,93781', alt: '862 m', quando: '22/04/25 · 14:38', temPosicao: true, mapQuery: '-19.93214,-43.93781' }
        : { lat: '—', lng: '—', alt: '—', quando: 'Sem posição recente', temPosicao: false, mapQuery: 'Belo+Horizonte,MG' },
      tipoStyle: { background: tc.bg, color: tc.fg, fontSize: 12, fontWeight: 700, padding: '5px 12px', borderRadius: 20, display: 'inline-block', whiteSpace: 'nowrap' },
      temDispositivo: uRaw.dispositivo !== '—',
      statusDispositivo: ufDev ? ufDev.status : '—',
      modeloDispositivo: ufDev ? ufDev.modelo : '—',
      bateriaDispositivo: ufDev && ufDev.bateriaPct != null ? ufDev.bateriaPct + '%' : 'sem leitura',
      abrirDispositivo: () => this.navPara('dispositivoFicha', { fichaDevice: uRaw.dispositivo }),
      abrirLog: () => this.setState({ logModal: { kind: 'usuario', id: uRaw.id, label: uRaw.id + ' · ' + uRaw.nome } }),
      condicoes: (uf && uf.condicoes) || [], medicacoes: (uf && uf.medicacoes) || [], alergias: (uf && uf.alergias) || [],
      medicos: (uf && uf.medicos) || [],
      contatos: ((uf && uf.contatos) || []).map(c => ({
        ...c,
        temResidencial: c.residencial !== '—',
        temEmail: c.email !== '—',
        chaveLabel: c.chave ? 'Tem chave' : '',
        abrirChat: (e) => { e.stopPropagation(); this.navPara('mensagens'); },
        abrirEmail: (e) => { e.stopPropagation(); this.setState({ contatoAcao: 'E-mail para ' + c.nome + ' aberto no cliente de e-mail' }); },
        ligarCelular: (e) => { e.stopPropagation(); this.setState({ contatoAcao: 'Chamando ' + c.nome + ' · ' + c.celular }); },
        ligarResidencial: (e) => { e.stopPropagation(); this.setState({ contatoAcao: 'Chamando ' + c.nome + ' · ' + c.residencial }); },
      })), poi: (uf && uf.poi) || [],
      plano: ((uf && uf.plano) || []).map((p, i) => ({ texto: p, ordem: i + 1 })),
    };
    const uSemAlarmes = uAlarmes.length === 0;
    const liaInterno = ['admin', 'operador', 'suporte', 'comercial', 'posvenda'].includes(s.role);
    const liaNovas = s.liaNovas || [];
    const liaThreads = (() => {
      const base = liaInterno ? this.liaThreadsInternas : this.liaThreadsCliente;
      const idsNovas = new Set(liaNovas.map(t => t.id));
      return liaNovas.concat(base.filter(t => !idsNovas.has(t.id)));
    })();
    const liaAtivaId = s.liaThread || liaThreads[0].id;
    const liaAtiva = liaThreads.find(t => t.id === liaAtivaId) || liaThreads[0];
    const liaAtalhos = (liaAtiva.atalhos || []).map(at => ({
      ...at,
      isArtigo: at.tipo === 'artigo',
      style: { display: 'inline-flex', alignItems: 'center', gap: 6, background: at.tipo === 'artigo' ? '#F2F0FC' : '#EAF3FE',
        color: at.tipo === 'artigo' ? '#5949C2' : '#1D6FB8', border: 'none', borderRadius: 8, padding: '7px 11px',
        fontSize: 11.5, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left' },
      irFn: () => at.destino ? this.setState({ screen: at.destino, showLia: false }) : this.setState({ compartilharFeito: 'Artigo aberto na base de conhecimento' }),
    }));
    const liaTemAtalhos = liaAtalhos.length > 0;
    const liaQuem = liaAtiva.quem || (liaAtiva.estado === 'lia' ? 'LIA' : 'Suporte LifeLink');
    const estadoLabel = { lia: 'LIA', humano: 'Com o suporte', chamado: 'Chamado aberto', resolvido: 'Resolvido' };
    const estadoCor = { lia: { bg: '#F2F0FC', fg: '#5949C2' }, humano: { bg: '#FFF3D6', fg: '#B15E00' }, chamado: { bg: '#EAF3FE', fg: '#1D6FB8' }, resolvido: { bg: '#E8FBEA', fg: '#0AA83B' } };
    const liaLista = liaThreads.map(t => ({
      ...t,
      ativa: t.id === liaAtiva.id,
      estadoLabel: estadoLabel[t.estado],
      estadoStyle: { background: estadoCor[t.estado].bg, color: estadoCor[t.estado].fg, fontSize: 9.5, fontWeight: 700, padding: '2px 7px', borderRadius: 4, whiteSpace: 'nowrap', flex: 'none', width: 88, display: 'inline-block', textAlign: 'center' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
      linhaStyle: { padding: '10px 14px', borderBottom: '1px solid #F3F4F9', cursor: 'pointer', background: t.id === liaAtiva.id ? '#F6F5FD' : (t.naoLidas > 0 && !(s.liaLidas || {})[t.id] ? '#FBFAFF' : '#fff') },
      temNaoLidas: t.naoLidas > 0 && !(s.liaLidas || {})[t.id],
      abrirFn: () => this.setState({ liaThread: t.id, liaVista: 'conversa', liaLidas: { ...(s.liaLidas || {}), [t.id]: true } }),
    }));
    const liaVista = s.liaVista || 'conversa';
    const liaNaLista = liaVista === 'lista';
    const liaComHumano = liaAtiva.estado === 'humano';
    const liaAbaAtual = s.liaAba || 'inicio';
    const liaCabecalhoTitulo = liaAbaAtual === 'inicio' ? 'LIA'
      : liaAbaAtual === 'ajuda' ? ((s.ajudaTopico && (this.ajudaTopicos.find(t => t.key === s.ajudaTopico) || {}).nome) || 'Ajuda')
      : liaAbaAtual === 'novidades' ? 'Novidades'
      : (liaNaLista ? 'Conversas' : liaAtiva.titulo);
    const liaCabecalhoSub = liaAbaAtual === 'inicio' ? (liaInterno ? 'Assistente da plataforma' : 'Suporte LifeLink')
      : liaAbaAtual === 'ajuda' ? (s.ajudaTopico ? 'Base de conhecimento' : (this.ajudaTopicos.length + ' tópicos'))
      : liaAbaAtual === 'novidades' ? 'Versões, melhorias e avisos'
      : (liaNaLista ? (liaThreads.length + ' conversa(s)') : liaQuem);
    const mkAtalho = (at) => ({
      ...at, isArtigo: at.tipo === 'artigo', label: at.label,
      style: { background: '#fff', border: '1px solid ' + (at.tipo === 'artigo' ? '#E7E8F0' : '#D6CFF5'), borderRadius: 9,
        padding: '8px 10px', fontSize: 11, color: at.tipo === 'artigo' ? '#4B4D57' : '#5949C2', cursor: 'pointer',
        fontFamily: 'inherit', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 7, width: '100%' },
      irFn: () => at.destino ? this.setState({ screen: at.destino, showLia: false }) : this.setState({ compartilharFeito: 'Artigo aberto na base de conhecimento' }),
    });
    const liaConversa = liaAtiva.msgs.map(m => {
      const meu = m.de === 'eu';
      const sistema = m.de === 'sistema';
      const msgAtalhos = (m.atalhos || []).map(mkAtalho);
      return {
        ...m,
        atalhos: msgAtalhos,
        ehAudio: !!m.audio,
        transcricaoAberta: s.audioAberto === m.audioId,
        transcricaoLabel: s.audioAberto === m.audioId ? 'Ocultar transcrição' : 'Ver transcrição e resumo',
        toggleTranscricao: () => this.setState({ audioAberto: s.audioAberto === m.audioId ? null : m.audioId }),
        temAtalhos: msgAtalhos.length > 0,
        ehSistema: sistema,
        ehHumano: m.de === 'humano',
        autorLabel: m.de === 'humano' ? m.autor : 'LIA',
        mostraAutor: !meu && !sistema,
        bolhaStyle: sistema
          ? { background: '#FAFAFB', border: '1px solid #EFF0F6', color: '#9FA1AC', borderRadius: 8, padding: '7px 11px', fontSize: 10.5, lineHeight: 1.45, textAlign: 'center', margin: '0 auto', maxWidth: '92%' }
          : meu
            ? { background: '#6F61D3', color: '#fff', borderRadius: '12px 12px 4px 12px', padding: '10px 13px', fontSize: 12.5, lineHeight: 1.55, whiteSpace: 'pre-line', maxWidth: '84%', marginLeft: 'auto', textWrap: 'pretty' }
            : { background: m.de === 'humano' ? '#FFF8E8' : '#F2F0FC', color: '#241E3D', borderRadius: '12px 12px 12px 4px', padding: '10px 13px', fontSize: 12.5, lineHeight: 1.55, whiteSpace: 'pre-line', maxWidth: '84%', textWrap: 'pretty' },
        autorStyle: { fontSize: 9.5, fontWeight: 700, color: m.de === 'humano' ? '#B15E00' : '#5949C2', marginBottom: 3 },
        linhaStyle: { display: 'flex', flexDirection: 'column', marginBottom: 10, alignItems: sistema ? 'center' : meu ? 'flex-end' : 'flex-start' },
      };
    });
    const liaSugestoes = (liaInterno ? this.liaSugestoesInterna : this.liaSugestoesCliente).map(t => ({
      texto: t,
      style: { background: '#fff', border: '1px solid #E7E8F0', borderRadius: 20, padding: '6px 12px', fontSize: 11, color: '#4B4D57', cursor: 'pointer', whiteSpace: 'nowrap', fontFamily: 'inherit' },
      usarFn: () => this.setState({ liaDraft: t }),
    }));
    const fmQ = q(s.fmBusca);
    const fmSelecionadas = Object.keys(s.fmCondicoes).filter(k => s.fmCondicoes[k]);
    const fmGrupos = this.condicoesCatalogo.map(g => ({
      nome: g.grupo,
      itens: g.itens.filter(it => !fmQ || q(it).includes(fmQ)).map(it => {
        const on = !!s.fmCondicoes[it];
        return {
          label: it, marcada: on,
          boxStyle: { width: 15, height: 15, borderRadius: 4, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
            border: on ? '1px solid #6F61D3' : '1px solid #D7D9E3', background: on ? '#6F61D3' : '#fff', color: '#fff', fontSize: 9, fontWeight: 700 },
          labelStyle: { fontSize: 12, lineHeight: 1.35, color: on ? '#24262B' : '#6B6E79', textWrap: 'pretty' },
          toggleFn: () => this.setState({ fmCondicoes: { ...s.fmCondicoes, [it]: !on } }),
        };
      }),
    })).filter(g => g.itens.length > 0);
    const fmAlergias = this.alergiasCatalogo.map(a => {
      const on = !!s.fmAlergias[a];
      return {
        label: a, marcada: on,
        chipStyle: { background: on ? '#FDE9E4' : '#F6F7FB', color: on ? '#D6431B' : '#9FA1AC', border: on ? '1px solid #F5C9BE' : '1px solid #EFF0F6',
          fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 20, cursor: 'pointer', whiteSpace: 'nowrap' },
        toggleFn: () => this.setState({ fmAlergias: { ...s.fmAlergias, [a]: !on } }),
      };
    });
    const fmResumo = fmSelecionadas.length === 0 ? 'Nenhuma condição marcada'
      : fmSelecionadas.length === 1 ? '1 condição marcada' : fmSelecionadas.length + ' condições marcadas';
    const fmVazio = fmGrupos.length === 0;

    const uOutros = this.users.filter(u => u.grupo === uRaw.grupo && u.id !== uRaw.id).map(u => {
      const c = this.tipoColors[u.tipo] || this.tipoColors['Usuário'];
      return { ...u, tipoStyle: { background: c.bg, color: c.fg, fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 5, whiteSpace: 'nowrap', width: 84, display: 'inline-block', textAlign: 'center', flex: 'none' },
        abrirFn: () => this.setState({ fichaUser: u.id }) };
    });
    const uSemOutros = uOutros.length === 0;

    const anoSel = s.escalaAno, mesSel = s.escalaMesNum;
    const chaveMes = anoSel + '-' + mesSel;
    const feriadosMes = this.escalaFeriados[chaveMes] || {};
    const diasNoMes = new Date(anoSel, mesSel, 0).getDate();
    const primeiroDiaSemana = new Date(anoSel, mesSel - 1, 1).getDay();
    const chavesPessoas = Object.keys(this.escalaPessoas);
    const algumSel = chavesPessoas.some(k => s.escalaSel[k]);
    const buscaEscala = q(s.search.escala);
    const casaBusca = (k) => !buscaEscala || q(this.escalaPessoas[k].nome).includes(buscaEscala)
      || q((this.escalaPessoas[k].papel || '')).includes(buscaEscala);
    const visivel = (k) => (!algumSel || !!s.escalaSel[k]) && casaBusca(k);

    const emFerias = (chave, dia) => this.escalaFerias.find(f => {
      if (f.pessoa !== chave) return false;
      const [ay, am, ad] = f.de.split('-').map(Number);
      const [by, bm, bd] = f.ate.split('-').map(Number);
      const alvo = anoSel * 10000 + mesSel * 100 + dia;
      return alvo >= ay * 10000 + am * 100 + ad && alvo <= by * 10000 + bm * 100 + bd;
    });

    const pillStyle = (chave, ativo, reserva) => {
      const p = this.escalaPessoas[chave];
      return { background: ativo ? p.bg : '#F6F7FB', color: ativo ? p.fg : '#C9CBD4', fontSize: 9.5, fontWeight: 700,
        padding: '2px 5px', borderRadius: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'block',
        border: reserva ? '1px dashed ' + (ativo ? p.fg : '#C9CBD4') : '1px solid transparent' };
    };

    const celulaVazia = () => ({ vazio: true, dia: '', turnos: [], feriado: '', diaStyle: { background: 'transparent', border: '1px dashed #E7E8F0', borderRadius: 9, padding: '8px 9px', minHeight: 104, minWidth: 0 } });

    const abrevMes = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
    const perEsc = (s.periodo || {}).escala || {};
    const temIntervalo = !!(perEsc.de && perEsc.ate);
    const inicioGrade = temIntervalo
      ? new Date(Math.floor(perEsc.de / 10000), (Math.floor(perEsc.de / 100) % 100) - 1, perEsc.de % 100)
      : new Date(anoSel, mesSel - 1, 1);
    const fimGrade = temIntervalo
      ? new Date(Math.floor(perEsc.ate / 10000), (Math.floor(perEsc.ate / 100) % 100) - 1, perEsc.ate % 100)
      : new Date(anoSel, mesSel - 1, diasNoMes);
    const totalDias = Math.round((fimGrade - inicioGrade) / 86400000) + 1;

    const escalaSemanas = [];
    let semana = [];
    for (let i = 0; i < inicioGrade.getDay(); i++) semana.push(celulaVazia());
    for (let passo = 0; passo < totalDias; passo++) {
      const dt = new Date(inicioGrade.getFullYear(), inicioGrade.getMonth(), inicioGrade.getDate() + passo);
      const d = dt.getDate();
      const mesDoDia = dt.getMonth() + 1;
      const anoDoDia = dt.getFullYear();
      const base = this.escalaPadrao[(Math.round((dt - new Date(dt.getFullYear(), 0, 1)) / 86400000)) % 2];
      const feriado = (this.escalaFeriados[anoDoDia + '-' + mesDoDia] || {})[d] || '';
      const turnos = [];
      [['diurno', base[0]], ['noturno', base[1]]].forEach(([t, original]) => {
        const postos = this.escalaPostos[t];
        for (let n = 0; n < postos; n++) {
          const ferias = emFerias(original, d);
          const chave = ferias ? ferias.reservista : original;
          const ativo = visivel(chave);
          const p = this.escalaPessoas[chave];
          const turnoKey = d + '-' + t + '-' + n;
          const pend = (s.trocasPendentes || {})[turnoKey];
          turnos.push({ hora: this.escalaTurnos[t], nome: pend ? pend.paraNome.split(' ')[0] : p.nome.split(' ')[0],
            nomeCompleto: p.nome + (ferias ? ' (reserva)' : '') + (pend ? ' · troca aguardando aceite de ' + pend.paraNome : ''),
            pendente: !!pend,
            abrirTroca: () => this.setState({ trocaTurno: { key: turnoKey, dia: String(d).padStart(2, '0'), turno: t,
              horaLabel: this.escalaTurnos[t], deChave: chave, deNome: p.nome }, trocaPara: '', trocaEtapa: 1, trocaAutorizada: false }),
            pillStyle: pillStyle(chave, ativo, !!ferias),
            horaStyle: { fontSize: 9, fontWeight: 700, color: ativo ? '#9FA1AC' : '#D7D9E3', whiteSpace: 'nowrap', letterSpacing: '.03em' } });
        }
      });
      semana.push({
        vazio: false, dia: String(d).padStart(2, '0'), turnos, feriado,
        mesLabel: abrevMes[mesDoDia - 1],
        mesLabelStyle: { fontSize: 9, fontWeight: 700, color: '#C4C6CF', letterSpacing: '.04em', flex: 'none' },
        diaStyle: { background: feriado ? '#FFFCF2' : '#fff', border: feriado ? '1.5px solid #E8C36A' : '1px solid #E7E8F0', borderRadius: 9,
          padding: '8px 9px', minHeight: 104, minWidth: 0, display: 'flex', flexDirection: 'column' },
      });
      if (semana.length === 7) { escalaSemanas.push({ dias: semana }); semana = []; }
    }
    if (semana.length) { while (semana.length < 7) semana.push(celulaVazia()); escalaSemanas.push({ dias: semana }); }

    const escalaOpcoes = chavesPessoas.map(k => {
      const marcado = !!s.escalaSel[k];
      return { nome: this.escalaPessoas[k].nome, marcado,
        toggleFn: () => this.setState({ escalaSel: { ...s.escalaSel, [k]: !marcado } }),
        boxStyle: { width: 15, height: 15, borderRadius: 4, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 700,
          border: marcado ? '1px solid #6F61D3' : '1px solid #D7D9E3', background: marcado ? '#6F61D3' : '#fff', color: '#fff' },
        dot: { width: 9, height: 9, borderRadius: 3, background: this.escalaPessoas[k].bg, border: '1px solid ' + this.escalaPessoas[k].fg, flex: 'none' } };
    });
    const escalaFiltroLabel = !algumSel ? 'Todos' : chavesPessoas.filter(k => s.escalaSel[k]).length + ' selecionados';

    const escalaLegenda = chavesPessoas.filter(visivel).map(k => ({
      nome: this.escalaPessoas[k].nome,
      dot: { width: 10, height: 10, borderRadius: 3, background: this.escalaPessoas[k].bg, border: '1px solid ' + this.escalaPessoas[k].fg, flex: 'none' },
    }));

    const escalaSecoes = [
      { key: 'plantao', label: '+ Novo plantão', desc: 'Aumenta quantas pessoas cobrem um turno (de 1 para 2, reforço duplo).' },
      { key: 'escalar', label: '+ Escalar operadora', desc: 'Associa uma pessoa a um turno específico, com data de início e fim.' },
      { key: 'ferias', label: '+ Férias e reservista', desc: 'Define o período de férias e quem cobre os plantões nesse intervalo.' },
      { key: 'gerenciar', label: '+ Gerenciar', desc: 'Reforços e associações cadastrados. Remova o que não fizer mais sentido.' },
    ].map(sec => ({ ...sec, aberta: s.escalaSecao === sec.key,
      isPlantao: sec.key === 'plantao', isEscalar: sec.key === 'escalar',
      isFerias: sec.key === 'ferias', isGerenciar: sec.key === 'gerenciar',
      toggleFn: () => this.setState({ escalaSecao: s.escalaSecao === sec.key ? null : sec.key }),
      headStyle: { background: s.escalaSecao === sec.key ? '#F6F7FB' : '#fff', border: 'none', borderRadius: 8, padding: '10px 12px',
        fontSize: 12.5, fontWeight: 700, color: '#4B4D57', cursor: 'pointer', textAlign: 'left', width: '100%', fontFamily: 'inherit' } }));

    const escalaAssocs = this.escalaAssociacoes.map(a => ({ ...a, nomePessoa: this.escalaPessoas[a.pessoa].nome }));
    const escalaFeriasList = this.escalaFerias.map(f => ({
      nomePessoa: this.escalaPessoas[f.pessoa].nome, nomeReserva: this.escalaPessoas[f.reservista].nome,
      periodo: f.de.split('-').reverse().join('/') + ' até ' + f.ate.split('-').reverse().join('/'),
    }));
    const escalaOperadorasOpcoes = chavesPessoas.map(k => ({ chave: k, nome: this.escalaPessoas[k].nome }));

    const exec = this.checklistExecucoes[fichaRaw.id] || null;
    const marcadosExtra = s.checkMarcados[fichaRaw.id] || {};
    const checklistGrupos = [];
    this.checklistItens.forEach((it, i) => {
      const base = exec ? i < exec.feitos : false;
      const feito = marcadosExtra[i] !== undefined ? marcadosExtra[i] : base;
      let g = checklistGrupos.find(x => x.nome === it.grupo);
      if (!g) { g = { nome: it.grupo, itens: [] }; checklistGrupos.push(g); }
      g.itens.push({
        label: it.label, feito,
        idx: i,
        toggleFn: () => this.setState({ checkMarcados: { ...s.checkMarcados, [fichaRaw.id]: { ...marcadosExtra, [i]: !feito } } }),
        boxStyle: { width: 16, height: 16, borderRadius: 4, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
          border: feito ? '1px solid #0AA83B' : '1px solid #D7D9E3', background: feito ? '#0AA83B' : '#fff', color: '#fff', fontSize: 10, fontWeight: 700 },
        labelStyle: { fontSize: 12.5, lineHeight: 1.4, color: feito ? '#4B4D57' : '#9FA1AC', textWrap: 'pretty' },
      });
    });
    const checkFeitos = checklistGrupos.reduce((n, g) => n + g.itens.filter(i => i.feito).length, 0);
    const checkTotal = this.checklistItens.length;
    const checkCompleto = checkFeitos === checkTotal;
    const checklistResumo = checkFeitos + ' de ' + checkTotal + ' itens';
    const checklistStatusStyle = { background: checkCompleto ? '#E8FBEA' : '#FFF3D6', color: checkCompleto ? '#0AA83B' : '#B15E00', fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 20, whiteSpace: 'nowrap' };
    const checklistBarStyle = { height: 6, borderRadius: 3, background: '#EFF0F6', overflow: 'hidden' };
    const checklistFillStyle = { height: '100%', width: Math.round((checkFeitos / checkTotal) * 100) + '%', background: checkCompleto ? '#0AA83B' : '#6F61D3' };
    const checklistExec = exec || { tecnico: '—', inicio: '—', concluido: null, obs: 'Checklist ainda não iniciado para este dispositivo.' };
    const checklistConcluidoLabel = exec && exec.concluido ? 'Concluído em ' + exec.concluido : 'Em andamento';

    const genericLog = (d) => {
      const out = [];
      out.push({ data: '18/04/25', hora: '09:12', autor: 'Bruno Salles', perfil: 'Suporte técnico', acao: 'Status alterado para ' + d.status, tipo: 'status' });
      (d.marcadores || []).forEach(mk => out.push({ data: '18/04/25', hora: '09:14', autor: 'Bruno Salles', perfil: 'Suporte técnico', acao: 'Marcador "' + mk + '" adicionado', tipo: 'marcador' }));
      if (d.emTransito) out.push({ data: '21/04/25', hora: '08:30', autor: 'Camila Duarte', perfil: 'Operações', acao: 'Incluído na mobilização ' + d.emTransito, tipo: 'mobilizacao' });
      if (d.usuario && d.usuario !== 'Disponível') out.push({ data: '12/02/25', hora: '10:22', autor: 'Marina Prado', perfil: 'Suporte técnico', acao: 'Alocado ao usuário ' + d.usuario + ' · ' + d.grupo, tipo: 'alocacao' });
      if (d.ssid) out.push({ data: '10/02/25', hora: '15:48', autor: 'Marina Prado', perfil: 'Suporte técnico', acao: 'SIM card ' + d.ssid + ' associado', tipo: 'config' });
      out.push({ data: '05/02/25', hora: '14:05', autor: 'Bruno Salles', perfil: 'Suporte técnico', acao: 'Checklist de testes concluído — 12 de 12 itens', tipo: 'teste' });
      out.push({ data: '04/02/25', hora: '09:30', autor: 'Bruno Salles', perfil: 'Suporte técnico', acao: 'Dispositivo cadastrado', tipo: 'cadastro' });
      return out;
    };
    const semComunicacao = ['Perdido', 'Baixado', 'Em manutenção externa', 'Em estoque', 'Em cadastro', 'Recebido do fornecedor'].includes(fichaRaw.status);
    const bat = fichaRaw.bateriaPct;
    const chip = (txt, tone) => ({
      valor: txt,
      style: { fontSize: 11.5, fontWeight: 700, padding: '4px 8px', borderRadius: 20, width: 118, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap',
        background: tone === 'ok' ? '#E8FBEA' : tone === 'warn' ? '#FFF3D6' : tone === 'bad' ? '#FDE9E4' : '#F1F1F5',
        color: tone === 'ok' ? '#0AA83B' : tone === 'warn' ? '#B15E00' : tone === 'bad' ? '#D6431B' : '#6B6E79' },
    });
    const reportPeriodos = [
      { key: 'mes', label: 'Este mês' }, { key: 'ant', label: 'Mês anterior' }, { key: 'tri', label: 'Últimos 90 dias' }, { key: 'custom', label: 'Período específico' },
    ];
    const reportsCat = this.reportCatalogo.map(r => ({
      ...r,
      formatosLabel: r.formatos.join(' · '),
      temKml: r.formatos.indexOf('KML') >= 0,
      abrirFn: () => this.setState({ reportAberto: r.id, reportFormato: r.formatos[0], reportPeriodo: 'mes', reportGerado: false }),
    }));
    const reportAberto = (() => {
      const r = this.reportCatalogo.find(x => x.id === s.reportAberto);
      if (!r) return null;
      return {
        ...r,
        formatoOpcoes: r.formatos.map(f => ({ label: f,
          style: { ...this.tabBase, ...(f === s.reportFormato ? this.tabActive : {}), padding: '6px 13px', fontSize: 11.5, minWidth: 0 },
          pickFn: () => this.setState({ reportFormato: f, reportGerado: false }) })),
        periodoOpcoes: reportPeriodos.map(p => ({ ...p,
          style: { ...this.tabBase, ...(p.key === s.reportPeriodo ? this.tabActive : {}), padding: '6px 13px', fontSize: 11.5, minWidth: 0 },
          pickFn: () => this.setState({ reportPeriodo: p.key, reportGerado: false }) })),
        formatoAtual: s.reportFormato,
        periodoLabel: (reportPeriodos.find(p => p.key === s.reportPeriodo) || reportPeriodos[0]).label,
        gerado: s.reportGerado,
        periodoCustom: s.reportPeriodo === 'custom',
        gerarFn: () => this.setState({ reportGerado: true }),
      };
    })();

    const metricDefs = {
      bateria: { titulo: 'Bateria', unidade: '%', cor: '#0AA83B', min: 0, max: 100 },
      sinal: { titulo: 'Sinal', unidade: ' dBm', cor: '#1D6FB8', min: -120, max: -50 },
      conexao: { titulo: 'Conexão', unidade: '', cor: '#5949C2', min: 0, max: 1 },
    };
    const metricPeriodos = [
      { key: '24h', label: '24 horas', pontos: 24, passo: 'h' },
      { key: '7d', label: '7 dias', pontos: 28, passo: 'd' },
      { key: '30d', label: '30 dias', pontos: 30, passo: 'd' },
    ];
    const serieDe = (kind, n, seed) => {
      const out = [];
      let v = kind === 'bateria' ? (bat == null ? 0 : bat) + 18 : kind === 'sinal' ? -71 : 1;
      for (let i = 0; i < n; i++) {
        const r = Math.sin((i + seed) * 1.7) * 0.5 + Math.cos((i + seed) * 0.9) * 0.5;
        if (kind === 'bateria') { v = Math.max(4, Math.min(100, v - 1.6 + r * 2.2)); if (i > 0 && i % 11 === 0) v = Math.min(100, v + 42); }
        else if (kind === 'sinal') v = Math.max(-118, Math.min(-52, -71 + r * 16 - (semComunicacao && i > n * 0.6 ? 34 : 0)));
        else v = semComunicacao && i > n * 0.6 ? 0 : (r < -0.86 ? 0 : 1);
        out.push(v);
      }
      return out;
    };
    const metricModal = (() => {
      const kind = s.metricModal;
      if (!kind) return null;
      const def = metricDefs[kind];
      const per = metricPeriodos.find(p => p.key === s.metricPeriodo) || metricPeriodos[0];
      const vals = serieDe(kind, per.pontos, kind === 'bateria' ? 3 : kind === 'sinal' ? 7 : 11);
      const W = 452, H = 132;
      const norm = (v) => (v - def.min) / (def.max - def.min);
      const pts = vals.map((v, i) => ({ x: (i / (vals.length - 1)) * W, y: H - norm(v) * H }));
      const linha = pts.map((p, i) => (i ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join(' ');
      const area = linha + ' L' + W + ' ' + H + ' L0 ' + H + ' Z';
      const fmt = (v) => kind === 'conexao' ? (v >= 0.5 ? 'Conectado' : 'Sem conexão') : Math.round(v) + def.unidade;
      const quedas = kind === 'conexao' ? vals.filter(v => v < 0.5).length : 0;
      return {
        kind, titulo: def.titulo, cor: def.cor, linha, area, W, H,
        periodos: metricPeriodos.map(p => ({ ...p, style: { ...this.tabBase, ...(p.key === s.metricPeriodo ? this.tabActive : {}), padding: '5px 11px', fontSize: 11.5, minWidth: 0 },
          pickFn: () => this.setState({ metricPeriodo: p.key }) })),
        atual: fmt(vals[vals.length - 1]),
        minimo: fmt(Math.min.apply(null, vals)), maximo: fmt(Math.max.apply(null, vals)),
        media: kind === 'conexao' ? Math.round((vals.filter(v => v >= 0.5).length / vals.length) * 100) + '% do tempo' : fmt(vals.reduce((a, b) => a + b, 0) / vals.length),
        eventos: kind === 'conexao' ? quedas + ' queda(s) no período — nenhuma exigiu acionamento do suporte' : kind === 'bateria' ? 'Recargas em intervalo regular, dentro do esperado para o modelo' : 'Variação típica de área urbana, sem perda de transmissão',
        areaStyle: { fill: def.cor, opacity: 0.12 },
        linhaStyle: { fill: 'none', stroke: def.cor, strokeWidth: 2, strokeLinejoin: 'round', strokeLinecap: 'round' },
        rotulos: per.key === '24h' ? ['−24h', '−18h', '−12h', '−6h', 'agora'] : per.key === '7d' ? ['−7d', '−5d', '−3d', '−1d', 'agora'] : ['−30d', '−22d', '−15d', '−7d', 'agora'],
      };
    })();

    const fichaSupervisao = [
      { rotulo: 'CONEXÃO', metric: 'conexao', ...chip(semComunicacao ? 'Sem comunicação' : 'Conectado', semComunicacao ? 'bad' : 'ok') },
      { rotulo: 'BATERIA', metric: 'bateria', ...chip(bat == null ? 'Sem leitura' : bat + '%', bat == null ? 'off' : bat <= 20 ? 'bad' : bat <= 50 ? 'warn' : 'ok') },
      { rotulo: 'SINAL', metric: 'sinal', ...chip(semComunicacao ? 'Sem sinal' : fichaRaw.operadora ? 'Bom · -71 dBm' : 'Satélite · nominal', semComunicacao ? 'bad' : 'ok') },
      { rotulo: 'ÚLTIMA COMUNICAÇÃO', ...chip(semComunicacao ? '18/04 · 09:12' : '22/04 · 14:38', semComunicacao ? 'off' : 'ok') },
    ].map(x => ({ ...x, abrirFn: x.metric ? () => this.setState({ metricModal: x.metric, metricPeriodo: '24h' }) : null, clicavel: !!x.metric,
      style: { ...x.style, cursor: x.metric ? 'pointer' : 'default' } }));
    const fichaLocal = semComunicacao
      ? { lat: '—', lng: '—', alt: '—', quando: 'Sem posição recente', temPosicao: false, mapQuery: 'Belo+Horizonte,MG' }
      : { lat: '-19,93214', lng: '-43,93781', alt: '862 m', quando: '22/04/25 · 14:38', temPosicao: true, mapQuery: '-19.93214,-43.93781' };
    const fichaAlarmes = (this.deviceAlarms[fichaRaw.id] || []).map(a => ({
      ...a,
      tipoStyle: { background: this.tipoBadge[a.tipo].bg, color: this.tipoBadge[a.tipo].fg, fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 5, whiteSpace: 'nowrap', width: 84, display: 'inline-block', textAlign: 'center', flex: 'none' },
      openFn: () => this.navPara('atendimento', { revelaJustificativa: '', casoAtivo: a.id }),
    }));
    const fichaSemAlarmes = (this.deviceAlarms[fichaRaw.id] || []).length === 0;
    const fichaLaudos = this.laudos.filter(l => l.dispositivo === fichaRaw.id).map(l => ({
      ...l,
      resultStyle: { background: this.laudoResultStyle[l.resultado].bg, color: this.laudoResultStyle[l.resultado].fg, fontSize: 11, fontWeight: 700, padding: '0', borderRadius: 5, whiteSpace: 'nowrap', width: 100, display: 'inline-block', textAlign: 'center', flex: 'none', lineHeight: '21px' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
      openFn: () => this.navPara('laudoFicha', { laudoFichaId: l.id }),
    }));
    const fichaSemLaudos = fichaLaudos.length === 0;
    const fichaLogRaw = this.deviceLogs[fichaRaw.id] || genericLog(fichaRaw);
    const fichaLog = fichaLogRaw.map(l => ({
      ...l,
      tipoStyle: { background: this.logTipoColors[l.tipo].bg, color: this.logTipoColors[l.tipo].fg, fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 5, whiteSpace: 'nowrap', width: 84, display: 'inline-block', textAlign: 'center', flex: 'none' },
      tipoLabel: this.logTipoLabels[l.tipo],
    }));
    const fichaObs = (s.obsExtra[fichaRaw.id] || []).concat(this.deviceObs[fichaRaw.id] || []);
    const obsCanSave = s.obsDraft.trim().length > 0;
    const obsSaveStyle = obsCanSave
      ? { background: '#6F61D3', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 18px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer' }
      : { background: '#F1F1F5', color: '#B3B5C0', border: 'none', borderRadius: 8, padding: '9px 18px', fontSize: 12.5, fontWeight: 700, cursor: 'default' };

    const fe = s.fichaEdit || { usuario: fichaRaw.usuario, grupo: fichaRaw.grupo, sim: fichaRaw.ssid || '', linha: fichaRaw.linha || '' };
    const setFe = (k) => (e) => this.setState({ fichaEdit: { ...fe, [k]: e.target.value }, fichaEditSaved: false });
    const feSimRecord = this.simcards.find(sc => sc.iccid === fe.sim);
    const feLinhaDerivada = feSimRecord ? feSimRecord.linha : (fichaRaw.linha || '—');
    const feOperadoraDerivada = feSimRecord ? feSimRecord.operadora : (fichaRaw.operadora || '—');

    const laudoFichaRaw = this.laudos.find(l => l.id === s.laudoFichaId) || this.laudos[0];
    const lfDevice = this.devices.find(d => d.id === laudoFichaRaw.dispositivo);
    const laudoFicha = {
      ...laudoFichaRaw,
      resultStyle: { background: this.laudoResultStyle[laudoFichaRaw.resultado].bg, color: this.laudoResultStyle[laudoFichaRaw.resultado].fg, fontSize: 12.5, fontWeight: 700, padding: '0 16px', borderRadius: 20, height: 36, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' },
      indenizacaoLabel: laudoFichaRaw.indenizar ? 'Sim' : 'Não',
      indenizarStyle: { background: '#FDE9E4', color: '#D6431B', fontSize: 12.5, fontWeight: 700, padding: '0 16px', borderRadius: 20, height: 36, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' },
      statusDispositivo: lfDevice ? lfDevice.status : '—',
      modeloDispositivo: lfDevice ? lfDevice.modelo : laudoFichaRaw.modelo,
      serialDispositivo: lfDevice ? lfDevice.serial : '—',
      temSupervisor: laudoFichaRaw.supervisorCadastrado !== '—',
      mobilizacaoTipo: (this.mobilizations.find(mb => mb.id === laudoFichaRaw.mobilizacao) || {}).tipo || 'Movimentação',
      openDevice: () => this.navPara('dispositivoFicha', { fichaDevice: laudoFichaRaw.dispositivo }),
      openMobilizacao: () => this.setState({ screen: 'mobilizacoes', expandedMob: laudoFichaRaw.mobilizacao, openMobMenu: null, search: { ...this.state.search, mobilizacoes: '' }, page: { ...this.state.page, mobilizacoes: 1 } }),
    };

    const ld = s.laudoDraft || { mobilizacao: '', itens: [{ dispositivo: '', resultado: 'Funcionando', diagnostico: '', causaRaiz: '', pecas: '', indenizar: false }] };
    const setItem = (i, k, v) => {
      const cur = this.state.laudoDraft || ld;
      const itens = cur.itens.map((it, n) => n === i ? { ...it, [k]: v } : it);
      this.setState({ laudoDraft: { ...cur, itens }, laudoSaved: false });
    };
    const laudoDeviceOptions = this.devices.map(d => ({ id: d.id, label: d.id + ' · ' + d.modelo }));
    const laudoItens = ld.itens.map((it, i) => {
      const dev = this.devices.find(d => d.id === it.dispositivo);
      return {
        ...it,
        ordem: (i + 1) + ' de ' + ld.itens.length,
        modeloLabel: dev ? dev.modelo : '',
        devLabel: dev ? it.dispositivo + ' · ' + dev.modelo : it.dispositivo,
        isAvulso: !ld.mobilizacao,
        statusDestino: this.laudoStatusDestino[it.resultado],
        resultOptions: Object.keys(this.laudoResultStyle).map(r => ({
          label: r,
          style: { background: this.laudoResultStyle[r].bg, color: this.laudoResultStyle[r].fg, fontSize: 11.5, fontWeight: 700, padding: '5px 10px', borderRadius: 20, width: 118, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', cursor: 'pointer', opacity: it.resultado === r ? 1 : 0.4 },
          pickFn: () => setItem(i, 'resultado', r),
        })),
        setDispositivo: (e) => setItem(i, 'dispositivo', e.target.value),
        setDiagnostico: (e) => setItem(i, 'diagnostico', e.target.value),
        setCausaRaiz: (e) => setItem(i, 'causaRaiz', e.target.value),
        setPecas: (e) => setItem(i, 'pecas', e.target.value),
        toggleIndenizar: () => setItem(i, 'indenizar', !it.indenizar),
      };
    });
    const laudoMultiplo = ld.itens.length > 1;
    const laudoCanSave = ld.itens.every(it => it.dispositivo && it.diagnostico.trim());
    const laudoSaveLabel = laudoMultiplo ? 'Emitir ' + ld.itens.length + ' laudos' : 'Emitir laudo';
    const laudoSavedLabel = laudoMultiplo
      ? ld.itens.length + ' laudos emitidos e anexados ao histórico de cada dispositivo ✓'
      : 'Laudo emitido e anexado ao histórico do dispositivo ✓';
    const laudoSaveStyle = laudoCanSave
      ? { background: '#6F61D3', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 18px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer' }
      : { background: '#F1F1F5', color: '#B3B5C0', border: 'none', borderRadius: 8, padding: '9px 18px', fontSize: 12.5, fontWeight: 700, cursor: 'default' };
    const laudoOrigemLabel = ld.mobilizacao || 'Sem mobilização vinculada';

    const entLabels = { dispositivo: 'Dispositivo', usuario: 'Usuário', alarme: 'Alarme', atendimento: 'Atendimento' };
    const entColors = {
      dispositivo: { bg: '#EAF3FE', fg: '#1D6FB8' }, usuario: { bg: '#E8FBEA', fg: '#0AA83B' },
      alarme: { bg: '#FEECEA', fg: '#D6431B' }, atendimento: { bg: '#FFF3D6', fg: '#B15E00' },
    };
    const dmy = (str) => { const [d, m, y] = str.split('/'); return Number('20' + y + m + d); };
    const naFaixa = (faixas, data) => {
      if (!faixas || !faixas.length) return null;
      const alvo = dmy(data);
      return faixas.find(f => !f.ate || alvo <= dmy(f.ate)) || faixas[faixas.length - 1];
    };
    const nomeNaData = (pessoaId, data) => {
      const f = naFaixa(this.pessoasVigencia[pessoaId], data);
      return f ? f.nome : '—';
    };
    const titularNaData = (aparelho, data) => {
      const f = naFaixa(this.aparelhoTitular[aparelho], data);
      return f ? f.pessoa : null;
    };
    const aparelhoDaPessoa = (pessoaId, data) => {
      const achado = Object.keys(this.aparelhoTitular).find(ap => titularNaData(ap, data) === pessoaId);
      return achado || '—';
    };
    const ctxNaData = (id, data) => {
      const ref = this.refEntidade[id];
      if (!ref) return { dispositivo: '—', usuario: '—' };
      if (ref.aparelho) {
        const pessoaId = titularNaData(ref.aparelho, data);
        return { dispositivo: ref.aparelho, usuario: pessoaId ? nomeNaData(pessoaId, data) : '—' };
      }
      return { dispositivo: aparelhoDaPessoa(ref.pessoa, data), usuario: nomeNaData(ref.pessoa, data) };
    };
    const auditRaw = [];
    [['dispositivo', this.deviceLogs], ['usuario', this.userLogs], ['alarme', this.alarmLogs], ['atendimento', this.atendimentoLogs]]
      .forEach(([ent, src]) => Object.entries(src).forEach(([id, arr]) => arr.forEach(l => {
        auditRaw.push({ ...l, entidade: ent, refId: id, ...ctxNaData(id, l.data), logId: 'LG-' + String(4000 + auditRaw.length) });
      })));
    this.campoLogs.forEach(l => auditRaw.push({ ...l, ...ctxNaData(l.refId, l.data), logId: 'LG-' + String(4000 + auditRaw.length) }));
    const casos = (s.casosNovos || []).concat(this.auditCasos).map((c) => {
      const pal = this.auditCasoStatus[c.status] || this.auditCasoStatus['Aberta'];
      const curta = { 'Reclamação de cliente': 'Reclamação', 'Incidente identificado pela operação': 'Incidente',
        'Alarme sem atendimento no prazo': 'Fora do prazo', 'Exigência contratual ou de cliente PJ': 'Contratual',
        'Pedido LGPD do titular': 'LGPD', 'Suspeita de uso indevido de acesso': 'Acesso', 'Sinistro com dano patrimonial': 'Sinistro' };
      return { ...c,
        gestorCliente: this.gestorDe(c.grupo),
        origemCurta: curta[c.origem] || c.origem,
        tipoStyle: { background: '#F0EDFB', color: '#5949C2', fontSize: 11, fontWeight: 700, padding: '0', lineHeight: '21px', borderRadius: 6, width: 110, boxSizing: 'border-box', display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
        origemStyle: { background: '#F0EDFB', color: '#5949C2', fontSize: 11, fontWeight: 700, padding: '0',
          lineHeight: '21px', borderRadius: 6, width: 110, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
        statusStyle: { background: pal.bg, color: pal.fg, fontSize: 11, fontWeight: 700, padding: '0',
          lineHeight: '21px', borderRadius: 20, width: 118, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
        statusNota: (c.evidencias || []).length ? (c.evidencias || []).length + ' evidência(s)' : 'sem evidência reunida',
        verLabel: s.casoAberto === c.id ? 'Fechar' : 'Ver caso',
        selected: !!(s.selectedCasos || {})[c.id],
        toggleSelect: (e) => { if (e && e.stopPropagation) e.stopPropagation();
          this.setState({ selectedCasos: { ...(s.selectedCasos || {}), [c.id]: !(s.selectedCasos || {})[c.id] } }); },
        menuOpen: s.openCasoMenu === c.id,
        toggleMenu: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ openCasoMenu: s.openCasoMenu === c.id ? null : c.id }); },
        temFichaUsuario: !!this.idDoUsuario(c.usuario),
        abrirUsuario: (e) => { if (e && e.stopPropagation) e.stopPropagation();
          const id = this.idDoUsuario(c.usuario);
          if (id) this.navPara('usuarioFicha', { fichaUser: id, openCasoMenu: null }); },
        expandida: s.casoAberto === c.id,
        toggleExpand: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ casoAberto: s.casoAberto === c.id ? null : c.id }); },
        selected: !!(s.selectedCasos || {})[c.id],
        toggleSelect: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ selectedCasos: { ...(s.selectedCasos || {}), [c.id]: !(s.selectedCasos || {})[c.id] } }); },
        evidencias: (c.evidencias || []).slice().sort((a, b) => {
          const chave = (x) => {
            const t = String(x.hora || '');
            if (/^\d{2}:\d{2}$/.test(t)) return 10000 + Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
            const dm = t.match(/^(\d{2})\/(\d{2})$/);
            if (dm) return 100000 + Number(dm[2]) * 100 + Number(dm[1]);
            return 0;
          };
          return chave(a) - chave(b);
        }).map((ev) => {
          const fc = this.auditFonteCores[ev.fonte] || { bg: '#F3F4F9', fg: '#6B6E79' };
          return { ...ev, fonteStyle: { background: fc.bg, color: fc.fg, fontSize: 10, fontWeight: 700, padding: '0',
            lineHeight: '19px', borderRadius: 5, width: 96, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', flex: 'none' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' } };
        }),
      };
    }).filter(c => (this._noPeriodo ? this._noPeriodo('casos', c.abertura) : true))
      .filter(c => searchMatch(s.search.casos, [c.id, c.usuario, c.dispositivo, c.grupo, c.origem, c.responsavel, c.status, c.relato, c.reclamante, this.gestorDe(c.grupo)]));

    const auditStamp = (r) => {
      const [d, m, yy] = r.data.split('/');
      return Number('20' + yy + m + d + (r.hora || '00:00').replace(':', ''));
    };
    const auditFiltros = ['todos', 'dispositivo', 'usuario', 'alarme', 'atendimento'].map(f => ({
      key: f,
      label: f === 'todos' ? 'Tudo' : entLabels[f],
      style: { ...this.tabBase, ...(s.auditFiltro === f ? this.tabActive : {}), minWidth: 104 },
      pickFn: () => this.setState({ auditFiltro: f, page: { ...s.page, auditoria: 1 } }),
    }));
    const auditEntries = auditRaw
      .filter(r => (this._noPeriodo ? this._noPeriodo('registros', r.data) : true))
      .filter(r => searchMatch(s.search.auditoria, [r.refId, r.autor, r.perfil, r.acao, r.data, r.hora, entLabels[r.entidade], this.logTipoLabels[r.tipo], r.dispositivo, r.usuario, r.campo, r.de, r.para, r.logId, this.grupoDoUsuario(r.usuario)]))
      .sort((a, b) => auditStamp(b) - auditStamp(a))
      .map(r => ({
        ...r,
        entLabel: entLabels[r.entidade],
        entStyle: { background: entColors[r.entidade].bg, color: entColors[r.entidade].fg, fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 5, whiteSpace: 'nowrap', width: 90, display: 'inline-block', textAlign: 'center' },
        tipoLabel: this.logTipoLabels[r.tipo],
        tipoStyle: { background: this.logTipoColors[r.tipo].bg, color: this.logTipoColors[r.tipo].fg, fontSize: 11, fontWeight: 700,
          padding: '0', lineHeight: '21px', borderRadius: 6, width: 110, boxSizing: 'border-box', display: 'inline-block',
          textAlign: 'center', whiteSpace: 'nowrap', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', flex: 'none' },
        cliente: this.grupoDoUsuario(r.usuario) || '—',
        gestorCliente: this.gestorDe(this.grupoDoUsuario(r.usuario) || ''),
        origem: /^LIA$/i.test(String(r.autor || '')) ? 'Automática (LIA)'
          : /integra|sistema|api/i.test(String(r.perfil || '') + String(r.autor || '')) ? 'Integração' : 'Manual',
        origemStyle: (() => {
          const aut = /^LIA$/i.test(String(r.autor || ''));
          const integ = /integra|sistema|api/i.test(String(r.perfil || '') + String(r.autor || ''));
          const pal = aut ? { bg: '#F2F0FC', fg: '#5949C2' } : integ ? { bg: '#EAF3FE', fg: '#1D6FB8' } : { bg: '#F1F1F5', fg: '#4B4D57' };
          return { background: pal.bg, color: pal.fg, fontSize: 11, fontWeight: 700, padding: '0', borderRadius: 20,
            width: 118, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', lineHeight: '21px',
            boxSizing: 'border-box', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' }; })(),
        temDetalhe: !!r.campo,
        selected: !!(s.selectedAuditoria || {})[(r.entidade + r.refId + r.data + r.hora)],
        toggleSelect: (e) => { if (e && e.stopPropagation) e.stopPropagation();
          this.setState({ selectedAuditoria: { ...(s.selectedAuditoria || {}), [(r.entidade + r.refId + r.data + r.hora)]: !(s.selectedAuditoria || {})[(r.entidade + r.refId + r.data + r.hora)] } }); },
        menuOpen: s.openAuditMenu === r.entidade + r.refId + r.data + r.hora,
        toggleMenu: (e) => { e.stopPropagation(); const k = r.entidade + r.refId + r.data + r.hora; this.setState({ openAuditMenu: s.openAuditMenu === k ? null : k }); },
        expandida: s.auditExpandida === r.entidade + r.refId + r.data + r.hora,
        toggleExpand: (e) => { e.stopPropagation(); const k = r.entidade + r.refId + r.data + r.hora; this.setState({ auditExpandida: s.auditExpandida === k ? null : k }); },
        chevron: s.auditExpandida === (r.entidade + r.refId + r.data + r.hora) ? '⌃' : '⌄',
        deLabel: r.de || '—',
        paraLabel: r.para || '—',
        campoLabel: r.campo || '—',
        abrirFn: () => {
          if (r.entidade === 'dispositivo') this.navPara('dispositivoFicha', { fichaDevice: r.refId });
          else if (r.entidade === 'usuario') this.setState({ logModal: { kind: 'usuario', id: r.refId, label: r.refId } });
          else if (r.entidade === 'alarme') this.setState({ logModal: { kind: 'alarme', id: r.refId, label: r.refId } });
          else this.setState({ logModal: { kind: 'atendimento', id: r.refId, label: r.refId } });
        },
      }));
    auditEntries.forEach(r => {
      r.selected = !!(s.selectedAuditoria || {})[r.logId];
      r.toggleSelect = (e) => { if (e && e.stopPropagation) e.stopPropagation();
        this.setState({ selectedAuditoria: { ...(s.selectedAuditoria || {}), [r.logId]: !(s.selectedAuditoria || {})[r.logId] } }); };
    });
    const auditTotal = auditEntries.length;
    const auditVazio = auditTotal === 0;

    const telLigacoes = this.ligacoesRecentes.map(l => {
      const atendida = l.resultado === 'Atendida';
      return { ...l,
        dirLabel: l.direcao === 'entrada' ? 'Recebida' : 'Feita',
        dirStyle: { background: l.direcao === 'entrada' ? '#EAF3FE' : '#F2F0FC', color: l.direcao === 'entrada' ? '#1D6FB8' : '#5949C2',
          fontSize: 9.5, fontWeight: 700, padding: '2px 8px', borderRadius: 4, width: 70, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', flex: 'none' },
        resStyle: { background: atendida ? '#E8FBEA' : '#FDE9E4', color: atendida ? '#0AA83B' : '#D6431B',
          fontSize: 9.5, fontWeight: 700, padding: '2px 8px', borderRadius: 4, width: 92, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', flex: 'none' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
        abrirCaso: () => this.navPara('atendimento', { revelaJustificativa: '', casoAtivo: l.caso }),
        ouvirFn: () => this.setState({ compartilharFeito: 'Gravação ' + l.id + ' aberta' }),
      };
    });
    const telCanais = this.canaisAlerta.map(c => ({ ...c,
      stStyle: { background: c.st === 'ok' ? '#E8FBEA' : '#FFF3D6', color: c.st === 'ok' ? '#0AA83B' : '#B15E00',
        fontSize: 9.5, fontWeight: 700, padding: '2px 8px', borderRadius: 4, whiteSpace: 'nowrap', flex: 'none' },
      stLabel: c.st === 'ok' ? 'Operando' : 'Sob atenção' }));
    const provAtivo = s.telProvedor || 'zenvia';
    const telProvedores = this.provedoresVoz.map(p => {
      const on = p.key === provAtivo;
      return { ...p, ativo: on,
        stLabel: on ? 'Em uso' : 'Reserva',
        stStyle: { background: on ? '#E8FBEA' : '#F1F1F5', color: on ? '#0AA83B' : '#6B6E79',
          fontSize: 9.5, fontWeight: 700, padding: '2px 8px', borderRadius: 4, width: 62, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', flex: 'none' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
        radioStyle: { width: 14, height: 14, borderRadius: '50%', flex: 'none',
          border: '4px solid ' + (on ? '#6F61D3' : '#D7D9E3'), background: '#fff' },
        linhaStyle: { display: 'flex', alignItems: 'center', gap: 11, padding: '11px 18px',
          borderBottom: '1px solid #F3F4F9', cursor: 'pointer', background: on ? '#F7F5FE' : '#fff' },
        ativarFn: () => this.setState({ telProvedor: p.key, compartilharFeito: 'Provedor de voz alterado para ' + p.nome }),
      };
    });
    const telDiscar = s.telDiscar || '';
    const telPodeDiscar = telDiscar.replace(/\D/g, '').length >= 10;

    const cmTipos = Object.keys(this.novidadeTipos).map(k => ({ key: k, label: this.novidadeTipos[k].label }));
    const cmRascunho = s.cmRascunho || { titulo: '', tipo: 'sistema', publico: 'Todos', texto: '', app: true, email: true, whatsapp: false, agendar: '' };
    const setCm = (k) => (e) => this.setState({ cmRascunho: { ...cmRascunho, [k]: e.target.value }, cmPublicado: null });
    const cmPodePublicar = !!(cmRascunho.titulo.trim() && cmRascunho.texto.trim());
    const cmPublicoMod = (cmRascunho.publico || '').match(/^Modelo (.+)$/);
    const cmPublicoLabel = cmPublicoMod
      ? 'quem usa o modelo ' + cmPublicoMod[1] + ' (' + (this.devices || []).filter(d => d.modelo === cmPublicoMod[1]).length + ' dispositivos)'
      : cmRascunho.publico;
    const cmCanaisLabel = [cmRascunho.app && 'App', cmRascunho.email && 'e-mail', cmRascunho.whatsapp && 'WhatsApp'].filter(Boolean).join(', ') || 'nenhum canal';
    const cmNovos = s.cmNovos || [];
    const cmPublicados = cmNovos.concat(this.comunicadosPublicados).map(c => {
      const t = this.novidadeTipos[c.tipo] || this.novidadeTipos.funcionalidade;
      return { ...c, tipoLabel: t.label,
        tipoStyle: { background: t.bg, color: t.fg, fontSize: 11, fontWeight: 700, padding: '0', lineHeight: '21px', borderRadius: 6,
          width: 110, boxSizing: 'border-box', display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap',
          maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', flex: 'none' },
        selected: !!(s.selectedComunicados || {})[c.id],
        toggleSelect: (e) => { if (e && e.stopPropagation) e.stopPropagation();
          this.setState({ selectedComunicados: { ...(s.selectedComunicados || {}), [c.id]: !(s.selectedComunicados || {})[c.id] } }); },
        expandida: s.expComunicado === c.id,
        toggleExpand: (e) => { if (e && e.stopPropagation) e.stopPropagation();
          this.setState({ expComunicado: s.expComunicado === c.id ? null : c.id, openCmMenu: null }); },
        naoLidos: String(Math.max(0, c.alcance - c.lidos)),
        menuOpen: s.openCmMenu === c.id,
        toggleMenu: (e) => { if (e && e.stopPropagation) e.stopPropagation();
          this.setState({ openCmMenu: s.openCmMenu === c.id ? null : c.id, expComunicado: null }); },
        leituraLabel: c.lidos + ' de ' + c.alcance + ' leram',
        barraStyle: { height: 4, borderRadius: 2, background: '#EFF0F6', overflow: 'hidden', marginTop: 5 },
        preenchidoStyle: { height: '100%', width: Math.round((c.lidos / c.alcance) * 100) + '%', background: t.accent } };
    });
    const cmListaFiltrada = cmPublicados
      .map((c, i) => ({ ...c,
        hora: c.hora || ['08:30', '10:15', '13:45', '17:20'][i % 4],
        id: c.id || 'CM-' + String(120 - i).padStart(3, '0'),
        leituraPct: Math.round((c.lidos / c.alcance) * 100),
        selected: !!(s.selectedComunicados || {})[c.titulo],
        toggleSelect: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ selectedComunicados: { ...(s.selectedComunicados || {}), [c.titulo]: !(s.selectedComunicados || {})[c.titulo] } }); },
      }))
      .filter(c => (this._noPeriodo ? this._noPeriodo('comunicados', c.data) : true))
      .filter(c => searchMatch(s.search.comunicados, [c.id, c.titulo, c.tipoLabel, c.publico, c.canais, c.autor, c.data, c.texto]));
    const cmAutomaticas = this.tiposNotificacao.filter(t => t.grupo === 'pessoal').map(t => ({
      nome: t.nome, gatilho: t.desc,
      canais: [t.plataforma && 'App', t.email && 'e-mail', t.whatsapp && 'WhatsApp'].filter(Boolean).join(', '),
    }));

    const supFiltros = [
      { key: 'abertos', label: 'Em aberto' }, { key: 'todos', label: 'Todos' },
      { key: 'Supervisão', label: 'Supervisão' }, { key: 'Cliente', label: 'Cliente' }, { key: 'Interno', label: 'Interno' },
    ].map(f => ({
      ...f,
      itemStyle: { padding: '8px 10px', fontSize: 12.5, borderRadius: 7, cursor: 'pointer', fontWeight: s.supFiltro === f.key ? 700 : 500,
        background: s.supFiltro === f.key ? '#F2F0FC' : 'transparent', color: s.supFiltro === f.key ? '#5949C2' : '#241E3D' },
      pickFn: () => this.setState({ supFiltro: f.key, page: { ...s.page, suporte: 1 }, openHeaderMenu: null, supFiltroMenu: false }),
    }));
    const badge = (pal, val, w) => ({ background: pal[val].bg, color: pal[val].fg, fontSize: 11, fontWeight: 700, padding: '0', lineHeight: '21px', borderRadius: 20, width: w, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' });
    const tickets = this.tickets
      .filter(noEscopo)
      .filter(t => s.supFiltro === 'todos' ? true : s.supFiltro === 'abertos' ? t.status !== 'Resolvido' : t.origem === s.supFiltro)
      .filter(t => (this._noPeriodo ? this._noPeriodo('suporte', t.abertura) : true))
      .filter(t => searchMatch(s.search.suporte, [t.id, t.titulo, t.dispositivo, t.usuario, t.grupo, t.solicitante, t.responsavel, t.categoria, t.status, t.origem, t.prioridade, this.gestorDe(t.grupo), t.descricao, t.ultimaAcao, t.abertura]))
      .map(t => ({
        ...t,
        statusStyle: badge(this.ticketStatusStyle, t.status, 132),
        origemStyle: badge(this.ticketOrigemStyle, t.origem, 132),
        prioridadeStyle: { ...badge(this.ticketPrioridadeStyle, t.prioridade, 132), fontSize: 10, padding: '2px 7px', borderRadius: 5, flex: 'none' },
        gestorCliente: this.gestorDe(t.grupo),
        categoriaStyle: (() => { const pal = ({ Conectividade: { bg: '#EAF3FE', fg: '#1D6FB8' }, Bateria: { bg: '#FFF3D6', fg: '#8A5B00' },
            'Dúvida de uso': { bg: '#F1F1F5', fg: '#4B4D57' }, Hardware: { bg: '#FEECEA', fg: '#D6431B' } })[t.categoria] || { bg: '#F0EDFB', fg: '#5949C2' };
          return { background: pal.bg, color: pal.fg, fontSize: 11, fontWeight: 700, padding: '0', lineHeight: '21px', borderRadius: 6, width: 110, boxSizing: 'border-box', display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' }; })(),
        expandida: s.expandedTicket === t.id,
        toggleExpand: () => this.setState({ expandedTicket: s.expandedTicket === t.id ? null : t.id, openTicketMenu: null }),
        chevron: s.expandedTicket === t.id ? '⌃' : '⌄',
        selected: !!(s.selectedTickets || {})[t.id],
        toggleSelect: (e) => { if (e && e.stopPropagation) e.stopPropagation();
          this.setState({ selectedTickets: { ...(s.selectedTickets || {}), [t.id]: !(s.selectedTickets || {})[t.id] } }); },
        menuOpen: s.openTicketMenu === t.id,
        toggleMenu: (e) => { e.stopPropagation(); this.setState({ openTicketMenu: s.openTicketMenu === t.id ? null : t.id }); },
        temDispositivo: t.dispositivo !== '—',
        selected: !!(s.selectedTickets || {})[t.id],
        toggleSelect: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ selectedTickets: { ...(s.selectedTickets || {}), [t.id]: !(s.selectedTickets || {})[t.id] } }); },
        abrirDispositivo: (e) => { e.stopPropagation(); this.navPara('dispositivoFicha', { fichaDevice: t.dispositivo, openTicketMenu: null }); },
      }));
    const supAbertos = this.tickets.filter(noEscopo).filter(t => t.status !== 'Resolvido').length;
    const supVazio = tickets.length === 0;

    const logSources = { usuario: this.userLogs, alarme: this.alarmLogs, atendimento: this.atendimentoLogs };
    const logKindLabels = { usuario: 'Histórico do usuário', alarme: 'Histórico do alarme', atendimento: 'Histórico do atendimento' };
    const lm = s.logModal;
    const logModalEntries = lm ? (logSources[lm.kind][lm.id] || []).map(l => ({
      ...l,
      tipoStyle: { background: this.logTipoColors[l.tipo].bg, color: this.logTipoColors[l.tipo].fg, fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 5, whiteSpace: 'nowrap', width: 84, display: 'inline-block', textAlign: 'center', flex: 'none' },
      tipoLabel: this.logTipoLabels[l.tipo],
    })) : [];
    const logModalTitle = lm ? logKindLabels[lm.kind] : '';
    const logModalSubtitle = lm ? lm.label : '';
    const logModalVazio = !!lm && logModalEntries.length === 0;

    const pickerKind = s.statusPickerKind || 'dispositivo';
    const pickerPalettes = {
      dispositivo: this.deviceStatusColors,
      simcard: this.simStatusStyle,
      acessorio: this.acessorioStatusStyle,
      mobilizacao: this.mobStatusStyle,
      usuario: { 'Ativo': { bg: '#E8FBEA', fg: '#0AA83B' }, 'Inativo': { bg: '#F1F1F5', fg: '#6B6E79' } },
    };
    const pickerPalette = pickerPalettes[pickerKind];
    const pickerCfg = this.statusPickerKinds[pickerKind];
    const pickerFases = pickerKind === 'dispositivo' ? this.deviceFases : null;
    const pickerOpcao = (st) => {
      const pal = pickerPalette[st] || { bg: '#F3F4F9', fg: '#4B4D57' };
      return { label: st,
        style: { background: pal.bg, color: pal.fg, fontSize: 10.5, fontWeight: 700, padding: '0 10px', lineHeight: '24px',
          borderRadius: 20, width: '100%', boxSizing: 'border-box', display: 'inline-block', textAlign: 'center',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
        warn: pickerCfg.destrutivos.includes(st) ? 'Efeito patrimonial' : '',
        applyFn: () => this.setState({ showStatusPicker: false, statusPickerFor: null, statusChanged: st }) };
    };
    const statusPickerGrupos = (() => {
      if (!pickerFases) return [{ fase: '', temFase: false, opcoes: Object.keys(pickerPalette).map(pickerOpcao) }];
      const ordem = ['Entrada', 'Saída', 'Retorno', 'Pós-análise', 'Encerramento', 'Exceção'];
      const porFase = {};
      this.deviceLifecycle.forEach(st => { const f = pickerFases[st] || 'Outros'; (porFase[f] = porFase[f] || []).push(st); });
      return ordem.filter(f => porFase[f]).map(f => ({ fase: f, temFase: true, opcoes: porFase[f].map(pickerOpcao) }));
    })();
    const statusPickerTitle = pickerCfg.titulo;
    const statusPickerTarget = s.statusPickerFor
      ? s.statusPickerFor
      : Object.values(s.selectedDevices).filter(Boolean).length + ' item(ns) selecionado(s)';
    const selectedDeviceCount = Object.values(s.selectedDevices).filter(Boolean).length;
    const clearDeviceSelection = () => this.setState({ selectedDevices: {} });
    const selecao = {};
    [['Alarmes','alarme'], ['Atendimentos','atendimento'], ['Tickets','chamado'], ['Clientes','cliente'],
     ['Mobilizacoes','movimentação'], ['Desmob','solicitação'], ['Casos','caso'], ['Auditoria','registro'],
     ['Medicoes','medição'], ['Comunicados','comunicado'], ['Operadores','operador'],
     ['BemEstar','chamada'], ['Users','usuário']].forEach(([k, nome]) => {
      const n = Object.values(s['selected' + k] || {}).filter(Boolean).length;
      const fem = /ão$|ada$/.test(nome);
      selecao[k] = { n, temSelecao: n > 0,
        label: n + ' ' + nome + (n === 1 ? (fem ? ' selecionada' : ' selecionado') : (fem ? 's selecionadas' : 's selecionados')),
        limpar: () => this.setState({ ['selected' + k]: {} }),
        compartilhar: () => this.setState({ compartilhar: {
          titulo: nome.charAt(0).toUpperCase() + nome.slice(1) + (n === 1 ? '' : 's') + ' selecionados',
          arquivo: nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-') + 's.csv',
          resumo: n + ' ' + nome + (n === 1 ? '' : 's') + ' selecionado' + (n === 1 ? '' : 's'),
          emailPara: '', texto: n + ' ' + nome + (n === 1 ? '' : 's') + ' selecionado' + (n === 1 ? '' : 's') + ' na plataforma ADA.' },
          compartilharFeito: null }) };
    });

    const isMaster = s.role === 'admin' || s.role === 'suporte';
    const profile = this.roleProfiles[s.role] || this.roleProfiles.admin;
    const isInternalRole = ['admin', 'operador', 'suporte', 'comercial', 'posvenda'].includes(s.role);
    const isClienteSupervisorRole = ['cliente_b2b_supervisor', 'cliente_b2b2c_cliente', 'cliente_b2b_gestor'].includes(s.role);
    const isFamiliarRole = s.role === 'cliente_b2c_familiar';
    const isMonitoredUserRole = ['cliente_b2b_usuario', 'cliente_b2c_usuaria', 'cliente_b2b2c_usuaria'].includes(s.role);
    const clientUsers = this.users.filter(u => u.grupo === profile.grupo);
    const clientUserCount = clientUsers.length || 3;
    const clientAlarmCount = this.alarmsData.filter(a => a.grupo === profile.grupo).length || 1;
    const healthBadge = {
      'Sinal fraco': { bg: '#EFF0F4', fg: '#6B6E79' }, 'Bateria crítica': { bg: '#EFF0F4', fg: '#6B6E79' }, 'Desconectado': { bg: '#EFF0F4', fg: '#6B6E79' },
    };
    const deviceHealthIssuesRaw = [
      { issue: 'Sinal fraco', dispositivo: 'EV7BX0069', usuario: 'Lucas Andrade', grupo: 'Mineração Vale Sul', data: '09/08/26', hora: '14:26', detalhe: 'Sinal instável no trecho sul do corredor', bateria: 14, csq: 5, status: 'pendente', tecnico: null, ticket: 'CH-0411' },
      { issue: 'Sinal fraco', dispositivo: 'SPTXN0053', usuario: 'João Tadeu', grupo: 'Mineração Vale Sul', data: '10/08/26', hora: '13:58', detalhe: 'Sinal de operadora abaixo do limiar há 42 min', bateria: 21, csq: 8, status: 'verificando', tecnico: 'Rafael Lima' },
      { issue: 'Desconectado', dispositivo: 'SPTXB0044', usuario: 'José Francisco', grupo: 'Residencial Vida Plena', data: '10/08/26', hora: '11:20', detalhe: 'Sem comunicação há 3h12min', bateria: 3, csq: 0, status: 'pendente', tecnico: null },
      { issue: 'Bateria crítica', dispositivo: 'EV040099', usuario: 'José Maria', grupo: 'Família Maria Silva', data: '10/08/26', hora: '08:15', detalhe: 'LIA notificou o usuário para carregar o dispositivo', bateria: 8, csq: 23, status: 'resolvido', tecnico: 'LIA' },
      { issue: 'Sinal fraco', dispositivo: 'SPGN40145', usuario: 'Marco Antonio', grupo: 'Mineração Vale Sul', data: '09/08/26', hora: '17:42', detalhe: 'Sinal instável nas últimas 2h', bateria: 67, csq: 12, status: 'resolvido', tecnico: 'Rafael Lima' },
    ];
    const statusBadge = {
      verificando: { bg: '#FFF3D6', fg: '#B15E00', label: 'Em atendimento' },
      pendente: { bg: '#FEECEA', fg: '#D6431B', label: 'Na fila' },
      resolvido: { bg: '#E8FBEA', fg: '#0AA83B', label: 'Resolvido' },
    };
    const natBadge = (nat) => ({ background: nat === 'Emergência' ? '#FDE9E4' : '#EAF3FE', color: nat === 'Emergência' ? '#D6431B' : '#1D6FB8',
      fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 5, width: 84, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap' });
    const deviceHealthIssues = deviceHealthIssuesRaw.filter(noEscopo).map(h => ({ __sb: statusBadge[h.status] || statusBadge.pendente,
      ...h,
      badgeStyle: { background: healthBadge[h.issue].bg, color: healthBadge[h.issue].fg, fontSize: 11, fontWeight: 700, padding: '4px 9px', borderRadius: 6, width: 110, flex: 'none', display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
      batteryColor: h.bateria <= 20 ? '#D6431B' : h.bateria <= 50 ? '#B15E00' : '#0AA83B',
      batteryWidth: Math.max(1, Math.round((h.bateria / 100) * 11)),
      ...this.csqVals(h.csq, h.dispositivo),
      openFn: () => this.setState({ screen: 'suporte', supTab: 'tickets', supFiltro: 'todos',
        search: { ...s.search, suporte: h.ticket || h.dispositivo },
        page: { ...s.page, suporte: 1 }, expandedTicket: h.ticket || null, openTicketMenu: null }),
      tecnicoLabel: (statusBadge[h.status] || statusBadge.pendente).label,
      tecnicoBadgeStyle: { background: (statusBadge[h.status] || statusBadge.pendente).bg, color: (statusBadge[h.status] || statusBadge.pendente).fg, fontSize: 11, fontWeight: 700, padding: '0', borderRadius: 20 , width: 100, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', lineHeight: '21px' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
      badgeStyleCompact: { background: healthBadge[h.issue].bg, color: healthBadge[h.issue].fg, fontSize: 10, fontWeight: 700, padding: '4px 6px', borderRadius: 6, width: 110, flex: 'none', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', textAlign: 'center' },
      tecnicoBadgeStyleCompact: { background: (statusBadge[h.status] || statusBadge.pendente).bg, color: (statusBadge[h.status] || statusBadge.pendente).fg, fontSize: 10, fontWeight: 700, padding: '4px 6px', borderRadius: 20, width: 118, flex: 'none', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', textAlign: 'center' },
      openDevice: () => this.navPara('dispositivoFicha', { fichaDevice: h.dispositivo }),
    }));
    const noPeriodoAl = (d) => this._noPeriodo ? this._noPeriodo('alarmes', d) : true;
    const alarmesUnificados = alarmesEmergencia.map(a => ({ ...a, natureza: 'Emergência', natStyle: natBadge('Emergência') }))
      .concat(deviceHealthIssues.map(h => ({
        ...h, natureza: 'Técnico', natStyle: natBadge('Técnico'),
        id: h.ticket || ('AT-' + h.dispositivo.slice(-4)),
        tipo: h.issue, badgeStyle: h.badgeStyle, badgeStyleCompact: h.badgeStyleCompact,
        triagem: h.tecnicoLabel, triagemLabel: h.tecnicoLabel, triagemBadgeStyle: h.tecnicoBadgeStyle,
        operador: h.tecnico, openFn: h.openFn || h.openDevice,
        selected: !!s.selectedAlarmes[h.ticket || ('AT-' + h.dispositivo.slice(-4))],
        toggleSelect: (e) => { if (e && e.stopPropagation) e.stopPropagation();
          const k = h.ticket || ('AT-' + h.dispositivo.slice(-4));
          this.setState({ selectedAlarmes: { ...s.selectedAlarmes, [k]: !s.selectedAlarmes[k] } }); },
      })))
      .sort((x, y) => (String(y.data) + y.hora).localeCompare(String(x.data) + x.hora))
      .filter(a => noPeriodoAl(a.data))
      .filter(a => searchMatch(s.search.alarmes, [a.natureza, a.tipo, a.dispositivo, a.usuario, a.grupo, a.id, a.triagemLabel, a.data, a.hora, a.operador, a.tecnico, a.local, a.detalhe, this.gestorDe(a.grupo)]))
      .map(a => {
        const atend = a.natureza === 'Emergência'
          ? (this.atendimentosData || []).find(x => x.dispositivo === a.dispositivo && x.usuario === a.usuario)
          : null;
        const chamado = a.natureza === 'Técnico' && a.ticket
          ? (this.tickets || []).find(x => x.id === a.ticket)
          : null;
        const fonte = atend || chamado;
        const sitFonte = fonte ? fonte.status : null;
        const tbNovo = sitFonte ? (this.triagemBadge[sitFonte] || this.triagemBadge['Em atendimento']) : null;
        return { ...a,
        triagem: sitFonte || a.triagem,
        triagemLabel: sitFonte || a.triagemLabel,
        triagemBadgeStyle: tbNovo
          ? { ...a.triagemBadgeStyle, background: tbNovo.bg, color: tbNovo.fg }
          : a.triagemBadgeStyle,
        situacaoOrigem: atend ? 'atendimento ' + atend.id : chamado ? 'chamado ' + chamado.id : '',
        gestorCliente: this.gestorDe(a.grupo),
        fichaLabel: a.natureza === 'Técnico' ? 'Ver ficha do chamado' : 'Ver ficha do atendimento',
        podeIniciar: a.natureza !== 'Técnico' && !a.resolved,
        temFichaUsuario: !!this.idDoUsuario(a.usuario),
        verUsuario: (e) => { if (e && e.stopPropagation) e.stopPropagation();
          const id = this.idDoUsuario(a.usuario);
          if (!id) return;
          this.setState({ openAlarmMenu: null });
          this.navPara('usuarioFicha', { fichaUser: id }); },
        verDispositivo: (e) => { if (e && e.stopPropagation) e.stopPropagation();
          this.setState({ openAlarmMenu: null });
          this.navPara('dispositivoFicha', { fichaDevice: a.dispositivo }); },
        operador: (atend && atend.operador) || (chamado && chamado.responsavel)
          || (/LIA/i.test(String(sitFonte || a.triagemLabel || a.triagem || '')) ? 'LIA' : null)
          || a.operador || a.tecnico || 'aguardando triagem',
        menuOpen: s.openAlarmMenu === a.id,
        toggleMenu: (e) => { if (e && e.stopPropagation) e.stopPropagation();
          this.setState({ openAlarmMenu: s.openAlarmMenu === a.id ? null : a.id, expAlarme: null }); },
        local: a.local || a.detalhe || '—',
        expandida: s.expAlarme === a.id,
        toggleExpand: (e) => { if (e && e.stopPropagation) e.stopPropagation();
          this.setState({ expAlarme: s.expAlarme === a.id ? null : a.id, openAlarmMenu: null }); },
        }; });


    const userStatusColors = { Ativo: { bg: '#E8FBEA', fg: '#0AA83B' }, Inativo: { bg: '#F1F1F5', fg: '#6B6E79' },
      'Em ativação': { bg: '#FFF3D6', fg: '#B15E00' }, 'Convite pendente': { bg: '#FFF6D9', fg: '#8A6A00' },
      Suspenso: { bg: '#FDE9E4', fg: '#D6431B' }, 'Sem dispositivo': { bg: '#EAF3FE', fg: '#1D6FB8' } };
    const etapaLabel = {}; this.ativacaoEtapas.forEach(e => { etapaLabel[e.k] = e.l; });
    const usuariosEmAtivacao = (papelInterno ? this.ativacoes.filter(a => a.etapa !== 'ativo') : []).map(a => ({
      id: a.id, nome: a.usuario !== '—' ? a.usuario : a.responsavel, tipo: 'Usuário',
      grupo: 'Família ' + (a.responsavel.split(' ').slice(-1)[0]), dispositivo: '—',
      status: 'Em ativação', etapaAtivacao: etapaLabel[a.etapa] || a.etapa, ativacaoId: a.id,
    }));
    const fonteUsuarios = (s.role === 'comercial' ? this.demoUsers : this.users.concat(usuariosEmAtivacao))
      .map(u => s.demoModo ? { ...u, nome: this.mascarar(u.nome), grupo: this.mascarar(u.grupo) } : u);
    const tomFin = { ok: { bg: '#F1F1F5', fg: '#6B6E79' }, aviso: { bg: '#FFF3D6', fg: '#B15E00' }, critico: { bg: '#FDE9E4', fg: '#D6431B' } };
    const users = fonteUsuarios.map(u => ({
      ...u,
      cadastro: u.cadastro || '—', horaCadastro: u.horaCadastro || '', responsavel: u.responsavel || 'a definir',
      tipoStyle: { background: this.tipoColors[u.tipo].bg, color: this.tipoColors[u.tipo].fg, fontSize: 11, fontWeight: 700, padding: '0', lineHeight: '21px', borderRadius: 6, width: 110, boxSizing: 'border-box', display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
      statusStyle: { background: (userStatusColors[u.status] || userStatusColors.Ativo).bg, color: (userStatusColors[u.status] || userStatusColors.Ativo).fg, fontSize: 11, fontWeight: 700, padding: '0', borderRadius: 20, width: 118, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', lineHeight: '21px', boxSizing: 'border-box',
        border: '1.5px solid ' + (() => { const est = this.situacaoFinanceira(u.grupo).estagio;
          const cores = { ok: '#D9DCE6', atraso: '#F0B429', amarelo: '#E9A400', vermelho: '#D6431B', rescisao: '#8E1B06' };
          return cores[est] || '#D9DCE6'; })(), maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
      finTituloLinha: (() => { const f = this.situacaoFinanceira(u.grupo);
        return f.label + (f.detalhe ? ' · ' + f.detalhe : ''); })(),
      statusBorda: (() => { const est = this.situacaoFinanceira(u.grupo).estagio;
        const cores = { ok: '#D9DCE6', atraso: '#F0B429', amarelo: '#E9A400', vermelho: '#D6431B', rescisao: '#8E1B06' };
        return cores[est] || '#D9DCE6'; })(),
      statusDetalhe: (() => {
        const fin = this.situacaoFinanceira(u.grupo);
        const base = u.etapaAtivacao ? u.etapaAtivacao : this.paradoLabel(this.devices.find(d => d.id === u.dispositivo));
        const finTxt = fin.estagio === 'ok' ? '' : (fin.detalhe || '');
        return [base, finTxt].filter(Boolean).join(' · ');
      })(),
      temStatusDetalhe: !!u.etapaAtivacao || !!this.paradoLabel(this.devices.find(d => d.id === u.dispositivo)) || this.situacaoFinanceira(u.grupo).estagio !== 'ok',
      finLabel: this.situacaoFinanceira(u.grupo).label,
      finDetalhe: this.situacaoFinanceira(u.grupo).detalhe,
      temFinDetalhe: !!this.situacaoFinanceira(u.grupo).detalhe,
      finTitulo: 'Financeiro: ' + this.situacaoFinanceira(u.grupo).label + (this.situacaoFinanceira(u.grupo).detalhe ? ' · ' + this.situacaoFinanceira(u.grupo).detalhe : ''),
      cartaoStyle: (() => {
        const est = this.situacaoFinanceira(u.grupo).estagio || 'ok';
        const cores = { ok: '#0AA83B', atraso: '#F0B429', amarelo: '#E9A400', vermelho: '#D6431B', rescisao: '#8E1B06' };
        const cor = cores[est] || '#D6431B';
        return { width: 13, height: 18, borderRadius: 2.5, background: cor, flex: 'none',
          boxShadow: 'inset 0 0 0 1px rgba(0,0,0,.14)' };
      })(),
      finStyle: (() => { const t = tomFin[this.situacaoFinanceira(u.grupo).tom];
        return { background: t.bg, color: t.fg, fontSize: 11, fontWeight: 700, padding: '0', borderRadius: 20, width: 118, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', lineHeight: '21px' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' }; })(),
      gestorCliente: this.gestorDe(u.grupo),
      expandida: s.expUsuario === u.id,
      toggleExpand: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ expUsuario: s.expUsuario === u.id ? null : u.id, openUserMenu: null }); },
      fichaTelefone: ((this.userFichas || {})[u.id] || {}).telefone || '—',
      fichaEmail: ((this.userFichas || {})[u.id] || {}).email || '—',
      fichaContrato: ((this.userFichas || {})[u.id] || {}).contrato || '—',
      fichaDesde: ((this.userFichas || {})[u.id] || {}).desde || '—',
      emAtivacao: !!u.etapaAtivacao,
      abrirAtivacao: (e) => { e.stopPropagation(); this.setState({ screen: 'ativacao', openUserMenu: null, ativacaoAberta: u.ativacaoId }); },
      selected: !!s.selectedUsers[u.nome],
      toggleSelect: (e) => { e.stopPropagation(); this.setState({ selectedUsers: { ...s.selectedUsers, [u.nome]: !s.selectedUsers[u.nome] } }); },
      menuOpen: s.openUserMenu === u.nome,
      grupoVis: s.demoModo ? this.mascarar(u.grupo) : u.grupo,
      ehMonitorado: u.tipo === 'Usuário',
      toggleMenu: (e) => { e.stopPropagation(); this.setState({ openUserMenu: s.openUserMenu === u.nome ? null : u.nome }); },
      openLog: (e) => { e.stopPropagation(); this.setState({ logModal: { kind: 'usuario', id: u.id, label: u.id + ' · ' + u.nome }, openUserMenu: null }); },
      openFicha: (e) => { e.stopPropagation(); this.navPara('usuarioFicha', { fichaUser: u.id, openUserMenu: null }); },
    })).filter(noEscopo).filter(u => searchMatch(s.search.usuarios, [u.nome, u.tipo, u.grupo, u.dispositivo, u.status, u.etapaAtivacao, u.finLabel, u.responsavel, u.fichaTelefone, u.fichaEmail, u.fichaContrato, u.finTituloLinha, this.gestorDe(u.grupo)]));
    const selectedUserCount = Object.values(s.selectedUsers).filter(Boolean).length;
    const clearUserSelection = () => this.setState({ selectedUsers: {} });
    const closeUserMenu = () => this.setState({ openUserMenu: null });

    const atendimentos = this.atendimentosData.filter(noEscopo).map(at => {
      const bt = this.tipoBadge[at.tipo]; const st = this.atendimentoStatusStyle[at.status];
      return {
        ...at,
        openFn: () => this.navPara('atendimento', { revelaJustificativa: '', casoAtivo: at.id }),
        tipoStyle: { background: bt.bg, color: bt.fg, fontSize: 11, fontWeight: 700, padding: '0', lineHeight: '21px', borderRadius: 6, width: 110, boxSizing: 'border-box', display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
        statusStyle: { background: st.bg, color: st.fg, fontSize: 11, fontWeight: 700, padding: '0', borderRadius: 20, width: 118, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', lineHeight: '21px' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
        gestorCliente: this.gestorDe(at.grupo),
        temFichaUsuario: !!this.idDoUsuario(at.usuario),
        verUsuario: (e) => { if (e && e.stopPropagation) e.stopPropagation();
          const id = this.idDoUsuario(at.usuario);
          if (!id) return;
          this.setState({ openAtMenu: null }); this.navPara('usuarioFicha', { fichaUser: id }); },
        verDispositivo: (e) => { if (e && e.stopPropagation) e.stopPropagation();
          this.setState({ openAtMenu: null }); this.navPara('dispositivoFicha', { fichaDevice: at.dispositivo }); },
        expandida: s.expAtendimento === at.id,
        toggleExpand: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ expAtendimento: s.expAtendimento === at.id ? null : at.id, openAtMenu: null }); },
        menuOpen: s.openAtMenu === at.id,
        toggleMenu: (e) => { e.stopPropagation(); this.setState({ openAtMenu: s.openAtMenu === at.id ? null : at.id }); },
        openLog: (e) => { e.stopPropagation(); this.setState({ logModal: { kind: 'atendimento', id: at.id, label: at.id + ' · ' + at.usuario }, openAtMenu: null }); },
      selected: !!s.selectedAtendimentos[at.id],
        toggleSelect: (e) => { e.stopPropagation(); this.setState({ selectedAtendimentos: { ...s.selectedAtendimentos, [at.id]: !s.selectedAtendimentos[at.id] } }); },
      };
    }).filter(at => (this._noPeriodo ? this._noPeriodo('atendimentos', at.data) : true))
      .filter(at => searchMatch(s.search.atendimentos, [at.usuario, at.dispositivo, at.tipo, at.operador, at.grupo, at.status, at.data, at.hora, at.duracao, at.desfecho, at.canal, this.gestorDe(at.grupo)]));

    const grupoDoUsuario = (this.roleProfiles[s.role] || {}).grupo || null;
    const estoqueContrato = this.devices
      .filter(d => grupoDoUsuario && d.grupo === grupoDoUsuario && (d.usuario === 'Disponível' || d.usuario === '—'))
      .map(d => ({ ...d,
        statusStyle: { background: this.deviceStatusColors[d.status].bg, color: this.deviceStatusColors[d.status].fg,
          fontSize: 11, fontWeight: 700, padding: '0', borderRadius: 20, width: 118, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', lineHeight: '21px' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
        idLabel: this.imeiModels.includes(d.modelo) ? 'IMEI' : 'ESN',
        disponivel: ['Em uso', 'Em estoque', 'Entregue', 'Aguardando teste guiado'].includes(d.status),
        transitoLabel: d.emTransito ? 'Em trânsito · ' + d.emTransito : '',
      }));

    const candidatosGestor = this.users
      .filter(u => u.grupo === ((this.roleProfiles[s.role] || {}).grupo || 'Mineração Vale Sul') && u.tipo !== 'Usuário')
      .map(u => ({ id: u.id, label: u.nome + ' · ' + u.tipo }));
    const transfNome = (candidatosGestor.find(c => c.id === s.transfPara) || {}).label || '';
    const transfPodeSeguir = !!s.transfPara;
    const transfBtnStyle = transfPodeSeguir
      ? { background: '#6F61D3', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 18px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer' }
      : { background: '#F1F1F5', color: '#B3B5C0', border: 'none', borderRadius: 8, padding: '9px 18px', fontSize: 12.5, fontWeight: 700, cursor: 'default' };

    const finTabStyles = {}, setFinTab = {};
    ['faturas', 'contrato'].forEach(k => {
      finTabStyles[k] = { ...this.tabBase, ...(s.finTab === k ? this.tabActive : {}) };
      setFinTab[k] = () => this.setState({ finTab: k });
    });
    const finPosVenda = s.role === 'posvenda';
    const finGruposCliente = Object.keys(this.contratosPorGrupo);
    const finGrupoNome = finPosVenda
      ? (s.finClienteSel || finGruposCliente[0])
      : ((this.roleProfiles[s.role] || {}).grupo || 'Família Ramos');
    const finContrato = this.contratosPorGrupo[finGrupoNome] || this.contratosPorGrupo['Família Ramos'];
    const money = (n) => 'R$ ' + n.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    const fonteFaturas = s.role === 'cliente_novo'
      ? [{ id: 'FT-4501', competencia: 'Agosto 2026', vencimento: '10/08/26', valor: 199.00, status: 'Paga', meio: 'Cartão · final 8820', nf: 'NF 18.470', pagaEm: '10/08/26' }]
      : this.faturas;
    const faturas = fonteFaturas.map(f => ({ ...f,
      valor: f.status === 'Vencida' ? finContrato.valorMes * 1.125 : finContrato.valorMes,
      valorLabel: money(f.status === 'Vencida' ? finContrato.valorMes * 1.125 : finContrato.valorMes),
      statusStyle: { background: this.faturaStatusStyle[f.status].bg, color: this.faturaStatusStyle[f.status].fg,
        fontSize: 11, fontWeight: 700, padding: '0', borderRadius: 20, width: 118, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', lineHeight: '21px' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
      detalhe: f.pagaEm ? 'paga em ' + f.pagaEm : f.status === 'Vencida' ? 'em aberto' : 'vence em ' + f.vencimento,
      temNf: !!f.nf,
      abrirNoErp: () => this.setState({ compartilharFeito: 'Abrindo ' + f.competencia + ' no Omie · fatura e nota fiscal' }),
    }));
    const finVencidas = faturas.filter(f => f.status === 'Vencida');
    const finPessoaFisica = finContrato.doc.length <= 14;
    const finTemVencida = finVencidas.length > 0;
    const finValorVencido = money(finVencidas.reduce((t, f) => t + f.valor, 0));
    const etapasCancel = this.etapasCancelamento.map((e, i) => ({ ...e,
      ordem: i + 1,
      bolinha: { width: 22, height: 22, borderRadius: '50%', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 10.5, fontWeight: 700,
        background: e.estado === 'feito' ? '#0AA83B' : e.estado === 'atual' ? '#6F61D3' : '#EFF0F6',
        color: e.estado === 'pendente' ? '#9FA1AC' : '#fff' },
      tituloStyle: { fontSize: 12.5, fontWeight: e.estado === 'pendente' ? 400 : 700, color: e.estado === 'pendente' ? '#9FA1AC' : '#24262B' },
      isAtual: e.estado === 'atual',
    }));

    const tog = (t, canal) => {
      const k = t.key + ':' + canal;
      return s.notifCanais[k] !== undefined ? s.notifCanais[k] : t[canal];
    };
    const chipNotif = (ativo) => ({ width: 30, height: 17, borderRadius: 20, flex: 'none', cursor: 'pointer',
      background: ativo ? '#6F61D3' : '#D7D9E3', display: 'flex', alignItems: 'center', padding: 2,
      justifyContent: ativo ? 'flex-end' : 'flex-start' });
    const notifTipos = this.tiposNotificacao.map(t => ({
      ...t,
      emailOn: tog(t, 'email'), plataformaOn: tog(t, 'plataforma'), whatsappOn: tog(t, 'whatsapp'),
      emailStyle: chipNotif(tog(t, 'email')), plataformaStyle: chipNotif(tog(t, 'plataforma')), whatsappStyle: chipNotif(tog(t, 'whatsapp')),
      toggleEmail: () => this.setState({ notifCanais: { ...s.notifCanais, [t.key + ':email']: !tog(t, 'email') }, notifSujo: true }),
      togglePlataforma: () => this.setState({ notifCanais: { ...s.notifCanais, [t.key + ':plataforma']: !tog(t, 'plataforma') }, notifSujo: true }),
      toggleWhatsapp: () => this.setState({ notifCanais: { ...s.notifCanais, [t.key + ':whatsapp']: !tog(t, 'whatsapp') }, notifSujo: true }),
    }));

    const liaAbas = [
      { k: 'inicio', l: 'Início' }, { k: 'mensagens', l: 'Mensagens' }, { k: 'ajuda', l: 'Ajuda' }, { k: 'novidades', l: 'Novidades' },
    ].map(a => ({ key: a.k, label: a.l, ativa: s.liaAba === a.k,
      style: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, padding: '9px 4px',
        background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit',
        fontSize: 10.5, fontWeight: 700, color: s.liaAba === a.k ? '#6F61D3' : '#9FA1AC' },
      pickFn: () => this.setState({ liaAba: a.k, liaVista: a.k === 'mensagens' ? 'lista' : s.liaVista, ajudaTopico: null, ajudaBusca: '' }) }));
    const ajudaTopicoAtual = s.ajudaTopico || null;
    const ajudaBuscaQ = q(s.ajudaBusca || '');
    const abrirArtigo = () => this.setState({ compartilharFeito: 'Artigo aberto na base de conhecimento' });
    const topicoAberto = ajudaTopicoAtual ? this.ajudaTopicos.find(t => t.key === ajudaTopicoAtual) : null;
    const ajudaTopicos = this.ajudaTopicos.map(t => {
      const c = this.ajudaCores[t.key] || { bg: '#F1F1F5', fg: '#6B6E79' };
      return {
      ...t,
      iconeStyle: { width: 30, height: 30, borderRadius: 8, background: c.bg, color: c.fg, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' },
      ehManuaisIcone: !!t.ehManuais,
      qtd: t.ehManuais ? this.manuaisDispositivo.length : t.artigos.length,
      qtdLabel: (t.ehManuais ? this.manuaisDispositivo.length : t.artigos.length) + (t.ehManuais ? ' manuais' : ' artigos'),
      abrirFn: () => this.setState({ ajudaTopico: t.key }),
    }; });
    const ajudaResultados = ajudaBuscaQ
      ? this.ajudaTopicos.flatMap(t => t.ehManuais
          ? this.manuaisDispositivo.filter(m => q(m.modelo + ' ' + m.tipo).includes(ajudaBuscaQ))
              .map(m => ({ titulo: m.modelo + ' — ' + m.tipo, min: m.tam, topico: t.nome, abrirFn: () => this.baixarArquivo('manual-' + m.modelo + '.txt', 'Manual ' + m.modelo + ' — ' + m.tipo, 'text/plain') }))
          : t.artigos.filter(a => q(a.titulo).includes(ajudaBuscaQ))
              .map(a => ({ ...a, topico: t.nome, abrirFn: abrirArtigo })))
      : [];
    const ajudaBuscando = !!ajudaBuscaQ;
    const ajudaSemResultado = ajudaBuscando && ajudaResultados.length === 0;
    const ajudaTopicoNome = topicoAberto ? topicoAberto.nome : '';
    const ajudaTopicoDesc = topicoAberto ? topicoAberto.desc : '';
    const ajudaTopicoEhManuais = !!(topicoAberto && topicoAberto.ehManuais);
    const ajudaTopicoArtigos = topicoAberto && !topicoAberto.ehManuais
      ? topicoAberto.artigos.map(a => ({ ...a, abrirFn: abrirArtigo })) : [];
    const manuais = this.manuaisDispositivo.map(m => ({ ...m,
      baixarFn: () => this.baixarArquivo('manual-' + m.modelo + '.txt', 'Manual ' + m.modelo + ' — ' + m.tipo, 'text/plain') }));
    const novidadesDeComunicados = (s.cmNovos || []).filter(c => !c.agendado && /App/.test(c.canais))
      .map(c => ({ titulo: c.titulo, data: c.data, tipo: c.tipo, texto: c.texto }));
    const novidades = novidadesDeComunicados.concat(this.novidadesPlataforma).map(n => {
      const t = this.novidadeTipos[n.tipo] || this.novidadeTipos.funcionalidade;
      return { ...n,
        tag: t.label,
        ehVersao: n.tipo === 'versao',
        ehAviso: n.tipo === 'aviso',
        ehComum: n.tipo !== 'aviso' && n.tipo !== 'versao',
        tagStyle: { background: t.bg, color: t.fg, fontSize: 9.5, fontWeight: 700, padding: '2px 8px', borderRadius: 4, whiteSpace: 'nowrap', flex: 'none' },
        cardStyle: { border: '1px solid #E7E8F0', borderLeft: '3px solid ' + t.accent, borderRadius: 10, padding: '12px 13px' },
        iconeStyle: { width: 22, height: 22, borderRadius: 6, background: t.bg, color: t.fg, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' },
      };
    });

    const mk = s.metricaLia ? this.seriesLia[s.metricaLia] : null;
    const mkSerie = mk ? (mk.series[s.metricaPeriodo] || mk.series['7d']) : [];
    const mkMax = mkSerie.length ? Math.max(...mkSerie) : 1;
    const mkMin = mkSerie.length ? Math.min(...mkSerie) : 0;
    const metricaLiaAberta = !!mk;
    const metricaLiaDados = mk ? {
      titulo: mk.titulo, unidade: mk.unidade, cor: mk.cor,
      atual: mkSerie[mkSerie.length - 1] + mk.unidade,
      minimo: mkMin + mk.unidade, maximo: mkMax + mk.unidade,
      media: Math.round(mkSerie.reduce((a, b) => a + b, 0) / mkSerie.length) + mk.unidade,
      pontos: mkSerie.map((v, i) => (i / Math.max(1, mkSerie.length - 1)) * 100 + ',' + (100 - ((v - mkMin) / Math.max(1, mkMax - mkMin)) * 84 - 8)).join(' '),
      barras: mkSerie.map(v => ({ style: { flex: 1, minWidth: 3, borderRadius: 2, background: mk.cor,
        height: Math.max(4, Math.round(((v - mkMin) / Math.max(1, mkMax - mkMin)) * 52) + 8) } })),
    } : {};
    const metricaPeriodos = [{ k: '24h', l: '24 horas' }, { k: '7d', l: '7 dias' }, { k: '30d', l: '30 dias' }].map(p => ({
      label: p.l, style: { ...this.tabBase, ...(s.metricaPeriodo === p.k ? this.tabActive : {}), minWidth: 88, padding: '6px 12px', fontSize: 11.5, cursor: 'pointer' },
      pickFn: () => this.setState({ metricaPeriodo: p.k }),
    }));

    const perfilTabStyles = {}, setPerfilTab = {};
    ['dados', 'seguranca', 'grupo'].forEach(k => {
      perfilTabStyles[k] = { ...this.tabBase, ...(s.perfilTab === k ? this.tabActive : {}) };
      setPerfilTab[k] = () => this.setState({ perfilTab: k });
    });
    const perfilAtual = this.roleProfiles[s.role] || this.roleProfiles.admin;
    const perfilGrupoNome = perfilAtual.grupo || (perfilAtual.parente ? 'Família Ramos' : null);
    const perfilGrupo = this.groups.find(g => g.nome === perfilGrupoNome) || null;
    const perfilVigencias = (this.gestorVigencias[perfilGrupoNome] || []).map(vg => ({
      ...vg,
      periodo: vg.ate ? vg.de + ' a ' + vg.ate : 'desde ' + vg.de,
      atualStyle: { background: vg.ate ? '#F1F1F5' : '#E8FBEA', color: vg.ate ? '#6B6E79' : '#0AA83B',
        fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 5, width: 62, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
      atualLabel: vg.ate ? 'Anterior' : 'Atual',
      motivoLabel: vg.motivo || '—',
    }));
    const sessoes = this.sessoesAtivas.filter(x => !(s.sessoesEncerradas || {})[x.dispositivo] && !(s.sessoesEncerradas || {}).todas || x.atual).map(x => ({ ...x,
      atualStyle: { background: '#E8FBEA', color: '#0AA83B', fontSize: 9.5, fontWeight: 700, padding: '2px 7px', borderRadius: 4, whiteSpace: 'nowrap', flex: 'none' },
      encerrarFn: () => this.setState({ confirmar: { titulo: 'Encerrar esta sessão?', texto: 'O acesso em ' + x.dispositivo + ' será desconectado imediatamente.', rotulo: 'Encerrar', destrutivo: true, acao: 'sessao', alvo: x.dispositivo } }),
    }));
    const idiomas = [
      { key: 'pt', label: 'Português' }, { key: 'en', label: 'English' }, { key: 'es', label: 'Español' },
    ].map(i => ({ ...i, style: { ...this.tabBase, ...(s.idioma === i.key ? this.tabActive : {}), minWidth: 104, padding: '8px 12px', cursor: 'pointer' },
      pickFn: () => this.setState({ idioma: i.key }) }));

    const relTabStyles = {}, setRelTab = {};
    ['relatorios', 'medicao', 'laudos'].forEach(k => {
      relTabStyles[k] = { ...this.tabBase, ...(s.relTab === k ? this.tabActive : {}) };
      setRelTab[k] = () => this.setState({ relTab: k });
    });
    const medTodasBase = [];
    const medAbertaRef = null;
    const grupoMed = (() => {
      const alvo = (s.medicoesNovas || []).concat(this._medTodasCache || []).find(m => m.id === s.medicaoAberta);
      return this.groups.find(g => g.nome === (alvo ? alvo.cliente : 'Mineração Vale Sul')) || this.groups[0];
    })();
    const medExpor = s.exporSemUso[grupoMed.nome] !== undefined ? s.exporSemUso[grupoMed.nome] : grupoMed.exporSemUso;
    const medicaoLinhas = this.medicaoLinhas.map(l => ({
      ...l,
      tipoStyle: { background: this.medicaoTipos[l.tipo].bg, color: this.medicaoTipos[l.tipo].fg, fontSize: 10, fontWeight: 700,
        padding: '3px 6px', borderRadius: 5, width: 94, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap' },
      usoStyle: { background: l.semUso ? '#FDE9E4' : '#E8FBEA', color: l.semUso ? '#D6431B' : '#0AA83B', fontSize: 10, fontWeight: 700,
        padding: '3px 7px', borderRadius: 5, width: 68, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap' },
      usoLabel: l.semUso ? 'Sem uso' : 'Em uso',
      diasLabel: l.diasSemUso === 0 ? 'hoje' : l.diasSemUso === 1 ? '1 dia' : l.diasSemUso + ' dias',
      diasStyle: { fontSize: 12, fontWeight: l.diasSemUso > 30 ? 700 : 400, color: l.diasSemUso > 90 ? '#D6431B' : l.diasSemUso > 30 ? '#B15E00' : '#24262B', whiteSpace: 'nowrap' },
      localLabel: l.corredor,
    }));
    const medTotal = medicaoLinhas.length;
    const brl = (n) => 'R$ ' + n.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    const medSemUso90 = medicaoLinhas.filter(l => l.diasSemUso > 90).length;
    const medValorOcioso = medicaoLinhas.filter(l => l.semUso).reduce((t, l) => t + l.valorMensal, 0);
    const medValorIndenizacao = 15169.22;
    const faixasDef = [
      { rotulo: '0 a 30 dias', min: 0, max: 30 },
      { rotulo: '31 a 90 dias', min: 31, max: 90 },
      { rotulo: 'acima de 90 dias', min: 91, max: 99999 },
    ];
    const maiorFaixa = Math.max(1, ...faixasDef.map(f => medicaoLinhas.filter(l => l.diasSemUso >= f.min && l.diasSemUso <= f.max).length));
    const medFaixas = faixasDef.map(f => {
      const n = medicaoLinhas.filter(l => l.diasSemUso >= f.min && l.diasSemUso <= f.max).length;
      return { rotulo: f.rotulo, qtd: n,
        barStyle: { height: 14, borderRadius: 3, width: Math.round((n / maiorFaixa) * 100) + '%', minWidth: n ? 3 : 0,
          background: f.min > 90 ? '#D6431B' : f.min > 30 ? '#B15E00' : '#6F61D3' } };
    });
    const medUsados = medicaoLinhas.filter(l => !l.semUso).length;
    const medSemUso = medTotal - medUsados;
    const medPct = Math.round((medUsados / medTotal) * 100);
    const medicoesGeradas = this.medicoesGeradas.map(m => ({
      ...m,
      envioStyle: { background: m.envio === 'Automático' ? '#F2F0FC' : '#EFF0F4', color: m.envio === 'Automático' ? '#5949C2' : '#6B6E79',
        fontSize: 10, fontWeight: 700, padding: '3px 7px', borderRadius: 5, width: 82, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap' },
      usoLabel: m.usados + ' de ' + m.disponibilizados,
    }));
    const clientesMed = this.groups.map(g => g.nome);
    const medTodas = (s.medicoesNovas || []).slice();
    clientesMed.forEach((nome, gi) => {
      this.medicoesGeradas.forEach((m, mi) => {
        if ((gi + mi) % 2 === 1 && gi > 0) return;
        const disp = Math.max(1, m.disponibilizados - gi);
        const usa = Math.max(1, Math.min(disp, m.usados - (gi % 2)));
        medTodas.push({ ...m,
          id: 'MD-' + (2600 + gi * 20 + (this.medicoesGeradas.length - mi)),
          cliente: nome,
          disponibilizados: disp,
          usados: usa,
          valor: usa * (this.clienteValores[nome] || 68.5),
          envio: gi % 3 === 2 ? 'Manual' : m.envio,
          destinatario: m.destinatario,
        });
      });
    });
    this._medTodasCache = medTodas;
    const medViewStyles = {}, setMedView = {};
    ['atual', 'historico', 'envio'].forEach(k => {
      medViewStyles[k] = { ...this.tabBase, ...(s.medicaoView === k ? this.tabActive : {}), minWidth: 96, fontSize: 11.5, padding: '6px 12px' };
      setMedView[k] = () => this.setState({ medicaoView: k });
    });

    const groupTypeColor = { Familiar: { bg: '#E8FBEA', fg: '#0AA83B' }, Empresarial: { bg: '#EAF3FE', fg: '#1D6FB8' } };
    const modeloColor = { B2B: { bg: '#FFE9D6', fg: '#A34700' }, B2C: { bg: '#F2F0FC', fg: '#5949C2' }, B2B2C: { bg: '#EFF0F4', fg: '#6B6E79' } };
    const groups = this.groups.filter(g => !meuGrupo || g.nome === meuGrupo).map(g => {
      const expor = s.exporSemUso[g.nome] !== undefined ? s.exporSemUso[g.nome] : g.exporSemUso;
      return { ...g,
        desde: (() => { const d = (this.contratosPorGrupo[g.nome] || {}).desde;
          return d ? d.replace(/\/(\d{2})(\d{2})$/, '/$2') : '—'; })(),
        desdeHora: (this.contratosPorGrupo[g.nome] || {}).desde
          ? ['09:14', '10:02', '11:35', '14:48', '16:20'][String(g.nome).length % 5] : '',
        respComercial: this.clienteResponsavel[g.nome] || 'a definir',
        selected: !!(s.selectedClientes || {})[g.nome],
        toggleSelect: (e) => { if (e && e.stopPropagation) e.stopPropagation();
          this.setState({ selectedClientes: { ...(s.selectedClientes || {}), [g.nome]: !(s.selectedClientes || {})[g.nome] } }); },
        expandida: s.expCliente === g.nome,
        toggleExpand: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ expCliente: s.expCliente === g.nome ? null : g.nome, openClienteMenu: null }); },
        licencasLabel: (() => { const c = this.contratosPorGrupo[g.nome];
          return c ? c.contratados + ' contratadas · ' + c.emUso + ' em uso' : '—'; })(),
        menuOpen: s.openClienteMenu === g.nome,
        toggleMenu: (e) => { e.stopPropagation(); this.setState({ openClienteMenu: s.openClienteMenu === g.nome ? null : g.nome }); },
        typeStyle: { background: groupTypeColor[g.tipo].bg, color: groupTypeColor[g.tipo].fg, fontSize: 11, fontWeight: 700, padding: '0', lineHeight: '21px', borderRadius: 6, width: 110, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', boxSizing: 'border-box', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
        modeloStyle: { background: modeloColor[g.modelo].bg, color: modeloColor[g.modelo].fg, fontSize: 10.5, fontWeight: 700, padding: '3px 8px', borderRadius: 5, whiteSpace: 'nowrap' },
        exporLigado: expor,
        idCli: 'CL-' + String(100 + (this.groups.findIndex(x => x.nome === g.nome) + 1)),
        selected: !!(s.selectedClientes || {})[g.nome],
        toggleSelect: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ selectedClientes: { ...(s.selectedClientes || {}), [g.nome]: !(s.selectedClientes || {})[g.nome] } }); },
        ...(() => {
          const mods = [...new Set(this.devices.filter(d => d.grupo === g.nome).map(d => d.modelo))];
          const paleta = [{ bg: '#F0EDFB', fg: '#5949C2' }, { bg: '#EAF3FE', fg: '#1D6FB8' }, { bg: '#E8F7EC', fg: '#0A7A2E' }, { bg: '#FFF3D6', fg: '#8A5B00' }, { bg: '#FDEBE6', fg: '#B03318' }];
          return {
            modelosLabel: mods.join(' · ') || '—',
            semModelo: mods.length === 0,
            temMaisModelos: mods.length > 2,
            modelosExtras: Math.max(0, mods.length - 2),
            modelosIcones: mods.slice(0, 2).map((m, mi) => ({
              sigla: m.replace(/^(EV0?|SP)/, '').slice(0, 4) || m.slice(0, 4),
              titulo: m + ' · ' + this.devices.filter(d => d.grupo === g.nome && d.modelo === m).length + ' em uso',
              style: { ...paleta[mi % paleta.length], background: paleta[mi % paleta.length].bg, color: paleta[mi % paleta.length].fg,
                font: "700 9.5px 'Vin Mono',monospace", letterSpacing: '.03em', padding: '4px 0', borderRadius: 5, width: 42,
                display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', flex: 'none' },
            })),
          };
        })(),
        ...(() => {
          const alarmes30 = this.alarmsData.filter(a => a.grupo === g.nome).length * 7 + (String(g.nome).length % 5);
          const semUso = this.devices.filter(d => d.grupo === g.nome && !d.usuario).length;
          const fin = this.situacaoFinanceira(g.nome);
          const tomFin = fin.tom === 'ok' ? { bg: '#E8F7EC', fg: '#0A7A2E' }
            : fin.tom === 'aviso' ? { bg: '#FFF3D6', fg: '#8A5B00' } : { bg: '#FDEBE6', fg: '#B03318' };
          return {
            kpiAlarmes: String(alarmes30),
            kpiAlarmesStyle: { font: "800 17px 'Vin Mono',monospace", lineHeight: 1, color: alarmes30 > 20 ? '#B15E00' : '#241E3D' },
            kpiSemUso: String(semUso),
            kpiSemUsoStyle: { font: "800 17px 'Vin Mono',monospace", lineHeight: 1, color: semUso > 0 ? '#B15E00' : '#241E3D' },
            finLabel: fin.label,
            finNota: fin.detalhe || 'sem pendência',
            situacao: (() => {
              const e = this.clienteEstados[g.nome];
              if (!e) return 'Ativo';
              return e === 'Rascunho' ? 'Rascunho' : e === 'Contrato ou OS' ? 'Em ativação' : e;
            })(),
            situacaoStyle: (() => {
              const e = this.clienteEstados[g.nome];
              const pal = !e ? { bg: '#E8F7EC', fg: '#0A7A2E' }
                : e === 'Rascunho' ? { bg: '#F3F4F9', fg: '#6B6E79' }
                : { bg: '#FFF3D6', fg: '#8A5B00' };
              return { background: pal.bg, color: pal.fg, fontSize: 11, fontWeight: 700, padding: '0',
                lineHeight: '21px', borderRadius: 20, width: 118, display: 'inline-block',
                textAlign: 'center', whiteSpace: 'nowrap', flex: 'none' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' };
            })(),
            finTitulo: 'Financeiro: ' + fin.label + (fin.detalhe ? ' · ' + fin.detalhe : ''),
            finBadgeStyle: { background: tomFin.bg, color: tomFin.fg, fontSize: 11, fontWeight: 700, padding: '0', lineHeight: '21px', borderRadius: 20, width: 118, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', flex: 'none' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
            cartaoStyle: (() => {
              const cores = { ok: '#0AA83B', atraso: '#F0B429', amarelo: '#E9A400', vermelho: '#D6431B', rescisao: '#8E1B06' };
              return { width: 13, height: 18, borderRadius: 2.5, background: cores[fin.estagio || 'ok'] || '#D6431B',
                flex: 'none', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,.14)' };
            })(),
          };
        })(),
        nomeVis: s.demoModo ? this.mascarar(g.nome) : g.nome,
        gestorVis: s.demoModo ? this.mascarar(g.gestor) : g.gestor,
        abrirFicha: () => { this.setState({ clienteAberto: g.nome }); this.setScreen('clienteFicha'); },
        toggleExpor: () => this.setState({ exporSemUso: { ...s.exporSemUso, [g.nome]: !expor } }),
      };
    }).filter(g => {
      const meuNome = (this.roleProfiles[s.role] || {}).nome;
      const soMinha = (s.cliFiltro || 'Meus clientes') === 'Meus clientes' && ['comercial', 'posvenda'].includes(s.role);
      return !soMinha || this.clienteResponsavel[g.nome] === meuNome;
    }).filter(g => searchMatch(s.search.usuarios, [g.nome, g.tipo, g.modelo, g.membros, g.gestor, g.contrato, g.medicaoLabel, g.modelosLabel, this.clienteResponsavel[g.nome]]));

    const diasSemana = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];
    const operators = this.operators.map((o, oi) => ({ ...o,
      situacaoNota: o.st === 'busy' ? 'Em atendimento agora · ' + o.emAtendimento
        : o.st === 'ok' ? 'Disponível no plantão ' + o.plantao + ' · 12/36'
        : 'Fora de escala · substituto ' + (this.operators[(oi + 1) % this.operators.length] || {}).nome,
      semana: diasSemana.map((sg, di) => {
        const folga = (oi + di) % 2 === 1;
        return { sigla: sg, style: { width: 22, height: 22, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 9.5, fontWeight: 700, flex: 'none',
          background: folga ? '#F3F4F9' : '#F2F0FC', color: folga ? '#B7B9C4' : '#5949C2' } };
      }),
      tempoResposta: (7 + ((oi * 3) % 9)) + 's',
      trStyle: { font: "800 17px 'Vin Mono',monospace", lineHeight: 1, marginTop: 2, color: (7 + ((oi * 3) % 9)) > 12 ? '#B15E00' : '#0AA83B' },
      atendendoNota: o.emAtendimento === '—' ? 'sem caso aberto' : 'caso ' + o.emAtendimento, statusStyle: { background: this.operatorStatusStyle[o.st].bg, color: this.operatorStatusStyle[o.st].fg, fontSize: 11, fontWeight: 700, padding: '0', borderRadius: 20, width: 118, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', lineHeight: '21px' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
      expandida: s.expOperador === o.id,
      toggleExpand: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ expOperador: s.expOperador === o.id ? null : o.id, openOpMenu: null }); },
      turnoLabel: o.turno === 'noturno' ? 'Noturno · 19h–07h' : 'Diurno · 07h–19h',
      menuOpen: s.openOpMenu === o.id,
      toggleMenu: (e) => { e.stopPropagation(); this.setState({ openOpMenu: s.openOpMenu === o.id ? null : o.id }); },
      selected: !!s.selectedOperadores[o.id],
      toggleSelect: (e) => { e.stopPropagation(); this.setState({ selectedOperadores: { ...s.selectedOperadores, [o.id]: !s.selectedOperadores[o.id] } }); },
    }))
      .filter(o => searchMatch(s.search.operadores, [o.nome, o.supervisor, o.plantao, o.status, o.emAtendimento]));

    const nd = s.nd;
    const ndForn = this.fornecedores.find(f => f.nome === nd.fornecedor) || null;
    const ndModelos = ndForn ? ndForn.modelos : [];
    const ndModelo = ndModelos.find(m => m.codigo === nd.modelo) || null;
    const ndIdentLabel = ndForn ? ndForn.ident : 'IMEI / ESN';
    const ndNeedsSim = !!ndForn && ndForn.rede === 'celular';
    const ndRedeNota = !ndForn ? '' : ndForn.rede === 'satelite'
      ? 'Modelo satelital — não requer SIM card.'
      : ndForn.rede === 'ble' ? 'Modelo Bluetooth — não requer SIM card.' : '';
    let ndIdPreview = '—';
    if (ndForn && ndModelo) {
      const pre = ndForn.prefixo + ndModelo.cod;
      const seq = this.devices.filter(d => d.id.startsWith(pre))
        .map(d => parseInt(d.id.slice(pre.length), 10)).filter(n => !isNaN(n));
      const next = (seq.length ? Math.max(...seq) : 0) + 1;
      ndIdPreview = pre + String(next).padStart(4, '0');
    }
    const setNd = (k) => (e) => this.setState({ nd: { ...s.nd, [k]: e.target.value }, ndSaved: false });
    const ndCanSave = !!(nd.fornecedor && nd.modelo && nd.ident);
    const ndSaveStyle = ndCanSave
      ? { background: '#6F61D3', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 20px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer' }
      : { background: '#F1F1F5', color: '#B3B5C0', border: 'none', borderRadius: 8, padding: '10px 20px', fontSize: 12.5, fontWeight: 700, cursor: 'default' };
    const ndSimOptions = this.simcards.filter(sc => sc.status === 'Disponível').map(sc => ({
      ...sc, label: sc.iccid + ' · ' + sc.operadora + ' · ' + sc.modelo + ' · ' + sc.linha,
    }));

    const catTabStyles = {};
    const setCatTab = {};
    ['fornecedores', 'modelos', 'acessorios'].forEach(k => {
      catTabStyles[k] = { ...this.tabBase, ...(s.catTab === k ? this.tabActive : {}) };
      setCatTab[k] = () => this.setState({ catTab: k });
    });
    const catFornecedores = this.fornecedores.map(f => {
      const d = this.fornecedorDados[f.nome] || {};
      const qtd = this.devices.filter(dv => f.modelos.some(m => m.codigo === dv.modelo)).length;
      return {
        nome: f.nome, prefixo: f.prefixo, ident: f.ident, ...d,
        redeLabel: f.rede === 'celular' ? 'Celular' : f.rede === 'satelite' ? 'Satelital' : 'Bluetooth',
        modelosLabel: f.modelos.length ? f.modelos.map(m => m.codigo).join(', ') : 'Nenhum modelo cadastrado',
        qtdModelos: f.modelos.length, qtdDispositivos: qtd,
        semModelos: f.modelos.length === 0,
        expandida: s.expandedForn === f.nome,
        toggleExpand: () => this.setState({ expandedForn: s.expandedForn === f.nome ? null : f.nome }),
        redeStyle: { background: f.rede === 'celular' ? '#EAF3FE' : f.rede === 'satelite' ? '#F2F0FC' : '#F1F1F5',
          color: f.rede === 'celular' ? '#1D6FB8' : f.rede === 'satelite' ? '#5949C2' : '#6B6E79',
          fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 5, width: 74, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap' },
      };
    }).filter(f => searchMatch(s.search.dispositivos, [f.nome, f.pais, f.contato, f.email, f.ident, f.prefixo, f.modelosLabel, f.redeLabel]));
    const catModelos = [];
    this.fornecedores.forEach(f => f.modelos.forEach(m => {
      const d = this.modeloDados[m.codigo] || {};
      catModelos.push({
        codigo: m.codigo, fornecedor: f.nome, cod: m.cod, ident: f.ident, ...d,
        emUso: this.devices.filter(dv => dv.modelo === m.codigo).length,
        mensagensStyle: { background: d.mensagens === 'Sim' ? '#E8FBEA' : '#F1F1F5', color: d.mensagens === 'Sim' ? '#0AA83B' : '#6B6E79',
          fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 5, width: 46, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
        quedaStyle: { background: d.queda === 'Sim' ? '#E8FBEA' : '#F1F1F5', color: d.queda === 'Sim' ? '#0AA83B' : '#6B6E79',
          fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 5, width: 46, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
      });
    }));
    const catModelosFiltrados = catModelos.filter(m => searchMatch(s.search.dispositivos, [m.codigo, m.fornecedor, m.rede, m.bateria, m.autonomia, m.ip, m.ident]));
    const catVazio = catFornecedores.length === 0;
    const catModelosVazio = catModelosFiltrados.length === 0;

    const opCores = { 'Vivo': { bg: '#F0EDFB', fg: '#5949C2' }, 'Claro': { bg: '#FDEBE6', fg: '#B03318' },
      'TIM': { bg: '#EAF3FE', fg: '#1D6FB8' }, 'Oi': { bg: '#E8F7EC', fg: '#0A7A2E' }, 'Multi-operadora': { bg: '#FFF3D6', fg: '#8A5B00' } };
    const simcards = this.simcards.map(sc => ({ ...sc,
      expandida: s.expSimcard === sc.iccid,
      toggleExpand: (e) => { if (e && e.stopPropagation) e.stopPropagation();
        this.setState({ expSimcard: s.expSimcard === sc.iccid ? null : sc.iccid, openSimMenu: null }); },
      clienteDoSim: (() => { const d = (this.devices || []).find(x => x.id === sc.dispositivo);
        return d && d.grupo && d.grupo !== '—' ? d.grupo : 'sem cliente'; })(),
      usuarioDoSim: (() => { const d = (this.devices || []).find(x => x.id === sc.dispositivo);
        return d && d.usuario && d.usuario !== 'Disponível' ? d.usuario : 'sem usuário'; })(),
      operadoraStyle: { ...(opCores[sc.operadora] || { background: '#F3F4F9', color: '#4B4D57' }),
        background: (opCores[sc.operadora] || {}).bg || '#F3F4F9', color: (opCores[sc.operadora] || {}).fg || '#4B4D57',
        fontSize: 11, fontWeight: 700, padding: '0', lineHeight: '21px', borderRadius: 6, width: 110, boxSizing: 'border-box', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap' },
      statusStyle: { background: this.simStatusStyle[sc.status].bg, color: this.simStatusStyle[sc.status].fg, cursor: 'pointer', fontSize: 11, fontWeight: 700, padding: '0', borderRadius: 20, width: 118, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', lineHeight: '21px' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
      openStatusPicker: (e) => { e.stopPropagation(); this.setState({ showStatusPicker: true, statusPickerFor: sc.iccid, statusPickerKind: 'simcard', statusChanged: null, openSimMenu: null }); },
      menuOpen: s.openSimMenu === sc.iccid,
      toggleMenu: (e) => { e.stopPropagation(); this.setState({ openSimMenu: s.openSimMenu === sc.iccid ? null : sc.iccid }); },
      selected: !!s.selectedSimcards[sc.iccid],
      toggleSelect: (e) => { e.stopPropagation(); this.setState({ selectedSimcards: { ...s.selectedSimcards, [sc.iccid]: !s.selectedSimcards[sc.iccid] } }); },
    })).filter(sc => searchMatch(s.search.dispositivos, [sc.iccid, sc.operadora, sc.modelo, sc.plano, sc.linha, sc.status, sc.dispositivo]));
    const simcardsSorted = applySort('simcards', simcards);
    const acessorios = this.acessorios.map(ac => ({ ...ac,
      compatLabel: this.compatibilidadeDe(ac.tipo).label,
      compatResumo: this.compatibilidadeDe(ac.tipo).resumo,
      gestorCliente: this.gestorDe(ac.grupo),
      expandida: s.expAcessorio === ac.id,
      toggleExpand: (e) => { if (e && e.stopPropagation) e.stopPropagation();
        this.setState({ expAcessorio: s.expAcessorio === ac.id ? null : ac.id, openAcessorioMenu: null }); },
      statusStyle: { background: this.acessorioStatusStyle[ac.status].bg, color: this.acessorioStatusStyle[ac.status].fg, cursor: 'pointer', fontSize: 11, fontWeight: 700, padding: '0', borderRadius: 20, width: 118, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', lineHeight: '21px' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
      openStatusPicker: (e) => { e.stopPropagation(); this.setState({ showStatusPicker: true, statusPickerFor: ac.id, statusPickerKind: 'acessorio', statusChanged: null, openAcessorioMenu: null }); },
      menuOpen: s.openAcessorioMenu === ac.id,
      toggleMenu: (e) => { e.stopPropagation(); this.setState({ openAcessorioMenu: s.openAcessorioMenu === ac.id ? null : ac.id }); },
      selected: !!s.selectedAcessorios[ac.id],
      toggleSelect: (e) => { e.stopPropagation(); this.setState({ selectedAcessorios: { ...s.selectedAcessorios, [ac.id]: !s.selectedAcessorios[ac.id] } }); },
    })).filter(ac => searchMatch(s.search.dispositivos, [ac.id, ac.tipo, ac.modelo, ac.status, ac.dispositivo, ac.grupo, ac.compatLabel]))
    const acessoriosSorted = applySort('acessorios', acessorios);
    const laudoTipos = { 'Funcionando': 'Devolução', 'Reparável': 'Avaria', 'Irreparável': 'Sinistro' };
    const laudoTipoPal = { 'Devolução': { bg: '#EAF3FE', fg: '#1D6FB8' }, 'Avaria': { bg: '#FFF3D6', fg: '#B15E00' },
      'Sinistro': { bg: '#FDE9E4', fg: '#D6431B' } };
    const laudos = this.laudos.map(l => ({ ...l,
      gestorCliente: this.gestorDe(l.grupo),
      tipoLaudo: laudoTipos[l.resultado] || 'Avaliação',
      tipoLaudoStyle: (() => { const pal = laudoTipoPal[laudoTipos[l.resultado]] || { bg: '#F1F1F5', fg: '#4B4D57' };
        return { background: pal.bg, color: pal.fg, fontSize: 11, fontWeight: 700, padding: '0', lineHeight: '21px',
          borderRadius: 6, width: 110, boxSizing: 'border-box', display: 'inline-block', textAlign: 'center',
          whiteSpace: 'nowrap', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' }; })(),
      hora: l.hora || ['09:12', '11:40', '14:05', '16:28', '08:55'][(String(l.id).length + String(l.dispositivo || '').length) % 5],
      resultStyle: { background: this.laudoResultStyle[l.resultado].bg, color: this.laudoResultStyle[l.resultado].fg,
        fontSize: 11, fontWeight: 700, padding: '0', borderRadius: 20, width: 118, display: 'inline-block',
        textAlign: 'center', whiteSpace: 'nowrap', lineHeight: '21px', boxSizing: 'border-box',
        border: '1.5px solid ' + (l.indenizar ? '#D6431B' : 'transparent'),
        maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
      expandida: s.expLaudo === l.id,
      toggleExpand: (e) => { if (e && e.stopPropagation) e.stopPropagation();
        this.setState({ expLaudo: s.expLaudo === l.id ? null : l.id, openLaudoMenu: null }); },
      menuOpen: s.openLaudoMenu === l.id,
      toggleMenu: (e) => { e.stopPropagation(); this.setState({ openLaudoMenu: s.openLaudoMenu === l.id ? null : l.id, expLaudo: null }); },
      selected: !!s.selectedLaudos[l.id],
      toggleSelect: (e) => { e.stopPropagation(); this.setState({ selectedLaudos: { ...s.selectedLaudos, [l.id]: !s.selectedLaudos[l.id] } }); },
      expanded: s.expandedLaudo === l.id,
      openFn: () => this.navPara('laudoFicha', { laudoFichaId: l.id, openLaudoMenu: null }),
      toggleExpand: () => this.setState({ expandedLaudo: s.expandedLaudo === l.id ? null : l.id }),
    })).filter(l => searchMatch(s.search.laudos, [l.id, l.dispositivo, l.modelo, l.grupo, l.mobilizacao, l.avaliadorNome, l.resultado, l.diagnostico, l.data, l.usuarioCadastrado, l.solicitanteNome, this.gestorDe(l.grupo), laudoTipos[l.resultado]]));
    const laudosSorted = applySort('laudos', laudos.filter(l => (this._noPeriodo ? this._noPeriodo('laudos', l.data) : true)));

    const mobTabStyles = {};
    const setMobTab = {};
    ['mobilizacoes', 'desmobilizacoes'].forEach(k => {
      mobTabStyles[k] = { ...this.tabBase, ...(s.mobTab === k ? this.tabActive : {}) };
      setMobTab[k] = () => this.setState({ mobTab: k });
    });
    const desmobs = this.desmobPendentes
      .filter(d => (this._noPeriodo ? this._noPeriodo('solicitacoes', d.abertura) : true))
      .filter(d => searchMatch(s.search.solicitacoes, [d.id, d.usuario, d.dispositivo, d.grupo, d.origem, d.solicitante, d.motivo, d.abertura, d.status]))
      .filter(d => searchMatch(s.search.mobilizacoes, [d.id, d.dispositivo, d.usuario, d.grupo, d.solicitante, d.motivo, d.status, d.rastreio, d.origem, d.avaria, d.abertura, d.transportadora, this.gestorDe(d.grupo)]))
      .map(d => ({
        ...d,
        statusStyle: { background: this.desmobStatusStyle[d.status].bg, color: this.desmobStatusStyle[d.status].fg,
          fontSize: 11, fontWeight: 700, padding: '0', borderRadius: 20, width: 118, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', lineHeight: '21px' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
        origemStyle: { background: d.origem === 'Cliente' ? '#F2F0FC' : '#F1F1F5', color: d.origem === 'Cliente' ? '#5949C2' : '#6B6E79',
          fontSize: 11, fontWeight: 700, padding: '0', borderRadius: 5, padding: '0 9px', width: 'auto', display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', lineHeight: '21px' },
        contexto: d.usuario === '—' ? d.dispositivo : d.dispositivo + ' · ' + d.usuario,
        fotosLabel: d.fotos === 0 ? 'Sem fotos' : d.fotos === 1 ? '1 foto enviada' : d.fotos + ' fotos enviadas',
        expandida: s.expandedDesmob === d.id,
        toggleExpand: () => this.setState({ expandedDesmob: s.expandedDesmob === d.id ? null : d.id }),
        emitirLaudo: (e) => { e.stopPropagation(); this.setState({ showLaudoForm: true, laudoSaved: false,
          laudoDraft: { mobilizacao: d.id, itens: [{ dispositivo: d.dispositivo, resultado: 'Funcionando', diagnostico: '', causaRaiz: '', pecas: '', indenizar: false }] } }); },
        podeEmitir: d.status === 'Recebido',
        solicitanteNome: String(d.solicitante || '').replace(/\s*\([^)]*\)\s*$/, ''),
        tipoPedido: d.tipoPedido || 'Desmobilização',
        tipoPedidoStyle: { background: (d.tipoPedido || 'Desmobilização') === 'Mobilização' ? '#F0EDFB' : '#EAF3FE',
          color: (d.tipoPedido || 'Desmobilização') === 'Mobilização' ? '#5949C2' : '#1D6FB8',
          fontSize: 11, fontWeight: 700, padding: '0', lineHeight: '21px', borderRadius: 6, width: 110,
          display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
        ...(() => {
          const m = String(d.motivo || '');
          const curto = /defeito|avaria|dano/i.test(m) ? 'Defeito'
            : /troca|substitu/i.test(m) ? 'Troca'
            : /realoca|transfer/i.test(m) ? 'Realocação'
            : /fim|encerr|rescis|cancel/i.test(m) ? 'Fim de contrato'
            : /perda|roubo|extrav/i.test(m) ? 'Perda'
            : /uso|ocios|sem uso/i.test(m) ? 'Sem uso'
            : m.split(' ')[0] || '—';
          const pal = curto === 'Defeito' ? { bg: '#FDEBE6', fg: '#B03318' }
            : curto === 'Troca' ? { bg: '#EAF3FE', fg: '#1D6FB8' }
            : curto === 'Realocação' ? { bg: '#F0EDFB', fg: '#5949C2' }
            : curto === 'Perda' ? { bg: '#FEECEA', fg: '#D6431B' }
            : { bg: '#F3F4F9', fg: '#4B4D57' };
          return { motivoCurto: curto, gestorCliente: this.gestorDe(d.grupo),
            motivoStyle: { background: pal.bg, color: pal.fg, fontSize: 11, fontWeight: 700, padding: '0',
              lineHeight: '21px', borderRadius: 6, width: 110, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' } };
        })(),
        selected: !!(s.selectedDesmob || {})[d.id],
        toggleSelect: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ selectedDesmob: { ...(s.selectedDesmob || {}), [d.id]: !(s.selectedDesmob || {})[d.id] } }); },
        selected: !!(s.selectedDesmob || {})[d.id],
        toggleSelect: (e) => { if (e && e.stopPropagation) e.stopPropagation();
          this.setState({ selectedDesmob: { ...(s.selectedDesmob || {}), [d.id]: !(s.selectedDesmob || {})[d.id] } }); },
        menuOpen: s.openDesmobMenu === d.id,
        toggleMenu: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ openDesmobMenu: s.openDesmobMenu === d.id ? null : d.id }); },
        abrirDispositivo: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.navPara('dispositivoFicha', { fichaDevice: d.dispositivo, openDesmobMenu: null }); },
      }));
    const desmobVazio = desmobs.length === 0;
    const desmobAbertos = this.desmobPendentes.filter(d => d.status !== 'Recebido').length;

    const ehPedidoDoCliente = (quem) => /Supervisor|familiar|Gestor|Inspetor/i.test(quem || '');
    const movLinhas = [];
    this.mobilizations.forEach((lote) => {
      (lote.dispositivos || ['—']).forEach((dv, di) => {
        movLinhas.push({ ...lote,
          lote: lote.id,
          id: 'MV-' + String(lote.id).replace(/[^0-9]/g, '') + '-' + String(di + 1).padStart(2, '0'),
          dispositivo: dv,
          usuario: (this.devices.find(d => d.id === dv) || {}).usuario || '—',
          dispositivos: [dv],
        });
      });
    });
    const mobilizations = movLinhas.filter(m => (this._noPeriodo ? this._noPeriodo('movimentacoes', m.data) : true)).map(m => ({ ...m,
      sentido: m.tipo,
      sentidoStyle: { background: m.tipo === 'Desmobilização' ? '#EAF3FE' : '#F0EDFB',
        color: m.tipo === 'Desmobilização' ? '#1D6FB8' : '#5949C2',
        fontSize: 11, fontWeight: 700, padding: '0', lineHeight: '21px', borderRadius: 6, width: 110,
        display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
      origem: ehPedidoDoCliente(m.solicitante) ? 'Cliente' : 'Interno',
      solicitanteNome: String(m.solicitante || '').replace(/\s*\([^)]*\)\s*$/, ''),
      solicitanteCargo: (String(m.solicitante || '').match(/\(([^)]*)\)/) || [])[1] || (ehPedidoDoCliente(m.solicitante) ? 'cliente' : 'equipe LifeLink'),
      origemStyle: { background: ehPedidoDoCliente(m.solicitante) ? '#F2F0FC' : '#F1F1F5',
        color: ehPedidoDoCliente(m.solicitante) ? '#5949C2' : '#6B6E79',
        fontSize: 11, fontWeight: 700, padding: '0', lineHeight: '21px', borderRadius: 6, width: 110,
        display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' }, statusStyle: { background: this.mobStatusStyle[m.status].bg, color: this.mobStatusStyle[m.status].fg, cursor: 'pointer', fontSize: 11, fontWeight: 700, padding: '0', borderRadius: 20, width: 118, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', lineHeight: '21px' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
      gestorCliente: this.gestorDe(m.grupo),
      hora: m.hora || ['08:20', '10:05', '11:48', '14:22', '16:40'][(String(m.id).length + String(m.dispositivo || '').length) % 5],
      selected: !!s.selectedMobilizacoes[m.id],
      toggleSelect: (e) => { e.stopPropagation(); this.setState({ selectedMobilizacoes: { ...s.selectedMobilizacoes, [m.id]: !s.selectedMobilizacoes[m.id] } }); },
      openStatusPicker: (e) => { e.stopPropagation(); this.setState({ showStatusPicker: true, statusPickerFor: m.id, statusPickerKind: 'mobilizacao', statusChanged: null, openMobMenu: null }); },
      laudoId: (this.laudos.find(l => l.dispositivo === m.dispositivo && l.mobilizacao === m.lote) || this.laudos.find(l => l.dispositivo === m.dispositivo) || {}).id || '',
      temLaudo: !!(this.laudos.find(l => l.dispositivo === m.dispositivo && l.mobilizacao === m.lote) || this.laudos.find(l => l.dispositivo === m.dispositivo)),
      podeEmitirLaudo: m.tipo === 'Desmobilização' && !this.laudos.find(l => l.dispositivo === m.dispositivo),
      ehDesmobilizacao: m.tipo === 'Desmobilização',
      ehMobilizacao: m.tipo === 'Mobilização',
      abrirChecklist: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.navPara('dispositivoFicha', { fichaDevice: m.dispositivo, showChecklist: true, openMobMenu: null }); },
      abrirDispositivo: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.navPara('dispositivoFicha', { fichaDevice: m.dispositivo, openMobMenu: null }); },
      verLaudo: (e) => { e.stopPropagation(); const found = this.laudos.find(l => l.dispositivo === m.dispositivo && l.mobilizacao === m.lote) || this.laudos.find(l => l.dispositivo === m.dispositivo); this.navPara('laudoFicha', { laudoFichaId: found ? found.id : null, openMobMenu: null }); },
      emitirLaudo: (e) => { e.stopPropagation(); this.setState({ showLaudoForm: true, laudoSaved: false, openMobMenu: null, laudoDraft: { mobilizacao: m.lote, itens: [{ dispositivo: m.dispositivo, resultado: 'Funcionando', diagnostico: '', causaRaiz: '', pecas: '', indenizar: false }] } }); },
      expanded: s.expandedMob === m.id,
      toggleExpand: () => this.setState({ expandedMob: s.expandedMob === m.id ? null : m.id, openMobMenu: null }),
      menuOpen: s.openMobMenu === m.id,
      toggleMenu: (e) => { e.stopPropagation(); this.setState({ openMobMenu: s.openMobMenu === m.id ? null : m.id }); },
      dispositivosLabel: m.dispositivos.join(', '),
      qtd: String(m.dispositivos.length).padStart(2, '0'),
      laudoResultado: (this.laudos.find(l => l.mobilizacao === m.id) || {}).resultado || '',
    }))
      .filter(m => searchMatch(s.search.mobilizacoes, [m.tipo, m.centro, m.status, m.data, m.qtd, m.grupo, m.rastreio, m.solicitante, m.autorizador, m.recebedor, this.gestorDe(m.grupo), ...m.dispositivos]))
      .sort((a, b) => {
        const ts = (d) => { const [dd, mm, yy] = d.split('/'); return Number('20' + yy + mm + dd); };
        return ts(b.data) - ts(a.data) || b.id.localeCompare(a.id);
      });

    const pois = this.pois.map(p => ({ ...p, typeStyle: { ...this.poiTypeStyle[p.tipo], fontSize: 11, fontWeight: 700, padding: '4px 9px', borderRadius: 6 } }));

    const planoStatusArr = this.planoStatusFor(this.casoDemo);    const firstPendingIdx = planoStatusArr.findIndex(x => x.status === 'pendente');
    const planoResumo = (() => {
      const total = this.casoDemo.planoDeAcao.length;
      const idx = firstPendingIdx;
      const feitos = planoStatusArr.filter(x => x.status !== 'pendente').length;
      if (idx < 0) return { concluido: true, numLabel: '✓', texto: 'Todos os passos do plano foram registrados.',
        progresso: total + ' de ' + total, podeAgir: false,
        cardStyle: { display: 'flex', alignItems: 'center', gap: 12, background: '#E8FBEA',
          border: '1px solid #BFEBC8', borderRadius: 12, padding: '9px 14px', marginBottom: 12, flexWrap: 'wrap' },
        numStyle: { width: 24, height: 24, borderRadius: 7, background: '#0AA83B', color: '#fff',
          font: "700 12px 'Vin Mono',monospace", display: 'flex', alignItems: 'center',
          justifyContent: 'center', flex: 'none' } };
      return { concluido: false, podeAgir: true,
        numLabel: String(idx + 1),
        texto: this.casoDemo.planoDeAcao[idx],
        progresso: feitos + ' de ' + total,
        nota: this.state.planoNotaDrafts[idx] || '',
        setNota: (e) => this.setState({ planoNotaDrafts: { ...this.state.planoNotaDrafts, [idx]: e.target.value } }),
        marcarFeito: () => this.setStepStatus(idx, 'feito'),
        marcarNao: () => this.setStepStatus(idx, 'nao_feito'),
        cardStyle: { display: 'flex', alignItems: 'center', gap: 12, background: '#FAF9FE',
          border: '1px solid #DDD8F5', borderRadius: 12, padding: '9px 14px', marginBottom: 12, flexWrap: 'wrap' },
        numStyle: { width: 24, height: 24, borderRadius: 7, background: '#6F61D3', color: '#fff',
          font: "700 12px 'Vin Mono',monospace", display: 'flex', alignItems: 'center',
          justifyContent: 'center', flex: 'none' } };
    })();
    const planoSteps = this.casoDemo.planoDeAcao.map((texto, i) => {
      const st = planoStatusArr[i];
      const isCurrent = i === firstPendingIdx;
      const isDone = st.status === 'feito';
      const isSkipped = st.status === 'nao_feito';
      return {
        texto,
        isCurrent,
        hasNota: !isCurrent && !!st.nota,
        nota: st.nota,
        notaDraft: s.planoNotaDrafts[i] || '',
        setNota: (e) => this.setStepNotaDraft(i, e.target.value),
        markDone: () => this.setStepStatus(i, 'feito'),
        markSkipped: () => this.setStepStatus(i, 'nao_feito'),
        numLabel: isDone ? '✓' : isSkipped ? '✕' : String(i + 1),
        numStyle: {
          width: 20, height: 20, borderRadius: '50%', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 11, fontWeight: 700, color: isDone ? '#0AA83B' : isSkipped ? '#D6431B' : (isCurrent ? '#fff' : '#9FA1AC'),
          background: isDone ? '#E8FBEA' : isSkipped ? '#FEECEA' : (isCurrent ? '#6F61D3' : '#F1F1F5'),
        },
        textStyle: { fontSize: 12.5, fontWeight: isCurrent ? 700 : 500, color: (isDone || isSkipped) ? '#9FA1AC' : '#24262B', textDecoration: isDone ? 'line-through' : 'none' },
        rowStyle: { padding: '9px 0', borderBottom: i < this.casoDemo.planoDeAcao.length - 1 ? '1px solid #F3F4F9' : 'none', background: isCurrent ? '#FAF9FE' : 'transparent', margin: isCurrent ? '0 -8px' : 0, paddingLeft: isCurrent ? 8 : 0, paddingRight: isCurrent ? 8 : 0, borderRadius: isCurrent ? 8 : 0 },
      };
    });

    const markerPositions = [
      { top: '38%', left: '30%' }, { top: '55%', left: '58%' },
      { top: '70%', left: '22%' }, { top: '25%', left: '68%' },
    ];
    const alarmGps = [
      { lat: '-19.9314', lng: '-43.9382' }, { lat: '-18.6467', lng: '-48.1874' },
      { lat: '-19.7735', lng: '-44.1861' }, { lat: '-10.2128', lng: '-48.3603' },
    ];
    const trajectoriesRaw = [
      [{ top: 12, left: 60 }, { top: 16, left: 56 }, { top: 20, left: 52 }, { top: 23, left: 49 }, { top: 27, left: 44 }, { top: 30, left: 40 }, { top: 33, left: 36 }, { top: 36, left: 32 }, { top: 38, left: 30 }],
      [{ top: 78, left: 20 }, { top: 74, left: 24 }, { top: 70, left: 30 }, { top: 67, left: 36 }, { top: 64, left: 42 }, { top: 61, left: 46 }, { top: 58, left: 50 }, { top: 56, left: 54 }, { top: 55, left: 58 }],
      [{ top: 40, left: 60 }, { top: 44, left: 55 }, { top: 48, left: 50 }, { top: 52, left: 45 }, { top: 56, left: 40 }, { top: 60, left: 35 }, { top: 64, left: 30 }, { top: 67, left: 26 }, { top: 70, left: 22 }],
      [{ top: 10, left: 40 }, { top: 12, left: 44 }, { top: 15, left: 48 }, { top: 17, left: 52 }, { top: 19, left: 56 }, { top: 21, left: 60 }, { top: 22, left: 63 }, { top: 24, left: 66 }, { top: 25, left: 68 }],
    ];
    // simula leituras a cada 10min interpolando pontos intermediários entre os waypoints base
    const trajectoriesByMarker = trajectoriesRaw.map(pts => {
      const dense = [];
      for (let k = 0; k < pts.length - 1; k++) {
        const a2 = pts[k], b2 = pts[k + 1];
        const steps = 3;
        for (let st = 0; st < steps; st++) {
          const t = st / steps;
          dense.push({ top: a2.top + (b2.top - a2.top) * t, left: a2.left + (b2.left - a2.left) * t });
        }
      }
      dense.push(pts[pts.length - 1]);
      return dense;
    });
    const markerColorByTriagem = {
      'Na fila': '#D6431B', 'Triagem LIA': '#6F61D3',
      'Resolvido': '#39B54A', 'Em atendimento': '#F15A24',
    };
    const activeTrajectoryIdx = s.trajectoryFor;
    const activeTrajectoryPoints = activeTrajectoryIdx != null ? trajectoriesByMarker[activeTrajectoryIdx] : null;
    const trajectoryPolylinePoints = activeTrajectoryPoints ? activeTrajectoryPoints.map(p => `${p.left},${p.top}`).join(' ') : '';
    const trajectoryStart = activeTrajectoryPoints ? activeTrajectoryPoints[0] : null;
    const trajectoryEnd = activeTrajectoryPoints ? activeTrajectoryPoints[activeTrajectoryPoints.length - 1] : null;
    const mapMarkers = alarmsFila.slice(0, 4).map((a, i) => {
      const bt = this.tipoBadge[a.tipo];
      const markerColor = markerColorByTriagem[a.triagem] || bt.fg;
      const pos = markerPositions[i];
      const gps = alarmGps[i] || { lat: '—', lng: '—' };
      const battOk = a.bateria > 50;
      return {
        ...pos, ...gps,
        color: markerColor,
        tipo: a.tipo, usuario: a.usuario, hora: a.hora, dispositivo: a.dispositivo, triagem: a.triagem, bateria: a.bateria,
        badgeStyle: { background: bt.bg, color: bt.fg, fontSize: 10.5, fontWeight: 700, padding: '3px 8px', borderRadius: 6 },
        battStyle: { fontSize: 10.5, fontWeight: 700, display: 'inline-flex', alignItems: 'center', color: battOk ? '#0AA83B' : (a.bateria <= 20 ? '#D6431B' : '#B15E00') },
        battFill: Math.max(1, Math.round((a.bateria / 100) * 11.6)),
        ringColor: markerColor === '#6F61D3' ? '#9B8CFF' : markerColor,
        miolo: '#3B3357',
        simboloSos: a.tipo === 'SOS',
        simboloQueda: a.tipo === 'Queda',
        simboloCerca: a.tipo === 'Cerca virtual',
        simboloAtendimento: a.tipo !== 'SOS' && a.tipo !== 'Queda' && a.tipo !== 'Cerca virtual' && a.triagem !== 'Resolvido',
        simboloResolvido: a.tipo !== 'SOS' && a.tipo !== 'Queda' && a.tipo !== 'Cerca virtual' && a.triagem === 'Resolvido',
        silhuetaFob: /^EV/.test(a.dispositivo),
        silhuetaHandheld: !/^EV/.test(a.dispositivo),
        grupoLabel: a.grupo || '—',
        wrapStyle: {
          position: 'absolute', top: pos.top, left: pos.left, transform: 'translate(-50%,-50%)',
          width: 34, height: 42, cursor: 'pointer', zIndex: 2,
        },
        popupVisible: s.selectedMapMarker === i,
        popupStyle: {
          position: 'absolute', top: `calc(${pos.top} - 138px)`, left: pos.left, transform: 'translateX(-50%)',
          width: 210, background: '#fff', border: '1px solid #E7E8F0', borderRadius: 10,
          boxShadow: '0 8px 24px rgba(0,0,0,.2)', padding: '12px 14px', zIndex: 30,
        },
        onClick: () => this.setState({ selectedMapMarker: s.selectedMapMarker === i ? null : i }),
        closePopup: (e) => { e.stopPropagation(); this.setState({ selectedMapMarker: null }); },
        openAtendimento: () => this.setState({ showMapModal: false, selectedMapMarker: null, trajectoryFor: null, revelaJustificativa: '', casoAtivo: a.id, screen: 'atendimento' }),
        showingTrajectory: s.trajectoryFor === i,
        trajectoryLabel: s.trajectoryFor === i ? 'Ocultar trajeto' : 'Ver trajeto de hoje',
        toggleTrajectory: (e) => { e.stopPropagation(); this.setState({ trajectoryFor: s.trajectoryFor === i ? null : i }); },
      };
    });

    const activeDeviceForTrajectory = activeTrajectoryIdx != null ? mapMarkers[activeTrajectoryIdx] : null;
    const trajectoryWaypointsRaw = activeTrajectoryPoints ? activeTrajectoryPoints.slice(1, -1) : [];
    const trajectoryWaypoints = trajectoryWaypointsRaw.map((wp, wi) => {
      const totalMin = (trajectoryWaypointsRaw.length - wi) * 10;
      const h = Math.floor(totalMin / 60), m = totalMin % 60;
      const hora = `há ${h > 0 ? h + 'h' : ''}${String(m).padStart(2, '0')}min`;
      const dev = activeDeviceForTrajectory;
      const lat = dev ? (parseFloat(dev.lat) + (wi - trajectoryWaypointsRaw.length / 2) * 0.004).toFixed(4) : '—';
      const lng = dev ? (parseFloat(dev.lng) + (wi - trajectoryWaypointsRaw.length / 2) * 0.004).toFixed(4) : '—';
      const bateria = dev ? Math.min(100, dev.bateria + (trajectoryWaypointsRaw.length - wi) * 2) : null;
      return {
        ...wp, wi, hora, lat, lng, bateria,
        battFill: bateria == null ? 1 : Math.max(1, Math.round((bateria / 100) * 11.6)),
        usuario: dev ? dev.usuario : '', dispositivo: dev ? dev.dispositivo : '',
        popupVisible: s.selectedTrajectoryPoint === wi,
        togglePopup: (e) => { e.stopPropagation(); this.setState({ selectedTrajectoryPoint: s.selectedTrajectoryPoint === wi ? null : wi }); },
        closePopup: (e) => { e.stopPropagation(); this.setState({ selectedTrajectoryPoint: null }); },
      };
    });

    const trajetoWaypoints = this.casoDemo.trajetoWaypointsRaw.map(w => ({
      style: {
        position: 'absolute', top: w.top, left: w.left, transform: 'translate(-50%,-50%)',
        width: 7, height: 7, borderRadius: '50%', background: '#6F61D3', border: '2px solid #fff', zIndex: 1,
      },
    }));
    const trajetoPontos = this.casoDemo.trajetoWaypointsRaw.map(w => `${parseFloat(w.left)},${parseFloat(w.top)}`).join(' ');
    const currentPos = { top: '44%', left: '46%' };
    const kmDe = (d) => parseFloat(String(d || '').replace(/[^\d,.]/g, '').replace(',', '.')) || 0;
    const poisComResidencia = this.casoDemo.poisProximosRaw.concat([{
      nome: 'Residência do usuário', dist: '2,1 km', top: '68%', left: '72%', color: '#0AA83B',
    }]);
    const poisProximos = poisComResidencia
      .map((p, i) => ({ p, i }))
      .sort((x, y) => kmDe(x.p.dist) - kmDe(y.p.dist))
      .map(({ p, i }) => {
      const active = s.selectedRoutePoi === i;
      return {
        nome: p.nome, dist: p.dist,
        dotStyle: { display: 'inline-block', width: 7, height: 7, borderRadius: '50%', background: p.color, flex: 'none' },
        top: parseFloat(p.top), left: parseFloat(p.left),
        isHospital: /upa|hospital|pronto/i.test(p.nome),
        isFarmacia: /farm|drogaria/i.test(p.nome),
        isBombeiro: /bombeir/i.test(p.nome),
        isPolicia: /pol[íi]cia|batalh/i.test(p.nome),
        isCasa: /resid|casa/i.test(p.nome),
        rotaLabel: active ? 'Cancelar rota' : 'Traçar rota',
        rotaBtnStyle: { fontSize: 11, fontWeight: 700, color: active ? '#D6431B' : '#6F61D3', cursor: 'pointer', whiteSpace: 'nowrap' },
        rotaIconStyle: { width: 26, height: 26, borderRadius: 7, flex: 'none', display: 'flex',
          alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
          background: active ? '#FEECEA' : '#F2F0FC', color: active ? '#D6431B' : '#5949C2',
          border: '1px solid ' + (active ? '#F5C6BA' : '#DDD8F5') },
        toggleRota: () => this.setState({ selectedRoutePoi: active ? null : i }),
      };
    });
    const destinosFixos = {
      manual: { nome: 'Endereço informado', sub: s.rotaManualTexto || '', top: '24%', left: '22%', color: '#6F61D3' },
      residencia: { nome: 'Residência do usuário', sub: this.casoDemo.residencia.endereco, top: '68%', left: '72%', color: '#0AA83B' },
      ultima: { nome: 'Última posição transmitida', sub: 'Lat ' + this.casoDemo.gps.lat + ' · Lng ' + this.casoDemo.gps.lng + ' · ' + this.casoDemo.local.horario, top: '44%', left: '46%', color: '#D6431B' },
    };
    const rotaDestinos = Object.keys(destinosFixos).map(k => {
      const d = destinosFixos[k];
      const active = s.selectedRoutePoi === k;
      return {
        chave: k, nome: d.nome, sub: d.sub,
        dotStyle: { display: 'inline-block', width: 7, height: 7, borderRadius: '50%', background: d.color, flex: 'none' },
        rotaLabel: active ? 'Cancelar rota' : 'Traçar rota',
        rotaBtnStyle: { fontSize: 11, fontWeight: 700, color: active ? '#D6431B' : '#6F61D3', cursor: 'pointer', whiteSpace: 'nowrap', flex: 'none' },
        toggleRota: () => this.setState({ selectedRoutePoi: active ? null : k }),
      };
    });
    const casoId = s.casoAtivo || 'AL-1042';
    const casoReaberto = s.caseStatus === null && (s.casoReabertoId || null) === (s.casoAtivo || 'AL-1042');
    const atendDoCaso = (this.atendimentosData || []).find(x => x.id === (s.casoAtivo || ''));
    const alarmeDoCaso = (this.alarmsData || []).find(x => x.id === (s.casoAtivo || ''));
    const resolvidoNaFonte = (atendDoCaso && atendDoCaso.status === 'Resolvido')
      || (alarmeDoCaso && alarmeDoCaso.triagem === 'Resolvido')
      || !!this.casoDemo.finalizado;
    const casoEncerrado = (s.caseStatus === 'encerrado' && (s.casoAtivo || 'AL-1042') === (s.casoEncerradoId || s.casoAtivo || 'AL-1042'))
      || (!casoReaberto && resolvidoNaFonte);
    const triagemDoCaso = (this.casoDemo && this.casoDemo.triagemIA) || {};
    const linhasTriagem = (triagemDoCaso.transcript || []).map((t) => {
      const deSistema = /sistema/i.test(t.de);
      return {
        data: (this.casoDemo.local || {}).data || '', hora: (this.casoDemo.local || {}).horario || '',
        tipo: 'triagem',
        acao: deSistema ? t.texto : '“' + t.texto + '”',
        autor: deSistema ? 'Sistema' : t.de,
        perfil: deSistema ? 'evento da triagem' : 'fala na triagem',
      };
    }).concat(triagemDoCaso.motivo ? [{
      data: (this.casoDemo.local || {}).data || '', hora: (this.casoDemo.local || {}).horario || '',
      tipo: 'triagem',
      acao: 'Escalonado para operador — ' + triagemDoCaso.motivo,
      autor: 'LIA', perfil: 'triagem em ' + (triagemDoCaso.duracao || ''),
    }] : []);
    const casoHistorico = linhasTriagem.concat(this.atendimentoLogs[casoId] || []).map(l => ({
      ...l,
      tipoStyle: { background: l.tipo === 'triagem' ? '#F2F0FC' : (this.logTipoColors[l.tipo] ? this.logTipoColors[l.tipo].bg : '#F1F1F5'),
        color: l.tipo === 'triagem' ? '#5949C2' : (this.logTipoColors[l.tipo] ? this.logTipoColors[l.tipo].fg : '#6B6E79'),
        fontSize: 10, fontWeight: 700, padding: '0', lineHeight: '19px', borderRadius: 5, whiteSpace: 'nowrap',
        width: 86, boxSizing: 'border-box', display: 'inline-block', textAlign: 'center', flex: 'none',
        maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
      tipoLabel: this.logTipoLabels[l.tipo] || l.tipo,
      tipoStyleModal: { background: l.tipo === 'triagem' ? '#F2F0FC' : (this.logTipoColors[l.tipo] ? this.logTipoColors[l.tipo].bg : '#F1F1F5'),
        color: l.tipo === 'triagem' ? '#5949C2' : (this.logTipoColors[l.tipo] ? this.logTipoColors[l.tipo].fg : '#6B6E79'),
        fontSize: 12.5, fontWeight: 700, padding: '0', lineHeight: '24px', borderRadius: 6, whiteSpace: 'nowrap',
        width: 110, boxSizing: 'border-box', display: 'inline-block', textAlign: 'center', flex: 'none',
        maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
    }));

    const rotaAtiva = s.selectedRoutePoi !== null;
    const alvoRota = typeof s.selectedRoutePoi === 'string' ? destinosFixos[s.selectedRoutePoi] : (rotaAtiva ? poisComResidencia[s.selectedRoutePoi] : null);
    const rotaPontos = alvoRota
      ? `${parseFloat(currentPos.left)},${parseFloat(currentPos.top)} ${parseFloat(alvoRota.left)},${parseFloat(alvoRota.top)}`
      : '';

    const toggleOperatorAvailable = (e) => {
      e.stopPropagation();
      if (s.operatorAvailable) return this.setState({ confirmar: { titulo: 'Sair do plantão?',
        texto: 'Você deixa de receber alarmes de emergência. Os casos que já estão com você continuam abertos.',
        rotulo: 'Sair do plantão', destrutivo: true, acao: 'plantao', alvo: false } });
      this.setState({ operatorAvailable: true, compartilharFeito: 'Plantão ativo · você já recebe alarmes' });
    };
    const toggleAccountMenu = () => this.toggleHeaderMenu('account');
    const showBillingMenuItem = !['admin', 'operador', 'suporte'].includes(s.role);

    const toggleNotifications = () => this.toggleHeaderMenu('notifications');
    const toggleSoundMenu = () => this.toggleHeaderMenu('sound');
    const soundSnoozed = !!s.soundSnoozedUntil && s.soundSnoozedUntil > Date.now();
    const soundSnoozeRemaining = soundSnoozed ? Math.ceil((s.soundSnoozedUntil - Date.now()) / 60000) + 'm' : '';
    const soundIconColor = soundSnoozed ? '#B15E00' : '#6B6E79';
    const snooze5 = () => this.snooze(5);
    const snooze15 = () => this.snooze(15);
    const snooze30 = () => this.snooze(30);
    const unsnooze = () => this.unsnooze();
    const operatorAvailableLabel = s.operatorAvailable ? 'Plantão ativo' : 'Plantão inativo';
    const avatarWrapStyle = { position: 'relative', cursor: 'pointer' };
    const menuSwitchTrackStyle = {
      width: 30, height: 17, borderRadius: 20, flex: 'none', cursor: 'pointer', position: 'relative',
      background: s.operatorAvailable ? '#6F61D3' : '#D7D9E3', transition: 'background .15s',
    };
    const menuSwitchThumbStyle = {
      position: 'absolute', top: 2, left: s.operatorAvailable ? 15 : 2, width: 13, height: 13, borderRadius: '50%',
      background: '#fff', transition: 'left .15s', boxShadow: '0 1px 2px rgba(0,0,0,.25)',
    };
    const avatarStatusDotStyle = {
      position: 'absolute', bottom: -1, right: -1, width: 11, height: 11, borderRadius: '50%',
      background: s.operatorAvailable ? '#39B54A' : '#D6431B', border: '2px solid #fff',
    };
    const incomingAlarm = (s.operatorAvailable && !s.incomingAlarmDismissed) ? this.alarmsData[1] : null;
    const acceptIncomingAlarm = () => { this.setState({ incomingAlarmDismissed: true }); this.setScreen('atendimento'); };
    const dismissIncomingAlarm = () => this.setState({ incomingAlarmDismissed: true });

    const esperaPassos = [
      { l: 'Contrato assinado', d: '18/08 · assinatura registrada', st: 'ok' },
      { l: 'Pagamento confirmado', d: '18/08 · primeira mensalidade', st: 'ok' },
      { l: 'Ficha recebida', d: '19/08 · 10 seções preenchidas', st: 'ok' },
      { l: 'Preparação do equipamento', d: 'em andamento · configuração e teste na bancada', st: 'agora' },
      { l: 'Envio', d: 'previsão de postagem em 21/08', st: 'pendente' },
      { l: 'Teste guiado com você', d: s.testeConfirmado ? (s.testeCom === 'lia' ? 'LIA liga ' + s.testeSlot : s.testeSlot + ' com Letícia Barros') : 'escolha o horário ao lado', st: 'pendente' },
      { l: 'Monitoramento ativo', d: 'a central passa a acompanhar 24h', st: 'pendente' },
    ].map(p => ({
      label: p.l, detalhe: p.d,
      marca: p.st === 'ok' ? '✓' : p.st === 'agora' ? '•' : '',
      marcaStyle: { width: 22, height: 22, borderRadius: '50%', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
        font: "700 11px 'Vin Mono',monospace",
        background: p.st === 'ok' ? '#E8FBEA' : p.st === 'agora' ? '#6F61D3' : '#F3F4F9',
        color: p.st === 'ok' ? '#0AA83B' : p.st === 'agora' ? '#fff' : '#B7B9C4' },
      labelStyle: { fontSize: 13.5, fontWeight: p.st === 'agora' ? 700 : 600, color: p.st === 'pendente' ? '#9FA1AC' : '#24262B' },
      detalheStyle: { fontSize: 11.5, color: p.st === 'agora' ? '#5949C2' : '#9FA1AC', marginTop: 2, lineHeight: 1.4 },
    }));
    const slotsConsultora = [
      { dia: 'Seg 25/08', hora: '09:00' }, { dia: 'Seg 25/08', hora: '14:30' },
      { dia: 'Ter 26/08', hora: '10:00' }, { dia: 'Qua 27/08', hora: '15:00' },
    ];
    const slotsLia = [
      { dia: 'Sáb 23/08', hora: '10:00' }, { dia: 'Sáb 23/08', hora: '19:00' },
      { dia: 'Dom 24/08', hora: '09:00' }, { dia: 'Seg 25/08', hora: '07:30' },
    ];
    const testeSlots = ((s.testeCom === 'lia') ? slotsLia : slotsConsultora).map((sl, n) => {
      const chave = sl.dia + ' ' + sl.hora;
      const on = s.testeSlot === chave;
      return {
        dia: sl.dia, hora: sl.hora, marcado: on,
        style: { display: 'flex', flexDirection: 'column', gap: 2, padding: '10px 14px', borderRadius: 10, cursor: 'pointer',
          border: on ? '1px solid #6F61D3' : '1px solid #E7E8F0', background: on ? '#F2F0FC' : '#fff' },
        diaStyle: { fontSize: 10.5, color: on ? '#5949C2' : '#9FA1AC', fontWeight: 700, whiteSpace: 'nowrap' },
        horaStyle: { font: "700 14px 'Vin Mono',monospace", color: on ? '#5949C2' : '#24262B' },
        pickFn: () => this.setState({ testeSlot: chave }),
      };
    });
    const testeAgendado = s.testeConfirmado ? s.testeSlot : null;

    const esperaAtalhos = [
      { titulo: 'Convidar familiares', texto: 'Quem você convidar acompanha os alarmes e a localização, sem ver pagamento.', acao: 'Convidar', fn: () => this.setState({ compartilharFeito: 'Convite enviado por e-mail' }) },
      { titulo: 'Revisar a ficha', texto: 'Medicação, contatos e endereços podem ser corrigidos até o envio do aparelho.', acao: 'Revisar', fn: () => this.setState({ compartilharFeito: 'Ficha aberta para revisão' }) },
      { titulo: 'Conhecer o dispositivo', texto: 'Como carregar, como acionar e o que acontece depois que o botão é apertado.', acao: 'Ver manual', fn: () => this.setState({ compartilharFeito: 'Manual do dispositivo aberto' }) },
    ].map(a => ({ ...a, acaoFn: a.fn }));

    const avEtapaIdx = (k) => this.ativacaoEtapas.findIndex(e => e.k === k);
    const avEtapaDe = (a) => (s.ativacaoEtapa || {})[a.id] || a.etapa;
    const avCorEtapa = (k) => k === 'ativo' ? { bg: '#E8FBEA', fg: '#0AA83B' }
      : k === 'preparacao' || k === 'envio' ? { bg: '#EAF3FE', fg: '#1D6FB8' }
      : k === 'ficha' || k === 'contrato' ? { bg: '#F2F0FC', fg: '#5949C2' }
      : k === 'pagamento' ? { bg: '#FFF3D6', fg: '#B15E00' }
      : { bg: '#F3F4F9', fg: '#4B4D57' };
    const avBadge = (k) => {
      const c = avCorEtapa(k);
      return { background: c.bg, color: c.fg, fontSize: 11, fontWeight: 700, padding: '0', borderRadius: 6,
        width: 110, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', boxSizing: 'border-box', lineHeight: '21px' , maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' };
    };
    const avQuery = s.search.ativacao || '';
    const avLista = this.ativacoes
      .filter(a => searchMatch(avQuery, [a.id, a.responsavel, a.usuario, a.cidade, a.kommo, (this.ativacaoEtapas[avEtapaIdx(avEtapaDe(a))] || {}).l]))
      .map(a => {
        const k = avEtapaDe(a);
        const def = this.ativacaoEtapas[avEtapaIdx(k)] || {};
        const parado = a.dias >= 7 && k !== 'ativo';
        return {
          ...a, etapaLabel: def.l, etapaStyle: avBadge(k), dono: def.dono,
          diasLabel: k === 'ativo' ? '—' : a.dias + (a.dias === 1 ? ' dia' : ' dias'),
          diasStyle: { fontSize: 12.5, fontWeight: parado ? 700 : 400, color: parado ? '#D6431B' : '#4B4D57', whiteSpace: 'nowrap' },
          parado,
          usuarioLabel: a.usuario === '—' ? 'usuário ainda não informado' : a.usuario,
          selected: !!(s.ativacaoSel || {})[a.id],
          toggleSelect: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ ativacaoSel: { ...(s.ativacaoSel || {}), [a.id]: !(s.ativacaoSel || {})[a.id] } }); },
          abrir: () => this.setState({ ativacaoAberta: a.id }),
        };
      });
    const avResumo = [
      { rotulo: 'Em ativação', valor: String(this.ativacoes.filter(a => avEtapaDe(a) !== 'ativo').length), detalhe: 'trilha pessoa física', cor: '#241E3D' },
      { rotulo: 'Aguardando o cliente', valor: String(this.ativacoes.filter(a => ['contrato', 'ficha'].includes(avEtapaDe(a))).length), detalhe: 'contrato ou ficha', cor: '#5949C2' },
      { rotulo: 'Com a logística', valor: String(this.ativacoes.filter(a => ['preparacao', 'envio'].includes(avEtapaDe(a))).length), detalhe: 'preparação e envio', cor: '#1D6FB8' },
      { rotulo: 'Paradas há 7+ dias', valor: String(this.ativacoes.filter(a => a.dias >= 7 && avEtapaDe(a) !== 'ativo').length), detalhe: 'precisam de ação', cor: '#D6431B' },
    ];

    const pjEtapaIdx = (k) => this.ativacaoEtapasPJ.findIndex(e => e.k === k);
    const pjEtapaDe = (a) => (s.ativacaoEtapa || {})[a.id] || a.etapa;
    const pjLista = this.ativacoesPJ
      .filter(a => searchMatch(avQuery, [a.id, a.empresa, a.contato, a.cidade, a.kommo, (this.ativacaoEtapasPJ[pjEtapaIdx(pjEtapaDe(a))] || {}).l]))
      .map(a => {
        const k = pjEtapaDe(a);
        const def = this.ativacaoEtapasPJ[pjEtapaIdx(k)] || {};
        const parado = a.dias >= 7 && k !== 'ativo';
        return {
          ...a, etapaLabel: def.l, etapaStyle: avBadge(k === 'ativo' ? 'ativo' : k === 'fichas' ? 'ficha' : k === 'envio' || k === 'compra' ? 'preparacao' : k === 'testes' ? 'pagamento' : 'acordo'),
          dono: def.dono,
          diasLabel: k === 'ativo' ? '—' : a.dias + (a.dias === 1 ? ' dia' : ' dias'),
          diasStyle: { fontSize: 12.5, fontWeight: parado ? 700 : 400, color: parado ? '#D6431B' : '#4B4D57', whiteSpace: 'nowrap' },
          resumoLinha: a.dispositivos + ' dispositivos · ' + a.unidades,
          selected: !!(s.ativacaoSel || {})[a.id],
          toggleSelect: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ ativacaoSel: { ...(s.ativacaoSel || {}), [a.id]: !(s.ativacaoSel || {})[a.id] } }); },
          abrir: () => this.setState({ ativacaoAberta: a.id }),
        };
      });
    const pjResumo = [
      { rotulo: 'Contratos em ativação', valor: String(this.ativacoesPJ.filter(a => pjEtapaDe(a) !== 'ativo').length), detalhe: 'trilha pessoa jurídica', cor: '#241E3D' },
      { rotulo: 'Em teste', valor: String(this.ativacoesPJ.filter(a => pjEtapaDe(a) === 'testes').length), detalhe: 'com critério de saída', cor: '#B15E00' },
      { rotulo: 'Fichas pendentes', valor: String(this.ativacoesPJ.reduce((t, a) => t + (a.fichasTotal - a.fichasRecebidas), 0)), detalhe: 'somando todos os contratos', cor: '#D6431B' },
      { rotulo: 'Dispositivos a enviar', valor: String(this.ativacoesPJ.filter(a => pjEtapaDe(a) !== 'ativo').reduce((t, a) => t + a.dispositivos, 0)), detalhe: 'nos contratos abertos', cor: '#1D6FB8' },
    ];

    const pjRaw = s.ativacaoAberta ? this.ativacoesPJ.find(a => a.id === s.ativacaoAberta) : null;
    let ativacaoPJ = null;
    if (pjRaw) {
      const atualK = pjEtapaDe(pjRaw);
      const atualIdx = pjEtapaIdx(atualK);
      const marcados = (s.ativacaoChecks || {})[pjRaw.id] || {};
      const avancarPJ = () => {
        const prox = this.ativacaoEtapasPJ[Math.min(atualIdx + 1, this.ativacaoEtapasPJ.length - 1)];
        this.setState({ ativacaoEtapa: { ...(s.ativacaoEtapa || {}), [pjRaw.id]: prox.k },
          compartilharFeito: pjRaw.id + ' avançou para ' + prox.l });
      };
      const aviso = (t) => this.setState({ compartilharFeito: t });
      const fichasOk = pjRaw.fichasRecebidas >= pjRaw.fichasTotal;
      const acoes = {
        reuniao: [{ l: 'Registrar análise técnica', p: true, fn: avancarPJ }],
        analise: [{ l: 'Anexar laudo de ambiente', p: true, fn: () => aviso('Laudo de ambiente anexado ao contrato') }, { l: 'Enviar proposta', fn: avancarPJ }],
        proposta: [{ l: 'Abrir perfil de testes', p: true, fn: avancarPJ }],
        testes: [{ l: 'Concluir testes', p: true, fn: avancarPJ }, { l: 'Estender período', fn: () => aviso('Período de teste estendido por 15 dias') }],
        pedido: [{ l: 'Anexar pedido ou OS', p: true, fn: () => aviso('Pedido anexado · aguardando contrato') }, { l: 'Pedido recebido', fn: avancarPJ }],
        contrato: [{ l: 'Anexar contrato do cliente', p: true, fn: () => aviso('Contrato anexado · termos extraídos para o faturamento') }, { l: 'Contrato assinado', fn: avancarPJ }],
        compra: [{ l: 'Cadastrar equipamentos', p: true, fn: avancarPJ }],
        fichas: [{ l: 'Importar planilha de fichas', p: true, fn: () => aviso('Planilha importada · 8 fichas preenchidas') },
                 { l: 'Enviar link ao supervisor', fn: () => aviso('Link enviado aos supervisores de cada unidade') },
                 fichasOk ? { l: 'Liberar envio', fn: avancarPJ } : { l: 'Enviar sem ficha completa', fn: () => this.setState({ confirmar: { titulo: 'Enviar sem as fichas completas?',
                     texto: 'Faltam ' + (pjRaw.fichasTotal - pjRaw.fichasRecebidas) + ' fichas. O envio segue, mas fica registrado como exceção com responsável e prazo, e o atraso de pagamento passa a ser rastreável.',
                     rotulo: 'Registrar exceção e enviar', destrutivo: true, acao: 'envioSemFicha', alvo: pjRaw.id } }) }],
        envio: [{ l: 'Marcar como entregue', p: true, fn: avancarPJ }],
        ativo: [],
      };
      ativacaoPJ = {
        ...pjRaw,
        fechar: () => this.setState({ ativacaoAberta: null }),
        etapaLabel: (this.ativacaoEtapasPJ[atualIdx] || {}).l,
        etapaStyle: avBadge(atualK === 'ativo' ? 'ativo' : 'acordo'),
        etapas: this.ativacaoEtapasPJ.map((e, i2) => {
          const concluida = i2 < atualIdx;
          const atual = i2 === atualIdx;
          return {
            label: e.l, dono: e.dono, gatilho: e.gatilho,
            marca: concluida ? '✓' : String(i2 + 1),
            marcaStyle: { width: 20, height: 20, borderRadius: '50%', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
              font: "700 10px 'Vin Mono',monospace",
              background: concluida ? '#E8FBEA' : atual ? '#6F61D3' : '#F3F4F9',
              color: concluida ? '#0AA83B' : atual ? '#fff' : '#B7B9C4' },
            labelStyle: { fontSize: 12.5, fontWeight: atual ? 700 : 600, color: concluida ? '#4B4D57' : atual ? '#24262B' : '#9FA1AC' },
            linhaStyle: { display: 'flex', gap: 10, padding: '10px 12px', borderRadius: 9,
              background: atual ? '#F8F7FD' : 'transparent', border: atual ? '1px solid #E7E4F6' : '1px solid transparent' },
          };
        }),
        mostraTestes: atualK === 'testes',
        criterios: this.ativacaoCriterios.map((c, n) => {
          const ok = marcados['crit' + n] !== undefined ? marcados['crit' + n] : !/pendente/.test(c.res);
          return {
            texto: c.c, meta: c.meta, resultado: c.res,
            marca: ok ? '✓' : '!',
            marcaStyle: { width: 18, height: 18, borderRadius: '50%', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 10, fontWeight: 700, background: ok ? '#E8FBEA' : '#FFF3D6', color: ok ? '#0AA83B' : '#B15E00' },
            toggleFn: () => this.setState({ ativacaoChecks: { ...(s.ativacaoChecks || {}), [pjRaw.id]: { ...marcados, ['crit' + n]: !ok } } }),
          };
        }),
        mostraFichas: atualK === 'fichas',
        fichasLabel: pjRaw.fichasRecebidas + ' de ' + pjRaw.fichasTotal + ' fichas recebidas',
        fichasBarraStyle: { height: 4, borderRadius: 3, background: fichasOk ? '#39B54A' : '#6F61D3', width: (pjRaw.fichasRecebidas / pjRaw.fichasTotal) * 100 + '%' },
        fichasFaltando: pjRaw.fichasTotal - pjRaw.fichasRecebidas,
        temFichasFaltando: !fichasOk,
        anexos: [
          { rotulo: 'PEDIDO OU ORDEM DE SERVIÇO', valor: pjRaw.pedido },
          { rotulo: 'CONTRATO DO CLIENTE', valor: pjRaw.contrato },
        ],
        termos: [
          { rotulo: 'PRAZO', valor: pjRaw.prazo }, { rotulo: 'REAJUSTE', valor: pjRaw.reajuste },
          { rotulo: 'SLA', valor: pjRaw.sla }, { rotulo: 'MULTA RESCISÓRIA', valor: pjRaw.multa },
          { rotulo: 'ATENDER COMO', valor: pjRaw.atenderComo || 'LifeLink' },
        ],
        recomendacao: pjRaw.recomendacao || '',
        temRecomendacao: !!pjRaw.recomendacao,
        acoes: (acoes[atualK] || []).map(b => ({
          label: b.l, acaoFn: b.fn,
          style: b.p
            ? { background: '#6F61D3', color: '#fff', border: 'none', borderRadius: 9, padding: '10px 15px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }
            : { background: '#fff', color: '#4B4D57', border: '1px solid #E7E8F0', borderRadius: 9, padding: '10px 15px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' },
        })),
        semAcoes: (acoes[atualK] || []).length === 0,
      };
    }

    const avRaw = s.ativacaoAberta ? this.ativacoes.find(a => a.id === s.ativacaoAberta) : null;
    let ativacaoAberta = null;
    if (avRaw) {
      const atualK = avEtapaDe(avRaw);
      const atualIdx = avEtapaIdx(atualK);
      const feito = (s.ativacaoChecks || {})[avRaw.id] || {};
      const avancar = () => {
        const prox = this.ativacaoEtapas[Math.min(atualIdx + 1, this.ativacaoEtapas.length - 1)];
        this.setState({ ativacaoEtapa: { ...(s.ativacaoEtapa || {}), [avRaw.id]: prox.k },
          compartilharFeito: avRaw.id + ' avançou para ' + prox.l });
      };
      const aviso = (txt) => this.setState({ compartilharFeito: txt });
      const acoesPorEtapa = {
        acordo: [{ l: 'Puxar dados do Kommo', p: true, fn: () => aviso('Dados do negócio #' + avRaw.kommo + ' importados do Kommo') },
                 { l: 'Enviar contrato', fn: avancar }],
        contrato: [{ l: 'Reenviar link do contrato', p: true, fn: () => aviso('Link do Autentique reenviado por WhatsApp e e-mail') },
                   { l: 'Marcar como assinado', fn: avancar }],
        pagamento: [{ l: 'Consultar cobrança', p: true, fn: () => aviso('Cobrança consultada no IUGU · aguardando confirmação') },
                    { l: 'Marcar como pago', fn: avancar }],
        ficha: [{ l: 'Copiar link da ficha', p: true, fn: () => aviso('Link da ficha copiado · válido por 7 dias') },
                { l: 'Cobrar ficha', fn: () => aviso('Cobrança da ficha enviada · chamado aberto no Intercom') },
                { l: 'Liberar preparação', fn: avancar }],
        preparacao: [{ l: 'Emitir etiqueta e enviar', p: true, fn: avancar }],
        envio: [{ l: 'Marcar como entregue', p: true, fn: avancar }],
        teste: [{ l: 'Concluir teste guiado', p: true, fn: avancar }],
        bemestar: [{ l: 'Definir janela e ativar', p: true, fn: avancar }],
        ativo: [],
      };
      ativacaoAberta = {
        ...avRaw,
        fechar: () => this.setState({ ativacaoAberta: null }),
        etapaLabel: (this.ativacaoEtapas[atualIdx] || {}).l,
        etapaStyle: avBadge(atualK),
        fichaProgresso: avRaw.fichaSecoes + ' de 10 seções preenchidas',
        fichaBarraStyle: { height: 4, borderRadius: 3, background: '#6F61D3', width: (avRaw.fichaSecoes / 10) * 100 + '%' },
        mostraFicha: atualK === 'ficha',
        mostraPreparacao: atualK === 'preparacao',
        mostraTeste: atualK === 'teste',
        itensPreparacao: this.ativacaoPreparacao.map((t, i) => ({
          texto: t, marcado: !!feito['prep' + i],
          toggleFn: () => this.setState({ ativacaoChecks: { ...(s.ativacaoChecks || {}), [avRaw.id]: { ...feito, ['prep' + i]: !feito['prep' + i] } } }),
        })),
        evidencias: this.ativacaoEvidencias.map((t, i) => ({
          texto: t, marcado: !!feito['ev' + i],
          toggleFn: () => this.setState({ ativacaoChecks: { ...(s.ativacaoChecks || {}), [avRaw.id]: { ...feito, ['ev' + i]: !feito['ev' + i] } } }),
        })),
        etapas: this.ativacaoEtapas.map((e, i) => {
          const concluida = i < atualIdx;
          const atual = i === atualIdx;
          return {
            label: e.l, dono: e.dono, gatilho: e.gatilho, atual,
            marcaStyle: {
              width: 20, height: 20, borderRadius: '50%', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
              font: "700 10px 'Vin Mono',monospace",
              background: concluida ? '#E8FBEA' : atual ? '#6F61D3' : '#F3F4F9',
              color: concluida ? '#0AA83B' : atual ? '#fff' : '#B7B9C4',
            },
            marca: concluida ? '✓' : String(i + 1),
            labelStyle: { fontSize: 12.5, fontWeight: atual ? 700 : 600, color: concluida ? '#4B4D57' : atual ? '#241E3D' : '#9FA1AC' },
            linhaStyle: { display: 'flex', gap: 10, padding: '10px 12px', borderRadius: 9, background: atual ? '#F8F7FD' : 'transparent', border: atual ? '1px solid #E7E4F6' : '1px solid transparent' },
          };
        }),
        acoes: (acoesPorEtapa[atualK] || []).map(b => ({
          label: b.l, acaoFn: b.fn,
          style: b.p
            ? { background: '#6F61D3', color: '#fff', border: 'none', borderRadius: 9, padding: '10px 15px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }
            : { background: '#fff', color: '#4B4D57', border: '1px solid #E7E8F0', borderRadius: 9, padding: '10px 15px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' },
        })),
        semAcoes: (acoesPorEtapa[atualK] || []).length === 0,
      };
    }

    const cbEstagioCor = {
      atraso: { bg: '#FFF3D6', fg: '#B15E00' },
      amarelo: { bg: '#FEF0E5', fg: '#C24A13' },
      rescisao: { bg: '#FDE9E4', fg: '#D6431B' },
      vermelho: { bg: '#FEECEA', fg: '#B02A0B' },
    };
    const cbBadge = (k) => ({
      background: (cbEstagioCor[k] || {}).bg || '#F3F4F9', color: (cbEstagioCor[k] || {}).fg || '#4B4D57',
      fontSize: 10.5, fontWeight: 700, padding: '4px 8px', borderRadius: 6,
      width: 110, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', boxSizing: 'border-box',
      maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis',
    });

    const beStatusCores = {
      'Agendada': { bg: '#F3F4F9', fg: '#4B4D57' },
      'Realizada': { bg: '#E8FBEA', fg: '#0AA83B' },
      'Sem resposta': { bg: '#FEECEA', fg: '#D6431B' },
      'Conduzida pela LIA': { bg: '#F2F0FC', fg: '#5949C2' },
      'Reagendada': { bg: '#FFF3D6', fg: '#B15E00' },
    };
    const beBadge = (st) => ({
      ...(beStatusCores[st] ? { background: beStatusCores[st].bg, color: beStatusCores[st].fg } : { background: '#F3F4F9', color: '#4B4D57' }),
      fontSize: 11, fontWeight: 700, padding: '0', lineHeight: '21px', borderRadius: 6,
      width: 110, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', boxSizing: 'border-box',
      maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis',
    });
    const beStatusDe = (c) => (s.bemEstarStatus || {})[c.id] || c.status;
    const beQuery = s.search.bemEstar || '';
    const beFonte = [...(s.beNovas || []), ...this.bemEstarChamadas];
    const beLista = beFonte
      .filter(c => (this._noPeriodo ? this._noPeriodo('bemEstar', c.dia) : true))
      .filter(noEscopo)
      .filter(c => searchMatch(beQuery, [c.id, c.usuario, c.grupo, c.dispositivo, c.frequencia, beStatusDe(c), c.responsavel, c.telefone, c.idade, c.ultima, this.gestorDe(c.grupo)]))
      .map(c => {
        const st = beStatusDe(c);
        const palFreq = ({ Semanal: { bg: '#EAF3FE', fg: '#1D6FB8' }, Quinzenal: { bg: '#F2F0FC', fg: '#5949C2' },
          Mensal: { bg: '#F1F1F5', fg: '#4B4D57' }, 'Uma vez': { bg: '#FFF3D6', fg: '#8A5B00' } })[c.frequencia] || { bg: '#F1F1F5', fg: '#4B4D57' };
        const freqStyle = { background: palFreq.bg, color: palFreq.fg, fontSize: 11, fontWeight: 700, padding: '0', lineHeight: '21px',
          borderRadius: 6, width: 110, boxSizing: 'border-box', display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' };
        const pendente = st === 'Agendada' || st === 'Sem resposta';
        return {
          ...c, status: st,
          statusStyle: beBadge(st),
          frequenciaStyle: freqStyle,
          detalhe: st === 'Sem resposta' ? 'aguardando LIA' : (c.ultima || ''),
          selected: !!(s.bemEstarSel || {})[c.id],
          toggleSelect: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ bemEstarSel: { ...(s.bemEstarSel || {}), [c.id]: !(s.bemEstarSel || {})[c.id] } }); },
          gestorCliente: this.gestorDe(c.grupo),
          temFichaUsuario: !!this.idDoUsuario(c.usuario),
          verUsuario: (e) => { if (e && e.stopPropagation) e.stopPropagation();
            const id = this.idDoUsuario(c.usuario);
            if (!id) return;
            this.setState({ bemEstarMenu: null }); this.navPara('usuarioFicha', { fichaUser: id }); },
          selected: !!(s.selectedBemEstar || {})[c.id],
        toggleSelect: (e) => { if (e && e.stopPropagation) e.stopPropagation();
          this.setState({ selectedBemEstar: { ...(s.selectedBemEstar || {}), [c.id]: !(s.selectedBemEstar || {})[c.id] } }); },
        expandida: s.expBemEstar === c.id,
          toggleExpand: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ expBemEstar: s.expBemEstar === c.id ? null : c.id, bemEstarMenu: null }); },
          menuOpen: s.bemEstarMenu === c.id,
          toggleMenu: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ bemEstarMenu: s.bemEstarMenu === c.id ? null : c.id }); },
          abrir: () => this.abrirChamadaBemEstar(c.id),
          podeIniciar: pendente,
          acaoLabel: pendente ? 'Iniciar chamada' : 'Ver registro',
          acaoStyle: pendente
            ? { background: '#6F61D3', color: '#fff', border: 'none', borderRadius: 8, padding: '7px 12px', fontSize: 11.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }
            : { background: '#F3F4F9', color: '#4B4D57', border: 'none', borderRadius: 8, padding: '7px 12px', fontSize: 11.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' },
          reagendar: () => this.setState({ bemEstarMenu: null, bemEstarStatus: { ...(s.bemEstarStatus || {}), [c.id]: 'Reagendada' }, compartilharFeito: 'Chamada ' + c.id + ' reagendada' }),
          passarParaLia: () => this.setState({ bemEstarMenu: null, bemEstarStatus: { ...(s.bemEstarStatus || {}), [c.id]: 'Conduzida pela LIA' }, compartilharFeito: 'LIA assumiu a chamada ' + c.id }),
        };
      });
    const beHoje = beFonte.filter(c => c.dia === '20/08/26');
    const beResumo = [
      { rotulo: 'Agendadas hoje', valor: String(beHoje.length), detalhe: 'próxima às 09:00', cor: '#241E3D' },
      { rotulo: 'Realizadas', valor: String(beFonte.filter(c => beStatusDe(c) === 'Realizada').length), detalhe: 'últimos 7 dias', cor: '#0AA83B' },
      { rotulo: 'Sem resposta', valor: String(beFonte.filter(c => beStatusDe(c) === 'Sem resposta').length), detalhe: 'na fila da LIA', cor: '#D6431B' },
      { rotulo: 'Conduzidas pela LIA', valor: String(beFonte.filter(c => beStatusDe(c) === 'Conduzida pela LIA').length), detalhe: 'sem operador humano', cor: '#5949C2' },
    ];

    const beAtiva = s.bemEstarChamada ? this.bemEstarChamadas.find(c => c.id === s.bemEstarChamada) : null;
    let bemEstarCall = null;
    if (beAtiva) {
      const idx = s.bemEstarEtapa || 0;
      const etapa = this.bemEstarRoteiro[Math.min(idx, this.bemEstarRoteiro.length - 1)];
      const respostas = s.bemEstarRespostas || {};
      const finalizando = idx >= this.bemEstarRoteiro.length;
      const marcadas = respostas[idx] || [];
      bemEstarCall = {
        ...beAtiva,
        statusStyle: beBadge(beStatusDe(beAtiva)),
        statusAtual: beStatusDe(beAtiva),
        fechar: () => this.setState({ bemEstarChamada: null }),
        semResposta: !!s.bemEstarSemResposta,
        finalizando,
        etapaNum: Math.min(idx + 1, this.bemEstarRoteiro.length),
        etapaTitulo: etapa.titulo,
        etapaPergunta: etapa.pergunta,
        totalEtapas: this.bemEstarRoteiro.length,
        progressoStyle: { height: 3, borderRadius: 2, background: '#6F61D3', width: (finalizando ? 100 : ((idx) / this.bemEstarRoteiro.length) * 100) + '%', transition: 'width .2s' },
        passos: this.bemEstarRoteiro.map((r, i) => ({
          num: String(i + 1), titulo: r.titulo,
          respondido: (respostas[i] || []).length > 0,
          irFn: () => this.setState({ bemEstarEtapa: i }),
          bolaStyle: {
            width: 22, height: 22, borderRadius: '50%', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
            font: "700 10.5px 'Vin Mono',monospace",
            background: i === idx ? '#6F61D3' : (respostas[i] || []).length ? '#E8FBEA' : '#F3F4F9',
            color: i === idx ? '#fff' : (respostas[i] || []).length ? '#0AA83B' : '#9FA1AC',
          },
          labelStyle: { fontSize: 11.5, fontWeight: i === idx ? 700 : 600, color: i === idx ? '#241E3D' : '#9FA1AC', whiteSpace: 'nowrap' },
        })),
        opcoes: etapa.opcoes.map(o => {
          const on = marcadas.includes(o);
          return {
            texto: o,
            toggleFn: () => {
              const atuais = (s.bemEstarRespostas || {})[idx] || [];
              const novas = atuais.includes(o) ? atuais.filter(x => x !== o) : [...atuais, o];
              this.setState({ bemEstarRespostas: { ...(s.bemEstarRespostas || {}), [idx]: novas } });
            },
            chipStyle: {
              padding: '8px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: 'pointer',
              border: on ? '1px solid #6F61D3' : '1px solid #E7E8F0',
              background: on ? '#F2F0FC' : '#fff', color: on ? '#5949C2' : '#4B4D57', whiteSpace: 'nowrap',
            },
          };
        }),
        nota: (s.bemEstarNotas || {})[idx] || '',
        setNota: (e) => this.setState({ bemEstarNotas: { ...(s.bemEstarNotas || {}), [idx]: e.target.value } }),
        podeVoltar: idx > 0,
        voltarFn: () => this.setState({ bemEstarEtapa: Math.max(0, idx - 1) }),
        avancarLabel: idx >= this.bemEstarRoteiro.length - 1 ? 'Concluir roteiro' : 'Próxima etapa',
        avancarFn: () => this.setState({ bemEstarEtapa: idx + 1 }),
        marcarSemResposta: () => this.setState({ bemEstarSemResposta: true }),
        tentativas: this.bemEstarTentativasLia,
        avisarFamiliar: !!s.bemEstarAvisarFamiliar,
        toggleAvisarFamiliar: () => this.setState({ bemEstarAvisarFamiliar: !s.bemEstarAvisarFamiliar }),
        confirmarLia: () => this.setState({
          bemEstarChamada: null, bemEstarSemResposta: false,
          bemEstarStatus: { ...(s.bemEstarStatus || {}), [beAtiva.id]: 'Conduzida pela LIA' },
          compartilharFeito: 'LIA assumiu a chamada de ' + beAtiva.usuario + ' · 3 tentativas programadas',
        }),
        voltarDoSemResposta: () => this.setState({ bemEstarSemResposta: false }),
        resumoLia: 'Roteiro concluído em ' + this.bemEstarRoteiro.length + ' etapas. ' +
          (Object.values(s.bemEstarRespostas || {}).flat().length
            ? 'Respostas registradas: ' + Object.values(s.bemEstarRespostas || {}).flat().join(' · ') + '.'
            : 'Nenhuma resposta marcada — registre pelo menos o estado geral antes de encerrar.'),
        desfechos: this.bemEstarDesfechos.map(d => ({
          texto: d,
          selectFn: () => this.setState({ bemEstarDesfecho: d }),
          style: {
            padding: '9px 13px', borderRadius: 9, fontSize: 12, fontWeight: 700, cursor: 'pointer', textAlign: 'left',
            border: s.bemEstarDesfecho === d ? '1px solid #6F61D3' : '1px solid #E7E8F0',
            background: s.bemEstarDesfecho === d ? '#F2F0FC' : '#fff',
            color: s.bemEstarDesfecho === d ? '#5949C2' : '#4B4D57',
          },
        })),
        temDesfecho: !!s.bemEstarDesfecho,
        registrarStyle: s.bemEstarDesfecho
          ? { background: '#6F61D3', color: '#fff', border: 'none', borderRadius: 9, padding: '10px 16px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer' }
          : { background: '#EDEDF3', color: '#B7B9C4', border: 'none', borderRadius: 9, padding: '10px 16px', fontSize: 12.5, fontWeight: 700, cursor: 'default' },
        registrarFn: () => {
          if (!s.bemEstarDesfecho) return;
          const novoStatus = s.bemEstarDesfecho === 'Reagendar chamada' ? 'Reagendada' : 'Realizada';
          this.setState({
            bemEstarChamada: null,
            bemEstarStatus: { ...(s.bemEstarStatus || {}), [beAtiva.id]: novoStatus },
            compartilharFeito: 'Chamada de bem-estar de ' + beAtiva.usuario + ' registrada · ' + s.bemEstarDesfecho,
          });
        },
      };
    }

    const toggleMessages = () => this.toggleHeaderMenu('messages');
    const openCaseChat = () => { this.setState({ openHeaderMenu: null, mensagensSelected: 't4', readThreads: { ...s.readThreads, t4: true } }); this.setScreen('mensagens'); };
    const toggleSwapOperator = () => this.setState({ showSwapOperator: !s.showSwapOperator });
    const swapOperatorTo = (nome) => this.setState({ showSwapOperator: false, caseOperadorOverride: nome });
    const requestSupervisionSupport = () => this.setState({ supportRequested: true });
    const supportBtnStyle = s.supportRequested
      ? { background: '#F1F1F5', color: '#B3B5C0', border: 'none', borderRadius: 8, padding: '9px 12px', fontSize: 12, fontWeight: 700, cursor: 'default', whiteSpace: 'nowrap' }
      : { background: '#FEECEA', color: '#D6431B', border: 'none', borderRadius: 8, padding: '9px 12px', fontSize: 12, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' };
    const swapOperatorOptions = this.operators.filter(o => o.st !== 'busy').map(o => ({ nome: o.nome, selectFn: () => swapOperatorTo(o.nome) }));
    const openMensagensScreen = () => { this.setState({ openHeaderMenu: null, mensagensSelected: null }); this.setScreen('mensagens'); };
    const bubbleStyleFor = (de) => {
      const mine = de === 'operador' || de === 'LIA';
      return {
        maxWidth: '80%', padding: '8px 12px 6px', borderRadius: 12, fontSize: 12.5,
        background: mine ? '#6F61D3' : '#EFF0F4', color: mine ? '#fff' : '#24262B',
      };
    };
    const senderNameFor = (msg) => msg.de === 'LIA' ? 'LIA' : msg.de === 'operador' ? (msg.operadorNome || 'Operador') : null;
    const markThreadRead = (id) => this.setState({ readThreads: { ...s.readThreads, [id]: true } });
    const meusThreads = this.messageThreadsRaw.filter(noEscopo);
    const messageThreads = meusThreads.map(m => {
      const tc = this.threadTipoColor[m.tipo];
      const unread = m.unread && !s.readThreads[m.id];
      return {
        ...m,
        unread,
        tipoBadgeStyle: { background: tc.bg, color: tc.fg, fontSize: 10.5, fontWeight: 700, padding: '3px 8px', borderRadius: 6 },
        rowBg: unread ? '#FAF9FE' : '#fff',
        nomeStyle: { fontSize: 12.5, fontWeight: unread ? 700 : 600, color: unread ? '#24262B' : '#4B4D57' },
        previewStyle: { fontSize: 11, color: unread ? '#5949C2' : '#9FA1AC', fontWeight: unread ? 600 : 400, marginTop: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
        expanded: s.expandedThread === m.id,
        openThread: () => { markThreadRead(m.id); this.setState({ openHeaderMenu: null, mensagensSelected: m.id }); this.setScreen('mensagens'); },
        mensagens: m.mensagens.map(msg => {
          const mine = msg.de === 'operador' || msg.de === 'LIA';
          return {
            ...msg, align: mine ? 'flex-end' : 'flex-start', bubbleStyle: bubbleStyleFor(msg.de),
            senderLabel: (m.tipo === 'Grupo' && msg.de !== 'operador') ? msg.de : senderNameFor(msg),
            showMeta: mine, metaColor: mine ? 'rgba(255,255,255,.75)' : '#9FA1AC', checkColor: msg.lido ? '#7CE6FF' : 'rgba(255,255,255,.75)',
          };
        }),
      };
    });
    const unreadMessagesCount = meusThreads.filter(m => m.unread && !s.readThreads[m.id]).length;
    const activeThreadId = s.mensagensSelected || (meusThreads[0] && meusThreads[0].id);
    const mensagensThreads = messageThreads.map(m => ({
      ...m,
      isActive: m.id === activeThreadId,
      rowStyle: { padding: '12px 16px', borderRadius: 10, cursor: 'pointer', background: m.id === activeThreadId ? '#F2F0FC' : (m.unread ? '#FAF9FE' : 'transparent') },
      selectThread: () => { markThreadRead(m.id); this.setState({ mensagensSelected: m.id }); },
      hasActiveCase: this.atendimentosData.some(at => at.usuario === m.usuarioRef && at.status !== 'Resolvido'),
      goToCase: () => this.setScreen('atendimento'),
      temFichaUsuario: !!this.idDoUsuario(m.usuarioRef || m.nome),
      goToUser: () => { const id = this.idDoUsuario(m.usuarioRef || m.nome);
        if (id) this.navPara('usuarioFicha', { fichaUser: id }); },
      goToDevice: () => this.navPara('dispositivoFicha', { fichaDevice: m.dispositivo }),
      openTicket: () => this.setState({ ticketDraftFor: m.id }),
    }));
    let mensagensActive = mensagensThreads.find(m => m.id === activeThreadId) || null;
    if (!mensagensActive && s.adHocThread && activeThreadId === s.adHocThread.id) {
      mensagensActive = { ...s.adHocThread, tipoBadgeStyle: { background: '#F2F0FC', color: '#5949C2', fontSize: 10.5, fontWeight: 700, padding: '3px 8px', borderRadius: 6 }, mensagens: [],
        hasActiveCase: this.atendimentosData.some(at => at.usuario === s.adHocThread.usuarioRef && at.status !== 'Resolvido'),
        goToCase: () => this.setScreen('atendimento'), goToUser: () => this.setScreen('usuarios'), goToDevice: () => this.setScreen('dispositivos'),
      };
    }

    const contactPool = this.users.filter(u => u.tipo !== 'Operador');
    const newChatQuery = (s.newChatQuery || '').toLowerCase();
    const relatedRef = (u) => {
      if (u.tipo === 'Usuário') return { dispositivo: u.dispositivo, usuarioRef: u.nome };
      const related = this.users.find(x => x.grupo === u.grupo && x.tipo === 'Usuário');
      return related ? { dispositivo: related.dispositivo, usuarioRef: related.nome } : { dispositivo: '—', usuarioRef: '—' };
    };
    const termosChat = String(newChatQuery || '').split(/\s*&\s*|\s+/).map(t => t.trim()).filter(Boolean);
    const newChatContacts = contactPool.filter(u => !termosChat.length || termosChat.every(t => [u.nome, u.grupo, u.tipo].some(c => String(c || '').toLowerCase().includes(t))))
      .map(u => {
        const ref = relatedRef(u);
        return {
          ...u, ...ref,
          startChat: () => {
            const existing = this.messageThreadsRaw.find(t => t.nome === u.nome);
            if (existing) { markThreadRead(existing.id); this.setState({ mensagensSelected: existing.id, showNewChatPopup: false, newChatQuery: '' }); return; }
            const adHoc = { id: 'adhoc-' + u.nome, nome: u.nome, tipo: this.tipoColors[u.tipo] ? u.tipo : 'Contato', dispositivo: ref.dispositivo, usuarioRef: ref.usuarioRef, grupo: u.grupo };
            this.setState({ adHocThread: adHoc, mensagensSelected: adHoc.id, showNewChatPopup: false, newChatQuery: '' });
          },
        };
      });
    const toggleNewChatPopup = () => this.setState({ showNewChatPopup: !s.showNewChatPopup, newChatQuery: '' });
    const setNewChatQuery = (e) => this.setState({ newChatQuery: e.target.value });

    const toggleMapModal = () => this.setState({ showMapModal: !s.showMapModal });
    const showClientSupportBubble = this.props.showClientSupportBubble ?? !['admin', 'operador', 'suporte', 'comercial'].includes(s.role);
    const toggleSupportPanel = () => this.setState({ showSupportPanel: !s.showSupportPanel });

    const paisesCfg = {
      BR: { nome: 'Brasil', cepLabel: 'CEP', mascara: '00000-000', ufLabel: 'UF', re: /^\d{5}-?\d{3}$/ },
      US: { nome: 'Estados Unidos', cepLabel: 'ZIP CODE', mascara: '00000', ufLabel: 'ESTADO', re: /^\d{5}(-\d{4})?$/ },
      PT: { nome: 'Portugal', cepLabel: 'CÓDIGO POSTAL', mascara: '0000-000', ufLabel: 'DISTRITO', re: /^\d{4}-?\d{3}$/ },
      AR: { nome: 'Argentina', cepLabel: 'CÓDIGO POSTAL', mascara: 'A0000AAA', ufLabel: 'PROVÍNCIA', re: /^[A-Za-z]?\d{4}[A-Za-z]{0,3}$/ },
    };
    const cepBase = {
      '30140-071': { logradouro: 'Rua Antônio de Albuquerque', bairro: 'Savassi', cidade: 'Belo Horizonte', uf: 'MG' },
      '30310-580': { logradouro: 'Rua Professor Eugênio Murilo Rubião', bairro: 'Anchieta', cidade: 'Belo Horizonte', uf: 'MG' },
      '30330-100': { logradouro: 'Rua Pium-í', bairro: 'Cruzeiro', cidade: 'Belo Horizonte', uf: 'MG' },
      '01310-100': { logradouro: 'Avenida Paulista', bairro: 'Bela Vista', cidade: 'São Paulo', uf: 'SP' },
    };
    const perfilBase = {
      nome: (this.roleProfiles[s.role] || { nome: '' }).nome,
      telefone: '(31) 99814-2205',
      email: 'fernanda.costa@lifelink.com.br',
      pais: 'BR', cep: '30310-580',
      logradouro: 'Rua Professor Eugênio Murilo Rubião', numero: '222',
      bairro: 'Anchieta', cidade: 'Belo Horizonte', uf: 'MG',
    };
    const pf = { ...perfilBase, ...(s.perfilForm || {}) };
    const paisCfg = paisesCfg[pf.pais] || paisesCfg.BR;
    const mascaraTel = (v) => {
      const d = String(v || '').replace(/\D/g, '').slice(0, 11);
      if (!d) return '';
      if (d.length <= 2) return '(' + d;
      if (d.length <= 6) return '(' + d.slice(0,2) + ') ' + d.slice(2);
      if (d.length <= 10) return '(' + d.slice(0,2) + ') ' + d.slice(2,6) + '-' + d.slice(6);
      return '(' + d.slice(0,2) + ') ' + d.slice(2,7) + '-' + d.slice(7);
    };
    const mascaraCep = (v, pais) => {
      if (pais === 'BR') { const d = String(v || '').replace(/\D/g, '').slice(0, 8); return d.length > 5 ? d.slice(0,5) + '-' + d.slice(5) : d; }
      if (pais === 'PT') { const d = String(v || '').replace(/\D/g, '').slice(0, 7); return d.length > 4 ? d.slice(0,4) + '-' + d.slice(4) : d; }
      if (pais === 'US') { const d = String(v || '').replace(/\D/g, '').slice(0, 9); return d.length > 5 ? d.slice(0,5) + '-' + d.slice(5) : d; }
      return String(v || '').toUpperCase().slice(0, 8);
    };
    const setPf = (k) => (e) => {
      let val = e.target.value;
      if (k === 'telefone') val = mascaraTel(val);
      if (k === 'cep') val = mascaraCep(val, pf.pais);
      if (k === 'uf') val = String(val).toUpperCase();
      this.setState({ perfilForm: { ...pf, [k]: val }, formSalvo: false, formCepAviso: null });
    };
    const nomePartes = String(pf.nome || '').trim().split(/\s+/).filter(Boolean);
    const formNomeErro = nomePartes.length < 2 ? 'Informe nome e sobrenome.'
      : nomePartes.some(p => p.length < 2) ? 'Cada parte do nome precisa de ao menos duas letras.' : '';
    const telDigitos = String(pf.telefone || '').replace(/\D/g, '');
    const formTelefoneErro = telDigitos.length === 0 ? 'Informe um telefone.'
      : telDigitos.length < 10 ? 'Telefone incompleto — faltam ' + (10 - telDigitos.length) + ' dígito(s).'
      : (telDigitos.length === 10 && telDigitos[2] === '9') ? 'Celular precisa de 11 dígitos com o DDD.'
      : '';
    const emailOk = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(String(pf.email || '').trim());
    const formEmailErro = !String(pf.email || '').trim() ? 'Informe um e-mail.' : (!emailOk ? 'E-mail inválido.' : '');
    const formCepErro = !String(pf.cep || '').trim() ? 'Informe o ' + paisCfg.cepLabel.toLowerCase() + '.'
      : !paisCfg.re.test(String(pf.cep).trim()) ? 'Formato esperado: ' + paisCfg.mascara : '';
    const formLogradouroErro = !String(pf.logradouro || '').trim() ? 'Informe o logradouro.' : '';
    const formNumeroErro = !String(pf.numero || '').trim() ? 'Informe o número.' : '';
    const formBairroErro = !String(pf.bairro || '').trim() ? 'Informe o bairro.' : '';
    const formCidadeErro = !String(pf.cidade || '').trim() ? 'Informe a cidade.' : '';
    const formUfErro = !String(pf.uf || '').trim() ? 'Selecione.' : '';
    const campoStyle = (erro) => ({ border: '1px solid ' + (erro ? '#E9A895' : '#E7E8F0'), borderRadius: 8,
      padding: '9px 12px', fontSize: 12.5, width: '100%', background: erro ? '#FFFAF8' : '#fff' });
    const ufsBR = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'];
    const ufDropdown = pf.pais === 'BR' && !pf.logradouro;
    const formValido = !formNomeErro && !formTelefoneErro && !formEmailErro && !formCepErro
      && !formLogradouroErro && !formNumeroErro && !formBairroErro && !formCidadeErro && !formUfErro;

    const __base = {
      naTelaDeLogin: !s.entrou,
      entrarNaPlataforma: (perfil) => this.setState({ role: perfil || 'admin', entrou: true, screen: 'painel' }),
      sair: () => this.setState({ entrou: false, showAccountMenu: false }),
      demoAtivo: !!s.demoModo,
      sairDoDemo: () => { this.aplicarDemo(false); this.setState({ demoModo: false }); },
      screenTitle: this.titles[s.screen] || this.hiddenScreens[s.screen],
      verTudoEmergencias: () => this.setState({ screen: 'alarmes', search: { ...s.search, alarmes: 'Emergência' }, page: { ...s.page, alarmes: 1 } }),
      verTudoTecnicos: () => this.setState({ screen: 'alarmes', search: { ...s.search, alarmes: 'Técnico' }, page: { ...s.page, alarmes: 1 } }),
      emergAtendDetalhe: (() => { const c = alarmsFilaPainel.filter(a => /Em atendimento/.test(a.triagem || '')).length; const l = alarmsFilaPainel.filter(a => /Triagem/.test(a.triagem || '')).length; return c + ' com operador, ' + l + ' com LIA'; })(),
      emergNovasDetalhe: 'aguardando operador',
      emergAtendUnidade: 'emergências',
      emergNovasUnidade: 'emergência',
      emergNovas: alarmsFilaPainel.filter(a => /Na fila|Aguarda operador/.test(a.triagem || '')).length,
      emergNovasLabel: (() => { const n = alarmsFilaPainel.filter(a => /Na fila|Aguarda operador/.test(a.triagem || '')).length; return n + (n === 1 ? ' nova' : ' novas'); })(),
      emergAtend: alarmsFilaPainel.filter(a => /Em atendimento|Triagem/.test(a.triagem || '')).length,
      tecPendentesLabel: (() => { const n = deviceHealthIssues.filter(h => /Pendente/.test(h.tecnicoLabel || '')).length; return n + (n === 1 ? ' pendente' : ' pendentes'); })(),
      tecPendentes: deviceHealthIssues.filter(h => /Pendente/.test(h.tecnicoLabel || '')).length,
      tecVerificando: deviceHealthIssues.filter(h => /Verificando/.test(h.tecnicoLabel || '')).length,
      painelCountAtend: { background: '#FFF3D6', color: '#B15E00', fontSize: 10.5, fontWeight: 700, padding: '2px 8px', borderRadius: 20, flex: 'none', whiteSpace: 'nowrap' },
      painelCountEmerg: { background: '#FDE9E4', color: '#D6431B', fontSize: 10.5, fontWeight: 700, padding: '2px 7px', borderRadius: 20, flex: 'none' },
      painelCountTec: { background: '#EAF3FE', color: '#1D6FB8', fontSize: 10.5, fontWeight: 700, padding: '2px 7px', borderRadius: 20, flex: 'none' },
      painelTabFila: (s.painelTab || 'fila') === 'fila',
      painelTabSup: (s.painelTab || 'fila') === 'supervisao',
      painelTabStyles: {
        fila: { ...this.tabBase, ...((s.painelTab || 'fila') === 'fila' ? this.tabActive : {}), minWidth: 0, padding: '7px 14px' },
        supervisao: { ...this.tabBase, ...(s.painelTab === 'supervisao' ? this.tabActive : {}), minWidth: 0, padding: '7px 14px' },
      },
      setPainelTab: { fila: () => this.setState({ painelTab: 'fila' }), supervisao: () => this.setState({ painelTab: 'supervisao' }) },
      navPodeVoltar: (s.navPilha || []).length > 0,
      navTrilha: (() => {
        const nome = (k) => this.titles[k] || this.hiddenScreens[k] || k;
        const pilha = (s.navPilha || []).map(p => p.screen);
        const caminho = [];
        pilha.forEach((k) => { if (caminho[caminho.length - 1] !== k) caminho.push(k); });
        if (caminho[caminho.length - 1] !== s.screen) caminho.push(s.screen);
        const base = { fontSize: 9.5, fontWeight: 700, letterSpacing: '.07em', textTransform: 'uppercase',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 190, flex: '0 1 auto' };
        return caminho.map((k, i) => {
          const ultimo = i === caminho.length - 1;
          return { label: nome(k), temSeta: !ultimo,
            style: { ...base, color: ultimo ? '#6B6E79' : '#B2B4BE', cursor: ultimo ? 'default' : 'pointer' },
            ir: ultimo ? () => {} : () => this.setState({ screen: k, navPilha: (s.navPilha || []).slice(0, i) }) };
        });
      })(),
      navVoltarLabel: (() => { const p = (s.navPilha || []); if (!p.length) return ''; const a = p[p.length - 1]; return this.titles[a.screen] || this.hiddenScreens[a.screen] || 'Voltar'; })(),
      navVoltarFn: () => this.navVoltar(),
      is: {
        painel: s.screen === 'painel' && isInternalRole,
        painelCliente: s.screen === 'painel' && !isInternalRole && s.role !== 'cliente_novo',
        ativacaoPJ: (s.avTipo || 'PF') === 'PJ', ativacaoPF: (s.avTipo || 'PF') === 'PF',
          painelEspera: s.screen === 'painel' && s.role === 'cliente_novo', dispositivos: s.screen === 'dispositivos', usuarios: s.screen === 'usuarios' || s.screen === 'clientes', clientes: s.screen === 'clientes', clienteFicha: s.screen === 'clienteFicha', configuracoes: s.screen === 'configuracoes', novoContrato: s.screen === 'novoContrato',
        alarmes: s.screen === 'alarmes', atendimento: s.screen === 'atendimento', atendimentosList: s.screen === 'atendimentosList', bemEstar: s.screen === 'bemEstar', ativacao: s.screen === 'ativacao', operadores: s.screen === 'operadores',
        mobilizacoes: s.screen === 'mobilizacoes', relatorios: s.screen === 'relatorios', regras: s.screen === 'regras',
        mensagens: s.screen === 'mensagens', novoDispositivo: s.screen === 'novoDispositivo',
        mobTabMob: s.mobTab === 'mobilizacoes', mobTabDesmob: s.mobTab === 'desmobilizacoes', auditoria: s.screen === 'auditoria', telefonia: s.screen === 'telefonia', suporte: s.screen === 'suporte',
        meuPerfil: s.screen === 'meuPerfil', financeiro: s.screen === 'financeiro', dispositivoFicha: s.screen === 'dispositivoFicha', laudoFicha: s.screen === 'laudoFicha', usuarioFicha: s.screen === 'usuarioFicha',
        dispTabDispositivos: s.dispTab === 'dispositivos', dispTabSimcards: s.dispTab === 'simcards',
        dispTabAcessorios: s.dispTab === 'acessorios', dispTabLaudos: false, dispTabContrato: s.dispTab === 'contrato',
        dispTabCatalogo: s.dispTab === 'catalogo', catTabForn: (s.catTab || 'fornecedores') === 'fornecedores', catTabModelos: s.catTab === 'modelos', catTabAcessorios: s.catTab === 'acessorios',
        opTabOperadores: s.opTab === 'operadores', opTabEscala: s.opTab === 'escala',
        usuariosTabUsuarios: s.screen === 'usuarios', usuariosTabGrupos: s.screen === 'clientes',
      },
      scrollportStyle: this.scrollportStyle,
      irPara, navStyles, navLabelStyle, sidebarStyle, sidebarWrapStyle, toggleBtnStyle, toggleSidebar, expanded,
      logoWrapStyle, logoImgStyle,
      footerJustify, footerLabelStyle, footerCreditStyle,
      utilNavStyle, toggleAiAgent, toggleLegend, openHelp, openManuais, openSettings, openNotifications,
      aiMarkStyle, aiMarkTextStyle, aiMarkTraceStyle, aiStatusLabel, aiSwitchTrackStyle, aiSwitchThumbStyle, showLegend: s.showLegend,
      aiMarkClick: toggleAiAgent,
      aiMarkTitle: s.aiActive ? 'Desativar a LIA' : 'Ativar a LIA',
      legendLeft: (collapsed ? 80 : 224) + 'px',
      mapMarkers,
      startPopupAberto: s.startPopup && !!activeTrajectoryPoints,
      toggleStartPopup: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ startPopup: !s.startPopup, selectedMapMarker: null }); },
      fecharStartPopup: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ startPopup: false }); },
      startPopupStyle: trajectoryStart ? {
        position: 'absolute', top: 'calc(' + trajectoryStart.top + '% - 128px)', left: trajectoryStart.left + '%',
        transform: 'translateX(-50%)', width: 208, background: '#fff', border: '1px solid #E7E8F0', borderRadius: 10,
        boxShadow: '0 8px 24px rgba(0,0,0,.2)', padding: '12px 14px', zIndex: 30,
      } : {},
      trajetoDono: (() => {
        const idx = s.trajectoryFor;
        const a = (idx != null && this.alarmsData[idx]) || this.alarmsData[0] || {};
        return { usuario: a.usuario || '—', dispositivo: a.dispositivo || '—', grupo: a.grupo || '—',
          horaInicio: (a.data || '') + ' · primeira posição do dia',
          latInicio: '-19,9188', lngInicio: '-43,9402' };
      })(),
      trajectoryPolylinePoints, trajectoryStart, trajectoryEnd, hasActiveTrajectory: !!activeTrajectoryPoints, trajectoryWaypoints,
      poisEmergencia: [
        { nome: 'Hospital Mater Dei', top: 32, left: 44, isHospital: true, isFarmacia: false, isBombeiro: false, isPolicia: false },
        { nome: 'UPA Centro-Sul', top: 62, left: 68, isHospital: true, isFarmacia: false, isBombeiro: false, isPolicia: false },
        { nome: 'Drogaria Araújo', top: 46, left: 20, isHospital: false, isFarmacia: true, isBombeiro: false, isPolicia: false },
        { nome: 'Bombeiros 2º BBM', top: 76, left: 52, isHospital: false, isFarmacia: false, isBombeiro: true, isPolicia: false },
        { nome: 'PM 22ª Cia', top: 20, left: 26, isHospital: false, isFarmacia: false, isBombeiro: false, isPolicia: true },
      ],
      toggleOperatorAvailable, operatorAvailableLabel, avatarWrapStyle, avatarStatusDotStyle,
      podeEntrarEmPlantao: ['admin', 'operador'].includes(s.role),
      clienteViewPainel: s.clienteView === 'painel', clienteViewFin: s.clienteView === 'financeiro',
      clienteViewMed: s.clienteView === 'medicao', clienteViewContrato: s.clienteView === 'contrato',
      voltarPortal: () => this.setState({ clienteView: 'painel' }),
      irFinanceiroCliente: () => this.setState({ clienteView: 'financeiro' }),
      irMedicaoCliente: () => this.setState({ clienteView: 'medicao' }),
      irContratoCliente: () => this.setState({ clienteView: 'financeiro' }),
      irFinanceiro: () => this.setState({ showAccountMenu: false, screen: 'financeiro', finTab: 'faturas' }),
      irMeuPerfil: () => this.setState({ showAccountMenu: false, screen: 'meuPerfil', perfilTab: 'dados' }),
      irMeuGrupo: () => this.setState({ showAccountMenu: false, screen: 'meuPerfil', perfilTab: perfilGrupo ? 'grupo' : 'dados' }),
      irConfiguracoes: () => this.setState({ showAccountMenu: false, screen: 'meuPerfil', perfilTab: 'seguranca' }),
      irMeusTickets: () => this.setState({ showAccountMenu: false, screen: 'suporte', search: { ...s.search, suporte: (this.roleProfiles[s.role] || {}).nome || '' }, supFiltro: 'todos', page: { ...s.page, suporte: 1 } }),
      toggleAccountMenu, showAccountMenu: s.openHeaderMenu === 'account', menuSwitchTrackStyle, menuSwitchThumbStyle, showBillingMenuItem,
      toggleNotifications, showNotifications: s.openHeaderMenu === 'notifications',
      systemNotifications: notificacoesDoPapel.map(n => {
        const unread = n.unread && !s.readNotifications[n.id];
        return {
          ...n, unread,
          nomeStyle: { fontSize: 12.5, fontWeight: unread ? 700 : 600, color: unread ? '#24262B' : '#4B4D57' },
          markRead: () => this.setState({ readNotifications: { ...s.readNotifications, [n.id]: true } }),
        };
      }),
      unreadNotifCount: notificacoesDoPapel.filter(n => n.unread && !s.readNotifications[n.id]).length,
      toggleSoundMenu, showSoundMenu: s.openHeaderMenu === 'sound', soundSnoozed, soundSnoozeRemaining, soundIconColor,
      snooze5, snooze15, snooze30, unsnooze,
      incomingAlarm, acceptIncomingAlarm, dismissIncomingAlarm,
      alarmeSoando: !!s.alarmeSoando, silenciarAlarmeAgora: () => this.snooze(5),
      showMessages: s.openHeaderMenu === 'messages', toggleMessages, openCaseChat, openMensagensScreen, messageThreads, unreadMessagesCount,
      mensagensThreads, mensagensActive,
      showNewChatPopup: s.showNewChatPopup, toggleNewChatPopup, newChatContacts, newChatQuery: s.newChatQuery, setNewChatQuery,
      showClientSupportBubble, showSupportPanel: s.showSupportPanel, toggleSupportPanel,
      showMapModal: s.showMapModal, toggleMapModal,
      paramTabStyles: {
        dispositivos: { ...this.tabBase, minWidth: 176, ...(s.screen === 'regras' ? this.tabActive : {}) },
        voz: { ...this.tabBase, minWidth: 140, ...(s.screen === 'telefonia' ? this.tabActive : {}) },
      },
      setUsuariosTab, setRegraScope, regraScopeStyles, regraScopeSample: regraScopeSamples[s.regraScope], tabStyles,
      tabRail: this.tabRail,
      tabSingle: { ...this.tabBase, ...this.tabActive, cursor: 'default' },
      formatoStyle: { ...this.tabBase, minWidth: 76, padding: '8px 12px', cursor: 'pointer' },
      formatoAtivoStyle: { ...this.tabBase, ...this.tabActive, minWidth: 76, padding: '8px 12px', cursor: 'pointer' },
      catTabStyles, setCatTab, catFornecedores, catModelos: catModelosFiltrados, catVazio, catModelosVazio,
      catTiposAcessorio: (this.tiposAcessorio || []).map(t => {
        const c = this.compatibilidadeDe(t.tipo);
        const emUso = (this.acessorios || []).filter(x => x.tipo === t.tipo).length;
        return { tipo: t.tipo, compatLabel: c.label, compatResumo: c.resumo, emUso: String(emUso),
          compativeis: t.compativel.map(m => ({ sigla: m,
            style: { background: '#F2F0FC', color: '#5949C2', fontSize: 9.5, fontWeight: 700, padding: '2px 7px',
              borderRadius: 4, whiteSpace: 'nowrap', flex: 'none', fontFamily: "'Vin Mono',monospace" } })) };
      }),
      abrirNovoTipoAcessorio: () => this.navPara('configuracoes', { cgSec: 'catalogo', catTab: 'acessorios' }),
      showFornForm: s.showFornForm, showModeloForm: s.showModeloForm,
      openFornForm: () => this.setState({ showFornForm: true }), closeFornForm: () => this.setState({ showFornForm: false }),
      openModeloForm: () => this.setState({ showModeloForm: true, catTab: 'modelos' }),
      irCatalogoModelos: () => this.setState({ screen: 'configuracoes', cgSec: 'catalogo', catTab: 'modelos', showModeloForm: true }),
      closeModeloForm: () => this.setState({ showModeloForm: false }),
      dispTabStyles, setDispTab, simcards, acessorios, laudos, dispSearchPlaceholder, laudosPendentes,
      sortD: makeSorters('dispositivos', { id: { width: '13%' }, modelo: { width: '10%' }, usuario: { width: '13%' }, grupo: { width: '17%' }, tipoEquip: { width: '13%' }, ativacao: { width: '11%' }, statusOperacional: { width: '14%' }, cadastradoPor: {}, status: {}, bateriaPct: {} }),
      sortSC: makeSorters('simcards', { iccid: { width: '18%' }, linha: { width: '13%' }, operadora: { width: '13%' }, modelo: { width: '11%' }, plano: { width: '13%' }, dispositivo: { width: '11%' }, status: { width: '12%' } }),
      sortAC: makeSorters('acessorios', { id: { width: '14%' }, tipo: { width: '15%' }, modelo: { width: '17%' }, compatLabel: { width: '17%' }, grupo: { width: '16%' }, status: { width: '12%' } }),
      sortU: makeSorters('usuarios', { id: { width: '10%' }, dispositivo: { width: '13%' }, nome: { width: '13%' }, grupoVis: { width: '17%' }, tipo: { width: '13%' }, cadastro: { width: '11%' }, status: { width: '14%' }, responsavel: {}, finLabel: {}, grupo: {} }),
      sortAL: makeSorters('alarmes', { id: { width: '10%' }, dispositivo: { width: '13%' }, usuario: { width: '13%' }, grupo: { width: '17%' }, tipo: { width: '13%' }, data: { width: '11%' }, triagem: { width: '14%' }, operador: {}, natureza: {} }),
      sortAT: makeSorters('atendimentos', { id: { width: '10%' }, dispositivo: { width: '13%' }, usuario: { width: '13%' }, grupo: { width: '17%' }, tipo: { width: '13%' }, data: { width: '11%' }, status: { width: '14%' }, operador: {} }),
      sortOP: makeSorters('operadores', { id: { width: '12%' }, nome: { width: '20%' }, supervisor: { width: '18%' }, plantao: { width: '14%' }, emAtendimento: { width: '14%' }, status: { width: '13%' } }),
      sortMB: makeSorters('mobilizacoes', { id: { width: '10%' }, dispositivo: { width: '13%' }, usuario: { width: '13%' }, grupo: { width: '17%' }, sentido: { width: '13%' }, data: { width: '11%' }, status: { width: '14%' }, solicitante: {}, origem: {}, lote: {}, tipo: {}, qtd: {} }),
      sortLD: makeSorters('laudos', { id: { width: '10%' }, dispositivo: { width: '13%' }, usuarioCadastrado: { width: '13%' }, grupo: { width: '17%' }, tipoLaudo: { width: '13%' }, data: { width: '11%' }, resultado: { width: '14%' }, mobilizacao: {}, avaliadorNome: {} }),
      selectedSimcardCount: Object.values(s.selectedSimcards).filter(Boolean).length,
      selectedAcessorioCount: Object.values(s.selectedAcessorios).filter(Boolean).length,
      selectedLaudoCount: Object.values(s.selectedLaudos).filter(Boolean).length,
      clearSimcardSelection: () => this.setState({ selectedSimcards: {} }),
      clearAcessorioSelection: () => this.setState({ selectedAcessorios: {} }),
      clearLaudoSelection: () => this.setState({ selectedLaudos: {} }),
      closeSimMenu: () => this.setState({ openSimMenu: null }),
      statusPickerTarget, statusPickerTitle,
      showLaudoForm: s.showLaudoForm, laudoSaved: s.laudoSaved, laudoFicha,
      laudoItens, laudoMultiplo, laudoDeviceOptions, laudoCanSave, laudoSaveStyle, laudoOrigemLabel,
      laudoSaveLabel, laudoSavedLabel,
      closeLaudoForm: () => this.setState({ showLaudoForm: false, laudoDraft: null }),
      saveLaudo: () => { if (laudoCanSave) this.setState({ laudoSaved: true }); },
      setSearchLaudos: (e) => this.setState({ search: { ...s.search, laudos: e.target.value }, page: { ...s.page, laudos: 1 } }),
      compartilharLaudos: () => this.setState({ compartilhar: { titulo: 'Laudos técnicos', arquivo: 'laudos.csv',
        resumo: laudosSorted.length + ' registro(s)' + (s.search.laudos ? ' · filtro "' + s.search.laudos + '"' : ' · sem filtro'),
        emailPara: '', texto: 'Laudos técnicos — ' + laudosSorted.length + ' registro(s).' }, compartilharFeito: null }),
      openLaudoFormAvulso: () => this.setState({ showLaudoForm: true, laudoSaved: false, laudoDraft: { mobilizacao: '', itens: [{ dispositivo: '', resultado: 'Funcionando', diagnostico: '', causaRaiz: '', pecas: '', indenizar: false }] } }),
      discadorAberto: s.discadorAberto,
      abrirDiscador: () => this.setState({ discadorAberto: true, discManual: '', discMotivo: '' }),
      fecharDiscador: () => this.setState({ discadorAberto: false, discEmChamada: null }),
      discManual: s.discManual || '',
      discMotivo: s.discMotivo || '',
      discEmChamada: s.discEmChamada,
      discTitulo: (s.discMotivo || '').startsWith('Chamada do atendimento') ? 'Chamada do atendimento' : 'Discagem manual',
      discQuem: (s.discMotivo || '').startsWith('Chamada do atendimento') ? s.discMotivo.replace('Chamada do atendimento ', '') : '',
      setDiscManual: (e) => this.setState({ discManual: this.mascaraTel(e.target.value) }),
      setDiscMotivo: (e) => this.setState({ discMotivo: e.target.value }),
      discPodeLigar: (s.discManual || '').replace(/\D/g, '').length >= 10 && !!(s.discMotivo || '').trim(),
      discLigarStyle: ((s.discManual || '').replace(/\D/g, '').length >= 10 && !!(s.discMotivo || '').trim())
        ? { background: '#39B54A', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 18px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap', flex: 'none' }
        : { background: '#F1F1F5', color: '#B3B5C0', border: 'none', borderRadius: 8, padding: '9px 18px', fontSize: 12.5, fontWeight: 700, cursor: 'default', whiteSpace: 'nowrap', flex: 'none' },
      teclas: ['1','2','3','4','5','6','7','8','9','*','0','#'].map(k => ({
        rotulo: k,
        style: { background: '#fff', border: '1px solid #E7E8F0', borderRadius: 9, padding: '11px 0',
          font: "600 15px 'Vin Mono',monospace", color: '#241E3D', cursor: 'pointer', width: '100%' },
        premeFn: () => this.setState(prev => ({ discManual: this.mascaraTel((prev.discManual || '') + k) })),
      })),
      discPainelStyle: { position: 'fixed', top: (s.discPos && s.discPos.top != null) ? s.discPos.top : null,
        left: (s.discPos && s.discPos.left != null) ? s.discPos.left : 24,
        bottom: (s.discPos && s.discPos.top != null) ? null : 24,
        width: 308, maxWidth: 'calc(100vw - 48px)', background: '#fff', border: '1px solid #E7E8F0',
        borderRadius: 14, boxShadow: '0 14px 40px rgba(0,0,0,.22)', zIndex: 42, overflow: 'hidden',
        maxHeight: 'calc(100vh - 48px)', display: 'flex', flexDirection: 'column' },
      discArrastaInicio: (e) => {
        if (!e || !e.currentTarget) return;
        const painel = e.currentTarget.parentElement;
        const doc = painel.ownerDocument;
        const win = doc.defaultView || window;
        const r = painel.getBoundingClientRect();
        const dx = e.clientX - r.left, dy = e.clientY - r.top;
        const larg = r.width, alt = r.height;
        if (e.preventDefault) e.preventDefault();
        const mover = (ev) => {
          const top = Math.max(8, Math.min(win.innerHeight - alt - 8, ev.clientY - dy));
          const left = Math.max(8, Math.min(win.innerWidth - larg - 8, ev.clientX - dx));
          this.setState({ discPos: { top, left } });
        };
        const soltar = () => { doc.removeEventListener('mousemove', mover); doc.removeEventListener('mouseup', soltar); };
        doc.addEventListener('mousemove', mover);
        doc.addEventListener('mouseup', soltar);
      },
      discApagar: () => this.setState(prev => ({
        discManual: this.mascaraTel(String(prev.discManual || '').replace(/\D/g, '').slice(0, -1)),
      })),
      discLigar: () => {
        const num = s.discManual || '';
        if (num.replace(/\D/g, '').length < 10 || !(s.discMotivo || '').trim()) return;
        this.setState({ discEmChamada: num, compartilharFeito: 'Discagem manual registrada na auditoria do caso' });
      },
      discEncerrar: () => this.setState({ discadorAberto: false, discEmChamada: null, discManual: '',
        discMotivo: '', discMudoOn: false,
        compartilharFeito: 'Chamada encerrada · registrada no histórico do caso' }),
      discMudoOn: !!s.discMudoOn,
      discMudoLabel: s.discMudoOn ? 'Reativar mic' : 'Mudo',
      discMudoStyle: { background: s.discMudoOn ? '#FFF3D6' : '#fff', color: s.discMudoOn ? '#B15E00' : '#6B6E79',
        border: '1px solid ' + (s.discMudoOn ? '#F0DEB4' : '#E7E8F0'), borderRadius: 8, padding: '8px 14px',
        fontSize: 12, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' },
      discMudo: () => this.setState({ discMudoOn: !s.discMudoOn }),
      telLigacoes, telCanais, telProvedores, telDiscar,
      telProvedorAtivo: (this.provedoresVoz.find(p => p.key === (s.telProvedor || 'zenvia')) || {}).nome,
      telProvedorAtivoStyle: { background: '#F2F0FC', color: '#5949C2', fontSize: 10, fontWeight: 700, padding: '3px 10px', borderRadius: 20, whiteSpace: 'nowrap', flex: 'none' },
      telPodeDiscar, telEmChamada: s.telEmChamada,
      setTelDiscar: (e) => this.setState({ telDiscar: this.mascaraTel(e.target.value) }),
      telDiscarStyle: telPodeDiscar
        ? { background: '#39B54A', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 16px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap', flex: 'none' }
        : { background: '#F1F1F5', color: '#B3B5C0', border: 'none', borderRadius: 8, padding: '9px 16px', fontSize: 12.5, fontWeight: 700, cursor: 'default', whiteSpace: 'nowrap', flex: 'none' },
      iniciarChamada: () => { if (telPodeDiscar) this.setState({ telEmChamada: telDiscar, telDiscar: '' }); },
      encerrarChamada: () => this.setState({ telEmChamada: null }),
      supFiltros, supAbertos, supVazio,
      supFiltroLabel: (supFiltros.find(x => x.key === s.supFiltro) || supFiltros[0]).label,
      supFiltroLabelStyle: { fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap' },
      supFiltroBtnStyle: { display: 'flex', alignItems: 'center', gap: 6, height: 34, padding: '0 12px', borderRadius: 8, border: 'none', cursor: 'pointer',
        background: s.supFiltro === 'abertos' ? '#F3F4F9' : '#F2F0FC', color: s.supFiltro === 'abertos' ? '#4B4D57' : '#5949C2' },
      supFiltroMenuAberto: !!s.supFiltroMenu,
      toggleSupFiltroMenu: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ supFiltroMenu: !s.supFiltroMenu }); },
      supTabStyles: { tickets: { ...this.tabBase, ...(((s.supTab||'tickets') === 'tickets') ? this.tabActive : {}) }, comunicados: { ...this.tabBase, ...(((s.supTab||'tickets') === 'comunicados') ? this.tabActive : {}) } },
      setSupTab: { tickets: () => this.setState({ supTab: 'tickets' }), comunicados: () => this.setState({ supTab: 'comunicados' }) },
      supTabTickets: (s.supTab || 'tickets') === 'tickets',
      supTabComunicados: (s.supTab || 'tickets') === 'comunicados',
      cmTipos, cmPublicos: this.comunicadoPublicos, cmRascunho, cmPublicados, cmAutomaticas,
      cmVazio: cmListaFiltrada.length === 0,
      cmPage: this.paginate('comunicados', applySort('comunicados', cmListaFiltrada), 8),
      sortCM: makeSorters('comunicados', { titulo: { width: '24%' }, tipoLabel: { width: '13%' },
        publico: { width: '17%' }, autor: { width: '14%' }, data: { width: '11%' }, leituraPct: { width: '12%' }, id: {}, canais: {} }),
      setSearchComunicados: (e) => this.setState({ search: { ...s.search, comunicados: e.target.value }, page: { ...s.page, comunicados: 1 } }),
      compartilharComunicados: () => this.setState({ compartilhar: { titulo: 'Comunicados', arquivo: 'comunicados.csv',
        resumo: cmListaFiltrada.length + ' registro(s)' + (s.search.comunicados ? ' · filtro "' + s.search.comunicados + '"' : ' · sem filtro'),
        emailPara: '', texto: 'Comunicados — ' + cmListaFiltrada.length + ' registro(s).' }, compartilharFeito: null }),
      comunicadosEmLista: (s.vistaComunicados || 'lista') === 'lista',
      comunicadosEmBlocos: (s.vistaComunicados || 'lista') === 'blocos',
      setVistaComunicados: {
        lista: () => this.setState({ vistaComunicados: 'lista' }),
        blocos: () => this.setState({ vistaComunicados: 'blocos' }),
      },
      vistaComunicadosStyles: (() => {
        const base = { width: 30, height: 26, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flex: 'none' };
        const on = { background: '#fff', color: '#5949C2', boxShadow: '0 1px 3px rgba(36,30,61,.14)' };
        const off = { background: 'transparent', color: '#9FA1AC' };
        const lista = (s.vistaComunicados || 'lista') === 'lista';
        return { lista: { ...base, ...(lista ? on : off) }, blocos: { ...base, ...(lista ? off : on) } };
      })(),
      cmNovoAberto: !!s.cmNovoAberto,
      abrirNovoComunicado: () => this.setState({ cmNovoAberto: true, cmPublicado: null }),
      fecharNovoComunicado: () => this.setState({ cmNovoAberto: false }),
      cmCanaisLabel, cmPublicoLabel, cmPodePublicar, cmPublicado: s.cmPublicado,
      setCmTitulo: setCm('titulo'), setCmTipo: setCm('tipo'), setCmPublico: setCm('publico'),
      setCmTexto: setCm('texto'), setCmAgendar: setCm('agendar'),
      toggleCmApp: () => this.setState({ cmRascunho: { ...cmRascunho, app: !cmRascunho.app }, cmPublicado: null }),
      toggleCmEmail: () => this.setState({ cmRascunho: { ...cmRascunho, email: !cmRascunho.email }, cmPublicado: null }),
      toggleCmWhats: () => this.setState({ cmRascunho: { ...cmRascunho, whatsapp: !cmRascunho.whatsapp }, cmPublicado: null }),
      cmAppStyle: { width: 15, height: 15, borderRadius: 4, flex: 'none', cursor: 'pointer', border: '1px solid ' + (cmRascunho.app ? '#6F61D3' : '#D7D9E3'), background: cmRascunho.app ? '#6F61D3' : '#fff' },
      cmEmailStyle: { width: 15, height: 15, borderRadius: 4, flex: 'none', cursor: 'pointer', border: '1px solid ' + (cmRascunho.email ? '#6F61D3' : '#D7D9E3'), background: cmRascunho.email ? '#6F61D3' : '#fff' },
      cmWhatsStyle: { width: 15, height: 15, borderRadius: 4, flex: 'none', cursor: 'pointer', border: '1px solid ' + (cmRascunho.whatsapp ? '#6F61D3' : '#D7D9E3'), background: cmRascunho.whatsapp ? '#6F61D3' : '#fff' },
      cmPublicarStyle: cmPodePublicar
        ? { background: '#6F61D3', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 16px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap', flex: 'none' }
        : { background: '#F1F1F5', color: '#B3B5C0', border: 'none', borderRadius: 8, padding: '9px 16px', fontSize: 12.5, fontWeight: 700, cursor: 'default', whiteSpace: 'nowrap', flex: 'none' },
      publicarComunicado: () => {
        if (!cmPodePublicar) return;
        const agora = new Date();
        const pad = (n) => String(n).padStart(2, '0');
        const data = pad(agora.getDate()) + '/' + pad(agora.getMonth() + 1) + '/' + String(agora.getFullYear()).slice(2);
        const pubModelo = (cmRascunho.publico || '').match(/^Modelo (.+)$/);
        const alcance = pubModelo
          ? Math.max(1, (this.devices || []).filter(d => d.modelo === pubModelo[1]).length)
          : cmRascunho.publico === 'Todos' ? 1412 : cmRascunho.publico === 'Clientes' ? 1388
          : cmRascunho.publico === 'Equipe interna' ? 24 : cmRascunho.publico === 'Operadores' ? 6 : 24;
        const novo = {
          id: 'CM-' + (42 + (s.cmNovos || []).length),
          titulo: cmRascunho.titulo.trim(), tipo: cmRascunho.tipo, publico: cmRascunho.publico,
          data, hora: pad(agora.getHours()) + ':' + pad(agora.getMinutes()),
          autor: (this.roleProfiles[s.role] || { nome: 'Equipe' }).nome,
          canais: cmCanaisLabel, alcance, lidos: 0, texto: cmRascunho.texto.trim(),
          agendado: cmRascunho.agendar || null,
        };
        this.setState({
          cmNovos: [novo].concat(s.cmNovos || []),
          cmPublicado: (cmRascunho.agendar ? 'Agendado para ' + cmRascunho.agendar : 'Publicado') + ' · ' + cmRascunho.publico + ' · ' + cmCanaisLabel,
          cmRascunho: null,
        });
      },
      ticketsPage: this.paginate('suporte', applySort('suporte', tickets), 8),
      sortTK: makeSorters('suporte', { id: { width: '10%' }, dispositivo: { width: '13%' }, usuario: { width: '13%' }, grupo: { width: '17%' }, categoria: { width: '13%' }, abertura: { width: '11%' }, status: { width: '14%' }, responsavel: {}, titulo: {}, origem: {}, prioridade: {} }),
      setSearchSuporte: (e) => this.setState({ search: { ...s.search, suporte: e.target.value }, page: { ...s.page, suporte: 1 } }),
      closeTicketMenu: () => this.setState({ openTicketMenu: null }),
      auditFiltros, auditTotal, auditVazio,
      closeAuditMenu: () => this.setState({ openAuditMenu: null }),
      auditPage: this.paginate('auditoria', applySort('auditoria', auditEntries), 8),
      podeAbrirAuditoria: ['admin', 'suporte', 'operador'].includes(s.role),
      audTabCasos: (s.audTab || 'casos') === 'casos',
      audTabRegistros: (s.audTab || 'casos') === 'registros',
      audTabStyles: {
        casos: { ...this.tabBase, ...((s.audTab || 'casos') === 'casos' ? this.tabActive : {}) },
        registros: { ...this.tabBase, ...((s.audTab || 'casos') === 'registros' ? this.tabActive : {}) },
      },
      setAudTab: { casos: () => this.setState({ audTab: 'casos' }), registros: () => this.setState({ audTab: 'registros' }) },
      setSearchCasos: (e) => this.setState({ search: { ...s.search, casos: e.target.value }, page: { ...s.page, casos: 1 } }),
      casosVazio: casos.length === 0,
      casosPage: this.paginate('casos', applySort('casos', casos), 8),
      sortCS: makeSorters('casos', { id: { width: '10%' }, dispositivo: { width: '13%' }, usuario: { width: '13%' }, grupo: { width: '17%' }, origem: { width: '13%' }, abertura: { width: '11%' }, status: { width: '14%' }, responsavel: {} }),
      casoNovoAberto: !!s.casoNovo,
      casoNovo: s.casoNovo || { origem: this.auditGatilhos[0], reclamante: '', usuario: '', de: '', ate: '', responsavel: '', relato: '' },
      casoNovoGatilhos: this.auditGatilhos,
      casoNovoUsuarios: users.map(u => ({ value: u.nome, label: u.nome + ' · ' + u.dispositivo })),
      casoNovoResponsaveis: ['Larissa Nunes (Supervisão de monitoramento)', 'Rafael Nogueira (Supervisão de suporte)',
        'Bruno Salles (Suporte técnico)', 'Fernanda Costa (Administração)'],
      casoNovoValido: !!(s.casoNovo && s.casoNovo.usuario && s.casoNovo.relato && s.casoNovo.responsavel),
      casoNovoSalvarStyle: (s.casoNovo && s.casoNovo.usuario && s.casoNovo.relato && s.casoNovo.responsavel)
        ? { background: '#6F61D3', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 16px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }
        : { background: '#F1F1F5', color: '#B3B5C0', border: 'none', borderRadius: 8, padding: '9px 16px', fontSize: 12.5, fontWeight: 700, cursor: 'default', whiteSpace: 'nowrap' },
      podeAbrirCasoNovo: ['admin', 'suporte', 'operador'].includes(s.role) && (s.audTab || 'casos') === 'casos',
      abrirNovoCaso: () => this.setState({ audTab: 'casos', casoNovo: { origem: this.auditGatilhos[0], reclamante: '', usuario: '', de: '', ate: '', responsavel: '', relato: '' } }),
      fecharNovoCaso: () => this.setState({ casoNovo: null }),
      setCasoOrigem: (e) => this.setState({ casoNovo: { ...(s.casoNovo || {}), origem: e.target.value } }),
      setCasoReclamante: (e) => this.setState({ casoNovo: { ...(s.casoNovo || {}), reclamante: e.target.value } }),
      setCasoUsuario: (e) => this.setState({ casoNovo: { ...(s.casoNovo || {}), usuario: e.target.value } }),
      setCasoDe: (e) => this.setState({ casoNovo: { ...(s.casoNovo || {}), de: e.target.value } }),
      setCasoAte: (e) => this.setState({ casoNovo: { ...(s.casoNovo || {}), ate: e.target.value } }),
      setCasoResponsavel: (e) => this.setState({ casoNovo: { ...(s.casoNovo || {}), responsavel: e.target.value } }),
      setCasoRelato: (e) => this.setState({ casoNovo: { ...(s.casoNovo || {}), relato: e.target.value } }),
      salvarNovoCaso: () => {
        const c = s.casoNovo; if (!c || !c.usuario || !c.relato || !c.responsavel) return;
        const u = users.find(x => x.nome === c.usuario) || {};
        const agora = new Date();
        const dd = String(agora.getDate()).padStart(2, '0');
        const mm = String(agora.getMonth() + 1).padStart(2, '0');
        const yy = String(agora.getFullYear()).slice(2);
        const hh = String(agora.getHours()).padStart(2, '0') + ':' + String(agora.getMinutes()).padStart(2, '0');
        const id = 'AU-' + String(32 + (s.casosNovos || []).length).padStart(4, '0');
        this.setState({
          casoNovo: null,
          casosNovos: [{ id, abertura: dd + '/' + mm + '/' + yy, hora: hh, origem: c.origem,
            reclamante: c.reclamante || 'Não informado', usuario: c.usuario,
            dispositivo: u.dispositivo || '—', grupo: u.grupoVis || u.grupo || '—',
            responsavel: c.responsavel, status: 'Aberta',
            janela: c.de && c.ate ? c.de + ' a ' + c.ate : 'a definir',
            relato: c.relato,
            conclusao: 'Em aberto — apuração não iniciada.',
            responsabilidade: 'A definir.',
            ressarcimento: 'A avaliar ao fim da apuração.',
            evidencias: [] }].concat(s.casosNovos || []),
          page: { ...s.page, casos: 1 },
          sort: { ...s.sort, casos: { key: null, dir: 'asc' } },
          compartilharFeito: 'Auditoria ' + id + ' aberta e atribuída a ' + c.responsavel.split(' (')[0] + '.',
        });
      },
      sortAU: makeSorters('auditoria', { logId: { width: '10%' }, dispositivo: { width: '13%' }, usuario: { width: '13%' }, cliente: { width: '17%' }, tipo: { width: '13%' }, data: { width: '11%' }, origem: { width: '14%' }, acao: {}, autor: {}, entLabel: {} }),
      setSearchAuditoria: (e) => this.setState({ search: { ...s.search, auditoria: e.target.value }, page: { ...s.page, auditoria: 1 } }),
      logModal: lm, logModalEntries, logModalTitle, logModalSubtitle, logModalVazio,
      closeLogModal: () => this.setState({ logModal: null }),
      uFicha, uAlarmes, uSemAlarmes, uOutros, uSemOutros,
      contatoAcao: s.contatoAcao, dismissContatoAcao: () => this.setState({ contatoAcao: null }),
      fmGrupos, fmAlergias, fmResumo, fmVazio, fmBusca: s.fmBusca,
      sanguineoOpcoes: this.sanguineoOpcoes,
      setFmBusca: (e) => this.setState({ fmBusca: e.target.value }),
      liaContextoCaso: s.screen === 'atendimento' && liaInterno && !(s.liaSugeridoPara || {})[this.casoDemo.id] ? {
        titulo: 'Atendimento aberto · ' + this.casoDemo.id,
        resumo: this.casoDemo.tipo + ' · ' + this.casoDemo.usuario.nome + ' · ' + this.casoDemo.usuario.grupo,
        mensagem: 'Estou no atendimento ' + this.casoDemo.id + ' (' + this.casoDemo.tipo + ') do ' + this.casoDemo.usuario.nome + '. Me ajuda a conduzir?',
        enviarFn: () => {
          const c = this.casoDemo;
          const texto = 'Estou no atendimento ' + c.id + ' (' + c.tipo + ') do ' + c.usuario.nome + '. Me ajuda a conduzir?';
          const id = 'LN-' + Date.now();
          const resposta = 'Puxei o caso ' + c.id + '. ' + c.usuario.nome + ', ' + c.usuario.grupo + '. Ficha médica: ' + (c.usuario.condicoes || 'sem condições declaradas') + '. O plano de ação tem ' + (c.plano || []).length + ' passos — o próximo pendente é o que sugiro agora. Quer que eu detalhe algum passo?';
          const nova = { id, titulo: 'Apoio no ' + c.id, quando: 'agora', estado: 'lia', ultima: resposta.slice(0, 42) + '…', naoLidas: 0,
            msgs: [{ de: 'eu', texto: texto, hora: 'agora' }, { de: 'lia', texto: resposta, hora: 'agora', atalhos: [{ tipo: 'artigo', label: 'Protocolo de ' + c.tipo }, { tipo: 'local', label: 'Abrir ficha do usuário', destino: 'usuarioFicha' }] }] };
          this.setState({ liaNovas: [nova].concat(s.liaNovas || []), liaThread: id, liaVista: 'conversa', liaAba: 'mensagens', liaDraft: '',
            liaSugeridoPara: { ...(s.liaSugeridoPara || {}), [c.id]: true } });
        },
      } : null,
      gravandoAudio: !!s.gravandoAudio,
      audioTempo: s.audioTempo || '0:03',
      gravarAudio: () => this.setState({ gravandoAudio: true, audioTempo: '0:03' }),
      enviarNoChat: () => {
        if (s.gravandoAudio) {
          const id = 'AU-' + Date.now();
          const audio = { de: 'eu', audio: true, dur: s.audioTempo || '0:03', audioId: id,
            texto: 'Mensagem de voz · ' + (s.audioTempo || '0:03'),
            transcricao: 'O aparelho do meu pai apitou duas vezes hoje de manhã e a luz ficou piscando. Ele está bem, mas eu queria saber se preciso fazer alguma coisa.',
            resumo: 'Familiar relata dois apitos e luz piscando no aparelho. Usuário sem queixa. Provável aviso de bateria.' };
          const alvo = liaAtiva.id;
          const nova = (s.liaNovas || []).some(t => t.id === alvo)
            ? (s.liaNovas || []).map(t => t.id === alvo ? { ...t, msgs: t.msgs.concat([audio]), ultima: 'Mensagem de voz · ' + (s.audioTempo || '0:03') } : t)
            : [{ ...liaAtiva, msgs: liaAtiva.msgs.concat([audio]), ultima: 'Mensagem de voz · ' + (s.audioTempo || '0:03') }].concat(s.liaNovas || []);
          return this.setState({ gravandoAudio: false, liaNovas: nova, liaThread: alvo,
            compartilharFeito: 'Áudio enviado · LIA transcreveu' });
        }
        const texto = (s.liaDraft || '').trim();
        if (!texto) return;
        const alvo = liaAtiva.id;
        const minha = { de: 'eu', texto, hora: 'agora' };
        const resposta = liaAtiva.estado === 'humano'
          ? null
          : { de: 'lia', hora: 'agora',
              texto: liaInterno
                ? 'Entendi. Estou verificando isso na plataforma e já te digo o que encontrei. Se preferir, posso chamar um atendente humano.'
                : 'Recebi sua mensagem. Vou verificar e te respondo aqui mesmo. Se for algo urgente com o equipamento, abro um chamado com a equipe LifeLink.' };
        const msgsNovas = resposta ? [minha, resposta] : [minha];
        const existe = (s.liaNovas || []).some(t => t.id === alvo);
        const liaNovas = existe
          ? (s.liaNovas || []).map(t => t.id === alvo ? { ...t, msgs: t.msgs.concat(msgsNovas), ultima: texto, quando: 'agora' } : t)
          : [{ ...liaAtiva, msgs: liaAtiva.msgs.concat(msgsNovas), ultima: texto, quando: 'agora', naoLidas: 0 }].concat(s.liaNovas || []);
        return this.setState({ liaDraft: '', liaNovas, liaThread: alvo, liaVista: 'conversa',
          liaLidas: { ...(s.liaLidas || {}), [alvo]: true } });
      },
      cancelarAudio: () => this.setState({ gravandoAudio: false }),
      temCamadaFora: !!(s.openHeaderMenu || s.showLia || s.showLegend),
      fecharTudoFora: () => this.setState({ openHeaderMenu: null, showLia: false, showLegend: false }),
      liaScrollRef: (el) => { this._liaEl = el; },
      liaScrollSig: (this._liaSig = liaAtiva.id + ':' + liaConversa.length + ':' + (s.showLia ? 1 : 0) + ':' + (s.liaAba || '')),
      liaConversa, liaSugestoes, liaInterno, liaDraft: s.liaDraft,
      liaLista, liaAtiva, liaNaLista, liaComHumano, liaCabecalhoTitulo, liaCabecalhoSub,
      liaQuem,
      liaAvatarEhLia: liaQuem === 'LIA',
      liaAvatarIniciais: liaQuem.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase(),
      liaAvatarStyle: { width: 30, height: 30, borderRadius: 8, flex: 'none', position: 'relative',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: liaQuem === 'LIA' ? '#6F61D3' : '#B15E00' },
      liaAvatarBadge: { position: 'absolute', right: -2, bottom: -2, width: 9, height: 9, borderRadius: '50%',
        border: '2px solid #fff', background: liaQuem === 'LIA' ? '#39B54A' : (liaAtiva.estado === 'humano' ? '#39B54A' : '#C9CBD4') },
      liaMostraAcoes: (s.liaAba || 'inicio') === 'mensagens' && !liaNaLista,
      liaMostraNovaNaLista: (s.liaAba || 'inicio') === 'mensagens' && liaNaLista,
      liaMostraNavConversa: (s.liaAba || 'inicio') === 'mensagens' && !liaNaLista,
      liaOnline: (() => {
        const online = this.operators.filter(o => o.st !== 'pause');
        return {
          pessoas: online.slice(0, 4).map(o => {
            const c = this.corDoAvatar(o.nome);
            return {
              iniciais: this.iniciaisDe(o.nome), nome: o.nome,
              style: { width: 26, height: 26, borderRadius: '50%', background: c.bg, color: c.fg,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                font: "700 9.5px 'Glu',system-ui,sans-serif", border: '2px solid #fff', marginLeft: -7, flex: 'none' },
            };
          }),
          texto: online.length + ' atendentes online agora',
          detalhe: 'resposta média em ' + (this.props.avgResponseTime ?? 27) + 's',
        };
      })(),
      liaMostraLerTudo: (s.liaAba || 'inicio') === 'mensagens' && liaNaLista && liaThreads.some(t => t.naoLidas && !s.liaLidas[t.id]),
      liaLerTudo: () => {
        const todas = {};
        liaThreads.forEach(t => { todas[t.id] = true; });
        this.setState({ liaLidas: { ...s.liaLidas, ...todas } });
      },
      liaCompartilharConversa: () => {
        const linhas = liaAtiva.msgs.map(m => {
          const quem = m.de === 'eu' ? 'Você' : m.de === 'sistema' ? 'Sistema' : (m.autor || 'LIA');
          return '[' + (m.hora || '') + '] ' + quem + ': ' + m.texto;
        }).join('\n');
        this.setState({ compartilhar: {
          titulo: 'Conversa · ' + liaAtiva.titulo,
          arquivo: 'conversa-' + liaAtiva.id + '.txt',
          mime: 'text/plain',
          conteudo: 'CONVERSA — ' + liaAtiva.titulo + '\nAtendido por: ' + liaQuem + '\n\n' + linhas,
          resumo: 'Conversa com ' + liaQuem + ' · ' + liaAtiva.msgs.length + ' mensagens',
          emailPara: '', texto: 'Conversa "' + liaAtiva.titulo + '" atendida por ' + liaQuem + '.',
        } });
      },
      liaListaNaAba: s.liaAba === 'mensagens' && liaNaLista,
      liaConversaNaAba: s.liaAba === 'mensagens' && !liaNaLista,
      liaAbas, liaAbaMensagens: s.liaAba === 'mensagens', liaAbaAjuda: s.liaAba === 'ajuda', liaAbaNovidades: s.liaAba === 'novidades',
      liaAbaInicio: s.liaAba === 'inicio',
      liaSaudacao: 'Olá, ' + (this.roleProfiles[s.role] || { nome: 'você' }).nome.split(' ')[0],
      liaHomeSub: liaInterno ? 'Posso ajudar com uso da plataforma, diagnóstico de aparelhos e apoio durante o atendimento.' : 'Posso ajudar com dúvidas sobre a plataforma e o seu equipamento.',
      liaHomeRecente: liaAtiva ? { titulo: liaAtiva.titulo, ultima: liaAtiva.ultima, quando: liaAtiva.quando,
        abrirFn: () => this.setState({ liaAba: 'mensagens', liaThread: liaAtiva.id, liaVista: 'conversa' }) } : null,
      liaHomeArtigos: this.ajudaTopicos[1].artigos.slice(0, 3).map(a => ({ ...a,
        abrirFn: () => this.setState({ liaAba: 'ajuda', ajudaTopico: 'primeiros' }) })),
      liaHomeNovidade: (() => { const n = this.novidadesPlataforma[0]; return { ...n,
        tagStyle: { background: '#F2F0FC', color: '#5949C2', fontSize: 9.5, fontWeight: 700, padding: '2px 7px', borderRadius: 4, whiteSpace: 'nowrap', flex: 'none' },
        abrirFn: () => this.setState({ liaAba: 'novidades' }) }; })(),
      liaIrMensagens: () => this.setState({ liaAba: 'mensagens' }),
      paises: Object.keys(paisesCfg).map(c => ({ codigo: c, nome: paisesCfg[c].nome })),
      formNome: pf.nome, formTelefone: pf.telefone, formEmail: pf.email, formPais: pf.pais,
      formCep: pf.cep, formLogradouro: pf.logradouro, formNumero: pf.numero,
      formBairro: pf.bairro, formCidade: pf.cidade, formUf: pf.uf,
      ufsBR, ufDropdown, ufInput: !ufDropdown,
      formCepLabel: paisCfg.cepLabel, formCepMascara: paisCfg.mascara, formUfLabel: paisCfg.ufLabel,
      formNomeErro, formTelefoneErro, formEmailErro,
      formLogradouroErro, formNumeroErro, formBairroErro, formCidadeErro, formUfErro,
      formLogradouroStyle: campoStyle(formLogradouroErro), formNumeroStyle: campoStyle(formNumeroErro),
      formBairroStyle: campoStyle(formBairroErro), formCidadeStyle: campoStyle(formCidadeErro),
      formUfStyle: { ...campoStyle(formUfErro), padding: '9px 8px', background: formUfErro ? '#FFFAF8' : '#fff', cursor: 'pointer' },
      formObrigatorios: 'Todos os campos são obrigatórios.',
      avatarIniciais: this.iniciaisDe(pf.nome),
      temFotoAvatar: !!s.fotoAvatar,
      avatarHeaderStyle: (() => { const c = this.corDoAvatar(pf.nome); return { width: 34, height: 34, borderRadius: '50%',
        background: s.fotoAvatar ? 'transparent' : c.bg, color: c.fg, display: 'flex', alignItems: 'center',
        justifyContent: 'center', fontWeight: 700, fontSize: 13, overflow: 'hidden', flex: 'none' }; })(),
      confirmar: s.confirmar,
      fecharConfirmar: () => this.setState({ confirmar: null }),
      confirmarBtnStyle: (s.confirmar && s.confirmar.destrutivo)
        ? { background: '#D6431B', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 14px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap', flex: 'none' }
        : { background: '#6F61D3', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 14px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap', flex: 'none' },
      fatores2FA: [
        { key: 'app', nome: 'Aplicativo autenticador', desc: 'Google Authenticator, Authy ou 1Password — código de 6 dígitos que muda a cada 30 segundos', tag: 'Recomendado' },
        { key: 'sms', nome: 'Código por SMS', desc: 'Enviado para o telefone cadastrado. Menos seguro que o aplicativo', tag: 'Alternativa' },
        { key: 'email', nome: 'Código por e-mail', desc: 'Enviado para o e-mail cadastrado. Use só se não tiver celular à mão', tag: 'Alternativa' },
      ].map(f => {
        const on = (s.fator2FA || 'app') === f.key;
        return { ...f,
          linhaStyle: { display: 'flex', alignItems: 'center', gap: 11, padding: '11px 12px', borderRadius: 10,
            cursor: s.doisFatores === false ? 'not-allowed' : 'pointer', opacity: s.doisFatores === false ? 0.45 : 1,
            border: '1px solid ' + (on && s.doisFatores !== false ? '#6F61D3' : '#E7E8F0'), background: on && s.doisFatores !== false ? '#F7F5FE' : '#fff' },
          radioStyle: { width: 14, height: 14, borderRadius: '50%', flex: 'none', border: '4px solid ' + (on ? '#6F61D3' : '#D7D9E3'), background: '#fff' },
          tagStyle: { background: f.tag === 'Recomendado' ? '#E8FBEA' : '#F1F1F5', color: f.tag === 'Recomendado' ? '#0AA83B' : '#6B6E79',
            fontSize: 9.5, fontWeight: 700, padding: '2px 8px', borderRadius: 4, whiteSpace: 'nowrap', flex: 'none' },
          escolherFn: () => { if (s.doisFatores === false) return; this.setState({ fator2FA: f.key, codigo2FA: '' }); },
        };
      }),
      mostrarAuth: (s.fator2FA || 'app') === 'app' && s.doisFatores !== false,
      fatoresAtivos: s.doisFatores !== false,
      codigo2FA: s.codigo2FA || '',
      setCodigo2FA: (e) => this.setState({ codigo2FA: String(e.target.value).replace(/\D/g, '').slice(0, 6) }),
      codigo2FAValido: (s.codigo2FA || '').length === 6,
      confirmar2FAStyle: ((s.codigo2FA || '').length === 6)
        ? { background: '#6F61D3', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 16px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap', flex: 'none' }
        : { background: '#F1F1F5', color: '#B3B5C0', border: 'none', borderRadius: 8, padding: '9px 16px', fontSize: 12.5, fontWeight: 700, cursor: 'default', whiteSpace: 'nowrap', flex: 'none' },
      confirmar2FA: () => { if ((s.codigo2FA || '').length === 6) this.setState({ codigo2FA: '', compartilharFeito: 'Verificação em duas etapas ativada' }); },
      compartilharMeusDados: () => this.setState({ compartilhar: {
        titulo: 'Meus dados pessoais',
        arquivo: 'meus-dados-' + this.iniciaisDe(pf.nome).toLowerCase() + '.txt',
        mime: 'text/plain',
        conteudo: 'MEUS DADOS — ADA+ | LifeLink\n\nNome: ' + pf.nome + '\nTelefone: ' + pf.telefone + '\nE-mail: ' + pf.email + '\nEndereço: ' + pf.logradouro + ', ' + pf.numero + ' · ' + pf.bairro + ' · ' + pf.cidade + '/' + pf.uf + '\n\nRelatório gerado conforme a LGPD, art. 18, inciso II.',
        resumo: 'Cópia dos seus dados pessoais · LGPD art. 18',
      }, compartilharFeito: null }),
      encerrarSessao: (qual) => this.setState({ sessoesEncerradas: { ...(s.sessoesEncerradas || {}), [qual]: true }, compartilharFeito: 'Sessão encerrada' }),
      confirmar: s.confirmar,
      fecharConfirmar: () => this.setState({ confirmar: null }),
      confirmarBtnStyle: (s.confirmar && s.confirmar.destrutivo)
        ? { background: '#D6431B', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 16px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap', flex: 'none' }
        : { background: '#6F61D3', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 16px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap', flex: 'none' },
      executarConfirmacao: () => {
        const c = s.confirmar;
        if (!c) return;
        if (c.acao === 'lia') this.setState({ aiActive: c.alvo, confirmar: null, compartilharFeito: c.alvo ? 'LIA reativada' : 'LIA desativada · alarmes vão direto para a fila humana' });
        else if (c.acao === 'plantao') this.setState({ operatorAvailable: c.alvo, confirmar: null, compartilharFeito: c.alvo ? 'Plantão ativo · você já recebe alarmes' : 'Plantão inativo · você não recebe alarmes' });
        else if (c.acao === 'sessoes') this.setState({ confirmar: null, compartilharFeito: 'Todas as outras sessões foram encerradas' });
        else if (c.acao === 'suspenderLinha') this.setState({ confirmar: null,
          recEstado: { ...(s.recEstado || {}), [c.alvo]: { ...((s.recEstado || {})[c.alvo] || {}), linha: 'suspensa' } },
          compartilharFeito: 'Suspensão aprovada · linha de ' + c.alvo + ' em suspensão temporária' });
        else if (c.acao === 'baixaPerda') this.setState({ confirmar: null,
          recEstado: { ...(s.recEstado || {}), [c.alvo]: { ...((s.recEstado || {})[c.alvo] || {}), baixa: true } },
          compartilharFeito: 'Baixa por perda registrada · valor de reposição enviado ao financeiro' });
        else if (c.acao === 'envioSemFicha') this.setState({ confirmar: null,
          compartilharFeito: 'Exceção registrada · envio liberado sem as fichas, com responsável e prazo' });
        else if (c.acao === 'rescisao') this.setState({ confirmar: null,
          compartilharFeito: 'Aviso de rescisão de ' + c.alvo + ' enviado · etiqueta de logística reversa gerada' });
        else this.setState({ confirmar: null });
      },
      pedirDesligarLia: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ confirmar: { titulo: s.aiActive ? 'Desativar a LIA?' : 'Reativar a LIA?',
        texto: s.aiActive ? 'Todo alarme passa a ir direto para a fila humana, sem triagem. Nenhum caso será resolvido automaticamente.' : 'A LIA volta a triar os alarmes e pode resolver casos sozinha.',
        rotulo: s.aiActive ? 'Desativar' : 'Reativar', destrutivo: !!s.aiActive, acao: 'lia', alvo: !s.aiActive } }); },
      pedirTogglePlantao: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ confirmar: { titulo: s.operatorAvailable ? 'Sair do plantão?' : 'Entrar em plantão?',
        texto: s.operatorAvailable ? 'Você deixa de receber alarmes para atendimento. Os casos já atribuídos a você continuam abertos.' : 'Você passa a receber alarmes para atendimento imediato.',
        rotulo: s.operatorAvailable ? 'Sair do plantão' : 'Entrar', destrutivo: !!s.operatorAvailable, acao: 'plantao', alvo: !s.operatorAvailable } }); },
      confirmarEncerrarTodas: () => this.setState({ confirmar: { titulo: 'Encerrar todas as sessões?',
        texto: 'Todos os outros dispositivos serão desconectados imediatamente. Você continua conectado aqui.',
        rotulo: 'Encerrar todas', destrutivo: true, acao: 'sessoes' } }),
      marcarFotoAvatar: () => this.setState({ fotoAvatar: true, trocarFoto: false, compartilharFeito: 'Foto do perfil atualizada' }),
      avatarGrandeStyle: (() => { const c = this.corDoAvatar(pf.nome); return { width: 56, height: 56, borderRadius: '50%', overflow: 'hidden',
        background: s.fotoAvatar ? 'transparent' : c.bg, color: c.fg, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontWeight: 700, fontSize: 20, flex: 'none' }; })(),
      formNomeStyle: campoStyle(formNomeErro), formTelefoneStyle: campoStyle(formTelefoneErro),
      formEmailStyle: campoStyle(formEmailErro), formCepStyle: { ...campoStyle(formCepErro), flex: 1, minWidth: 0 },
      formCepAviso: s.formCepAviso || formCepErro,
      formCepAvisoStyle: { fontSize: 10.5, marginTop: 4, lineHeight: 1.4, color: formCepErro || (s.formCepAviso || '').startsWith('Não') ? '#D6431B' : '#0AA83B' },
      formValido, formSalvo: s.formSalvo,
      formSalvarStyle: formValido
        ? { background: '#6F61D3', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 16px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }
        : { background: '#F1F1F5', color: '#B3B5C0', border: 'none', borderRadius: 8, padding: '9px 16px', fontSize: 12.5, fontWeight: 700, cursor: 'default', whiteSpace: 'nowrap' },
      setFormNome: setPf('nome'), setFormTelefone: setPf('telefone'), setFormEmail: setPf('email'),
      setFormCep: setPf('cep'), setFormLogradouro: setPf('logradouro'), setFormNumero: setPf('numero'),
      setFormBairro: setPf('bairro'), setFormCidade: setPf('cidade'), setFormUf: setPf('uf'),
      setFormPais: (e) => this.setState({ perfilForm: { ...pf, pais: e.target.value, cep: '', logradouro: '', bairro: '', cidade: '', uf: '' }, formCepAviso: null, formSalvo: false }),
      buscarCep: () => {
        const chave = String(pf.cep || '').trim();
        if (pf.pais !== 'BR') return this.setState({ formCepAviso: 'Busca automática disponível apenas no Brasil — preencha manualmente.' });
        if (!paisCfg.re.test(chave)) return this.setState({ formCepAviso: 'Formato esperado: ' + paisCfg.mascara });
        const norm = chave.length === 8 && chave.indexOf('-') < 0 ? chave.slice(0,5) + '-' + chave.slice(5) : chave;
        const faixas = [
          { pre: '30', cidade: 'Belo Horizonte', uf: 'MG' },
          { pre: '31', cidade: 'Belo Horizonte', uf: 'MG' },
          { pre: '01', cidade: 'São Paulo', uf: 'SP' },
          { pre: '04', cidade: 'São Paulo', uf: 'SP' },
          { pre: '20', cidade: 'Rio de Janeiro', uf: 'RJ' },
          { pre: '70', cidade: 'Brasília', uf: 'DF' },
          { pre: '80', cidade: 'Curitiba', uf: 'PR' },
          { pre: '90', cidade: 'Porto Alegre', uf: 'RS' },
          { pre: '40', cidade: 'Salvador', uf: 'BA' },
          { pre: '60', cidade: 'Fortaleza', uf: 'CE' },
          { pre: '50', cidade: 'Recife', uf: 'PE' },
          { pre: '39', cidade: 'Montes Claros', uf: 'MG' },
        ];
        let achado = cepBase[norm];
        if (!achado) {
          const f = faixas.find(x => norm.startsWith(x.pre));
          if (f) achado = { logradouro: 'Rua ' + (Number(norm.slice(2, 5)) % 900 + 100), bairro: 'Centro', cidade: f.cidade, uf: f.uf };
        }
        if (!achado) return this.setState({ formCepAviso: 'CEP não encontrado. Preencha o endereço manualmente.' });
        this.setState({ perfilForm: { ...pf, cep: norm, ...achado }, formCepAviso: 'Endereço preenchido', formSalvo: false });
      },
      salvarPerfil: () => { if (formValido) this.setState({ formSalvo: true }); },
      temAlteracoesPendentes: !!(s.perfilForm && !s.formSalvo),
      saidaPendente: s.saidaPendente,
      saidaSalvarEIr: () => {
        const alvo = s.saidaPendente;
        if (!formValido) return this.setState({ saidaPendente: null });
        this.setState({ formSalvo: true, saidaPendente: null });
        if (alvo) this.navPara(alvo.destino, alvo.extra, alvo.raiz);
      },
      saidaDescartar: () => {
        const alvo = s.saidaPendente;
        this.setState({ perfilForm: null, formSalvo: false, saidaPendente: null });
        if (alvo) this.setState({ ...(alvo.extra || {}), screen: alvo.destino, ...(alvo.raiz ? { navPilha: [] } : {}) });
      },
      saidaFicar: () => this.setState({ saidaPendente: null }),
      saidaPodeSalvar: formValido,
      saidaSalvarStyle: formValido
        ? { background: '#6F61D3', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 14px', flex: 'none', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }
        : { background: '#F1F1F5', color: '#B3B5C0', border: 'none', borderRadius: 8, padding: '9px 16px', fontSize: 12.5, fontWeight: 700, cursor: 'default', whiteSpace: 'nowrap' },
      trocarFoto: s.trocarFoto,
      abrirTrocarFoto: () => this.setState({ trocarFoto: true }),
      fecharTrocarFoto: () => this.setState({ trocarFoto: false }),
      ajudaTopicos, ajudaResultados, ajudaBuscando, ajudaSemResultado,
      ajudaNoTopico: !!topicoAberto && !ajudaBuscando,
      ajudaNaRaiz: !topicoAberto && !ajudaBuscando, ajudaTopicoNome, ajudaTopicoDesc, ajudaTopicoEhManuais, ajudaTopicoArtigos,
      ajudaBusca: s.ajudaBusca || '',
      setAjudaBusca: (e) => this.setState({ ajudaBusca: e.target.value }),
      ajudaVoltar: () => this.setState({ ajudaTopico: null }),
      manuais, novidades,
      liaAbrirLista: () => this.setState({ liaVista: 'lista' }),
      liaVoltarConversa: () => this.setState({ liaVista: 'conversa' }),
      liaNovaConversa: () => {
        const id = 'LN-' + Date.now();
        const abertura = liaInterno
          ? 'Sou a LIA. Posso ajudar com uso da plataforma, diagnóstico técnico de aparelhos e apoio durante um atendimento. O que você precisa?'
          : 'Sou a LIA. Posso explicar como usar a plataforma e onde encontrar cada informação. Para questões técnicas dos equipamentos, abro um chamado com a equipe LifeLink.';
        const nova = { id, titulo: 'Nova conversa', quando: 'agora', estado: 'lia', ultima: abertura.slice(0, 42) + '…', naoLidas: 0,
          msgs: [{ de: 'lia', texto: abertura, hora: '—' }] };
        this.setState({ liaNovas: [nova].concat(s.liaNovas || []), liaThread: id, liaAba: 'mensagens', liaVista: 'conversa', liaDraft: '' });
      },
      liaPedirHumano: () => this.setState({ liaEscalados: { ...(s.liaEscalados || {}), [liaAtiva.id]: true } }),
      liaEscalado: !!(s.liaEscalados || {})[liaAtiva.id],
      showLia: s.showLia,
      toggleLia: () => this.setState({ showLia: !s.showLia }),
      liaBubbleStyle: {
        position: 'fixed', ...(s.liaPos ? { left: s.liaPos.left, top: s.liaPos.top } : { right: 20, bottom: 16 }),
        width: 48, height: 48, borderRadius: 13, background: '#6F61D3', display: 'flex', alignItems: 'center',
        justifyContent: 'center', boxShadow: s.liaDragging ? '0 12px 28px rgba(111,97,211,.55)' : '0 8px 20px rgba(111,97,211,.45)',
        cursor: s.liaDragging ? 'grabbing' : 'grab', zIndex: 30, userSelect: 'none', touchAction: 'none',
        transform: s.liaDragging ? 'scale(1.06)' : 'none', transition: s.liaDragging ? 'none' : 'transform .12s ease, box-shadow .12s ease',
      },
      liaDragStart: (e) => {
        e.preventDefault();
        const el = e.currentTarget;
        const r = el.getBoundingClientRect();
        const dx = e.clientX - r.left, dy = e.clientY - r.top;
        this._liaMoved = false;
        const mover = (ev) => {
          const nx = Math.min(Math.max(8, ev.clientX - dx), window.innerWidth - r.width - 8);
          const ny = Math.min(Math.max(8, ev.clientY - dy), window.innerHeight - r.height - 8);
          if (Math.abs(ev.clientX - (r.left + dx)) > 3 || Math.abs(ev.clientY - (r.top + dy)) > 3) this._liaMoved = true;
          this.setState({ liaPos: { left: nx, top: ny }, liaDragging: true });
        };
        const soltar = () => {
          window.removeEventListener('pointermove', mover);
          window.removeEventListener('pointerup', soltar);
          this.setState({ liaDragging: false });
        };
        window.addEventListener('pointermove', mover);
        window.addEventListener('pointerup', soltar);
      },
      liaBubbleTitle: s.aiActive
        ? 'Arraste para mover · clique para falar com a LIA'
        : 'LIA inativa para triagem · o chat continua disponível',
      liaMaybeToggle: () => { if (this._liaMoved) { this._liaMoved = false; return; } this.setState({ showLia: !s.showLia }); },
      setLiaDraft: (e) => this.setState({ liaDraft: e.target.value }),
      showFichaMedica: s.showFichaMedica,
      openFichaMedica: () => this.setState({ showFichaMedica: true, showUserEdit: false }),
      closeFichaMedica: () => this.setState({ showFichaMedica: false }),
      showUserEdit: s.showUserEdit, openUserEdit: () => this.setState({ showUserEdit: true }), closeUserEdit: () => this.setState({ showUserEdit: false }),
      showPoiModal: s.showPoiModal, openPoiModal: () => this.setState({ showPoiModal: true }), closePoiModal: () => this.setState({ showPoiModal: false }),
      trocaTurno: (() => {
        const t = s.trocaTurno;
        if (!t) return null;
        const dia = parseInt(t.dia, 10);
        const escalado = (chave, d, turno) => {
          if (d < 1 || d > 31) return false;
          const base = this.escalaPadrao[(Math.round((dt - new Date(dt.getFullYear(), 0, 1)) / 86400000)) % 2];
          return turno === 'diurno' ? base[0] === chave : base[1] === chave;
        };
        const outro = t.turno === 'diurno' ? 'noturno' : 'diurno';
        const candidatos = Object.keys(this.escalaPessoas).filter(k => k !== t.deChave).map(k => {
          const p = this.escalaPessoas[k];
          // encadeia 24h: já está no outro turno do mesmo dia, ou no noturno da véspera quando o alvo é diurno
          const encadeia = escalado(k, dia, outro)
            || (t.turno === 'diurno' && escalado(k, dia - 1, 'noturno'))
            || (t.turno === 'noturno' && escalado(k, dia + 1, 'diurno'));
          // descanso menor que 36h: trabalhou o turno anterior mais próximo
          const descansoCurto = !encadeia && (escalado(k, dia - 1, t.turno) || escalado(k, dia + 1, t.turno));
          const situacao = encadeia ? '24h' : descansoCurto ? 'bloqueado' : 'ok';
          return { chave: k, nome: p.nome, situacao,
            rotulo: situacao === 'ok' ? 'Descanso de 36h cumprido'
              : situacao === '24h' ? 'Vira 24h seguidas · regime 24/72 exige autorização da supervisão'
              : 'Descanso menor que 36h · troca bloqueada pela regra 12/36',
            rotuloStyle: { fontSize: 10.5, marginTop: 2,
              color: situacao === 'ok' ? '#9FA1AC' : situacao === '24h' ? '#B15E00' : '#D6431B' },
            selecionado: s.trocaPara === k,
            selectFn: () => this.setState({ trocaPara: k, trocaAutorizada: false }),
            rowStyle: { display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 12px', borderRadius: 9,
              border: s.trocaPara === k ? '1.5px solid #6F61D3' : '1px solid #E7E8F0',
              background: s.trocaPara === k ? '#FAF9FE' : '#fff',
              cursor: situacao === 'bloqueado' ? 'not-allowed' : 'pointer', opacity: situacao === 'bloqueado' ? 0.55 : 1 },
          };
        });
        const sel = candidatos.find(c => c.chave === s.trocaPara) || null;
        const precisaAutorizacao = !!sel && sel.situacao === '24h';
        const podeSolicitar = !!sel && sel.situacao !== 'bloqueado' && (!precisaAutorizacao || !!s.trocaAutorizada);
        return {
          ...t, candidatos,
          etapa1: s.trocaEtapa === 1, etapa2: s.trocaEtapa === 2,
          paraNome: sel ? sel.nome : '',
          precisaAutorizacao, autorizada: !!s.trocaAutorizada,
          toggleAutorizacao: () => this.setState({ trocaAutorizada: !s.trocaAutorizada }),
          podeSolicitar,
          btnStyle: podeSolicitar
            ? { background: '#6F61D3', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 18px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer' }
            : { background: '#F1F1F5', color: '#B3B5C0', border: 'none', borderRadius: 8, padding: '9px 18px', fontSize: 12.5, fontWeight: 700, cursor: 'default' },
          solicitar: () => { if (!podeSolicitar) return; this.setState({ trocaEtapa: 2,
            trocasPendentes: { ...(s.trocasPendentes || {}), [t.key]: { paraNome: sel.nome, deNome: t.deNome } } }); },
          fechar: () => this.setState({ trocaTurno: null, trocaPara: '', trocaEtapa: 1, trocaAutorizada: false }),
        };
      })(),
      opTabStyles, setOpTab, escalaSemanas, escalaLegenda,
      escalaMeses: this.escalaMeses.map((m, i) => ({ num: i + 1, nome: m })), escalaAnos: this.escalaAnos,
      escalaMesNum: s.escalaMesNum, escalaAno: s.escalaAno,
      setEscalaMes: (e) => this.setState({ escalaMesNum: Number(e.target.value) }),
      setEscalaAno: (e) => this.setState({ escalaAno: Number(e.target.value) }),
      setSearchEscala: (e) => this.setState({ search: { ...s.search, escala: e.target.value }, escalaDrop: false }),
      ...(() => {
        const abrev = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
        const nomes = this.escalaMeses;
        const hoje = new Date();
        const per = s.periodo || {};
        const cal = s.periodoCal || {};
        const pad = (n) => String(n).padStart(2, '0');
        const rotulo = (v) => v ? pad(v % 100) + ' ' + abrev[(Math.floor(v / 100) % 100) - 1] : '';
        const paraTexto = (v) => v ? pad(v % 100) + '/' + pad(Math.floor(v / 100) % 100) + '/' + Math.floor(v / 10000) : '';
        const daTexto = (t) => {
          const m = String(t || '').match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/);
          if (!m) return null;
          const d = Number(m[1]), mes = Number(m[2]);
          let ano = m[3] ? Number(m[3]) : 2026;
          if (ano < 100) ano += 2000;
          if (d < 1 || d > 31 || mes < 1 || mes > 12) return null;
          return ano * 10000 + mes * 100 + d;
        };
        const fabrica = (chave, aoAplicar) => {
          const de = (per[chave] || {}).de || null;
          const ate = (per[chave] || {}).ate || null;
          const baseMes = (cal[chave] || {}).mes || s.escalaMesNum || (hoje.getMonth() + 1);
          const baseAno = (cal[chave] || {}).ano || s.escalaAno || hoje.getFullYear();
          const setPer = (extra) => this.setState({ periodo: { ...per, [chave]: { ...(per[chave] || {}), ...extra } } });
          const meses = [0, 1].map((off) => {
            let m = baseMes + off, a = baseAno;
            while (m > 12) { m -= 12; a += 1; }
            const primeiro = new Date(a, m - 1, 1).getDay();
            const total = new Date(a, m, 0).getDate();
            const dias = [];
            for (let i = 0; i < primeiro; i++) dias.push({ label: '', escolher: () => {}, style: { height: 26 } });
            for (let d = 1; d <= total; d++) {
              const v = a * 10000 + m * 100 + d;
              const ponta = de === v || ate === v;
              const dentro = de && ate && v > de && v < ate;
              dias.push({ label: String(d),
                escolher: () => {
                  if (!de || (de && ate)) setPer({ de: v, ate: null });
                  else if (v < de) setPer({ de: v, ate: de });
                  else setPer({ ate: v });
                },
                style: { height: 26, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 11, fontWeight: ponta ? 700 : 500, cursor: 'pointer', borderRadius: 6,
                  background: ponta ? '#6F61D3' : dentro ? '#F0EDFB' : 'transparent',
                  color: ponta ? '#fff' : dentro ? '#5949C2' : '#4B4D57' } });
            }
            return { titulo: nomes[m - 1] + ' ' + a, siglas: ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'], dias };
          });
          const temPeriodo = !!(de && ate);
          return {
            meses, de, ate, temPeriodo,
            resumoLabel: temPeriodo ? rotulo(de) + ' a ' + rotulo(ate) : 'todo o período',
            aberto: s.periodoAberto === chave,
            toggle: (e) => { if (e && e.stopPropagation) e.stopPropagation();
              this.setState({ periodoAberto: s.periodoAberto === chave ? null : chave, escalaDrop: false,
                periodoCal: { ...cal, [chave]: { mes: baseMes, ano: baseAno } } }); },
            anterior: (e) => { if (e && e.stopPropagation) e.stopPropagation();
              let m = baseMes - 1, a = baseAno; if (m < 1) { m = 12; a -= 1; }
              this.setState({ periodoCal: { ...cal, [chave]: { mes: m, ano: a } } }); },
            proximo: (e) => { if (e && e.stopPropagation) e.stopPropagation();
              let m = baseMes + 1, a = baseAno; if (m > 12) { m = 1; a += 1; }
              this.setState({ periodoCal: { ...cal, [chave]: { mes: m, ano: a } } }); },
            navLabel: nomes[baseMes - 1] + ' ' + baseAno,
            label: temPeriodo ? rotulo(de) + ' a ' + rotulo(ate) : 'Filtrar por período',
            selecaoLabel: !de ? 'Clique no dia de início ou digite a data' : !ate ? 'Agora escolha o dia de fim' : rotulo(de) + ' a ' + rotulo(ate) + ' selecionados',
            deTexto: (per[chave] || {}).deTexto != null ? (per[chave] || {}).deTexto : paraTexto(de),
            ateTexto: (per[chave] || {}).ateTexto != null ? (per[chave] || {}).ateTexto : paraTexto(ate),
            setDeTexto: (e) => { const t = e.target.value; const v = daTexto(t); setPer(v ? { deTexto: t, de: v } : { deTexto: t }); },
            setAteTexto: (e) => { const t = e.target.value; const v = daTexto(t); setPer(v ? { ateTexto: t, ate: v } : { ateTexto: t }); },
            limpar: (e) => { if (e && e.stopPropagation) e.stopPropagation();
              this.setState({ periodo: { ...per, [chave]: { de: null, ate: null, deTexto: '', ateTexto: '' } } }); },
            aplicar: (e) => { if (e && e.stopPropagation) e.stopPropagation();
              this.setState({ periodoAberto: null, ...(aoAplicar ? aoAplicar(de, ate) : {}) }); },
            atalhos: (() => {
              const hj = new Date();
              const chaveDe = (dt) => dt.getFullYear() * 10000 + (dt.getMonth() + 1) * 100 + dt.getDate();
              const semana = new Date(hj.getFullYear(), hj.getMonth(), hj.getDate() - hj.getDay());
              const fimSemana = new Date(semana.getFullYear(), semana.getMonth(), semana.getDate() + 6);
              const mesIni = new Date(hj.getFullYear(), hj.getMonth(), 1);
              const mesFim = new Date(hj.getFullYear(), hj.getMonth() + 1, 0);
              const opcoes = [
                { nome: 'Hoje', a: chaveDe(hj), b: chaveDe(hj) },
                { nome: 'Esta semana', a: chaveDe(semana), b: chaveDe(fimSemana) },
                { nome: 'Este mês', a: chaveDe(mesIni), b: chaveDe(mesFim) },
              ];
              return opcoes.map((o) => ({
                nome: o.nome,
                escolher: (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation();
                  setPer({ de: o.a, ate: o.b, deTexto: paraTexto(o.a), ateTexto: paraTexto(o.b) });
                  this.setState({ periodoCal: { ...cal, [chave]: { mes: Math.floor(o.a / 100) % 100, ano: Math.floor(o.a / 10000) } } }); },
                style: { padding: '5px 11px', borderRadius: 20, fontSize: 11.5, fontWeight: 700, cursor: 'pointer', flex: 'none',
                  background: de === o.a && ate === o.b ? '#6F61D3' : '#F3F4F9',
                  color: de === o.a && ate === o.b ? '#fff' : '#4B4D57' },
              }));
            })(),
            btnStyle: { width: 34, height: 34, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', flex: 'none',
              background: temPeriodo ? '#6F61D3' : '#F2F0FC', color: temPeriodo ? '#fff' : '#5949C2' },
          };
        };
        const noPeriodo = (chave, dataStr) => {
          const p = per[chave] || {};
          if (!p.de || !p.ate) return true;
          const m = String(dataStr || '').match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/);
          if (!m) return true;
          const d = Number(m[1]), mes = Number(m[2]);
          const anoDe = Math.floor(p.de / 10000);
          const v = (m[3] ? (Number(m[3]) < 100 ? 2000 + Number(m[3]) : Number(m[3])) : anoDe) * 10000 + mes * 100 + d;
          return v >= p.de && v <= p.ate;
        };
        this._noPeriodo = noPeriodo;
        return {
          periodoEscala: fabrica('escala', (de) => de
            ? { escalaMesNum: Math.floor(de / 100) % 100, escalaAno: Math.floor(de / 10000) }
            : {}),
          periodoAlarmes: fabrica('alarmes', () => ({ page: { ...s.page, alarmes: 1 } })),
          periodoRelatorio: fabrica('relatorio', () => ({ reportGerado: false })),
          periodoAtendimentos: fabrica('atendimentos', () => ({ page: { ...s.page, atendimentos: 1 } })),
          periodoMovimentacoes: fabrica('movimentacoes', () => ({ page: { ...s.page, mobilizacoes: 1 } })),
          periodoSolicitacoes: fabrica('solicitacoes', () => ({})),
          periodoBemEstar: fabrica('bemEstar', () => ({ page: { ...s.page, bemEstar: 1 } })),
          periodoSuporte: fabrica('suporte', () => ({ page: { ...s.page, suporte: 1 } })),
          periodoComunicados: fabrica('comunicados', () => ({ page: { ...s.page, comunicados: 1 } })),
          periodoCasos: fabrica('casos', () => ({ page: { ...s.page, casos: 1 } })),
          periodoRegistros: fabrica('registros', () => ({ page: { ...s.page, auditoria: 1 } })),
          periodoMedicao: fabrica('medicao', () => ({})),
          periodoLaudos: fabrica('laudos', () => ({ page: { ...s.page, laudos: 1 } })),
          escalaMesTitulo: (() => {
            const p = (s.periodo || {}).escala || {};
            if (p.de && p.ate) return rotulo(p.de) + ' a ' + rotulo(p.ate);
            return nomes[(s.escalaMesNum || (hoje.getMonth() + 1)) - 1] + ' ' + (s.escalaAno || hoje.getFullYear());
          })(),
        };
      })(),
      ...(() => {
        const abrev = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
        const baseMes = s.escalaCalMes == null ? s.escalaMesNum : s.escalaCalMes;
        const baseAno = s.escalaCalAno == null ? s.escalaAno : s.escalaCalAno;
        const de = s.escalaDe || null;
        const ate = s.escalaAte || null;
        const chave = (a, m, d) => a * 10000 + m * 100 + d;
        const rotulo = (v) => v ? String(v % 100).padStart(2, '0') + ' ' + abrev[(Math.floor(v / 100) % 100) - 1] : '';
        const temPeriodo = !!(de && ate);
        const meses = [0, 1].map((off) => {
          let m = baseMes + off, a = baseAno;
          while (m > 12) { m -= 12; a += 1; }
          const primeiro = new Date(a, m - 1, 1).getDay();
          const total = new Date(a, m, 0).getDate();
          const dias = [];
          for (let i = 0; i < primeiro; i++) dias.push({ label: '', escolher: () => {}, style: { height: 26 } });
          for (let d = 1; d <= total; d++) {
            const v = chave(a, m, d);
            const inicio = de === v, fimSel = ate === v;
            const dentro = de && ate && v > de && v < ate;
            const ponta = inicio || fimSel;
            dias.push({
              label: String(d),
              escolher: () => {
                if (!de || (de && ate)) this.setState({ escalaDe: v, escalaAte: null });
                else if (v < de) this.setState({ escalaDe: v, escalaAte: de });
                else this.setState({ escalaAte: v });
              },
              style: { height: 26, display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11, fontWeight: ponta ? 700 : 500, cursor: 'pointer', borderRadius: 6,
                background: ponta ? '#6F61D3' : dentro ? '#F0EDFB' : 'transparent',
                color: ponta ? '#fff' : dentro ? '#5949C2' : '#4B4D57' },
            });
          }
          return { titulo: this.escalaMeses[m - 1] + ' ' + a, siglas: ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'], dias, mes: m, ano: a };
        });
        return {
          escalaCalMeses: meses,
          escalaCalendarioAberto: !!s.escalaCalendario,
          toggleEscalaCalendario: (e) => { if (e && e.stopPropagation) e.stopPropagation();
            this.setState({ escalaCalendario: !s.escalaCalendario, escalaDrop: false,
              escalaCalMes: s.escalaCalMes == null ? s.escalaMesNum : s.escalaCalMes,
              escalaCalAno: s.escalaCalAno == null ? s.escalaAno : s.escalaCalAno }); },
          escalaCalAnterior: (e) => { if (e && e.stopPropagation) e.stopPropagation();
            let m = baseMes - 1, a = baseAno; if (m < 1) { m = 12; a -= 1; }
            this.setState({ escalaCalMes: m, escalaCalAno: a }); },
          escalaCalProximo: (e) => { if (e && e.stopPropagation) e.stopPropagation();
            let m = baseMes + 1, a = baseAno; if (m > 12) { m = 1; a += 1; }
            this.setState({ escalaCalMes: m, escalaCalAno: a }); },
          escalaPeriodoLabel: temPeriodo ? rotulo(de) + ' a ' + rotulo(ate) : this.escalaMeses[s.escalaMesNum - 1] + ' ' + s.escalaAno,
          escalaSelecaoLabel: !de ? 'Clique no dia de início' : !ate ? 'Agora clique no dia de fim' : rotulo(de) + ' a ' + rotulo(ate) + ' selecionados',
          escalaLimparPeriodo: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ escalaDe: null, escalaAte: null }); },
          escalaAplicarPeriodo: (e) => { if (e && e.stopPropagation) e.stopPropagation();
            if (de) this.setState({ escalaMesNum: Math.floor(de / 100) % 100, escalaAno: Math.floor(de / 10000), escalaCalendario: false });
            else this.setState({ escalaCalendario: false }); },
          escalaCalBtnStyle: { width: 34, height: 34, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', flex: 'none',
            background: temPeriodo ? '#6F61D3' : '#F2F0FC', color: temPeriodo ? '#fff' : '#5949C2' },
          escalaOpBtnStyle: { width: 34, height: 34, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', flex: 'none',
            background: algumSel ? '#6F61D3' : '#F2F0FC',
            color: algumSel ? '#fff' : '#5949C2' },
        };
      })(),
      escalaOpcoes, escalaFiltroLabel, escalaDrop: s.escalaDrop,
      toggleEscalaDrop: () => this.setState({ escalaDrop: !s.escalaDrop }),
      escalaSelTodos: () => this.setState({ escalaSel: {} }),
      escalaSecoes, escalaAssocs, escalaFeriasList, escalaOperadorasOpcoes,
      escalaConfig: s.escalaConfig,
      openEscalaConfig: () => this.setState({ escalaConfig: true }),
      closeEscalaConfig: () => this.setState({ escalaConfig: false, escalaSecao: null }),
      novoOperadorDaEscala: () => this.setState({ escalaConfig: false, escalaSecao: null, opTab: 'operadores' }),
      escalaDiasSemana: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
      metricModal, closeMetricModal: () => this.setState({ metricModal: null }),
      checklistGrupos, checklistResumo, checklistStatusStyle, checklistBarStyle, checklistFillStyle,
      checklistExec, checklistConcluidoLabel, checkCompleto, showChecklist: s.showChecklist,
      openChecklist: () => this.setState({ showChecklist: true, fichaMenu: false }),
      closeChecklist: () => this.setState({ showChecklist: false }),
      ficha, fichaLog, fichaObs, obsDraft: s.obsDraft, obsCanSave, obsSaveStyle,
      fichaSupervisao, fichaLocal, fichaAlarmes, fichaSemAlarmes, fichaLaudos, fichaSemLaudos,
      fichaMenu: s.fichaMenu, showFichaEdit: s.showFichaEdit, fichaEdit: fe, fichaEditSaved: s.fichaEditSaved,
      historyOpen: s.historyOpen,
      toggleHistory: () => this.setState({ historyOpen: !s.historyOpen }),
      historyToggleLabel: s.historyOpen ? 'Recolher' : 'Expandir',
      toggleFichaMenu: (e) => { e.stopPropagation(); this.setState({ fichaMenu: !s.fichaMenu }); },
      closeFichaMenu: () => this.setState({ fichaMenu: false }),
      openFichaEdit: () => this.setState({ showFichaEdit: true, fichaMenu: false, fichaEditSaved: false }),
      closeFichaEdit: () => this.setState({ showFichaEdit: false, fichaEdit: null }),
      saveFichaEdit: () => this.setState({ fichaEditSaved: true }),
      setFeUsuario: setFe('usuario'), setFeGrupo: setFe('grupo'), setFeSim: setFe('sim'),
      feLinhaDerivada, feOperadoraDerivada,
      setObsDraft: (e) => this.setState({ obsDraft: e.target.value }),
      saveObs: () => {
        if (!s.obsDraft.trim()) return;
        const now = new Date();
        const pad = (n) => String(n).padStart(2, '0');
        const entry = { data: pad(now.getDate()) + '/' + pad(now.getMonth() + 1) + '/' + String(now.getFullYear()).slice(2), hora: pad(now.getHours()) + ':' + pad(now.getMinutes()), autor: 'Fernanda Costa', texto: s.obsDraft.trim() };
        this.setState({
          obsExtra: { ...s.obsExtra, [fichaRaw.id]: [entry].concat(s.obsExtra[fichaRaw.id] || []) },
          obsDraft: '',
        });
      },
      statusPickerGrupos,
      showStatusPicker: s.showStatusPicker, statusChanged: s.statusChanged,
      openStatusPickerBulk: () => this.setState({ showStatusPicker: true, statusPickerFor: null, statusPickerKind: 'dispositivo', statusChanged: null }),
      closeStatusPicker: () => this.setState({ showStatusPicker: false, statusPickerFor: null }),
      dismissStatusChanged: () => this.setState({ statusChanged: null }),
      closeAcessorioMenu: () => this.setState({ openAcessorioMenu: null }),
      closeLaudoMenu: () => this.setState({ openLaudoMenu: null }),
      devices, selectedDeviceCount, clearDeviceSelection, selecao, isMaster, deviceHealthIssues,
      compartilharSelecao: {
        Devices: () => { const n = Object.values(s.selectedDevices || {}).filter(Boolean).length;
          this.setState({ compartilhar: { titulo: 'dispositivos selecionados', arquivo: 'dispositivos.csv',
            resumo: n + ' dispositivo' + (n === 1 ? '' : 's') + ' selecionado' + (n === 1 ? '' : 's'),
            emailPara: '', texto: n + ' dispositivo' + (n === 1 ? '' : 's') + ' selecionado' + (n === 1 ? '' : 's') + ' na plataforma ADA.' }, compartilharFeito: null }); },
        Simcards: () => { const n = Object.values(s.selectedSimcards || {}).filter(Boolean).length;
          this.setState({ compartilhar: { titulo: 'SIM cards selecionados', arquivo: 'sim-cards.csv',
            resumo: n + ' SIM card' + (n === 1 ? '' : 's') + ' selecionado' + (n === 1 ? '' : 's'),
            emailPara: '', texto: n + ' SIM card' + (n === 1 ? '' : 's') + ' selecionado' + (n === 1 ? '' : 's') + ' na plataforma ADA.' }, compartilharFeito: null }); },
        Acessorios: () => { const n = Object.values(s.selectedAcessorios || {}).filter(Boolean).length;
          this.setState({ compartilhar: { titulo: 'acessórios selecionados', arquivo: 'acessorios.csv',
            resumo: n + ' acessório' + (n === 1 ? '' : 's') + ' selecionado' + (n === 1 ? '' : 's'),
            emailPara: '', texto: n + ' acessório' + (n === 1 ? '' : 's') + ' selecionado' + (n === 1 ? '' : 's') + ' na plataforma ADA.' }, compartilharFeito: null }); },
        Users: () => { const n = Object.values(s.selectedUsers || {}).filter(Boolean).length;
          this.setState({ compartilhar: { titulo: 'usuários selecionados', arquivo: 'usuarios.csv',
            resumo: n + ' usuário' + (n === 1 ? '' : 's') + ' selecionado' + (n === 1 ? '' : 's'),
            emailPara: '', texto: n + ' usuário' + (n === 1 ? '' : 's') + ' selecionado' + (n === 1 ? '' : 's') + ' na plataforma ADA.' }, compartilharFeito: null }); },
      },
      closeDeviceMenu: () => this.setState({ openDeviceMenu: null }),
      profile, isInternalRole, isClienteSupervisorRole, isFamiliarRole, isMonitoredUserRole,
      sepGrupo2Style: (() => { const p = this.roleNavAllowed[s.role]; const g = ['usuarios', 'dispositivos', 'operadores', 'mobilizacoes'];
        const ver = !p || g.some(k => p.includes(k));
        return ver ? { height: 1, background: '#EFF0F6', margin: '10px 4px' } : { display: 'none' }; })(),
      sepGrupo3Style: (() => { const p = this.roleNavAllowed[s.role]; const g = ['relatorios', 'auditoria'];
        const ver = !p || g.some(k => p.includes(k));
        return ver ? { height: 1, background: '#EFF0F6', margin: '10px 4px' } : { display: 'none' }; })(),
      sepGrupo4Style: (() => { const p = this.roleNavAllowed[s.role];
        const ver = !p || p.includes('regras');
        return ver ? { height: 1, background: '#EFF0F6', margin: '10px 4px' } : { display: 'none' }; })(),
      temShell: !!this.roleProfiles[s.role],
      podeAtender: ['admin', 'operador'].includes(s.role),
      bloqueiaAcao: !['admin', 'operador'].includes(s.role) || casoEncerrado,
      soLeituraAtendimento: !['admin', 'operador'].includes(s.role),
      podeCadastrar: ['admin', 'suporte'].includes(s.role),
      podeEditar: ['admin', 'suporte'].includes(s.role),
      isGestor: s.role === 'cliente_b2b_gestor',
      podeCriarUsuario: !s.demoModo && ['admin', 'suporte', 'cliente_b2b_gestor'].includes(s.role),
      somenteLeitura: !!s.demoModo || !['admin', 'suporte', 'operador', 'posvenda', 'comercial', 'cliente_b2b_gestor'].includes(s.role),
      modoDemo: s.role === 'comercial',
      clientUsers, clientUserCount, clientAlarmCount,
      users, groups, alarmsFila: alarmsFilaPainel, alarmsFilaPainel, atendimentos, operators, mobilizations,
      selectedUserCount, clearUserSelection, closeUserMenu, closeAlarmMenu, closeAtMenu: () => this.setState({ openAtMenu: null }),
      closeMobMenu: () => this.setState({ openMobMenu: null }),
      mobTabStyles, setMobTab,
      sortDM: makeSorters('desmobilizacoes', { id: { width: '10%' }, dispositivo: { width: '13%' }, usuario: { width: '13%' }, grupo: { width: '17%' }, tipoPedido: { width: '13%' }, abertura: { width: '11%' }, status: { width: '14%' }, solicitante: {}, motivo: {}, origem: {}, contexto: {} }), desmobs, desmobVazio, desmobAbertos,
      showDesmobForm: s.showDesmobForm,
      openDesmobForm: () => this.setState({ showDesmobForm: true }),
      closeDesmobForm: () => this.setState({ showDesmobForm: false }),
      stopClick: (e) => { e.stopPropagation(); },
      closeOpMenu: () => this.setState({ openOpMenu: null }),
      nd, ndFornecedores: this.fornecedores, ndModelos, ndIdentLabel, ndNeedsSim, ndRedeNota,
      ndIdPreview, ndCanSave, ndSaveStyle, ndSimOptions, ndSaved: s.ndSaved,
      ndNoModelos: !!ndForn && ndModelos.length === 0,
      setNdFornecedor: (e) => this.setState({ nd: { ...s.nd, fornecedor: e.target.value, modelo: '', sim: '' }, ndSaved: false }),
      setNdModelo: setNd('modelo'), setNdIdent: setNd('ident'), setNdFirmware: setNd('firmware'),
      setNdHardware: setNd('hardware'), setNdRadio: setNd('radio'), setNdSim: setNd('sim'),
      setNdGrupo: setNd('grupo'), setNdUsuario: setNd('usuario'),
      saveNd: () => { if (ndCanSave) this.setState({ ndSaved: true }); },
      resetNd: () => this.setState({ nd: { fornecedor: '', modelo: '', ident: '', firmware: '', hardware: '', radio: '', sim: '', grupo: '', usuario: '' }, ndSaved: false }),
      devicesPage: this.paginate('dispositivos', devicesSorted, 8),
      simcardsPage: this.paginate('simcards', simcardsSorted, 8),
      acessoriosPage: this.paginate('acessorios', acessoriosSorted, 8),
      laudosPage: this.paginate('laudos', laudosSorted, 8),
      usersPage: this.paginate('usuarios', applySort('usuarios', users), 8),
      alarmsFilaPage: this.paginate('alarmes', applySort('alarmes', alarmesUnificados), 8),
      atendimentosPage: this.paginate('atendimentos', applySort('atendimentos', atendimentos), 8),
      operatorsPage: this.paginate('operadores', applySort('operadores', operators), 8),
      operadoresEmLista: s.opTab === 'operadores' && (s.vistaOperadores || 'lista') === 'lista',
      operadoresEmBlocos: s.opTab === 'operadores' && (s.vistaOperadores || 'lista') === 'blocos',
      setVistaOperadores: {
        lista: () => this.setState({ vistaOperadores: 'lista' }),
        blocos: () => this.setState({ vistaOperadores: 'blocos' }),
      },
      vistaOperadoresStyles: (() => {
        const base = { width: 30, height: 26, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flex: 'none' };
        const on = { background: '#fff', color: '#5949C2', boxShadow: '0 1px 3px rgba(36,30,61,.14)' };
        const off = { background: 'transparent', color: '#9FA1AC' };
        const lista = (s.vistaOperadores || 'lista') === 'lista';
        return { lista: { ...base, ...(lista ? on : off) }, blocos: { ...base, ...(lista ? off : on) } };
      })(),
      mobilizationsPage: this.paginate('mobilizacoes', applySort('mobilizacoes', mobilizations), 8),
      ...(() => {
        const tomKpi = { neutro: '#241E3D', bom: '#0AA83B', atencao: '#B15E00', critico: '#D6431B' };
        const apelido = { '#0AA83B': 'bom', '#0A7A2E': 'bom', '#39B54A': 'bom', '#B15E00': 'atencao', '#8A5B00': 'atencao',
          '#A37A00': 'atencao', '#D6431B': 'critico', '#B03318': 'critico', '#B02A0B': 'critico', '#5949C2': 'neutro', '#6F61D3': 'neutro' };
        const kpi = (rotulo, valor, detalhe, cor) => {
          const tom = tomKpi[cor] ? cor : (apelido[String(cor || '').toUpperCase()] || 'neutro');
          const texto = String(valor);
          const corpo = texto.length > 8 ? 16 : texto.length > 6 ? 18 : 21;
          return { rotulo, valor: texto, detalhe: detalhe || '',
            valorStyle: { font: "800 " + corpo + "px 'Vin Mono',monospace", color: tomKpi[tom], flex: 'none', lineHeight: 1, whiteSpace: 'nowrap' } };
        };
        const campo = (x, ...ns) => { for (const n of ns) if (x && x[n] != null && x[n] !== '') return String(x[n]); return ''; };
        const cont = (l, fn) => l.filter(fn).length;
        const temAlgo = (v) => v && v !== '—' && v !== '-';
        const brl = (n) => 'R$ ' + Number(n || 0).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
        const porTela = {
          relatorios: () => {
            if (s.relTab === 'medicao' && !s.medicaoAberta) {
              const disp = medTodas.reduce((n, m) => n + m.disponibilizados, 0);
              const uso = medTodas.reduce((n, m) => n + m.usados, 0);
              return [kpi('Medições', medTodas.length, 'no período'),
                kpi('Faturado', brl(medTodas.reduce((n, m) => n + m.valor, 0)), 'somado nas medições', 'bom'),
                kpi('Aproveitamento', (disp ? Math.round((uso / disp) * 100) : 0) + '%', uso + ' de ' + disp + ' em uso'),
                kpi('Envio automático', cont(medTodas, m => m.envio === 'Automático'), 'sem ação do operador')];
            }
            if (s.relTab === 'laudos') {
              return [kpi('Laudos', laudosSorted.length, 'após filtros'),
                kpi('Funcionando', cont(laudosSorted, l => /funcionando/i.test(campo(l, 'resultado'))), 'voltam para estoque', 'bom'),
                kpi('Para reparo', cont(laudosSorted, l => /reparo|refurb/i.test(campo(l, 'resultado'))), 'na fila da equipe', 'atencao'),
                kpi('A indenizar', cont(laudosSorted, l => l.indenizar), 'ressarcimento ao cliente', 'critico')];
            }
            return [kpi('Resolvidos pela LIA', '42%', 'sem intervenção humana', 'bom'),
              kpi('Triagem média', '52s', 'da chegada ao encaminhamento'),
              kpi('Resposta média', '27s', 'até o primeiro contato'),
              kpi('Relatórios prontos', '6', 'disponíveis para download')];
          },
          alarmes: () => {
            const l = alarmesUnificados;
            return [kpi('Alarmes na fila', l.length, 'após filtros'),
              kpi('Emergências', cont(l, a => a.natureza === 'Emergência'), 'SOS, queda, pânico', 'critico'),
              kpi('Técnicos', cont(l, a => a.natureza === 'Técnico'), 'saúde do dispositivo', 'atencao'),
              kpi('Sem operador', cont(l, a => !temAlgo(campo(a, 'operador'))), 'aguardando triagem')];
          },
          atendimentosList: () => {
            const l = atendimentos;
            return [kpi('Atendimentos', l.length, 'após filtros'),
              kpi('Em andamento', cont(l, a => /andamento|aberto/i.test(campo(a, 'status'))), 'com operador ativo', 'atencao'),
              kpi('Encerrados', cont(l, a => /encerr|conclu/i.test(campo(a, 'status'))), 'no período', 'bom'),
              kpi('Com mobilização', cont(l, a => /mobiliz/i.test(campo(a, 'status', 'desfecho'))), 'equipe acionada')];
          },
          suporte: () => {
            if ((s.supTab || 'tickets') === 'comunicados') return [
              kpi('Comunicados', cmListaFiltrada.length, 'publicados'),
              kpi('Leitura média', (cmListaFiltrada.length ? Math.round(cmListaFiltrada.reduce((n, c) => n + c.leituraPct, 0) / cmListaFiltrada.length) : 0) + '%', 'do público alcançado'),
              kpi('Abaixo de 50%', cont(cmListaFiltrada, c => c.leituraPct < 50), 'podem precisar de reforço', 'atencao'),
              kpi('Para clientes', cont(cmListaFiltrada, c => /cliente|familiar|gestor|supervis/i.test(campo(c, 'publico'))), 'fora da equipe interna')];
            const l = tickets;
            return [kpi('Chamados', l.length, 'após filtros'),
              kpi('Em aberto', cont(l, t => !/encerr|conclu|resolv/i.test(campo(t, 'status'))), 'aguardando resposta', 'atencao'),
              kpi('Prioridade alta', cont(l, t => /alta|cr[íi]tica/i.test(campo(t, 'prioridade'))), 'sobem na fila', 'critico'),
              kpi('Sem responsável', cont(l, t => !temAlgo(campo(t, 'responsavel'))), 'precisam de dono')];
          },
          usuarios: () => [kpi('Usuários', users.length, 'após filtros'),
            kpi('Monitorados', cont(users, u => u.ehMonitorado), 'com dispositivo em uso'),
            kpi('Com dispositivo', cont(users, u => temAlgo(campo(u, 'dispositivo'))), 'equipamento vinculado'),
            kpi('Inativos', cont(users, u => /inativo|suspens/i.test(campo(u, 'status'))), 'sem monitoramento', 'neutro')],
          clientes: () => [kpi('Clientes', groups.length, 'após filtros'),
            kpi('Empresariais', cont(groups, g => /empresarial|pj/i.test(campo(g, 'tipo', 'modelo'))), 'contrato PJ'),
            kpi('Familiares', cont(groups, g => /familiar/i.test(campo(g, 'tipo'))), 'contrato PF'),
            kpi('Usuários atendidos', groups.reduce((n, g) => n + (Number(g.membros) || 0), 0), 'somados nos contratos')],
          operadores: () => [kpi('Operadores', operators.length, 'cadastrados'),
            kpi('Em atendimento', cont(operators, o => /em atendimento/i.test(campo(o, 'status'))), 'com caso aberto agora', 'atencao'),
            kpi('Disponíveis', cont(operators, o => /dispon/i.test(campo(o, 'status'))), 'no plantão, sem caso', 'bom'),
            kpi('Em pausa ou ausentes', cont(operators, o => /pausa|f[ée]rias|afast|inativo|folga/i.test(campo(o, 'status'))), 'fora de operação agora', 'neutro')],
          dispositivos: () => {
            const aba = s.dispTab || 'dispositivos';
            if (aba === 'simcards') return [kpi('SIM cards', simcardsSorted.length, 'após filtros'),
              kpi('Ativos', cont(simcardsSorted, x => /ativo/i.test(campo(x, 'status'))), 'em uso no dispositivo', 'bom'),
              kpi('Em estoque', cont(simcardsSorted, x => /estoque|reserva/i.test(campo(x, 'status'))), 'prontos para uso'),
              kpi('Bloqueados', cont(simcardsSorted, x => /bloque|suspens|cancel/i.test(campo(x, 'status'))), 'sem tráfego', 'atencao')];
            if (aba === 'acessorios') return [kpi('Acessórios', acessoriosSorted.length, 'após filtros'),
              kpi('Em uso', cont(acessoriosSorted, x => /em uso/i.test(campo(x, 'status'))), 'com usuário', 'bom'),
              kpi('Em estoque', cont(acessoriosSorted, x => /estoque/i.test(campo(x, 'status'))), 'disponíveis'),
              kpi('Baixados', cont(acessoriosSorted, x => /baixa|descart|perd/i.test(campo(x, 'status'))), 'fora de operação', 'neutro')];
            if (aba === 'contrato') return [kpi('Disponíveis no contrato', estoqueContrato.length, 'sem usuário vinculado')];
            return [kpi('Dispositivos', devicesSorted.length, 'após filtros'),
            kpi('Em uso', cont(devicesSorted, d => /em uso|ativo/i.test(campo(d, 'status'))), 'vinculados a usuário', 'bom'),
            kpi('Em estoque', cont(devicesSorted, d => /estoque/i.test(campo(d, 'status', 'groupType'))), 'prontos para envio'),
            kpi('Fora de operação', cont(devicesSorted, d => /manuten|an[áa]lise|avalia|cadastro|configura|em teste|recebido|baixado|perdido|tr[âa]nsito|coleta|entregue|teste guiado|devolu/i.test(campo(d, 'status'))), 'em preparo, trânsito, análise ou baixa', 'atencao')];
          },
          mobilizacoes: () => ((s.mobTab || 'mobilizacoes') === 'desmobilizacoes'
            ? [kpi('Solicitações', desmobs.length, 'aguardando decisão'),
               kpi('De mobilização', cont(desmobs, d => campo(d, 'tipoPedido') === 'Mobilização'), 'envio ao cliente'),
               kpi('De desmobilização', cont(desmobs, d => campo(d, 'tipoPedido') === 'Desmobilização'), 'retorno para a LifeLink', 'atencao'),
               kpi('Com avaria relatada', cont(desmobs, d => /defeito|avaria|dano/i.test(campo(d, 'motivo'))), 'podem gerar ressarcimento', 'critico')]
            : [kpi('Movimentações', mobilizations.length, 'no período'),
               kpi('Mobilizações', cont(mobilizations, m => /^Mobiliza/i.test(campo(m, 'tipo'))), 'saídas para o cliente'),
               kpi('Desmobilizações', cont(mobilizations, m => /^Desmobiliza/i.test(campo(m, 'tipo'))), 'retornos para a LifeLink'),
               kpi('Em trânsito', cont(mobilizations, m => /tr[âa]nsito|enviad|rota/i.test(campo(m, 'status'))), 'aparelhos a caminho', 'atencao')]),
          auditoria: () => ((s.audTab || 'casos') === 'casos'
            ? [kpi('Casos de auditoria', casos.length, 'após filtros'),
               kpi('Em apuração', cont(casos, c => /apura|aberta/i.test(campo(c, 'status'))), 'aguardando conclusão', 'atencao'),
               kpi('Procedentes', cont(casos, c => /conclu/i.test(campo(c, 'status'))), 'com responsabilidade apontada'),
               kpi('Com ressarcimento', cont(casos, c => /R\$/.test(campo(c, 'ressarcimento'))), 'dano patrimonial', 'critico')]
            : [kpi('Registros', auditEntries.length, 'após filtros'),
            kpi('Alterações', cont(auditEntries, r => /alter|edit|atualiz/i.test(campo(r, 'acao'))), 'campos modificados'),
            kpi('Irreversíveis', cont(auditEntries, r => /anonimiz|exclu|remov/i.test(campo(r, 'acao'))), 'exigem Administração', 'critico'),
            kpi('Acessos', cont(auditEntries, r => /login|acesso|entrou/i.test(campo(r, 'acao'))), 'entradas na plataforma')]),
          bemEstar: () => beResumo.map(r => kpi(r.rotulo, r.valor, r.detalhe, r.cor)),
          ativacao: () => ((s.avTipo || 'PF') === 'PJ' ? pjResumo : avResumo).map(r => kpi(r.rotulo, r.valor, r.detalhe, r.cor)),
        };
        let lista = [];
        try { lista = (porTela[s.screen] || (() => []))(); } catch (e) { lista = []; }
        return { kpisTela: lista, temKpis: lista.length > 0 };
      })(),
      search: s.search,
      usuariosSearchPlaceholder: s.screen === 'clientes' ? 'Pesquisar clientes' : 'Pesquisar usuários',
      setSearchDispositivos: (e) => this.setSearch('dispositivos', e.target.value),
      setSearchUsuarios: (e) => this.setSearch('usuarios', e.target.value),
      setSearchAlarmes: (e) => this.setSearch('alarmes', e.target.value),
      setSearchAtendimentos: (e) => this.setSearch('atendimentos', e.target.value),
      setSearchBemEstar: (e) => this.setSearch('bemEstar', e.target.value),
      setSearchAtivacao: (e) => this.setSearch('ativacao', e.target.value),
      equipamentosParados: (() => {
        const grupo = meuGrupo;
        const base = [
          { ativacao: '02/06/26', horaAtivacao: '08:48', cadastradoPor: 'Marina Prado', id: 'EV07B0033', modelo: 'EV07B', usuario: 'Antônio Ferreira', grupo: 'Residencial Vida Plena', dias: 96, supervisao: 'Corinto' },
          { ativacao: '02/06/26', horaAtivacao: '09:05', cadastradoPor: 'Bruno Salles', id: 'EV7BX0069', modelo: 'EV07BX', usuario: 'Lucas Andrade', grupo: 'Mineração Vale Sul', dias: 64, supervisao: 'Roncador' },
          { ativacao: '05/05/26', horaAtivacao: '11:10', cadastradoPor: 'Bruno Salles', id: 'SPGN40145', modelo: 'GEN4', usuario: 'Marco Antonio', grupo: 'Residencial Vida Plena', dias: 38, supervisao: 'Corinto' },
          { ativacao: '19/05/26', horaAtivacao: '16:02', cadastradoPor: 'Marina Prado', id: 'EV040110', modelo: 'EV04', usuario: 'Beatriz Nunes', grupo: 'Família Nunes', dias: 33, supervisao: '—' },
        ].filter(x => !grupo || x.grupo === grupo);
        const decidido = s.paradosDecisao || {};
        const estagio = (d) => d >= 90 ? { l: 'Risco de cancelamento', bg: '#FEECEA', fg: '#B02A0B' }
          : d >= 60 ? { l: 'Sugerir remanejamento', bg: '#FEF0E5', fg: '#C24A13' }
          : { l: 'Primeiro aviso', bg: '#FFF3D6', fg: '#B15E00' };
        const itens = base.map(x => {
          const e = estagio(x.dias);
          const escolha = decidido[x.id];
          return {
            ...x,
            estagioLabel: e.l,
            estagioStyle: { background: e.bg, color: e.fg, fontSize: 10.5, fontWeight: 700, padding: '4px 8px', borderRadius: 6,
              width: 110, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', boxSizing: 'border-box' },
            diasLabel: x.dias + ' dias sem uso',
            custoLabel: 'R$ ' + (x.dias * 6.63).toFixed(0) + ' pagos no período',
            decidido: !!escolha,
            decisaoLabel: escolha === 'manter' ? 'Mantido em uso' : escolha === 'remanejar' ? 'Remanejamento solicitado' : escolha === 'devolver' ? 'Devolução solicitada' : '',
            opcoes: [
              { l: 'Manter', k: 'manter' }, { l: 'Remanejar', k: 'remanejar' }, { l: 'Devolver', k: 'devolver' },
            ].map(o => ({
              label: o.l,
              style: o.k === 'devolver'
                ? { background: '#FEECEA', color: '#D6431B', border: 'none', borderRadius: 8, padding: '7px 11px', fontSize: 11.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }
                : { background: '#F3F4F9', color: '#4B4D57', border: 'none', borderRadius: 8, padding: '7px 11px', fontSize: 11.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' },
              escolherFn: () => this.setState({
                paradosDecisao: { ...(s.paradosDecisao || {}), [x.id]: o.k },
                compartilharFeito: o.k === 'manter' ? x.id + ' mantido em uso · novo aviso em 30 dias'
                  : o.k === 'remanejar' ? x.id + ' na fila de remanejamento · logística avisada'
                  : x.id + ' na fila de devolução · etiqueta de logística reversa a caminho',
              }),
            })),
          };
        });
        return {
          itens, vazio: itens.length === 0,
          total: String(itens.length),
          avisoLabel: 'aviso mensal para supervisor e gestor do contrato · 30 dias avisa, 60 sugere remanejamento, 90 marca risco de cancelamento',
          configurarFn: () => this.setState({ compartilharFeito: 'Frequência do aviso de equipamento parado aberta em Parâmetros' }),
        };
      })(),
      clientePainel: (() => {
        const grupo = meuGrupo;
        const meus = this.devices.filter(dv => (!grupo || dv.grupo === grupo) && dv.usuario !== 'Disponível');
        const alarmesMeus = this.alarmsData.filter(a => !grupo || a.grupo === grupo);
        const beMeus = this.bemEstarChamadas.filter(c => !grupo || c.grupo === grupo);
        const proxima = beMeus.find(c => c.dia === '20/08/26') || beMeus[0];
        const semSinal = meus.filter(dv => dv.bateriaPct != null && dv.bateriaPct <= 20);
        return {
          grupoLabel: grupo || 'seu grupo',
          cards: [
            { rotulo: 'Pessoas monitoradas', valor: String(meus.length), detalhe: 'com dispositivo ativo', cor: '#241E3D' },
            { rotulo: 'Alarmes no período', valor: String(alarmesMeus.length), detalhe: 'últimos 30 dias', cor: '#5949C2' },
            { rotulo: 'Bateria baixa', valor: String(semSinal.length), detalhe: semSinal.length ? 'precisa carregar' : 'tudo em ordem', cor: semSinal.length ? '#D6431B' : '#0AA83B' },
            { rotulo: 'Próximo bem-estar', valor: proxima ? proxima.janela : '—', detalhe: proxima ? proxima.dia + ' · ' + proxima.usuario : 'nenhuma agendada', cor: '#1D6FB8' },
          ],
          pessoas: meus.slice(0, 6).map(dv => ({
            nome: dv.usuario, dispositivo: dv.id + ' · ' + dv.modelo,
            bateria: dv.bateriaPct != null ? dv.bateriaPct + '%' : 'sem leitura',
            bateriaStyle: { fontSize: 11.5, fontWeight: 700, whiteSpace: 'nowrap',
              color: dv.bateriaPct != null && dv.bateriaPct <= 20 ? '#D6431B' : dv.bateriaPct != null && dv.bateriaPct <= 50 ? '#B15E00' : '#0AA83B' },
            abrirFn: () => this.irParaRaiz('usuarios'),
          })),
          semPessoas: meus.length === 0,
          alarmes: alarmesMeus.slice(0, 4).map(a => ({
            tipo: a.tipo, quando: a.data + ' · ' + a.hora, usuario: a.usuario, local: a.local,
            tipoStyle: { background: (this.tipoBadge[a.tipo] || {}).bg || '#F3F4F9', color: (this.tipoBadge[a.tipo] || {}).fg || '#4B4D57',
              fontSize: 10.5, fontWeight: 700, padding: '4px 8px', borderRadius: 6, width: 110, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', boxSizing: 'border-box' },
            abrirFn: () => this.irParaRaiz('alarmes'),
          })),
          semAlarmes: alarmesMeus.length === 0,
          verAlarmes: () => this.irParaRaiz('alarmes'),
        };
      })(),
      esperaPassos, esperaAtalhos, testeSlots,
      testeAgendado, temTesteAgendado: !!testeAgendado,
      testeVendedor: 'Letícia Barros · consultora responsável',
      testeConsultoraNome: 'Letícia Barros',
      testeConsultoraPapel: 'quem acompanhou a contratação e segue no pós-venda',
      testeFonteLabel: s.testeCom === 'lia'
        ? 'a LIA liga no horário escolhido, inclusive fim de semana e fora do horário comercial'
        : 'horários da agenda de Letícia Barros · Google Agenda e Kommo',
      comLia: s.testeCom === 'lia',
      comConsultora: s.testeCom !== 'lia',
      escolherLia: () => this.setState({ testeCom: 'lia', testeSlot: null }),
      escolherConsultora: () => this.setState({ testeCom: 'consultora' }),
      opcaoLiaStyle: s.testeCom === 'lia'
        ? { flex: '1 1 240px', display: 'flex', flexDirection: 'column', gap: 3, padding: '12px 14px', borderRadius: 11, cursor: 'pointer', border: '1px solid #6F61D3', background: '#F2F0FC' }
        : { flex: '1 1 240px', display: 'flex', flexDirection: 'column', gap: 3, padding: '12px 14px', borderRadius: 11, cursor: 'pointer', border: '1px solid #E7E8F0', background: '#fff' },
      opcaoConsultoraStyle: s.testeCom !== 'lia'
        ? { flex: '1 1 240px', display: 'flex', flexDirection: 'column', gap: 3, padding: '12px 14px', borderRadius: 11, cursor: 'pointer', border: '1px solid #6F61D3', background: '#F2F0FC' }
        : { flex: '1 1 240px', display: 'flex', flexDirection: 'column', gap: 3, padding: '12px 14px', borderRadius: 11, cursor: 'pointer', border: '1px solid #E7E8F0', background: '#fff' },
      testeConfirmarStyle: s.testeSlot
        ? { background: '#6F61D3', color: '#fff', border: 'none', borderRadius: 10, padding: '11px 18px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', marginTop: 14 }
        : { background: '#EDEDF3', color: '#9FA1AC', border: 'none', borderRadius: 10, padding: '11px 18px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', marginTop: 14 },
      testeConfirmarLabel: 'Confirmar horário',
      confirmarTesteFn: () => {
        if (!s.testeSlot) return;
        this.setState({ testeConfirmado: true,
          compartilharFeito: s.testeCom === 'lia'
            ? 'Teste guiado com a LIA agendado para ' + s.testeSlot
            : 'Teste guiado agendado para ' + s.testeSlot + ' com Letícia Barros' });
      },
      testeAgendadoLabel: s.testeCom === 'lia'
        ? 'A LIA liga ' + s.testeSlot + ' para o teste guiado'
        : 'Teste guiado ' + s.testeSlot + ' com Letícia Barros',
      podeRemarcar: (s.testeRemarcacoes || 0) < 3,
      remarcacoesLabel: (s.testeRemarcacoes || 0) === 0 ? 'você pode remarcar até 3 vezes'
        : (s.testeRemarcacoes || 0) >= 3 ? 'limite de remarcações atingido · fale com a consultora'
        : 'remarcações usadas: ' + s.testeRemarcacoes + ' de 3',
      remarcarTesteFn: () => {
        if ((s.testeRemarcacoes || 0) >= 3) return this.setState({ compartilharFeito: 'Limite de 3 remarcações atingido · fale com a consultora' });
        this.setState({ testeConfirmado: false, testeRemarcacoes: (s.testeRemarcacoes || 0) + 1 });
      },
      esperaUsuario: (this.roleProfiles[s.role] || {}).parente || 'quem vai usar o dispositivo',
      ativacaoPage: this.paginate('ativacao', (s.avTipo || 'PF') === 'PJ' ? pjLista : avLista, 8),
      ativacaoResumo: (s.avTipo || 'PF') === 'PJ' ? pjResumo : avResumo,
      ativacaoAberta, ativacaoPJ,
      avTabStyles: {
        pf: (s.avTipo || 'PF') === 'PF' ? { ...this.tabBase, ...this.tabActive } : this.tabBase,
        pj: (s.avTipo || 'PF') === 'PJ' ? { ...this.tabBase, ...this.tabActive } : this.tabBase,
      },
      setAvTipo: { pf: () => this.setState({ avTipo: 'PF', page: { ...s.page, ativacao: 1 } }), pj: () => this.setState({ avTipo: 'PJ', page: { ...s.page, ativacao: 1 } }) },
      bemEstarPage: this.paginate('bemEstar', applySort('bemEstar', beLista), 8),
      clientesEmLista: s.screen === 'clientes' && (s.vistaClientes || 'lista') === 'lista',
      clientesEmBlocos: s.screen === 'clientes' && (s.vistaClientes || 'lista') === 'blocos',
      clientesVazio: applySort('clientes', groups).length === 0,
      clientesPage: this.paginate('clientes', applySort('clientes', groups), 8),
      sortCL: makeSorters('clientes', { idCli: { width: '10%' }, modelosLabel: { width: '13%' }, membros: { width: '13%' }, nomeVis: { width: '17%' }, tipo: { width: '13%' }, desde: { width: '11%' }, situacao: { width: '14%' }, gestorVis: {}, finLabel: {}, contrato: {}, medicaoLabel: {} }),
      setVistaClientes: {
        lista: () => this.setState({ vistaClientes: 'lista' }),
        blocos: () => this.setState({ vistaClientes: 'blocos' }),
      },
      vistaClientesStyles: (() => {
        const base = { width: 30, height: 26, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flex: 'none' };
        const on = { background: '#fff', color: '#5949C2', boxShadow: '0 1px 3px rgba(36,30,61,.14)' };
        const off = { background: 'transparent', color: '#9FA1AC' };
        const lista = (s.vistaClientes || 'lista') === 'lista';
        return { lista: { ...base, ...(lista ? on : off) }, blocos: { ...base, ...(lista ? off : on) } };
      })(),
      fecharMenuColuna: () => { if (this.state.colMenu) this.setState({ colMenu: null }); },
      fecharMenusComunicados: () => { if (this.state.colMenu || this.state.openCmMenu) this.setState({ colMenu: null, openCmMenu: null }); },
      fecharMenusClientes: () => { if (this.state.colMenu || this.state.openClienteMenu) this.setState({ colMenu: null, openClienteMenu: null }); },
      podeAgendarBemEstar: ['admin', 'operador', 'posvenda'].includes(s.role),
      beNovoAberto: !!s.beNovo,
      beNovo: s.beNovo || { usuario: '', dia: '20/08/26', janela: '09:00', frequencia: 'Semanal', contexto: 'Dispositivo e cliente vêm da ficha do usuário.' },
      beNovoUsuarios: users.filter(u => u.ehMonitorado).map(u => ({ value: u.nome, label: u.nome + ' · ' + u.dispositivo })),
      beNovoValido: !!(s.beNovo && s.beNovo.usuario),
      beNovoSalvarStyle: (s.beNovo && s.beNovo.usuario)
        ? { background: '#6F61D3', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 16px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }
        : { background: '#F1F1F5', color: '#B3B5C0', border: 'none', borderRadius: 8, padding: '9px 16px', fontSize: 12.5, fontWeight: 700, cursor: 'default', whiteSpace: 'nowrap' },
      abrirNovaChamadaBemEstar: () => this.setState({ beNovo: { usuario: '', dia: '20/08/26', janela: '09:00', frequencia: 'Semanal', contexto: 'Dispositivo e cliente vêm da ficha do usuário.' } }),
      fecharNovaChamadaBemEstar: () => this.setState({ beNovo: null }),
      setBeNovoUsuario: (e) => { const u = users.find(x => x.nome === e.target.value);
        this.setState({ beNovo: { ...(s.beNovo || {}), usuario: e.target.value,
          contexto: u ? u.dispositivo + ' · ' + (u.grupoVis || '—') : 'Dispositivo e cliente vêm da ficha do usuário.' } }); },
      setBeNovoDia: (e) => this.setState({ beNovo: { ...(s.beNovo || {}), dia: e.target.value } }),
      setBeNovoJanela: (e) => this.setState({ beNovo: { ...(s.beNovo || {}), janela: e.target.value } }),
      setBeNovoFrequencia: (e) => this.setState({ beNovo: { ...(s.beNovo || {}), frequencia: e.target.value } }),
      salvarNovaChamadaBemEstar: () => {
        const b = s.beNovo; if (!b || !b.usuario) return;
        const u = users.find(x => x.nome === b.usuario) || {};
        const nova = { id: 'BE-' + (2100 + (s.beNovas || []).length), usuario: b.usuario, idade: u.idade || null,
          grupo: u.grupoVis || '—', dispositivo: u.dispositivo || '—', telefone: u.telefone || '—',
          dia: b.dia, janela: b.janela, frequencia: b.frequencia, status: 'Agendada', responsavel: 'LIA' };
        this.setState({ beNovas: [nova, ...(s.beNovas || [])], beNovo: null,
          page: { ...s.page, bemEstar: 1 }, compartilharFeito: 'Chamada ' + nova.id + ' agendada para ' + b.dia + ' às ' + b.janela });
      },
      bemEstarResumo: beResumo,
      sortBE: makeSorters('bemEstar', { id: { width: '10%' }, dispositivo: { width: '13%' }, usuario: { width: '13%' }, grupo: { width: '17%' }, frequencia: { width: '13%' }, dia: { width: '11%' }, status: { width: '14%' }, responsavel: {}, janela: {} }),
      bemEstarCall,
      fecharMenuBemEstar: () => { if (this.state.bemEstarMenu) this.setState({ bemEstarMenu: null }); },
      setSearchOperadores: (e) => this.setSearch('operadores', e.target.value),
      setSearchMobilizacoes: (e) => this.setSearch('mobilizacoes', e.target.value),
      mobSearchPlaceholder: (s.mobTab || 'mobilizacoes') === 'desmobilizacoes'
        ? 'Pesquisar solicitações' : 'Pesquisar movimentações',
      mobSearchValor: (s.mobTab || 'mobilizacoes') === 'desmobilizacoes' ? (s.search.solicitacoes || '') : s.search.mobilizacoes,
      setSearchMobTab: (e) => this.setSearch((s.mobTab || 'mobilizacoes') === 'desmobilizacoes' ? 'solicitacoes' : 'mobilizacoes', e.target.value),
      reports: this.reports, reportsCat, reportAberto,
      estoqueContrato, estoqueContratoVazio: estoqueContrato.length === 0, estoqueContratoTotal: estoqueContrato.length,
      compartilhar: s.compartilhar, compartilharFeito: s.compartilharFeito,
      fecharCompartilhar: () => this.setState({ compartilhar: null, compartilharFeito: null }),
      limparAviso: () => this.setState({ compartilharFeito: null }),
      compartilharBemEstar: () => this.setState({ compartilhar: { titulo: 'Chamadas de bem-estar', arquivo: 'bem-estar.csv',
        resumo: beLista.length + ' registro(s)' + (s.search.bemEstar ? ' · filtro "' + s.search.bemEstar + '"' : ' · sem filtro'),
        emailPara: '', texto: 'Chamadas de bem-estar — ' + beLista.length + ' registro(s).' }, compartilharFeito: null }),
      compartilharAlarmes: () => this.setState({ compartilhar: { titulo: 'Alarmes', arquivo: 'alarmes.csv',
        resumo: alarmesUnificados.length + ' registro(s)' + (s.search.alarmes ? ' · filtro "' + s.search.alarmes + '"' : ' · sem filtro'),
        emailPara: '', texto: 'Alarmes — ' + alarmesUnificados.length + ' registro(s).' }, compartilharFeito: null }),
      compartilharAtendimentos: () => this.setState({ compartilhar: { titulo: 'Atendimentos', arquivo: 'atendimentos.csv',
        resumo: atendimentos.length + ' registro(s)' + (s.search.atendimentos ? ' · filtro "' + s.search.atendimentos + '"' : ' · sem filtro'),
        emailPara: '', texto: 'Atendimentos — ' + atendimentos.length + ' registro(s).' }, compartilharFeito: null }),
      compartilharUsuarios: () => this.setState({ compartilhar: { titulo: 'Usuários', arquivo: 'usuarios.csv',
        resumo: users.length + ' registro(s)' + (s.search.usuarios ? ' · filtro "' + s.search.usuarios + '"' : ' · sem filtro'),
        emailPara: '', texto: 'Usuários — ' + users.length + ' registro(s).' }, compartilharFeito: null }),
      compartilharDispositivos: () => this.setState({ compartilhar: { titulo: 'Dispositivos', arquivo: 'dispositivos.csv',
        resumo: devicesSorted.length + ' registro(s)' + (s.search.dispositivos ? ' · filtro "' + s.search.dispositivos + '"' : ' · sem filtro'),
        emailPara: '', texto: 'Dispositivos — ' + devicesSorted.length + ' registro(s).' }, compartilharFeito: null }),
      compartilharEscala: () => this.setState({ compartilhar: { titulo: 'Escala', arquivo: 'escala.csv',
        resumo: this.escalaMeses[s.escalaMesNum - 1] + ' ' + s.escalaAno + ' · operadoras ' + escalaFiltroLabel,
        emailPara: '', texto: 'Escala de ' + this.escalaMeses[s.escalaMesNum - 1] + ' ' + s.escalaAno + '.' }, compartilharFeito: null }),
      compartilharOperadores: () => this.setState({ compartilhar: { titulo: 'Operadores', arquivo: 'operadores.csv',
        resumo: operators.length + ' registro(s)' + (s.search.operadores ? ' · filtro "' + s.search.operadores + '"' : ' · sem filtro'),
        emailPara: '', texto: 'Operadores — ' + operators.length + ' registro(s).' }, compartilharFeito: null }),
      abrirNovoChamado: () => this.abrirNovoRegistro('chamado'),
      abrirNovoSimcard: () => this.abrirNovoRegistro('simcard'),
      abrirNovoAcessorio: () => this.abrirNovoRegistro('acessorio'),
      paramsUsu: this.paramsUsuVals(),
      abrirParamsUsuario: () => this.setState({ puAberto: s.openUserMenu || (this.users[0] || {}).nome, openUserMenu: null }),
      convite: this.conviteVals(),
      abrirConvite: () => { if (s.demoModo) return; this.setState({ cvAberto: true, openUserMenu: null }); },
      ops: this.opsVals(),
      abrirOps: () => { if (s.demoModo) return; this.setState({ opAlvo: s.openUserMenu || (this.users[0] || {}).nome, opTipo: null, opDigitado: '', openUserMenu: null }); },
      paramsDisp: this.paramsDispVals(),
      abrirParamsDispositivo: () => this.setState({ pdAberto: s.openDeviceMenu || s.fichaDispositivo || (this.devices[0] || {}).id, openDeviceMenu: null }),
      mostraFiltroCarteira: s.screen === 'clientes' && ['comercial', 'posvenda'].includes(s.role),
      filtroCarteira: [
        { nome: 'Meus clientes', valor: 'Meus clientes' },
        { nome: 'Todos', valor: 'Todos' },
      ].map(f => ({
        nome: f.nome,
        ir: () => this.setState({ cliFiltro: f.valor }),
        btnStyle: { ...this.tabBase, minWidth: 108, ...((s.cliFiltro || 'Meus clientes') === f.valor ? this.tabActive : {}) },
      })),
      prefsAviso: this.prefsAvisoVals(),
      abrirPrefsAviso: () => this.setState({ pvAberto: s.openUserMenu, openUserMenu: null }),
      carteira: this.carteiraVals(),
      sup: this.supervisoesVals(),
      ra: this.regrasAcessoVals(),
      cf: this.fichaClienteVals(),
      cg: this.configVals(),
      abrirNovoUsuario: () => this.abrirNovoRegistro('usuario'),
      abrirNovoNaTela: () => this.abrirNovoRegistro(s.screen === 'clientes' ? 'cliente' : 'usuario'),
      podeCriarNaTela: !s.demoModo && (s.screen === 'clientes'
        ? ['admin', 'comercial'].includes(s.role)
        : ['admin', 'suporte', 'posvenda', 'cliente_b2b_gestor'].includes(s.role)),
      abrirNovoOperador: () => this.abrirNovoRegistro('operador'),
      abrirNovaMobilizacao: () => this.abrirNovoRegistro('mobilizacao'),
      novoRegistro: (() => {
        const t = s.novoRegistro && this.novoRegistroTipos[s.novoRegistro];
        if (!t) return null;
        const draft = s.nrDraft || {};
        const opcoesDe = (c) => c.tipo === 'grupos' ? this.groups.map(g => g.nome)
          : c.tipo === 'dispositivos' ? this.devices.map(d => d.id + ' · ' + d.modelo)
          : (c.opcoes || []);
        const primeiro = t.campos[0].k;
        const valido = !!String(draft[primeiro] || '').trim();
        return {
          titulo: t.titulo, sub: t.sub, nota: t.nota, acao: t.acao,
          campos: t.campos.map(c => ({
            label: c.l, ph: c.ph || '', valor: draft[c.k] || '',
            ehTexto: c.tipo === 'texto', ehData: c.tipo === 'data', ehArea: c.tipo === 'area',
            ehSelect: c.tipo === 'select' || c.tipo === 'grupos' || c.tipo === 'dispositivos',
            opcoes: opcoesDe(c),
            colStyle: c.tipo === 'area' ? { gridColumn: '1 / -1' } : {},
            setFn: (e) => this.setState({ nrDraft: { ...(this.state.nrDraft || {}), [c.k]: e.target.value } }),
          })),
          valido,
          fechar: () => this.setState({ novoRegistro: null, nrDraft: {} }),
          salvarStyle: valido
            ? { background: '#6F61D3', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 18px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer' }
            : { background: '#EDEDF3', color: '#B7B9C4', border: 'none', borderRadius: 8, padding: '9px 18px', fontSize: 12.5, fontWeight: 700, cursor: 'default' },
          salvarFn: () => {
            if (!valido) return;
            this.setState({ novoRegistro: null, nrDraft: {},
              compartilharFeito: (t.feito || 'Registro criado') + ' · ' + String(draft[primeiro]).trim() + ' · lançado na auditoria' });
          },
        };
      })(),
      baixarMeusDados: () => this.baixarArquivo('meus-dados-' + ((this.roleProfiles[s.role] || {}).nome || 'usuario').toLowerCase().replace(/\s+/g, '-') + '.txt',
        'Dados pessoais na plataforma ADA\n\nNome: ' + ((this.roleProfiles[s.role] || {}).nome || '—') + '\nPerfil: ' + ((this.roleProfiles[s.role] || {}).label || '—') + '\nGerado em: 22/08/2026', 'text/plain'),
      salvarSenha: () => this.setState({ compartilharFeito: 'Senha alterada · as outras sessões foram encerradas' }),
      compartilharSuporte: () => this.setState({ compartilhar: { titulo: 'Chamados', arquivo: 'chamados.csv',
        resumo: tickets.length + ' registro(s)' + (s.search.suporte ? ' · filtro "' + s.search.suporte + '"' : ' · sem filtro'),
        emailPara: '', texto: 'Chamados — ' + tickets.length + ' registro(s).' }, compartilharFeito: null }),
      compartilharAuditoria: () => this.setState({ compartilhar: { titulo: 'Auditoria', arquivo: 'auditoria.csv',
        resumo: auditEntries.length + ' registro(s)' + (s.search.auditoria ? ' · filtro "' + s.search.auditoria + '"' : ' · sem filtro'),
        emailPara: '', texto: 'Auditoria — ' + auditEntries.length + ' registro(s).' }, compartilharFeito: null }),
      compartilharMetrica: () => this.setState({ compartilhar: { titulo: (s.metricModal && s.metricModal.titulo) || 'Métrica', arquivo: 'metrica.csv',
        resumo: 'Série do período exibido', emailPara: '', texto: 'Métrica do painel.' }, compartilharFeito: null }),
      importarKml: () => this.setState({ compartilharFeito: 'Selecione o arquivo KML no seu computador · importação registrada na auditoria' }),
      compartilharMobilizacoes: () => this.setState({ compartilhar: { titulo: 'Mobilizações', arquivo: 'mobilizacoes.csv',
        resumo: mobilizations.length + ' registro(s)' + (s.search.mobilizacoes ? ' · filtro "' + s.search.mobilizacoes + '"' : ' · sem filtro'),
        emailPara: '', texto: 'Mobilizações — ' + mobilizations.length + ' registro(s).' }, compartilharFeito: null }),
      compartilharTabela: (entidade, arquivo, total, termo) => () => this.setState({ compartilhar: {
        titulo: entidade, arquivo,
        resumo: total + ' registro(s)' + (termo ? ' · filtro "' + termo + '"' : ' · sem filtro'),
        emailPara: '', texto: entidade + ' — ' + total + ' registro(s)' + (termo ? ', filtrados por "' + termo + '"' : '') + '.',
      }, compartilharFeito: null }),
      abrirCompartilharLaudo: () => this.setState({ compartilhar: {
        titulo: 'Laudo ' + laudoFicha.id, arquivo: 'laudo-' + laudoFicha.id + '.csv',
        resumo: laudoFicha.dispositivo + ' · ' + laudoFicha.grupo + ' · resultado ' + laudoFicha.resultado,
        emailPara: laudoFicha.solicitanteEmail,
        texto: 'Laudo ' + laudoFicha.id + ' — ' + laudoFicha.dispositivo + ', ' + laudoFicha.grupo + '. Resultado: ' + laudoFicha.resultado + '.',
      }, compartilharFeito: null }),
      abrirCompartilharDoc: (titulo, arquivo, resumo, texto) => () => this.setState({ compartilhar: {
        titulo, arquivo, resumo, emailPara: '', texto,
      }, compartilharFeito: null }),
      abrirCompartilharMedicao: () => this.setState({ compartilhar: {
        titulo: 'Medição mensal', arquivo: 'medicao-' + (this.groups[1].contrato) + '.csv',
        resumo: 'Mineração Vale Sul · período 21/07 a 20/08/2026 · 8 equipamentos',
        emailPara: 'eduardo.salgado@valesul.com.br',
        texto: 'Medição mensal do contrato CT-2318 — período 21/07 a 20/08/2026. 8 equipamentos disponibilizados, 6 com uso, aproveitamento de 75%.',
      }, compartilharFeito: null }),
      compartilharBaixarLabel: (s.compartilhar && s.compartilhar.conteudo) ? 'Baixar conversa' : 'Baixar planilha',
      compartilharPdfNome: ((s.compartilhar && s.compartilhar.arquivo) || 'medicao-CT-2318.csv').replace(/\.[a-z]+$/i, '.pdf'),
      baixarDoCompartilhar: () => {
        const c = s.compartilhar || {};
        this.baixarArquivo(c.arquivo || 'medicao-CT-2318.csv', c.conteudo || this.csvDaMedicao(), c.mime || 'text/csv;charset=utf-8');
      },
      baixarPdfDoCompartilhar: () => {
        const c = s.compartilhar || {};
        const nome = (c.arquivo || 'medicao-CT-2318.csv').replace(/\.[a-z]+$/i, '.pdf');
        const corpo = (c.conteudo || this.csvDaMedicao()).split('\n').slice(0, 60);
        this.baixarPdf(nome, c.titulo || 'Documento', c.resumo || '', corpo);
      },
      finTabStyles, setFinTab, finTabFaturas: s.finTab === 'faturas', finTabContrato: s.finTab === 'contrato',
      faturas, finTemVencida, finValorVencido, etapasCancel,
      finGrupoNome, finContrato, finPessoaFisica,
      finPosVenda, finGruposCliente,
      finClienteSel: finGrupoNome,
      setFinCliente: (e) => this.setState({ finClienteSel: e.target.value, finTab: 'faturas' }),
      finSomenteLeitura: finPosVenda,
      finCarteira: finGruposCliente.map(g => {
        const c = this.contratosPorGrupo[g];
        const venc = this.faturas.filter(f => f.status === 'Vencida').length;
        return { grupo: g, contrato: c.contrato, equipamentos: c.contratados + ' equip.',
          alerta: venc > 0 && g === finGrupoNome, ativo: g === finGrupoNome,
          abrirFn: () => this.setState({ finClienteSel: g, finTab: 'faturas' }),
          style: { border: '1px solid ' + (g === finGrupoNome ? '#6F61D3' : '#E7E8F0'),
            background: g === finGrupoNome ? '#F7F5FE' : '#fff', borderRadius: 10, padding: '10px 12px', cursor: 'pointer', minWidth: 0 } };
      }),
      finFidelidadeLabel: finContrato.fidelidadeRestante + ' meses',
      finFidelidadeDetalhe: 'Restam ' + finContrato.fidelidadeRestante + ' de ' + finContrato.fidelidadeTotal + ' meses. Cancelar antes disso gera multa proporcional.',
      finFidelidadeBarra: { position: 'absolute', left: 0, top: 0, height: 6, borderRadius: 4, background: '#6F61D3',
        width: Math.round((1 - finContrato.fidelidadeRestante / finContrato.fidelidadeTotal) * 100) + '%' },
      finEquipLabel: finContrato.contratados + ' contratados · ' + finContrato.emUso + ' em uso',
      finContratoLabel: finContrato.contrato + ' · ' + finGrupoNome,
      finDocLabel: finPessoaFisica ? 'CPF' : 'CNPJ',
      finCancelar: s.finCancelar,
      abrirCancelamento: () => this.setState({ finCancelar: true }),
      fecharCancelamento: () => this.setState({ finCancelar: false }),
      metricaLiaAberta, metricaLiaDados, metricaPeriodos,
      abrirMetricaResolucao: () => this.setState({ metricaLia: 'resolucao', metricaPeriodo: '7d' }),
      abrirMetricaResposta: () => this.setState({ metricaLia: 'resposta', metricaPeriodo: '7d' }),
      fecharMetricaLia: () => this.setState({ metricaLia: null }),
      irRelatoriosDaMetrica: () => this.setState({ metricaLia: null, screen: 'relatorios', relTab: 'relatorios' }),
      marcarTodasLidas: (e) => { if (e && e.stopPropagation) e.stopPropagation(); const todas = {}; notificacoesDoPapel.forEach(n => { todas[n.id] = true; }); this.setState({ readNotifications: { ...(s.readNotifications || {}), ...todas } }); },
      notifTipos, notifConfig: s.notifConfig,
      abrirNotifConfig: () => this.setState({ notifConfig: true }),
      fecharNotifConfig: () => {
        if (s.notifSujo) return this.setState({ notifSaidaPendente: true });
        this.setState({ notifConfig: false });
      },
      notifSaidaPendente: s.notifSaidaPendente,
      notifSaidaFicar: () => this.setState({ notifSaidaPendente: false }),
      notifSaidaDescartar: () => this.setState({ notifSaidaPendente: false, notifConfig: false, notifSujo: false, notifCanais: {} }),
      notifSaidaSalvar: () => this.setState({ notifSaidaPendente: false, notifConfig: false, notifSujo: false, compartilharFeito: 'Preferências de notificação salvas' }),
      notifSujo: !!s.notifSujo,
      perfilTabStyles, setPerfilTab, perfilTabDados: s.perfilTab === 'dados', perfilTabSeg: s.perfilTab === 'seguranca', perfilTabGrupo: s.perfilTab === 'grupo',
      perfilMostrarGrupo: s.perfilTab === 'grupo' && !!perfilGrupo,
      transferirGestor: s.transferirGestor, transfEtapa1: s.transfEtapa === 1, transfEtapa2: s.transfEtapa === 2,
      candidatosGestor, transfNome, transfPara: s.transfPara, transfPodeSeguir, transfBtnStyle,
      abrirTransferir: () => this.setState({ transferirGestor: true, transfEtapa: 1, transfPara: '' }),
      fecharTransferir: () => this.setState({ transferirGestor: false }),
      setTransfPara: (e) => this.setState({ transfPara: e.target.value }),
      confirmarTransferir: () => { if (s.transfPara) this.setState({ transfEtapa: 2 }); },
      perfilAtual, perfilGrupo, perfilTemGrupo: !!perfilGrupo, perfilVigencias, perfilTemVigencias: perfilVigencias.length > 0,
      sessoes, idiomas, temaEscuro: s.temaEscuro, doisFatores: s.doisFatores,
      toggleTema: () => this.setState({ temaEscuro: !s.temaEscuro }),
      toggle2FA: () => this.setState({ doisFatores: !s.doisFatores }),
      rel: (() => {
        const d = s.relForm || {};
        const tipo = d.tipo || 'Operação de alarmes e atendimentos';
        const completo = (d.detalhe || 'Resumo') === 'Completo';
        const comparar = !!d.comparar;
        const semente = (tipo + (d.cliente || '') + (d.de || '') + (d.operador || '')).split('')
          .reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7);
        const rnd = (i, min, max) => min + ((semente * (i + 3) * 37) % (max - min + 1));
        const pct = (n) => Math.round(n) + '%';
        const seg = (n) => n + 's';
        const brl = (n) => 'R$ ' + Number(n).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');

        const reparte = (total, pesos) => {
          const soma = pesos.reduce((n, x) => n + x, 0) || 1;
          const bruto = pesos.map(w => Math.floor((total * w) / soma));
          let resto = total - bruto.reduce((n, x) => n + x, 0);
          for (let i = 0; resto > 0; i = (i + 1) % bruto.length, resto--) bruto[i] += 1;
          return bruto;
        };
        const pesosDe = (n, base) => Array.from({ length: n }, (_, i) => base + rnd(i + 40, 0, 26));

        const perfis = (() => {
          /* alarmes: o total manda, o resto é repartição dele */
          const totalAl = rnd(1, 180, 420);
          const catAl = ['SOS', 'Queda', 'Sem movimento', 'Bateria fraca', 'Check-in'];
          const partesAl = reparte(totalAl, [6, 5, 4, 9, 16]);
          const emergAl = partesAl[0] + partesAl[1];

          /* LIA */
          const totalLia = rnd(2, 200, 460);
          const catLia = ['Resolvido na LIA', 'Escalado', 'Descartado', 'Sem resposta', 'Reaberto'];
          const partesLia = reparte(totalLia, [46, 24, 16, 9, 5]);

          /* equipe */
          const nomesOp = this.operators.map(o => o.nome).slice(0, 4);
          const catEq = nomesOp.concat(['LIA']);
          const totalEq = rnd(3, 120, 300);
          const partesEq = reparte(totalEq, pesosDe(catEq.length, 8));

          /* frota */
          const totalFr = rnd(4, 160, 380);
          const catFr = ['EV07B', 'EV7BX', 'SPTX satelital', 'SPGN', 'BI bluetooth'];
          const partesFr = reparte(totalFr, [30, 24, 14, 10, 6]);
          const semUso = rnd(5, 2, 18), batCrit = rnd(6, 1, 12), sinal = rnd(7, 3, 22);

          /* bem-estar */
          const totalBe = rnd(8, 60, 180);
          const catBe = ['Atendida', 'Sem resposta', 'Reagendada', 'Recusada', 'Encaminhada'];
          const partesBe = reparte(totalBe, [62, 14, 12, 5, 7]);

          /* movimentações e laudos */
          const totalMv = rnd(9, 30, 90);
          const partesMv = reparte(totalMv, [11, 9]);
          const catMv = ['Funcionando', 'Para reparo', 'Irreparável', 'Sem laudo', 'Em trânsito'];
          const partesLaudo = reparte(partesMv[1], [10, 5, 2, 3, 4]);
          const mvIds = Array.from({ length: 6 }, (_, i) => 'MB-' + (912 - i));
          const mvDatas = Array.from({ length: 6 }, (_, i) => String(((i * 4) % 28) + 1).padStart(2, '0') + '/08/26');

          /* suporte */
          const totalSp = rnd(10, 30, 96);
          const catSp = ['Dispositivo', 'Acesso', 'Cobrança', 'Relatórios', 'Outros'];
          const partesSp = reparte(totalSp, [12, 7, 6, 4, 3]);
          const encerrados = Math.round(totalSp * 0.78);
          const spIds = Array.from({ length: 6 }, (_, i) => 'CH-' + String(412 - i).padStart(4, '0'));

          /* executivo */
          const usuariosCli = this.users.filter(u => u.ehMonitorado).map(u => u.nome);
          const totalEx = rnd(11, 40, 160);
          const catEx = ['Emergências', 'Bem-estar', 'Técnicos', 'Suporte', 'Movimentações'];
          const partesEx = reparte(totalEx, [5, 18, 12, 6, 3]);
          const faturado = rnd(12, 900, 9000) + 0.5;

          const par = (nomes, valores) => nomes.map((n, i) => [n, valores[i]]);
          return {
            'Operação de alarmes e atendimentos': {
              kpis: [['Alarmes recebidos', totalAl, 'no recorte'],
                ['Emergências', emergAl, 'SOS e queda, dentro do total', 'critico'],
                ['Tempo até o 1º contato', seg(rnd(13, 18, 44)), 'média do período', 'bom'],
                ['Sem atendimento no prazo', rnd(14, 0, 4), 'acima do combinado', 'atencao']],
              categorias: par(catAl, partesAl), total: totalAl,
              colunas: ['Dia', 'Alarmes', 'Emergências', 'Resolvidos pela LIA', 'Tempo médio'],
              formatos: ['dia', 'int', 'int', 'int', 'tempo'],
            },
            'Desempenho da LIA': {
              kpis: [['Resolvidos sem humano', pct((partesLia[0] / totalLia) * 100), 'do total triado', 'bom'],
                ['Triados no período', totalLia, 'alarmes que passaram pela LIA'],
                ['Escalados para humano', partesLia[1], 'seguiram para a fila', 'atencao'],
                ['Triagem média', seg(rnd(15, 38, 72)), 'da chegada ao encaminhamento']],
              categorias: par(catLia, partesLia), total: totalLia,
              colunas: ['Dia', 'Triados', 'Resolvidos', 'Escalados', 'Triagem média'],
              formatos: ['dia', 'int', 'int', 'int', 'tempo'],
            },
            'Desempenho da equipe de monitoramento': {
              kpis: [['Atendimentos', totalEq, 'no recorte'],
                ['Tempo médio de resposta', seg(rnd(16, 12, 30)), 'até assumir o caso', 'bom'],
                ['Média por operador', Math.round(totalEq / catEq.length), 'no período'],
                ['Fora do prazo', rnd(17, 0, 6), 'estouraram o combinado', 'atencao']],
              categorias: par(catEq, partesEq), total: totalEq,
              colunas: ['Operador', 'Atendimentos', 'Tempo médio', 'Mobilizações', 'Fora do prazo'],
              chaves: catEq,
              formatos: ['texto', 'int', 'tempo', 'int', 'int'],
            },
            'Saúde da frota de dispositivos': {
              kpis: [['Dispositivos ativos', totalFr, 'em uso no recorte'],
                ['Sem uso há 5+ dias', semUso, 'ociosos no cliente', 'atencao'],
                ['Bateria crítica', batCrit, 'abaixo de 15%', 'critico'],
                ['Sinal fraco', sinal, 'CSQ abaixo de 10', 'atencao']],
              categorias: par(catFr, partesFr), total: totalFr,
              colunas: ['Modelo', 'Em uso', 'Sem uso', 'Bateria crítica', 'Sinal médio'],
              chaves: catFr,
              formatos: ['texto', 'int', 'int', 'int', 'int'],
            },
            'Bem-estar e adesão do usuário': {
              kpis: [['Chamadas realizadas', totalBe, 'no recorte'],
                ['Atendidas', pct((partesBe[0] / totalBe) * 100), 'na primeira tentativa', 'bom'],
                ['Sem resposta', partesBe[1], 'passaram para operador', 'atencao'],
                ['Adesão ao dispositivo', pct(rnd(18, 58, 94)), 'usado ao menos 1x/dia']],
              categorias: par(catBe, partesBe), total: totalBe,
              colunas: ['Usuário', 'Chamadas', 'Atendidas', 'Sem resposta', 'Última conversa'],
              chaves: usuariosCli.slice(0, 6),
              formatos: ['texto', 'int', 'int', 'int', 'data'],
            },
            'Movimentações e laudos': {
              kpis: [['Movimentações', totalMv, 'no recorte'],
                ['Mobilizações', partesMv[0], 'saídas para o cliente'],
                ['Desmobilizações', partesMv[1], 'retornos para a LifeLink'],
                ['A indenizar', partesLaudo[2], 'laudo aponta dano irreparável', 'critico']],
              categorias: par(catMv, partesLaudo), total: partesMv[1],
              colunas: ['Movimentação', 'Dispositivo', 'Cliente', 'Resultado do laudo', 'Data'],
              chaves: mvIds,
              formatos: ['texto', 'dispositivo', 'cliente', 'laudo', 'dataFixa'],
              datas: mvDatas,
            },
            'Suporte e chamados': {
              kpis: [['Chamados abertos', totalSp, 'no recorte'],
                ['Encerrados', encerrados, 'no mesmo período', 'bom'],
                ['Em aberto', totalSp - encerrados, 'seguem na fila', 'atencao'],
                ['Tempo médio de solução', rnd(19, 4, 40) + 'h', 'da abertura ao fecho']],
              categorias: par(catSp, partesSp), total: totalSp,
              colunas: ['Chamado', 'Assunto', 'Cliente', 'Responsável', 'Solução'],
              chaves: spIds,
              formatos: ['texto', 'assunto', 'cliente', 'operador', 'tempoHoras'],
            },
            'Relatório executivo do cliente': {
              kpis: [['Usuários monitorados', Math.max(1, usuariosCli.length), 'no contrato'],
                ['Eventos no período', totalEx, 'alarmes, chamadas e chamados'],
                ['Emergências atendidas', partesEx[0], 'todas com desfecho registrado', 'critico'],
                ['Faturado', brl(faturado), 'medição do período']],
              categorias: par(catEx, partesEx), total: totalEx,
              colunas: ['Usuário', 'Dispositivo', 'Alarmes', 'Atendimentos', 'Adesão'],
              chaves: usuariosCli.slice(0, 6),
              formatos: ['texto', 'dispositivo', 'int', 'int', 'pct'],
            },
          };
        })();
        const p = perfis[tipo] || perfis['Operação de alarmes e atendimentos'];
        const tomCor = { bom: '#0AA83B', atencao: '#B15E00', critico: '#D6431B' };

        const pesosDias = Array.from({ length: 14 }, (_, i) => 6 + rnd(i + 60, 0, 22));
        const valoresDias = reparte(p.total || 100, pesosDias);
        const dias = valoresDias.map((v, i) => ({ v, rotulo: String(((i + 3) % 28) + 1).padStart(2, '0') }));
        const maxDia = Math.max(...dias.map(x => x.v));
        const maxCat = Math.max(...p.categorias.map(c => c[1]));
        const faixasBase = [['até 10s', rnd(20, 18, 42)], ['10 a 20s', rnd(21, 20, 38)],
          ['20 a 40s', rnd(22, 10, 28)], ['40 a 60s', rnd(23, 4, 16)], ['acima de 60s', rnd(24, 1, 9)]];
        const somaFaixas = faixasBase.reduce((n, x) => n + x[1], 0);

        const selecionadas = d.secoes || ['KPIs', 'Volume por dia', 'Por categoria', 'Tempo de resposta', 'Tabela de apoio'];
        const listaSecoes = ['KPIs', 'Volume por dia', 'Por categoria', 'Tempo de resposta', 'Tabela de apoio', 'Observações da equipe'];

        const rotulo = (base, extra) => extra ? base + ' · ' + extra : base;
        const periodoTexto = (d.de && d.ate)
          ? d.de.split('-').reverse().join('/') + ' a ' + d.ate.split('-').reverse().join('/')
          : 'últimos 14 dias';

        const norm = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
        const picks = s.relPick || {};
        const buscas = s.relBusca || {};
        const fontes = {
          cliente: this.groups.map(g => ({ valor: g.nome, detalhe: g.membros + ' usuários' })),
          usuario: this.todosUsuarios().map(u => ({ valor: u.nome, detalhe: u.grupo })),
          operador: this.operators.map(o => ({ valor: o.nome, detalhe: o.plantao })),
          dispositivo: (this.devices || []).map(dv => ({ valor: dv.id, detalhe: dv.modelo + ' · ' + (dv.usuario === 'Disponível' ? 'sem usuário' : dv.usuario) })),
        };
        const rotulos = { cliente: 'CLIENTE', usuario: 'USUÁRIO', operador: 'OPERADOR', dispositivo: 'DISPOSITIVO' };
        const vazioLabel = { cliente: 'todos os clientes', usuario: 'todos os usuários',
          operador: 'toda a equipe', dispositivo: 'todos os dispositivos' };
        const buscaPh = { cliente: 'buscar cliente', usuario: 'buscar usuário',
          operador: 'buscar operador', dispositivo: 'buscar por serial, modelo ou usuário' };
        const campos = ['cliente', 'usuario', 'operador', 'dispositivo'].map(k => {
          const sel = picks[k] || [];
          const q = norm(buscas[k] || '');
          const lista = fontes[k].filter(o => !q || norm(o.valor).includes(q) || norm(o.detalhe).includes(q));
          const aberto = s.relCampoAberto === k;
          return {
            chave: 'relCampo-' + k, rotulo: rotulos[k], busca: buscas[k] || '', buscaPlaceholder: buscaPh[k],
            aberto, vazio: lista.length === 0,
            resumo: sel.length === 0 ? vazioLabel[k] : sel.length === 1 ? sel[0] : sel.length + ' selecionados',
            contagemLabel: sel.length === 0 ? 'nenhum selecionado'
              : sel.length + (sel.length === 1 ? ' selecionado' : ' selecionados'),
            botaoStyle: { display: 'flex', alignItems: 'center', gap: 8, border: '1px solid ' + (sel.length ? '#6F61D3' : '#E7E8F0'),
              borderRadius: 8, padding: '9px 11px', fontSize: 12.5, cursor: 'pointer', background: '#fff',
              boxSizing: 'border-box', width: '100%', color: sel.length ? '#24262B' : '#9FA1AC' },
            toggle: (e) => { if (e && e.stopPropagation) e.stopPropagation();
              this.setState({ relCampoAberto: aberto ? null : k, periodoAberto: null }); },
            fechar: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ relCampoAberto: null }); },
            setBusca: (e) => this.setState({ relBusca: { ...buscas, [k]: e.target.value } }),
            limpar: (e) => { if (e && e.stopPropagation) e.stopPropagation();
              this.setState({ relPick: { ...picks, [k]: [] }, reportGerado: false }); },
            opcoes: lista.map(o => {
              const marcado = sel.includes(o.valor);
              return { label: o.valor, detalhe: o.detalhe,
                boxStyle: { width: 16, height: 16, borderRadius: 4, flex: 'none', display: 'flex',
                  alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700,
                  border: '1.5px solid ' + (marcado ? '#6F61D3' : '#D7D9E3'),
                  background: marcado ? '#6F61D3' : '#fff', color: marcado ? '#fff' : 'transparent' },
                toggleFn: (e) => { if (e && e.stopPropagation) e.stopPropagation();
                  const prox = marcado ? sel.filter(x => x !== o.valor) : sel.concat(o.valor);
                  this.setState({ relPick: { ...picks, [k]: prox }, reportGerado: false }); } };
            }),
          };
        });
        return {
          campos,
          tipos: Object.keys(perfis),
          clientes: this.groups.map(g => g.nome),
          usuarios: this.todosUsuarios().map(u => u.nome),
          operadores: this.operators.map(o => o.nome),
          modelos: ['EV04', 'EV07B', 'EV7BX', 'SPTXN', 'GENX'],
          tipo, cliente: d.cliente || '', usuario: d.usuario || '', operador: d.operador || '',
          modelo: d.modelo || '', de: d.de || '', ate: d.ate || '', frase: d.frase || '',
          setFrase: (e) => {
            const t = norm(e.target.value);
            const acha = (k) => fontes[k].filter(o => o.valor && t.includes(norm(o.valor))).map(o => o.valor);
            const porModelo = (this.devices || []).filter(dv => t.includes(norm(dv.modelo))).map(dv => dv.id);
            const disp = acha('dispositivo');
            this.setState({ relForm: { ...d, frase: e.target.value }, reportGerado: false,
              relPick: { cliente: acha('cliente'), usuario: acha('usuario'), operador: acha('operador'),
                dispositivo: disp.length ? disp : porModelo } }); },
          setTipo: (e) => this.setState({ relForm: { ...d, tipo: e.target.value } }),
          setCliente: (e) => this.setState({ relForm: { ...d, cliente: e.target.value } }),
          setUsuario: (e) => this.setState({ relForm: { ...d, usuario: e.target.value } }),
          setOperador: (e) => this.setState({ relForm: { ...d, operador: e.target.value } }),
          setModelo: (e) => this.setState({ relForm: { ...d, modelo: e.target.value } }),
          setDe: (e) => this.setState({ relForm: { ...d, de: e.target.value } }),
          setAte: (e) => this.setState({ relForm: { ...d, ate: e.target.value } }),
          setFormato: (e) => this.setState({ relForm: { ...d, formato: e.target.value } }),
          setResumo: () => this.setState({ relForm: { ...d, detalhe: 'Resumo' } }),
          setCompleto: () => this.setState({ relForm: { ...d, detalhe: 'Completo' } }),
          limpar: () => this.setState({ relForm: {}, relGerado: null, relCampoAberto: null,
            relPick: { cliente: [], usuario: [], operador: [], dispositivo: [] }, relBusca: {} }),
          gerar: () => this.setState({ relGerado: tipo }),
          fechar: () => this.setState({ relGerado: null }),
          estiloResumo: { padding: '6px 16px', borderRadius: 7, fontSize: 12, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap',
            background: completo ? 'transparent' : '#fff', color: completo ? '#6B6E79' : '#5949C2',
            boxShadow: completo ? 'none' : '0 1px 3px rgba(36,30,61,.16)' },
          estiloCompleto: { padding: '6px 16px', borderRadius: 7, fontSize: 12, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap',
            background: completo ? '#fff' : 'transparent', color: completo ? '#5949C2' : '#6B6E79',
            boxShadow: completo ? '0 1px 3px rgba(36,30,61,.16)' : 'none' },
          estiloComparar: { width: 38, height: 22, flex: 'none', borderRadius: 11, background: comparar ? '#6F61D3' : '#DFE0EA',
            padding: 3, display: 'flex', justifyContent: comparar ? 'flex-end' : 'flex-start' },
          secoes: listaSecoes.map((nome) => {
            const on = selecionadas.includes(nome);
            return { nome,
              style: { padding: '6px 13px', borderRadius: 20, fontSize: 11.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap',
                background: on ? '#F0EDFB' : '#F3F4F9', color: on ? '#5949C2' : '#6B6E79',
                boxShadow: on ? 'inset 0 0 0 1px #D7D0F4' : 'none' },
              toggle: () => this.setState({ relForm: { ...d,
                secoes: on ? selecionadas.filter(x => x !== nome) : selecionadas.concat(nome) } }) };
          }),
          vazio: !s.relGerado,
          gerado: !!s.relGerado,
          completo,
          comparar,
          titulo: s.relGerado || tipo,
          subtitulo: rotulo(periodoTexto, [d.cliente, d.usuario, d.operador, d.modelo].filter(Boolean).join(' · ')),
          kpis: p.kpis.map(([r, v, det, tom]) => ({ rotulo: r, valor: String(v), detalhe: det,
            valorStyle: { font: "800 23px 'Vin Mono',monospace", lineHeight: 1, color: tomCor[tom] || '#241E3D' } })),
          temLinha: selecionadas.includes('Volume por dia'),
          dias: dias.map((x) => ({ valor: String(x.v), rotulo: x.rotulo, dica: 'dia ' + x.rotulo + ': ' + x.v,
            barraStyle: { width: '100%', height: Math.max(4, Math.round((x.v / maxDia) * 92)) + 'px',
              background: x.v === maxDia ? '#6F61D3' : '#C9C2EE', borderRadius: '3px 3px 0 0' } })),
          categorias: p.categorias.map(([nome, v]) => ({ nome, valor: String(v),
            barraStyle: { height: '100%', width: Math.max(3, Math.round((v / maxCat) * 100)) + '%',
              background: v === maxCat ? '#6F61D3' : '#C9C2EE', borderRadius: 4 } })),
          faixas: faixasBase.map(([nome, v]) => {
            const proporcao = Math.round((v / somaFaixas) * 100);
            return { nome, pct: String(proporcao),
              barraStyle: { height: '100%', width: Math.max(3, proporcao) + '%',
                background: /acima|40 a 60/.test(nome) ? '#F0B429' : '#7FD39B', borderRadius: 4 } };
          }),
          comparacao: p.kpis.map(([r, v, det, tom], i) => {
            const texto = String(v);
            const numero = Number(texto.replace(/[^\d]/g, '')) || 0;
            const delta = rnd(i + 30, 0, 44) - 22;
            const anterior = Math.max(0, Math.round(numero / (1 + delta / 100)));
            const formata = (n) => texto.replace(/[\d.,]+/, String(n));
            const menorEhMelhor = tom === 'critico' || tom === 'atencao'
              || /tempo|falso|fora do prazo|sem /i.test(r);
            const piorou = menorEhMelhor ? delta > 0 : delta < 0;
            const semMudanca = delta === 0 || anterior === numero;
            return { nome: r, antes: anterior ? formata(anterior) : '—', agora: texto,
              variacao: semMudanca ? 'estável' : (delta > 0 ? '+' : '') + delta + '%',
              varStyle: { font: "700 11.5px 'Vin Mono',monospace", textAlign: 'right',
                color: semMudanca ? '#9FA1AC' : piorou ? '#D6431B' : '#0AA83B' } };
          }),
          colunas: p.colunas.map((nome, i) => ({ nome,
            style: { textAlign: i === 0 ? 'left' : 'right', padding: '10px 12px', fontSize: 10.5,
              color: '#6B6E79', fontWeight: 700, letterSpacing: '.04em', whiteSpace: 'nowrap' } })),
          linhas: (() => {
            const clientesNomes = this.groups.map(g => g.nome);
            const opsNomes = this.operators.map(o => o.nome);
            const disp = ['EV07B0091', 'EV7BX0069', 'SPTXB0044', 'SPGN40145', 'EV040099', 'EV07B0078'];
            const assuntos = ['Aparelho não liga', 'Acesso ao painel', 'Dúvida na fatura', 'Relatório divergente', 'Troca de titular', 'Sinal instável'];
            const laudoRes = ['Funcionando', 'Para reparo', 'Irreparável', 'Sem laudo', 'Funcionando', 'Para reparo'];
            const chaves = p.chaves || dias.map(x => 'dia ' + x.rotulo);
            const fmts = p.formatos || p.colunas.map((c, i) => (i === 0 ? 'texto' : 'int'));
            const linhasTotais = p.colunas.map((c, ci) => reparte(p.total || 60, Array.from({ length: 6 }, (_, li) => 4 + rnd(li * 7 + ci, 0, 16))));
            return Array.from({ length: 6 }, (_, li) => ({
              celulas: p.colunas.map((nome, ci) => {
                const fmt = fmts[ci] || 'int';
                const n = linhasTotais[ci][li];
                let valor;
                if (fmt === 'dia') valor = 'dia ' + dias[li].rotulo;
                else if (fmt === 'texto') valor = chaves[li % chaves.length];
                else if (fmt === 'dispositivo') valor = disp[li % disp.length];
                else if (fmt === 'cliente') valor = clientesNomes[li % clientesNomes.length];
                else if (fmt === 'operador') valor = opsNomes[li % opsNomes.length];
                else if (fmt === 'assunto') valor = assuntos[li % assuntos.length];
                else if (fmt === 'laudo') valor = laudoRes[li % laudoRes.length];
                else if (fmt === 'dataFixa') valor = (p.datas || [])[li] || '—';
                else if (fmt === 'data') valor = String((li * 4 % 28) + 1).padStart(2, '0') + '/08/26';
                else if (fmt === 'tempo') valor = (12 + (n % 40)) + 's';
                else if (fmt === 'tempoHoras') valor = (2 + (n % 46)) + 'h';
                else if (fmt === 'pct') valor = (54 + (n % 46)) + '%';
                else valor = String(n);
                const numerico = !['texto', 'dia', 'dispositivo', 'cliente', 'operador', 'assunto', 'laudo'].includes(fmt);
                return { valor,
                  style: { textAlign: ci === 0 ? 'left' : 'right', padding: '0 12px', verticalAlign: 'middle',
                    font: numerico ? "600 12.5px 'Vin Mono',monospace" : "600 12.5px 'Glu',system-ui,sans-serif",
                    color: ci === 0 ? '#241E3D' : '#4B4D57', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } };
              }),
            }));
          })(),
          rodape: 'Relatório gerado a partir dos registros da plataforma em ' + periodoTexto
            + '. Dados de localização e áudio seguem a política de retenção do contrato e não são exportados neste formato.',
          compartilhar: () => this.setState({ compartilhar: { titulo: s.relGerado || tipo, arquivo: 'relatorio.pdf',
            resumo: periodoTexto + (d.cliente ? ' · ' + d.cliente : ''), emailPara: '',
            texto: (s.relGerado || tipo) + ' — ' + periodoTexto + '.' }, compartilharFeito: null }),
          baixarPdf: () => this.setState({ compartilharFeito: 'PDF de ' + (s.relGerado || tipo) + ' preparado para download.' }),
          baixarCsv: () => this.setState({ compartilharFeito: 'CSV com os dados de ' + (s.relGerado || tipo) + ' preparado para download.' }),
          salvarModelo: () => this.setState({ compartilharFeito: 'Recorte salvo como modelo. Aparece no topo do seletor de tipo.' }),
          agendar: () => this.setState({ compartilharFeito: 'Envio recorrente agendado: todo dia 1 às 06:00' + (d.cliente ? ' para ' + d.cliente : '') + '.' }),
        };
      })(),
      relTabStyles, setRelTab, relTabCatalogo: s.relTab === 'relatorios', relTabMedicao: s.relTab === 'medicao',
      relTabLaudos: s.relTab === 'laudos',
      relTabCatDisp: false,
      medicaoLinhas, medTotal, medUsados, medSemUso, medPct, medExpor, medicoesGeradas,
      ...(() => {
        const brlm = (n) => 'R$ ' + Number(n || 0).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
        const medSituacoes = { 0: 'Aprovada', 1: 'Enviada', 2: 'Em análise', 3: 'Questionada', 4: 'Reprovada' };
        const medSitPal = { 'Aprovada': { bg: '#E8FBEA', fg: '#0AA83B' }, 'Enviada': { bg: '#EAF3FE', fg: '#1D6FB8' },
          'Em análise': { bg: '#FFF3D6', fg: '#B15E00' }, 'Questionada': { bg: '#FEF0E5', fg: '#C24A13' },
          'Reprovada': { bg: '#FDE9E4', fg: '#D6431B' } };
        const lista = medTodas.map((m, mi) => ({
          ...m,
          usoLabel: m.usados + ' de ' + m.disponibilizados,
          qtdUsuarios: String(m.usados),
          qtdDispositivos: String(m.disponibilizados),
          usoPct: Math.round((m.usados / Math.max(1, m.disponibilizados)) * 100) + '%',
          usoBarraStyle: { height: 6, borderRadius: 3, background: '#EFF0F6', overflow: 'hidden', marginTop: 5 },
          usoPreenchidoStyle: { height: '100%', width: Math.round((m.usados / Math.max(1, m.disponibilizados)) * 100) + '%',
            background: m.usados >= m.disponibilizados ? '#0AA83B' : '#6F61D3' },
          situacao: m.situacao || medSituacoes[mi % 5],
          situacaoStyle: (() => { const pal = medSitPal[m.situacao || medSituacoes[mi % 5]] || medSitPal['Enviada'];
            return { background: pal.bg, color: pal.fg, fontSize: 11, fontWeight: 700, padding: '0', borderRadius: 20,
              width: 118, display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', lineHeight: '21px',
              boxSizing: 'border-box', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' }; })(),
          responsavelMed: m.envio === 'Automático' ? 'LIA' : 'Camila Duarte',
          data: String(m.geradaEm || '').split(' ')[0],
          hora: String(m.geradaEm || '').split(' ')[1] || '—',
          menuOpen: s.openMedMenu === m.id,
          toggleMenu: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ openMedMenu: s.openMedMenu === m.id ? null : m.id }); },
          abrirCliente: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.navPara('clienteFicha', { fichaGrupo: m.cliente, openMedMenu: null }); },
          valorLabel: brlm(m.valor),
          envioStyle: { background: m.envio === 'Automático' ? '#F2F0FC' : '#EFF0F4',
            color: m.envio === 'Automático' ? '#5949C2' : '#6B6E79',
            fontSize: 11, fontWeight: 700, padding: '0', lineHeight: '21px', borderRadius: 6, width: 110, boxSizing: 'border-box',
            display: 'inline-block', textAlign: 'center', whiteSpace: 'nowrap', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
          selected: !!(s.selectedMedicoes || {})[m.id],
          toggleSelect: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ selectedMedicoes: { ...(s.selectedMedicoes || {}), [m.id]: !(s.selectedMedicoes || {})[m.id] } }); },
          abrir: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ medicaoAberta: m.id, openMedMenu: null }); },
          selected: !!(s.selectedMedicoes || {})[m.id],
        toggleSelect: (e) => { if (e && e.stopPropagation) e.stopPropagation();
          this.setState({ selectedMedicoes: { ...(s.selectedMedicoes || {}), [m.id]: !(s.selectedMedicoes || {})[m.id] } }); },
        expandida: s.expMedicao === m.id,
          toggleExpand: (e) => { if (e && e.stopPropagation) e.stopPropagation();
            this.setState({ expMedicao: s.expMedicao === m.id ? null : m.id, openMedMenu: null }); },
          cliente: m.cliente,
        }))
          .filter(m => (this._noPeriodo ? this._noPeriodo('medicao', String(m.geradaEm || '').slice(0, 8)) : true))
          .filter(m => searchMatch(s.search.medicao, [m.id, m.cliente, m.periodo, m.geradaEm, m.envio, m.usoLabel, m.valorLabel, m.situacao, m.responsavelMed]));
        return {
          medNaLista: !s.medicaoAberta,
          medBarra: s.relTab === 'medicao' && !s.medicaoAberta,
          medKpis: lista,
          medAberta: !!s.medicaoAberta,
          medAbertaId: s.medicaoAberta || '',
          fecharMedicao: () => this.setState({ medicaoAberta: null }),
          medVazio: lista.length === 0,
          medPage: this.paginate('medicao', applySort('medicao', lista), 8),
          sortMD: makeSorters('medicao', { id: { width: '11%' }, qtdDispositivos: { width: '14%' }, qtdUsuarios: { width: '13%' }, cliente: { width: '15%' }, envio: { width: '12%' }, data: { width: '12%' }, situacao: { width: '14%' }, periodo: {}, usoLabel: {}, valorLabel: {} }),
          setSearchMedicao: (e) => this.setState({ search: { ...s.search, medicao: e.target.value }, page: { ...s.page, medicao: 1 } }),
          compartilharMedicoes: () => this.setState({ compartilhar: { titulo: 'Medições', arquivo: 'medicoes.csv',
            resumo: lista.length + ' medição(ões)' + (s.search.medicao ? ' · filtro "' + s.search.medicao + '"' : ' · sem filtro'),
            emailPara: '', texto: 'Medições — ' + lista.length + ' registro(s).' }, compartilharFeito: null }),
          medEmLista: (s.vistaMedicao || 'lista') === 'lista',
          medEmBlocos: (s.vistaMedicao || 'lista') === 'blocos',
          setVistaMedicao: { lista: () => this.setState({ vistaMedicao: 'lista' }), blocos: () => this.setState({ vistaMedicao: 'blocos' }) },
          vistaMedicaoStyles: (() => {
            const base = { width: 30, height: 26, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flex: 'none' };
            const on = { background: '#fff', color: '#5949C2', boxShadow: '0 1px 3px rgba(36,30,61,.14)' };
            const off = { background: 'transparent', color: '#9FA1AC' };
            const emLista = (s.vistaMedicao || 'lista') === 'lista';
            return { lista: { ...base, ...(emLista ? on : off) }, blocos: { ...base, ...(emLista ? off : on) } };
          })(),
          medNovaAberta: !!s.medNova,
          medNova: s.medNova || { cliente: '', de: '', ate: '', envio: 'Automático', destinatario: '', dia: '21', hora: '06:00', incluirSemUso: true },
          medNovaClientes: clientesMed,
          medNovaValida: !!(s.medNova && s.medNova.cliente),
          medNovaSalvarStyle: (s.medNova && s.medNova.cliente)
            ? { background: '#6F61D3', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 16px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }
            : { background: '#F1F1F5', color: '#B3B5C0', border: 'none', borderRadius: 8, padding: '9px 16px', fontSize: 12.5, fontWeight: 700, cursor: 'default', whiteSpace: 'nowrap' },
          medNovaAuto: (s.medNova || {}).envio !== 'Manual',
          abrirNovaMedicao: () => this.setState({ medNova: { cliente: '', de: '', ate: '', envio: 'Automático', destinatario: '', dia: '21', hora: '06:00', incluirSemUso: true } }),
          fecharNovaMedicao: () => this.setState({ medNova: null }),
          setMedNovaCliente: (e) => this.setState({ medNova: { ...(s.medNova || {}), cliente: e.target.value } }),
          setMedNovaDe: (e) => this.setState({ medNova: { ...(s.medNova || {}), de: e.target.value } }),
          setMedNovaAte: (e) => this.setState({ medNova: { ...(s.medNova || {}), ate: e.target.value } }),
          setMedNovaEnvio: (e) => this.setState({ medNova: { ...(s.medNova || {}), envio: e.target.value } }),
          setMedNovaDestinatario: (e) => this.setState({ medNova: { ...(s.medNova || {}), destinatario: e.target.value } }),
          setMedNovaDia: (e) => this.setState({ medNova: { ...(s.medNova || {}), dia: e.target.value } }),
          setMedNovaHora: (e) => this.setState({ medNova: { ...(s.medNova || {}), hora: e.target.value } }),
          toggleMedNovaSemUso: () => this.setState({ medNova: { ...(s.medNova || {}), incluirSemUso: !(s.medNova || {}).incluirSemUso } }),
          medNovaSemUsoStyle: (() => {
            const on = !!(s.medNova || {}).incluirSemUso;
            return { width: 38, height: 22, flex: 'none', borderRadius: 11, background: on ? '#6F61D3' : '#DFE0EA', padding: 3, display: 'flex', justifyContent: on ? 'flex-end' : 'flex-start', cursor: 'pointer' };
          })(),
          salvarNovaMedicao: () => {
            const n = s.medNova; if (!n || !n.cliente) return;
            const fmt = (iso) => { const p = String(iso || '').split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0].slice(2) : ''; };
            const agora = new Date();
            const pad = (x) => String(x).padStart(2, '0');
            const id = 'MD-' + (2700 + (s.medicoesNovas || []).length);
            const disp = Math.max(1, (this.devices.filter(d => d.grupo === n.cliente).length || 4));
            const usa = Math.max(1, disp - 1);
            this.setState({
              medNova: null,
              medicoesNovas: [{
                id, cliente: n.cliente,
                periodo: (fmt(n.de) || '21/08/26') + ' a ' + (fmt(n.ate) || '20/09/26'),
                geradaEm: pad(agora.getDate()) + '/' + pad(agora.getMonth() + 1) + '/' + String(agora.getFullYear()).slice(2) + ' ' + pad(agora.getHours()) + ':' + pad(agora.getMinutes()),
                disponibilizados: disp, usados: usa,
                valor: usa * (this.clienteValores[n.cliente] || 68.5),
                envio: n.envio, destinatario: n.destinatario || '—',
              }].concat(s.medicoesNovas || []),
              page: { ...s.page, medicao: 1 },
              sort: { ...s.sort, medicao: { key: null, dir: 'asc' } },
              compartilharFeito: 'Medição ' + id + ' criada para ' + n.cliente + ' · envio ' + (n.envio === 'Manual' ? 'manual' : 'automático no dia ' + n.dia + ' às ' + n.hora) + '.',
            });
          },
        };
      })(),
      medSemUso90, medFaixas, medValorOcioso: brl(medValorOcioso), medValorIndenizacao: brl(medValorIndenizacao),
      medViewStyles, setMedView, medViewAtual: s.medicaoView === 'atual', medViewHistorico: s.medicaoView === 'historico', medViewEnvio: s.medicaoView === 'envio',
      medGrupo: grupoMed.nome, medContrato: grupoMed.contrato, medGestor: grupoMed.gestor,
      medPeriodo: (() => {
        const alvo = medTodas.find(m => m.id === s.medicaoAberta);
        return alvo ? String(alvo.periodo || '').replace(/(\d{2})\/(\d{2})\/(\d{2})/g, '$1/$2/20$3') : '21/07/2026 a 20/08/2026';
      })(),
      formatoStyle: { ...this.tabBase, minWidth: 76, padding: '8px 12px', cursor: 'pointer' },
      formatoAtivoStyle: { ...this.tabBase, ...this.tabActive, minWidth: 76, padding: '8px 12px', cursor: 'pointer' },
      closeReport: () => this.setState({ reportAberto: null, reportGerado: false }), pois, ticketDraftFor: s.ticketDraftFor,
      casoHistorico, casoEncerrado, casoId,
      vozEmCurso: (s.vozAtiva || {})[casoId] === true,
      vozTitulo: 'Áudio com o dispositivo',
      vozSub: (s.vozAtiva || {})[casoId]
        ? ((s.vozMudoOn || {})[casoId] ? 'Canal aberto · microfone mudo' : 'Canal aberto · fale com o usuário')
        : String((this.casoDemo.dispositivo && this.casoDemo.dispositivo.id) || this.casoDemo.dispositivo || '') + ' · viva-voz bidirecional',
      vozCard: { border: '1px solid ' + ((s.vozAtiva || {})[casoId] ? '#BFEBC8' : '#E7E8F0'),
        background: (s.vozAtiva || {})[casoId] ? '#F2FCF4' : '#FAFAFB', borderRadius: 10, padding: '10px 11px', marginTop: 2 },
      vozIconStyle: { width: 30, height: 30, borderRadius: 8, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: (s.vozAtiva || {})[casoId] ? '#DFF6E4' : '#F1F1F5', color: (s.vozAtiva || {})[casoId] ? '#0AA83B' : '#6B6E79' },
      vozBtnLabel: (s.vozAtiva || {})[casoId] ? 'Encerrar áudio' : 'Abrir canal de voz',
      vozBtnStyle: { background: (s.vozAtiva || {})[casoId] ? '#D6431B' : '#39B54A', color: '#fff', border: 'none',
        borderRadius: 8, padding: '8px 12px', fontSize: 11.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap', flex: 1 },
      vozBtnTopoStyle: { background: (s.vozAtiva || {})[casoId] ? '#D6431B' : '#39B54A', color: '#fff', border: 'none',
        borderRadius: 8, padding: '10px 14px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer',
        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', flex: 1, minWidth: 0, textAlign: 'center' },
      vozMudoLabel: (s.vozMudoOn || {})[casoId] ? 'Reativar mic' : 'Mudo',
      vozAcaoFn: () => {
        const on = (s.vozAtiva || {})[casoId] === true;
        this.setState({ vozAtiva: { ...(s.vozAtiva || {}), [casoId]: !on },
          vozMudoOn: { ...(s.vozMudoOn || {}), [casoId]: false },
          compartilharFeito: on ? 'Canal de voz encerrado · gravação anexada ao caso' : 'Canal de voz aberto com o dispositivo · chamada gravada' });
      },
      vozMudo: () => this.setState({ vozMudoOn: { ...(s.vozMudoOn || {}), [casoId]: !(s.vozMudoOn || {})[casoId] } }),
      numerosVisiveis: !!(s.revelados || {})[casoId],
      revelarNumeros: () => this.setState({
        revelados: { ...(s.revelados || {}), [casoId]: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) },
        compartilharFeito: 'Números revelados · supervisão notificada e registro na auditoria' }),
      ocultarNumeros: () => { const r = { ...(s.revelados || {}) }; delete r[casoId]; this.setState({ revelados: r }); },
      revelaHora: (s.revelados || {})[casoId],
      revelaJustificativa: s.revelaJustificativa || '',
      setRevelaJustificativa: (e) => this.setState({ revelaJustificativa: e.target.value }),
      exigeJustificativa: !!(s.revelados || {})[casoId] && !(s.justificados || {})[casoId],
      podeEncerrarAqui: !casoEncerrado && !!(this.state.role === 'admin' || this.state.role === 'operador' || this.state.role === 'suporte'),
      encerrarBloqueado: !!(s.revelados || {})[casoId] && !(s.justificados || {})[casoId],
      encerrarCaso: () => {
        if ((s.revelados || {})[casoId] && !(s.justificados || {})[casoId]) return this.setState({ pedirJustificativa: true });
        this.setState({ fecharAtendimento: true, fechDesfecho: '', fechSeguranca: false, fechAcompanhado: '' });
      },
      /* cronômetro desde o alarme no dispositivo */
      crono: (() => {
        const base = (this.caseTimers || {})[casoId] || Date.now();
        if (!this.caseTimers) this.caseTimers = {};
        if (!this.caseTimers[casoId]) this.caseTimers[casoId] = base;
        const seg = Math.max(0, Math.floor((Date.now() - this.caseTimers[casoId]) / 1000));
        const mm = String(Math.floor(seg / 60)).padStart(2, '0');
        const ss = String(seg % 60).padStart(2, '0');
        const critico = seg >= 180;
        return { label: mm + ':' + ss, seg,
          sub: 'Tempo desde a entrada do alarme' + (critico ? ' · passou de 3 min' : seg >= 60 ? ' · passou de 1 min' : ''),
          style: { font: "700 19px 'Vin Mono',monospace", color: critico ? '#D6431B' : seg >= 60 ? '#B15E00' : '#24262B', lineHeight: 1 },
          boxStyle: { background: critico ? '#FEECEA' : seg >= 60 ? '#FFF6E5' : '#F6F7FB',
            border: '1px solid ' + (critico ? '#F5C6BA' : seg >= 60 ? '#F0DEB4' : '#E7E8F0'),
            borderRadius: 10, padding: '0 13px', height: 38, display: 'flex', alignItems: 'center', flex: 'none' } };
      })(),
      /* situação do atendimento, editável só aqui */
      situacaoAtend: (() => {
        const atual = casoEncerrado ? 'Resolvido' : (s.atendSituacao || 'Em atendimento');
        const pal = { 'Na fila': { bg: '#FEECEA', fg: '#D6431B' }, 'Triagem LIA': { bg: '#F2F0FC', fg: '#5949C2' },
          'Em atendimento': { bg: '#FFF3D6', fg: '#B15E00' }, 'Resolvido': { bg: '#E8FBEA', fg: '#0AA83B' } };
        return { atual, aberto: s.atendSitAberto,
          style: { background: pal[atual].bg, color: pal[atual].fg, fontSize: 11, fontWeight: 700, padding: '0',
            borderRadius: 20, width: 118, boxSizing: 'border-box', display: 'inline-block', textAlign: 'center',
            whiteSpace: 'nowrap', lineHeight: '23px', cursor: 'default' },
          toggle: () => { if (s.caseStatus !== 'encerrado') this.setState({ atendSitAberto: !s.atendSitAberto }); },
          opcoes: ['Na fila', 'Triagem LIA', 'Em atendimento'].map(op => ({
            label: op, marcado: op === atual,
            style: { background: pal[op].bg, color: pal[op].fg, fontSize: 11, fontWeight: 700, padding: '0',
              borderRadius: 20, width: '100%', boxSizing: 'border-box', display: 'inline-block', textAlign: 'center',
              whiteSpace: 'nowrap', lineHeight: '23px' },
            escolher: () => this.setState({ atendSituacao: op, atendSitAberto: false }) })),
          notaRodape: 'Para resolver, use Encerrar atendimento — ele registra o desfecho.' };
      })(),
      /* recontato de 10 min: a LIA avisa, e o contador é o plano B */
      recontato: (() => {
        const mins = s.recontatoMin || 10;
        const ligado = !!s.recontatoEm;
        const total = mins * 60;
        const resta = ligado ? Math.max(0, total - Math.floor((Date.now() - s.recontatoEm) / 1000)) : total;
        const venceu = ligado && resta === 0;
        if (venceu && !this._bipou) { this._bipou = true; this.bipRecontato(); }
        if (!venceu) this._bipou = false;
        const mm = String(Math.floor(resta / 60)).padStart(2, '0');
        const ss = String(resta % 60).padStart(2, '0');
        const pal = venceu ? { bg: '#FEECEA', fg: '#D6431B', bd: '#F5C6BA' }
          : ligado ? { bg: '#FFF6E5', fg: '#B15E00', bd: '#F0DEB4' }
          : { bg: '#F3F4F9', fg: '#6B6E79', bd: '#E7E8F0' };
        return { ligado, venceu, label: mm + ':' + ss, minutos: mins,
          aberto: !!s.recontatoAberto,
          titulo: venceu ? 'Hora de ligar de novo' : ligado ? 'Próximo recontato em' : 'Marcar recontato',
          sub: venceu ? 'o prazo venceu — registre a ligação' : ligado
            ? 'a LIA avisa quando der o horário; o alerta aparece em qualquer tela'
            : 'use ao encerrar uma ligação, enquanto o socorro não chega',
          iconStyle: { width: 38, height: 38, borderRadius: 8, background: pal.bg, color: pal.fg,
            border: '1px solid ' + pal.bd, display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', flex: 'none' },
          pilulaStyle: { position: 'absolute', top: -7, right: -10, background: pal.fg, color: '#fff',
            font: "700 9.5px 'Vin Mono',monospace", padding: '2px 5px', borderRadius: 7, whiteSpace: 'nowrap',
            border: '1.5px solid #fff' },
          labelStyle: { font: "700 17px 'Vin Mono',monospace", color: pal.fg, lineHeight: 1 },
          toggle: (e) => { if (e && e.stopPropagation) e.stopPropagation();
            this.setState({ recontatoAberto: !s.recontatoAberto }); },
          opcoesTempo: [5, 10, 15, 20, 30].map(m => ({ label: m + ' min', marcado: m === mins,
            style: { padding: '5px 9px', borderRadius: 7, fontSize: 11.5, fontWeight: m === mins ? 700 : 500,
              cursor: 'pointer', border: '1px solid ' + (m === mins ? '#6F61D3' : '#E7E8F0'),
              background: m === mins ? '#F2F0FC' : '#fff', color: m === mins ? '#3B2F6B' : '#6B6E79' },
            escolher: () => this.setState({ recontatoMin: m, recontatoEm: s.recontatoEm ? Date.now() : null }) })),
          iniciar: () => this.setState({ recontatoEm: Date.now(), recontatoAberto: false,
            recontatoCaso: s.casoAtivo || 'AL-1042' }),
          ligarAgora: () => this.setState({ recontatoEm: Date.now(), recontatoAberto: false,
            compartilharFeito: 'Ligação registrada · próximo recontato em ' + mins + ' minutos' }),
          parar: () => this.setState({ recontatoEm: null, recontatoAberto: false }) };
      })(),
      /* aviso à supervisão com motivo e mensagem */
      supervisao: (() => {
        const motivos = ['Preciso de apoio', 'Autorização', 'Caso grave', 'Dúvida de protocolo'];
        const sel = s.supMotivo || '';
        return {
          aberto: !!s.supAberto,
          destino: 'Larissa Nunes · supervisão do plantão',
          texto: s.supTexto || '',
          motivos: motivos.map(m => ({ label: m, marcado: m === sel,
            style: { padding: '5px 9px', borderRadius: 7, fontSize: 11, fontWeight: m === sel ? 700 : 500,
              cursor: 'pointer', border: '1px solid ' + (m === sel ? '#6F61D3' : '#E7E8F0'),
              background: m === sel ? '#F2F0FC' : '#fff', color: m === sel ? '#3B2F6B' : '#6B6E79' },
            escolher: () => this.setState({ supMotivo: m }) })),
          btnStyle: { background: (s.supMotivo || s.supTexto) ? '#6F61D3' : '#E7E8F0',
            color: (s.supMotivo || s.supTexto) ? '#fff' : '#9FA1AC', border: 'none', borderRadius: 8,
            padding: '8px 12px', fontSize: 11.5, fontWeight: 700, flex: 1, minWidth: 0,
            cursor: (s.supMotivo || s.supTexto) ? 'pointer' : 'not-allowed' },
          toggle: (e) => { if (e && e.stopPropagation) e.stopPropagation();
            this.setState({ supAberto: !s.supAberto }); },
          fechar: () => this.setState({ supAberto: false }),
          setTexto: (e) => this.setState({ supTexto: e.target.value }),
          enviar: () => {
            if (!s.supMotivo && !s.supTexto) return;
            this.setState({ supAberto: false, supportRequested: true, supMotivo: '', supTexto: '',
              compartilharFeito: 'Supervisão avisada · ' + (s.supMotivo || 'mensagem enviada'),
              observations: [{ hora: 'agora', texto: 'Supervisão acionada: ' + (s.supMotivo || '') + (s.supTexto ? ' — ' + s.supTexto : '') }].concat(s.observations || []) });
          },
        };
      })(),
      /* alerta que segue a operadora por qualquer tela */
      recontatoAlerta: (() => {
        const mins = s.recontatoMin || 10;
        const ligado = !!s.recontatoEm;
        const resta = ligado ? Math.max(0, mins * 60 - Math.floor((Date.now() - s.recontatoEm) / 1000)) : 0;
        const venceu = ligado && resta === 0;
        return { visivel: venceu && s.screen !== 'atendimento',
          caso: s.recontatoCaso || s.casoAtivo || 'AL-1042',
          voltar: () => this.navPara('atendimento', { casoAtivo: s.recontatoCaso || s.casoAtivo || 'AL-1042' }),
          silenciar: () => this.setState({ recontatoEm: Date.now() }) };
      })(),
      /* fechamento: desfecho + confirmação de segurança */
      fechamento: (() => ({
        aberto: !!s.fecharAtendimento,
        desfecho: s.fechDesfecho || '',
        followUpNota: /Ambul|Bombeiros/.test(s.fechDesfecho || '')
          ? 'sugerido: houve acionamento de socorro'
          : 'o pós-venda liga no dia seguinte para saber como a pessoa está',
        followUpBox: (() => {
          const externo = /Ambul|Bombeiros/.test(s.fechDesfecho || '');
          const on = s.fechFollowUp == null ? externo : !!s.fechFollowUp;
          return { width: 17, height: 17, borderRadius: 4, flex: 'none', display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontSize: 11, fontWeight: 700, cursor: 'pointer', marginTop: 1,
            border: '1.5px solid ' + (on ? '#6F61D3' : '#D7D9E3'),
            background: on ? '#6F61D3' : '#fff', color: on ? '#fff' : 'transparent' };
        })(),
        toggleFollowUp: () => {
          const externo = /Ambul|Bombeiros/.test(s.fechDesfecho || '');
          const atual = s.fechFollowUp == null ? externo : !!s.fechFollowUp;
          this.setState({ fechFollowUp: !atual });
        },
        acompanhado: s.fechAcompanhado || '',
        seguranca: !!s.fechSeguranca,
        podeFechar: !!s.fechDesfecho && !!s.fechSeguranca,
        opcoes: this.desfechosAtendimento.map(d => ({ label: d, marcado: s.fechDesfecho === d,
          style: { padding: '8px 11px', borderRadius: 8, fontSize: 12.5, cursor: 'pointer',
            border: '1px solid ' + (s.fechDesfecho === d ? '#6F61D3' : '#E7E8F0'),
            background: s.fechDesfecho === d ? '#F2F0FC' : '#fff',
            color: s.fechDesfecho === d ? '#3B2F6B' : '#4B4D57', fontWeight: s.fechDesfecho === d ? 700 : 500 },
          escolher: () => this.setState({ fechDesfecho: d }) })),
        setAcompanhado: (e) => this.setState({ fechAcompanhado: e.target.value }),
        toggleSeguranca: () => this.setState({ fechSeguranca: !s.fechSeguranca }),
        segurancaBox: { width: 17, height: 17, borderRadius: 4, flex: 'none', display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontSize: 11, fontWeight: 700, cursor: 'pointer',
          border: '1.5px solid ' + (s.fechSeguranca ? '#0AA83B' : '#D7D9E3'),
          background: s.fechSeguranca ? '#0AA83B' : '#fff', color: s.fechSeguranca ? '#fff' : 'transparent' },
        btnStyle: { background: (s.fechDesfecho && s.fechSeguranca) ? '#0AA83B' : '#E7E8F0',
          color: (s.fechDesfecho && s.fechSeguranca) ? '#fff' : '#9FA1AC', border: 'none', borderRadius: 8,
          padding: '10px 18px', fontSize: 12.5, fontWeight: 700,
          cursor: (s.fechDesfecho && s.fechSeguranca) ? 'pointer' : 'not-allowed' },
        cancelar: () => this.setState({ fecharAtendimento: false, fechFollowUp: null }),
        confirmar: () => {
          if (!s.fechDesfecho || !s.fechSeguranca) return;
          const sugerido = /Ambul|Bombeiros/.test(s.fechDesfecho);
          const externo = s.fechFollowUp == null ? sugerido : !!s.fechFollowUp;
          this.setState({ fecharAtendimento: false, caseStatus: 'encerrado', fechFollowUp: null,
            fechDesfechoFinal: s.fechDesfecho, fechAcompanhadoFinal: s.fechAcompanhado || '',
            casoEncerradoId: s.casoAtivo || 'AL-1042', recontatoEm: null, atendSituacao: 'Resolvido',
            followUpGerado: externo ? { usuario: (this.atendimentoLogs && casoId) ? casoId : 'atendimento' } : null,
            compartilharFeito: externo
              ? 'Atendimento encerrado · chamada de bem-estar agendada para amanhã com o pós-venda'
              : 'Atendimento encerrado · ' + s.fechDesfecho });
        },
      }))(),
      pedirJustificativa: s.pedirJustificativa,
      fecharJustificativa: () => this.setState({ pedirJustificativa: false }),
      justificativaOk: (s.revelaJustificativa || '').trim().length >= 10,
      justificarStyle: ((s.revelaJustificativa || '').trim().length >= 10)
        ? { background: '#6F61D3', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 16px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap', flex: 'none' }
        : { background: '#F1F1F5', color: '#B3B5C0', border: 'none', borderRadius: 8, padding: '9px 16px', fontSize: 12.5, fontWeight: 700, cursor: 'default', whiteSpace: 'nowrap', flex: 'none' },
      confirmarJustificativa: () => {
        if ((s.revelaJustificativa || '').trim().length < 10) return;
        this.setState({ justificados: { ...(s.justificados || {}), [casoId]: true }, pedirJustificativa: false, caseStatus: 'encerrado', casoEncerradoId: casoId, casoEncerradoId: s.casoAtivo || 'AL-1042',
          compartilharFeito: 'Justificativa registrada · tempo não conta na métrica de atendimento' });
      },
            reabrirCaso: () => this.setState({ caseStatus: null, casoReabertoId: s.casoAtivo || 'AL-1042', atendSituacao: 'Em atendimento',
              fechDesfechoFinal: null, fechAcompanhadoFinal: '', casoEncerradoId: null,
              compartilharFeito: 'Atendimento reaberto · a situação volta para Em atendimento' }),
      recAtend: (() => {
        const g = (this.casoDemo.usuario || {}).grupo;
        const base = this.recomendacoesAtendimento[g] || { texto: '', whatsapp: [], atenderComo: null, autor: '—', quando: '—' };
        const texto = s.recTexto != null ? s.recTexto : base.texto;
        return {
          texto, autor: base.autor, quando: base.quando,
          atenderComo: base.atenderComo || 'LifeLink',
          temAtenderComo: !!base.atenderComo,
          vazio: !texto.trim(),
          editando: !!s.recEditando,
          podeEditar: ['admin', 'suporte', 'posvenda'].includes(s.role),
          abrirEdicao: () => this.setState({ recEditando: true, recTexto: texto }),
          setTexto: (e) => this.setState({ recTexto: e.target.value }),
          salvar: () => this.setState({ recEditando: false, compartilharFeito: 'Recomendação salva · visível para quem atender este grupo' }),
          cancelar: () => this.setState({ recEditando: false, recTexto: base.texto }),
        };
      })(),
      caso: { ...this.casoDemo, ligacoes: (() => {
          const c = this.casoDemo;
          const u = c.usuario || {};
          const extras = c.contatosExtras || [];
          const ver = !!(s.revelados || {})[casoId];
          const fone = (n) => ver ? n : '(••) •••••-••••';
          const numDe = (nome) => {
            const t = String(nome || '');
            let h = 0; for (let k = 0; k < t.length; k++) h = (h * 31 + t.charCodeAt(k)) % 100000;
            const dd = 31 + (h % 8);
            const p1 = String(90000 + (h % 9999)).slice(0, 5);
            const p2 = String(1000 + (h % 8999)).slice(0, 4);
            return '(' + dd + ') ' + p1 + '-' + p2;
          };
          const soZap = ((this.recomendacoesAtendimento[u.grupo] || {}).whatsapp) || [];
          const suf = (nome) => soZap.includes(nome) ? ' · WhatsApp' : '';
          const base = [{ label: u.nome + ' · ' + fone(numDe(u.nome)) + suf(u.nome), quem: u.nome, tom: soZap.includes(u.nome) ? 'zap' : 'primario' }];
          if (u.contatoEmergencia) base.push({ label: u.contatoEmergencia.nome + ' · ' + fone(numDe(u.contatoEmergencia.nome)) + suf(u.contatoEmergencia.nome), quem: u.contatoEmergencia.nome, tom: soZap.includes(u.contatoEmergencia.nome) ? 'zap' : 'secundario' });
          extras.forEach(e => base.push({ label: e + ' · ' + fone(numDe(e)) + suf(e), quem: e, tom: soZap.includes(e) ? 'zap' : 'secundario' }));
          if (u.convenio) base.push({ label: u.convenio + ' · ' + fone(numDe(u.convenio)), quem: u.convenio, tom: 'alerta' });
          const comChave = c.comChave || this.casoBase.comChave || [];
          return base.map((b, bi) => ({ label: b.label,
            ehTitular: bi === 0 && b.quem === u.nome,
            prioridade: bi === 0 && b.quem === u.nome ? '—' : String(bi),
            nomeCurto: String(b.quem || '').replace(/\s*\([^)]*\)\s*$/, ''),
            relacao: (String(b.quem || '').match(/\(([^)]*)\)/) || [, bi === 0 ? 'titular' : ''])[1],
            telefoneLabel: (b.label.split(' · ')[1] || ''),
            soZap: b.tom === 'zap',
            telefoneLabelLimpo: (b.label.split(' · ')[1] || '').replace(/ · WhatsApp$/, ''),
            temChave: comChave.some(n => String(b.quem || '').indexOf(n) === 0),
            chaveStyle: { width: 18, height: 18, borderRadius: 5, flex: 'none', display: 'inline-flex',
              alignItems: 'center', justifyContent: 'center',
              background: b.tom === 'primario' ? 'rgba(255,255,255,.26)' : '#FFF3D6',
              color: b.tom === 'primario' ? '#fff' : '#B15E00' },
            prioStyle: { width: 20, height: 20, borderRadius: 6, flex: 'none', display: 'flex',
              alignItems: 'center', justifyContent: 'center', font: "700 10.5px 'Vin Mono',monospace",
              background: b.tom === 'primario' ? 'rgba(255,255,255,.22)' : '#EFF0F6',
              color: b.tom === 'primario' ? '#fff' : '#6B6E79' },
            subStyle: { fontSize: 10, marginTop: 2, display: 'flex', alignItems: 'center', gap: 5,
              color: b.tom === 'primario' ? 'rgba(255,255,255,.8)' : '#9FA1AC' },
            ligarFn: () => {
              if (casoEncerrado) return;
              const partes = b.label.split(' · ');
              const quem = b.quem || partes[0];
              const numero = partes[1] || '';
              this.setState({
                discadorAberto: true, discEmChamada: numero, discManual: numero,
                discMotivo: 'Chamada do atendimento ' + casoId + ' · ' + quem,
                compartilharFeito: 'Chamando ' + quem + ' · ' + numero + ' · registrado no histórico do caso',
                observations: [{ hora: 'agora', texto: 'Chamada iniciada para ' + quem + ' (' + numero + ').' }].concat(s.observations || []),
              });
            },
            style: {
            background: casoEncerrado ? '#F3F4F9' : b.tom === 'primario' ? '#6F61D3' : b.tom === 'alerta' ? '#FEECEA' : b.tom === 'zap' ? '#E8FBEA' : '#F2F0FC',
            color: casoEncerrado ? '#B3B5C0' : b.tom === 'primario' ? '#fff' : b.tom === 'alerta' ? '#D6431B' : b.tom === 'zap' ? '#0A8A32' : '#5949C2',
            border: 'none', borderRadius: 8, padding: '9px 11px', fontSize: 13, fontWeight: 700,
            cursor: casoEncerrado ? 'default' : 'pointer', fontFamily: 'inherit', textAlign: 'left',
            display: 'flex', alignItems: 'center', gap: 9, width: '100%', boxSizing: 'border-box' } }));
        })(), operador: s.caseOperadorOverride || this.casoDemo.triagemIA.operador, trajetoWaypoints, trajetoPontos, poisProximos, rotaAtiva, rotaPontos, rotaDestinos,
        statusLabel: (() => { const t = (this.alarmsData.find(a => a.id === (s.casoAtivo || 'AL-1042')) || {}).triagem || 'Em atendimento'; const norm = t === 'Resolvido' ? 'Resolvido' : t; return (casoEncerrado && !/Resolvido/.test(norm)) ? 'Finalizado' : norm; })(),
        statusStyle: (() => { const st = casoEncerrado || this.casoDemo.finalizado ? { bg: '#E8FBEA', fg: '#0AA83B' } : (this.triagemBadge[this.casoDemo.status] || { bg: '#FFF3D6', fg: '#B15E00' }); return { background: st.bg, color: st.fg, fontSize: 11.5, fontWeight: 700, padding: '5px 12px', borderRadius: 20, display: 'inline-block', whiteSpace: 'nowrap' }; })() },
      toggleSwapOperator, showSwapOperator: s.showSwapOperator, swapOperatorOptions,
      requestSupervisionSupport, supportRequested: s.supportRequested, supportBtnStyle,
      supportIconStyle: { width: 38, height: 38, borderRadius: 8,
        background: s.supportRequested ? '#E8FBEA' : '#F2F0FC',
        color: s.supportRequested ? '#0AA83B' : '#5949C2',
        border: '1px solid ' + (s.supportRequested ? '#BFEBC8' : '#DDD8F5'),
        display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flex: 'none', padding: 0 },
      supportTitulo: s.supportRequested ? 'Supervisão avisada' : 'Pedir apoio à supervisão',
      reportCaseIssue: () => this.setState({ caseIssueReported: true }),
      tecnico: (() => {
        const tipos = ['Sem áudio', 'Áudio ruim', 'GPS impreciso', 'Não conectou', 'Bateria'];
        const sel = s.tecTipo || '';
        return {
          aberto: !!s.tecAberto,
          dispositivo: (this.casoDemo.dispositivo && this.casoDemo.dispositivo.id) || '—',
          texto: s.tecTexto || '',
          iconStyle: { width: 38, height: 38, borderRadius: 8,
            background: s.caseIssueReported ? '#FFF3D6' : '#FFFBF0',
            color: '#B15E00', border: '1px solid ' + (s.caseIssueReported ? '#F0DEB4' : '#F5EBD5'),
            display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
            flex: 'none', padding: 0 },
          tipos: tipos.map(t => ({ label: t, marcado: t === sel,
            style: { padding: '5px 9px', borderRadius: 7, fontSize: 11, fontWeight: t === sel ? 700 : 500,
              cursor: 'pointer', border: '1px solid ' + (t === sel ? '#B15E00' : '#E7E8F0'),
              background: t === sel ? '#FFF3D6' : '#fff', color: t === sel ? '#8A5B00' : '#6B6E79' },
            escolher: () => this.setState({ tecTipo: t }) })),
          btnStyle: { background: (s.tecTipo || s.tecTexto) ? '#B15E00' : '#E7E8F0',
            color: (s.tecTipo || s.tecTexto) ? '#fff' : '#9FA1AC', border: 'none', borderRadius: 8,
            padding: '8px 12px', fontSize: 11.5, fontWeight: 700, flex: 1, minWidth: 0,
            cursor: (s.tecTipo || s.tecTexto) ? 'pointer' : 'not-allowed' },
          toggle: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ tecAberto: !s.tecAberto }); },
          fechar: () => this.setState({ tecAberto: false }),
          setTexto: (e) => this.setState({ tecTexto: e.target.value }),
          abrir: () => {
            if (!s.tecTipo && !s.tecTexto) return;
            this.setState({ tecAberto: false, caseIssueReported: true, tecTipo: '', tecTexto: '',
              compartilharFeito: 'Chamado técnico aberto · ' + (s.tecTipo || 'problema no dispositivo'),
              observations: [{ hora: 'agora', texto: 'Chamado técnico aberto: ' + (s.tecTipo || '') + (s.tecTexto ? ' — ' + s.tecTexto : '') }].concat(s.observations || []) });
          },
        };
      })(),
      caseIssueReported: s.caseIssueReported,
      openCaseMapModal: () => this.setState({ casoMapaAberto: true }),
      desfechoRegistrado: (s.fechDesfechoFinal ? 'Desfecho: ' + s.fechDesfechoFinal : 'Desfecho registrado no histórico')
        + (s.fechAcompanhadoFinal ? ' · acompanhado por ' + s.fechAcompanhadoFinal : ''),
      comandos: (() => {
        const lista = [
          { k: 'localizar', l: 'Localizar agora', a: 'pede posição imediata ao dispositivo' },
          { k: 'tocar', l: 'Fazer tocar', a: 'toca um alerta sonoro para encontrar o aparelho' },
          { k: 'viva-voz', l: 'Abrir viva-voz', a: 'abre o canal de áudio bidirecional' },
          { k: 'bateria', l: 'Ler bateria', a: 'consulta o nível de carga' },
          { k: 'reiniciar', l: 'Reiniciar', a: 'reinicia o dispositivo remotamente' },
        ];
        const texto = s.cmdTexto || '';
        const norm = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
        const q = norm(texto);
        const casa = lista.filter(c => !q || norm(c.l).includes(q) || norm(c.a).includes(q));
        const exato = lista.find(c => norm(c.l) === q);
        const pronto = !!texto.trim();
        return {
          texto, ultimo: s.cmdUltimo || '',
          aberto: !!s.cmdAberto,
          semResultado: !!q && casa.length === 0,
          lista: casa.map(c => ({ label: c.l, ajuda: c.a,
            style: { padding: '7px 8px', borderRadius: 7, cursor: 'pointer' },
            escolher: () => this.setState({ cmdTexto: c.l, cmdAberto: false }) })),
          abrir: () => this.setState({ cmdAberto: true }),
          alternar: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ cmdAberto: !s.cmdAberto }); },
          setTexto: (e) => this.setState({ cmdTexto: e.target.value, cmdAberto: true }),
          btnStyle: { background: pronto ? '#6F61D3' : '#E7E8F0', color: pronto ? '#fff' : '#9FA1AC',
            border: 'none', borderRadius: 8, padding: '8px 14px', fontSize: 12, fontWeight: 700,
            cursor: pronto ? 'pointer' : 'not-allowed', flex: 'none', whiteSpace: 'nowrap' },
          enviar: () => {
            if (!pronto) return;
            const nome = exato ? exato.l : texto.trim();
            const disp = (this.casoDemo.dispositivo && this.casoDemo.dispositivo.id) || '';
            this.setState({ cmdTexto: '', cmdAberto: false,
              cmdUltimo: 'Último: ' + nome + ' · enviado agora para ' + disp,
              compartilharFeito: 'Comando enviado ao dispositivo · ' + nome,
              observations: [{ hora: 'agora', texto: 'Comando enviado ao dispositivo: ' + nome + '.' }].concat(s.observations || []) });
          },
          pedirLia: () => this.setState({ liaAberta: true,
            compartilharFeito: 'A LIA vai sugerir o comando conforme o tipo de alarme' }),
        };
      })(),
      historicoModalAberto: !!s.historicoModalAberto,
      abrirHistoricoModal: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ historicoModalAberto: true }); },
      fecharHistoricoModal: () => this.setState({ historicoModalAberto: false }),
      arrastarMapa: (e) => this.iniciarArrasteMapa(e),
      janelaMapaStyle: (() => {
        const p = s.mapaPos || {};
        const base = { position: 'fixed', zIndex: 58, background: '#fff', borderRadius: 14,
          border: '1px solid #DDD8F5', boxShadow: '0 18px 50px rgba(20,18,32,.28)',
          width: 860, height: 520, minWidth: 460, minHeight: 320,
          maxWidth: '96vw', maxHeight: '92vh', resize: 'both', overflow: 'hidden',
          display: 'flex', flexDirection: 'column' };
        return p.x == null
          ? { ...base, left: '50%', top: '50%', transform: 'translate(-50%,-50%)' }
          : { ...base, left: p.x, top: p.y };
      })(),
      rotaManual: {
        texto: s.rotaManualTexto || '',
        setTexto: (e) => this.setState({ rotaManualTexto: e.target.value }),
        btnStyle: { background: (s.rotaManualTexto || '').trim() ? '#6F61D3' : '#E7E8F0',
          color: (s.rotaManualTexto || '').trim() ? '#fff' : '#9FA1AC', border: 'none', borderRadius: 8,
          padding: '8px 12px', fontSize: 11.5, fontWeight: 700, width: '100%', marginTop: 7,
          cursor: (s.rotaManualTexto || '').trim() ? 'pointer' : 'not-allowed' },
        tracar: () => { if (!(s.rotaManualTexto || '').trim()) return;
          this.setState({ selectedRoutePoi: 'manual',
            compartilharFeito: 'Rota traçada de ' + s.rotaManualTexto + ' até a última posição do usuário' }); },
      },
      casoMapaAberto: !!s.casoMapaAberto,
      fecharCasoMapa: () => this.setState({ casoMapaAberto: false }),
      planoSteps, planoResumo,
      observacoes: s.observations,
      semObservacoes: !(s.observations || []).length,
      obsText: s.obsText,
      setObsText: (e) => this.setState({ obsText: e.target.value }),
      addObservation: () => {
        if (!s.obsText.trim()) return;
        const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        this.setState({ observations: [...s.observations, { hora, texto: s.obsText }], obsText: '' });
      },
      aiHandledPct: this.props.aiHandledPct ?? 42,
      avgResponseTime: this.props.avgResponseTime ?? 27,
      showAiTranscript: this.props.showAiTranscript ?? true,
    };
    if (!s.entrou) Object.assign(__base, this.rvLogin());
    if (s.screen === 'novoContrato') Object.assign(__base, this.rvNovo());
    return __base;
  }
}

