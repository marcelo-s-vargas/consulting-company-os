# Plataforma Massalas — protótipo navegável v1

HTML5, CSS3 e JavaScript puros. Não precisa de build, servidor nem instalação. **Todos os dados são fictícios.**

## Abrir

Dê dois cliques em `index.html` (tela de acesso). Se o navegador bloquear algo em `file://`, sirva a pasta:

```sh
python3 -m http.server 8080   # dentro de Massala/prototype
# abra http://localhost:8080
```

Internet é opcional: a fonte Sora vem do Google Fonts, com fonte do sistema como alternativa. O leitor de Excel (.xlsx) é carregado sob demanda; CSV funciona sem internet.

## Perfis de demonstração

Senha de todos: `massalas2026`. A tela de acesso tem atalhos para os cinco perfis.

| Perfil | Usuário | O que vê |
|---|---|---|
| Administrador Massalas | ana.ribeiro@massalas.exemplo | Tudo: carteira, todos os clientes, usuários, parâmetros, auditoria |
| Operação Massalas | bruno.teixeira@massalas.exemplo | Carteira, pesagens, lixeiras, coletas, faturas, empresas |
| Gestor ESG / Diretoria | carla.menezes@horizonte.exemplo | Empresa inteira, sustentabilidade, usuários e auditoria da empresa |
| Gestor de refeitório | rafael.souza@horizonte.exemplo | Só os 2 refeitórios dele: desperdício, pesagens, refeições, cardápio, compras |
| Consulta | fernanda.lima@horizonte.exemplo | Painéis, coletas e faturas, sem editar |

Para testar o bloqueio: 5 senhas erradas bloqueiam o acesso por 30 segundos. O usuário `otavio.reis@horizonte.exemplo` está inativo.

## Onboarding

No primeiro acesso de cada perfil aparece o convite **Bem-vindo à Massalas!**. Com o tour ativo, navegue livremente: cada tela aberta é explicada. O botão **?** no topo explica a página atual, os indicadores, ou pausa, continua e reinicia o tour. Central do tour: Ajuda e glossário. Conteúdo: `js/onboarding/tour-steps.js`; documentação: `docs/onboarding/`.

## Telas

Acesso (login, recuperação de senha em 3 passos) · Painel (carteira Massalas ou cliente) · Desperdício · Sustentabilidade · Pesagens · Lixeiras · Coletas · Faturas · Refeições servidas · Cardápio · Compras · Custos do descarte · Empresas (lista e detalhe com 5 abas) · Usuários e perfis (lista e matriz) · Auditoria · Configurações (perfil, preferências, empresa, parâmetros) · Ajuda.

## Dados

- Cinco empresas fictícias, uma por segmento do site, cobrindo os três módulos (1, 2 e N) e uma em implantação.
- Pesagens, refeições, cardápio, compras e coletas de 120 dias são **geradas de forma determinística** a partir dos cadastros. O navegador grava só o que o usuário altera (`localStorage`, chave `massalas.prototipo.v3`).
- **Reiniciar demonstração**, no rodapé da barra lateral, volta ao estado inicial.

## Estrutura

```text
index.html        acesso
app.html          aplicação (rotas por hash: #/painel, #/pesagens…)
qa.html           QA automatizado (reinicia os dados deste navegador)
css/tokens.css    design tokens (marca extraída do site + semânticos claro/escuro/automático)
css/base.css · components.css · layout.css
js/core.js        utilitários, datas, números pt-BR, ícones
js/data.js        domínio (tipos, módulos) e dados fictícios
js/store.js       estado, gravação local e auditoria
js/auth.js        perfis, permissões, sessão (demonstrativos)
js/model.js       classificação, custos, coletas, faturas, ESG, alertas
js/charts.js      gráficos SVG
js/ui.js          componentes e catálogo de definições dos indicadores
js/app.js         shell, contexto, navegação, rotas
js/views/*.js     uma tela por arquivo
js/onboarding/    tour: conteúdo (tour-steps.js), motor (tour-engine.js), gerador da documentação
css/onboarding.css estilos do tour
assets/           logotipo e símbolo públicos de massalas.com.br
```

## QA

```sh
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --user-data-dir=/tmp/qa \
  --window-size=1440,900 --virtual-time-budget=120000 --dump-dom "file://$PWD/qa.html" | grep -o '<title>[^<]*'
# repita com --window-size=820,900 e 500,900 para tablet e celular
```

Resultado da última execução: `docs/qa/QA_REPORT.md`.

## Limitações

Sem backend, sem autenticação real, sem isolamento real entre clientes, sem integração com a lixeira com balança nem com o aplicativo de rotas. E-mails, convites e envio de faturas são simulados. Fatores de emissão e de compostagem são exemplos.
