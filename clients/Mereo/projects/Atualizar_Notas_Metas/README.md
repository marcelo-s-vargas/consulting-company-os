# Mereo · Atualizar notas de Metas no ciclo de Gestão de Competências — resumo do escopo

> Documento técnico-funcional consolidado v2.0, de 30/11/2026 (55 p., `Atualizar-Notas-Metas-Documento-Tecnico-Funcional-Consolidado.pdf`). Épico #83388. Situação: **recebido, a analisar**. A própria Mereo diz que é **evolução do produto, não customização**.

## O que é
Nos ciclos em que a 9Box cruza Competências com Performance vinda de Metas, a nota de Performance é gravada quando o avaliado entra no fórum de calibragem e nunca mais muda. As Metas costumam ser apuradas depois. A melhoria cria a ação **"Atualizar notas de Metas"** no menu "Avaliados". Ela recalcula a nota em segundo plano para todo o ciclo, **preserva os ajustes do comitê de calibragem**, não muda status nem reabre etapas, bloqueia todos os fóruns do ciclo durante a execução e mostra o resultado por avaliado em "Acompanhar processos".

## Pontos que pesam na estimativa
- **Regras fechadas por Produto:** RN-01 a RN-48 e 63 cenários de aceite. O protótipo v3 é navegável.
- **Arquitetura não decidida:** A (tudo no monólito) ou B/C2 (híbrida, com leitura no competences-backend). Produto prefere C2, mas a Arquitetura não aprovou. A diferença é de uns 4 itens técnicos.
- **Dependência do Débito #72806:** desenvolvimento em paralelo, contrato técnico C-1 a C-8, publicação só depois da certificação do débito. Se algo do contrato cair para nós, entra o item OPC-72806.
- **Monólito legado:** .NET Framework 4.7.2, ABP 4.18, EF6, Hangfire 1.7.11 e AngularJS 1.4.7. Inclui trava por ciclo, bloqueio no servidor de cerca de 40 operações, job longo idempotente, legado sem evidência de ajuste (EX-01), e-mails e traduções em 12 idiomas.
- **O que pedem de volta:** mínimo e máximo por item (seção 19.1). São 21 Stories em 5 Features, mais itens técnicos (T-JOB, T-TRAVA, T-AUD, T-I18N, T-DB, T-QA, T-VOL, T-D9), os itens exclusivos da alternativa (T-GEN, T-API, T-FRONT ou T-ITENS) e o opcional OPC-72806.
- **Decisões em aberto:** W-1 a W-10 (Arquitetura), D-1 a D-9 e T-01 a T-14 (Desenvolvimento), PEN-01 a PEN-04.

## Próximo passo
Análise e estimativa v1 em `upstream/`, com pontuação por Story e item técnico pela régua, nas duas alternativas, preenchendo as colunas mínimo e máximo da seção 19.1.
