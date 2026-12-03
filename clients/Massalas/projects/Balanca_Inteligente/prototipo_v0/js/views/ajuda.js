/* Ajuda: sobre o protótipo, glossário, perfis e fontes. */
"use strict";
(function (M) {
  const { esc, icon } = M;
  M.views.ajuda = { title: "Ajuda e glossário", render(el) {
    const glos = [
      ["MGR®", "Metodologia de gerenciamento de resíduos orgânicos da Massalas: implantação, coleta, destinação, tratamento e relatórios."],
      ["Pré-preparo", "Resíduo gerado antes do preparo: cascas, aparas e limpeza de insumos."],
      ["Pós-preparo", "Tudo o que é descartado depois do preparo. Custa mais, pois já recebeu energia, gás e mão de obra."],
      ["Sobra limpa", "Comida preparada que ficou na panela e não foi servida."],
      ["Sobra suja", "Comida que foi ao balcão de distribuição e não foi consumida."],
      ["Resto-ingesta", "O que fica no prato do comensal."],
      ["Módulo 1 / 2 / N", "Nível de separação contratado: resíduo geral; pré × pós-preparo; ou por etapa, com quatro tipos."],
      ["Lixeira mista", "Recebe mais de um tipo; o tipo é definido pelo horário do descarte. Fora dos horários, a pesagem fica a classificar."],
      ["Custo do descarte", "Valor estimado do alimento jogado fora. Informativo: não altera a fatura da Massalas."],
      ["Fatura Massalas", "Valor cobrado pela coleta e destinação: peso do mês × preço por kg do contrato."],
      ["Desperdício por refeição", "Gramas descartadas por refeição servida, para comparar períodos e refeitórios."],
    ];
    el.innerHTML = `${M.vh.head({ eyebrow: "Ajuda", title: "Ajuda e glossário", lead: "Como usar esta demonstração, o que cada termo significa e o que ainda precisa ser validado." })}
      <div class="grid g-2">
        <section class="card card-pad stack"><h2>Sobre este protótipo</h2>
          <p class="small">Primeira versão navegável da plataforma Massalas, construída a partir da reunião de 22/10/2026, do site massalas.com.br e do protótipo inicial. <b>Todos os dados são fictícios</b>, inclusive empresas, pessoas e valores.</p>
          <ul class="small" style="padding-left:18px;margin:0;display:grid;gap:6px">
            <li>Não há servidor: dados e alterações ficam no seu navegador. Use “Reiniciar demonstração”, na barra lateral, para voltar ao início.</li>
            <li>Login, convites, e-mails e envio de faturas são simulados.</li>
            <li>A integração com a lixeira com balança e com o aplicativo de rotas ainda não existe: pesagens e coletas são geradas.</li>
            <li>O fator de compostagem é um exemplo, não um valor oficial. Emissões evitadas (CO₂e) saíram desta versão até a metodologia ser validada com um especialista.</li>
          </ul>
          <div class="alert info">${icon("info")}<div class="alert-body"><b>Perfis de demonstração</b><p>Saia e entre com outro perfil para ver como a plataforma muda para a Massalas (administração e operação) e para o cliente (gestor ESG, gestor de refeitório e consulta).</p></div></div></section>
        <section class="card card-pad stack"><h2>Atalhos</h2>
          <ul class="task-list">
            <li><span class="t-icon" style="background:var(--surface-accent-soft);color:var(--text-primary)">${icon("predio")}</span><div class="t-body"><b>Trocar de cliente</b><span>Seletor “Cliente” no topo (perfis Massalas).</span></div></li>
            <li><span class="t-icon" style="background:var(--surface-accent-soft);color:var(--text-primary)">${icon("info")}</span><div class="t-body"><b>Entender um número</b><span>Clique no ⓘ de cada indicador para ver finalidade, definição e origem dos dados.</span></div></li>
            <li><span class="t-icon" style="background:var(--surface-accent-soft);color:var(--text-primary)">${icon("auto")}</span><div class="t-body"><b>Tema claro, escuro ou automático</b><span>Botão de tema no topo ou em Configurações › Preferências.</span></div></li>
            <li><span class="t-icon" style="background:var(--surface-accent-soft);color:var(--text-primary)">${icon("sino")}</span><div class="t-body"><b>Alertas</b><span>O sino reúne lixeiras sem comunicação, pesagens a classificar, coletas divergentes e faturas a fechar.</span></div></li>
          </ul></section>
      </div>
      <section class="card"><div class="card-head"><h2>Glossário</h2></div><div class="card-body"><dl class="def-list">${glos.map(([t, d]) => `<dt><b>${esc(t)}</b></dt><dd>${esc(d)}</dd>`).join("")}</dl></div></section>
      <section class="card card-pad"><h2>Pontos a validar com a Massalas</h2><ul class="small" style="padding-left:18px;margin:12px 0 0;display:grid;gap:6px">
        <li>Quem é o usuário no cliente: indústria, operadora de alimentação ou restaurante (P-01).</li>
        <li>Como o resíduo é pesado e faturado hoje (P-04, P-05) e se a plataforma emite cobrança (P-19).</li>
        <li>Protocolo de comunicação da lixeira com balança (P-11) e do aplicativo de rotas (H-02).</li>
        <li>Metodologia GHG Protocol / IPCC e fatores de emissão (H-03).</li>
        <li>Nomes, preços e regras dos módulos (H-04, P-12).</li></ul>
        <p class="xs muted" style="margin-top:10px">Detalhes em Massala/docs/discovery/DISCOVERY_FINDINGS.md e Massala/09-decisoes-e-pendencias/pendencias.md.</p></section>`;
    // central do tour guiado
    if (M.tour) {
      const t = M.tour.estado(); const pags = M.tour.paginasDoPerfil();
      const vistas = pags.filter(p => t.concluidas[p]).length;
      const estado = { running: ["success", "Ativo"], paused: ["attention", "Pausado"], off: ["", "Desligado"] }[t.estado];
      const sec = document.createElement("section"); sec.className = "card"; sec.setAttribute("data-tour", "tour-central"); sec.id = "tour-central";
      sec.innerHTML = `<div class="card-head"><div><h2>Tour guiado</h2><div class="sub">aprenda cada tela enquanto navega · ${vistas} de ${pags.length} áreas vistas</div></div><span class="badge ${estado[0]}"><span class="dot"></span>${estado[1]}</span></div>
        <div class="card-body stack">
          <div class="row">${t.estado === "running" ? `<button class="btn" data-tc="pausar">${icon("relogio")}Pausar tour</button>` : t.estado === "paused" ? `<button class="btn btn-primary" data-tc="continuar">${icon("direita")}Continuar tour</button>` : `<button class="btn btn-primary" data-tc="iniciar">${icon("direita")}Iniciar tour guiado</button>`}
            <button class="btn" data-tc="reiniciar">${icon("reset")}Reiniciar do início</button>
            ${t.estado !== "off" ? `<button class="btn btn-ghost" data-tc="encerrar">Encerrar</button>` : ""}</div>
          <label class="switch"><input type="checkbox" id="tcConvite" ${t.convite === "nunca" ? "" : "checked"}> Mostrar o convite do tour ao entrar</label>
          <div><span class="field-label">Explicar uma tela</span><p class="xs muted" style="margin:2px 0 8px">Abre a tela e mostra só a explicação dela. Aparecem apenas as áreas do seu perfil.</p>
            <div class="tour-status">${pags.map(p => `<div class="card"><span class="small"><b>${esc(M.TOUR.PAGES[p])}</b><br><span class="xs muted">${t.concluidas[p] ? "vista" : "ainda não vista"}</span></span><button class="btn btn-sm" data-tp="${p}" aria-label="Explicar a tela ${esc(M.TOUR.PAGES[p])}">Explicar</button></div>`).join("")}</div></div>
          ${M.tour.diag.length ? `<details class="xs muted"><summary>Diagnóstico: ${M.tour.diag.length} etapa(s) pulada(s) nesta sessão</summary><ul>${M.tour.diag.slice(-10).map(d => `<li>${esc(d.pagina)} · ${esc(d.etapa)}: ${esc(d.motivo)}</li>`).join("")}</ul></details>` : ""}
        </div>`;
      el.querySelector(".page-head").after(sec);
      sec.querySelectorAll("[data-tc]").forEach(b => b.onclick = () => { const a = b.dataset.tc; if (a === "iniciar") M.tour.iniciar("continuo"); else if (a === "reiniciar") M.tour.reiniciar(); else if (a === "pausar") M.tour.pausar(); else if (a === "continuar") M.tour.continuar(); else M.tour.encerrar(); if (a !== "iniciar" && a !== "reiniciar") M.app.rerender(); });
      sec.querySelector("#tcConvite").onchange = e => { e.target.checked ? M.tour.reativar() : M.tour.naoMostrar(); M.ui.toast(e.target.checked ? "O convite do tour volta a aparecer no próximo acesso." : "Convite desativado. O tour continua disponível pelo botão ?.", "info"); };
      sec.querySelectorAll("[data-tp]").forEach(b => b.onclick = () => M.tour.explicarPagina(b.dataset.tp));
    }
  } };
})(window.M);
