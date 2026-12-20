# Impertisi Design System — V3.4.8

Fonte oficial: index.html e manifest.json. Consulte ambos antes de implementar qualquer alteração visual.

- Use exclusivamente os SVGs oficiais de icons/optimized. Não substitua por Lucide, Font Awesome, Material Icons ou desenhos gerados. Se faltar um ícone, solicite o original.
- Não altere nem redesenhe icons/originals. Ajustes técnicos somente em icons/optimized e com autorização.
- Espessura adaptativa via CSS, sem sombras ou filtros para engrossar. Cor via currentColor. Azul #00759C; Plus Jakarta Sans. Alvo de toque mínimo 44 px; respeite prefers-reduced-motion.
- Nomes oficiais: Controle = controle2; Painel = controle; Flash = flashes; WhatsApp = social_whatsapp. Preserve os IDs técnicos. Aplicações podem ser múltiplas; as descrições atuais do manifest não são exclusivas.
- Os 91 SVGs de optimized são as versões oficiais da galeria V3.1. originals contém os arquivos individuais recebidos e os recortes vetoriais da folha original, preservada integralmente em documentation/originals/outros.svg. Não confunda versões otimizadas com originais.
- Galeria e CSS são referências. Não importe a folha da galeria integralmente nos apps. A integração deve respeitar o layout de cada app.
- Não altere o visual dos apps sem aprovação (OKC).

- V3.1 (29/11/2026): 36 novos ícones; Atualizar e Controle substituídos, preservando os IDs atualizar e controle2. Painel (controle) permanece intacto.

## V3.2.1 — componentes e navegação
Consulte `componentes.html`, `documentation/components.json` e `src/components/index.tsx`. Catálogo: extraído, referência, pendente. O submenu do Equipe preserva 39 px, #8CC8D5, raio 13 px, seleção branca e a exceção Montserrat prevista no CSS V7.81; não alterar fonte sem autorização. A prévia Gestão e os novos modos escuros precisam de validação em produção. A V3.1 (91 SVGs) permanece intacta. Não migrar ou publicar apps por conta própria.

## Correções V3.2.1
- Pop-up: paleta escura integral; ícone e ação secundária sem superfícies claras.
- Régua: `ReguaIndicadores` com variante `selecionavel` (ou `informativa` padrão). `ReguaStatus` permanece como alias compatível. Mesma geometria, divisórias permanentes; seleção apenas por cor de fundo e texto.
- Alterações aprovadas no DS; validação nos aplicativos ainda pendente.

## V3.2.2 — Toast central (Feedback)
- `Toast` em `src/components/index.tsx`: centralizado no viewport por portal; sem fundo modal, blur, bloqueio de cliques ou captura de foco. Uma mensagem por instância; `eventId` permite repetir a mesma mensagem.
- Paleta clara #103849, escura #243C49, texto branco, raio 12 px, largura até 370 px, entrada 250 ms e saída 200 ms; respeita `prefers-reduced-motion`. Duração automática de 3 a 10 segundos (`2000 + 55 ms × caracteres`, limitada ao intervalo). Mensagens longas ou com ação obrigatória devem usar outro componente.
- `role=status` / `aria-live=polite`. Use `theme` se o tema for definido em um contêiner e não no documento. Ex.: `<Toast message={message} eventId={notificationId} onDismiss={() => setMessage(null)} />`.
- Padrão aprovado no DS; migração dos toasts existentes dos três apps e publicação ainda pendentes.

## V3.3.0 — Biblioteca unificada
A aba Componentes em `index.html#componentes` é o catálogo único. As 14 demonstrações da primeira galeria foram aprovadas, e as nove amostras adicionais preservam as respectivas variantes (a amostra de Gestão continua sinalizada como aproximação). O toast central V3.2.2 substitui as demonstrações antigas. A rota `componentes.html` redireciona ao catálogo. Pesquisa sem distinção de acentos e filtros por categoria. Tema compartilhado; estilos das amostras adicionais isolados. Código reutilizável das variantes extraídas em `src/components/index.tsx` e `src/components/components.css`; a primeira galeria foi preservada a partir de seu bundle original (fonte TSX original indisponível no repositório). Nenhum ícone nem aplicativo foi alterado. Logotipos originais adicionais e extração TSX dos componentes legados pendentes.

## V3.3.1 — Card de ações contextuais
Variantes Simulações e Minhas OS extraídas de Equipe commit `d5e930865487f4a7eb1e2cbe1637698026bf32b0`: `components/TeamNavigationV2.tsx` (772–985), `components/TeamQuoteHistoryTools.tsx` (81–220), `components/team-navigation-v2.css` (2416–2867 e 3137–3420), `app/equipe/page.tsx` (6190–6315). Animações de vidro 300 ms, blur 340 ms, pop 430 ms curva (.18,1.4,.38,1), delays 150/210/270 ms; abrir OS 330 ms. Simulações: redução lateral 51 px/240 ms, compartilhamento/edição e duplicação de Perdido. OS: 98 px externos, faixa de 49 px; Em andamento/Concluída abrem diretamente. SVGs de origem preservados em documentation/originals/equipe/ sem alterar a biblioteca de 91 ícones. `ContextualActionCard` usa callbacks (sem APIs de produção); adaptação DS isolada e dados fictícios. Validação visual em navegador e paridade final do tema escuro pendentes. Nenhum app modificado.

## V3.3.2 — Padrão oficial único de card de ações contextuais
Por aprovação do responsável, o único layout oficial é o de Simulações: vidro, desfoque, pop sequencial e retração horizontal de 51 px com ações laterais. O layout de Minhas OS da V3.3.1 foi descontinuado, preservado no histórico Git; as ações de OS podem ser fornecidas ao mesmo componente via primaryActions/secondaryActions. Pílulas de status adotam o modelo de Minhas OS: sempre caixa alta, 10 px, peso 800, raio 999 px, padding 4 × 10 px, sem ponto decorativo. Cores semânticas mantidas. A galeria tem 24 demonstrações. Nenhum aplicativo foi alterado; integração futura deve usar o padrão único. SVGs originais preservados.

## V3.3.3 — Ícones oficiais no card contextual
O card e sua demonstração usam exclusivamente os SVGs da biblioteca oficial, IDs agendar, em contato, abandonar, compartilhar, editar, duplicar, rota_localização_mapa, ligar, social_whatsapp, abrir. Os SVGs históricos do Equipe permanecem apenas como referência; não são usados no card. Animação, geometria e pílulas V3.3.2 preservadas. Nenhum aplicativo alterado.

## V3.3.4 — Pop-up universal de compartilhamento
Regra global aprovada: toda ação Compartilhar abre ShareModal; não envia ou salva diretamente. Título e identificação configuráveis; opções Enviar no WhatsApp, Salvar imagem e Salvar PDF. SVGs oficiais social_whatsapp, imagem, PDF e fechar. Referência: TeamQuoteHistoryTools.tsx do Equipe. O card contextual abre o modal, com callbacks de ação por formato; demonstração fictícia sem envio real. A integração nos apps permanece pendente. Tema escuro adaptado aos tokens do DS.

## V3.3.5 — Atualizar: animação universal
Ícone oficial `atualizar.svg` (ID preservado) espelhado horizontalmente na versão otimizada; o original histórico permanece arquivado. `RefreshButton` executa a atualização uma única vez, anima apenas o ícone no sentido horário, 360°/600 ms, e completa a última volta após conclusão ou erro; bloqueia cliques duplicados durante a operação. Respeita movimento reduzido. A aba Animações contém exemplos rápido e demorado. Cabeçalho secundário utiliza automaticamente RefreshButton para ação atualizar. Integração nos aplicativos pendente.

## V3.3.6 — Recursos oficiais
Aba Recursos reúne logos, etiqueta vermelha de serviços, pin laranja da agenda, calendário ilustrado e cinco cores do bloco de notas do Equipe. Originais enviados e código histórico recuperado incluídos no ZIP. As pranchetas originais foram preservadas byte a byte; recortes ajustam apenas viewBox e separam rótulos. A aparência dinâmica do calendário e lembretes depende dos TSX/CSS originais. Nenhum aplicativo alterado.

## V3.3.7 — Condições comerciais e Elegibilidade
Dois ícones oficiais extraídos da prancheta enviada `outros 2.svg` (respectivamente percentual em quadrado e lista de critérios). IDs `condicoes_comerciais` e `elegibilidade`, categoria Gestão. Arquivos isolados originais preservam o path e traço 42.33; versão otimizada aplica transformação afim uniforme para grade 24 × 24, traço 1.5, currentColor. 93 ícones oficiais. Nenhum outro SVG ou aplicativo alterado.

## V3.3.8 — Formas de pagamento
Oito vetores coloridos oficiais extraídos de `cartões.svg`: Pix, Diners Club, Visa, Mastercard, Elo, American Express, Hiper e Hipercard. Prancheta original preservada byte a byte em `assets/originals/cartoes.svg`; grupos originais isolados em `assets/pagamentos/`, sem redesenho nem recoloração, apenas enquadramento ajustado para cada arte. Galeria Recursos → Formas de pagamento e ZIP atualizado com 28 arquivos. 93 ícones de interface preservados; nenhum aplicativo alterado.

## V3.3.9 — WhatsApp oficial atualizado
`social_whatsapp.svg` substituído pelo desenho enviado em `att whatsapp.svg`: telefone preenchido e balão contornado. Os dois paths da prancheta são preservados no SVG de origem isolado; a versão otimizada usa transformação uniforme para grade 24 × 24, contorno 1.5 e currentColor. ID, nome, categoria e total de 93 ícones mantidos. Galeria, registro TypeScript e SVG embutido do compartilhamento sincronizados. Versão anterior arquivada em documentation/originals/social_whatsapp-v3.3.8.svg. Nenhum aplicativo alterado.

## V3.3.10 — PDF oficial atualizado
`PDF.svg` substituído pelo desenho enviado em `att pdf.svg`: documento com contorno arredondado e letras PDF preenchidas em vetor. Os dois paths originais foram isolados da prancheta; normalização uniforme à grade 24 × 24, contorno 1.5 e currentColor. ID PDF, categoria Ações e total de 93 ícones preservados. Registro TypeScript, galeria e pop-up de compartilhamento sincronizados. Versão otimizada anterior arquivada em documentation/originals/PDF-v3.3.9.svg. Nenhum aplicativo alterado.

## V3.3.11 — Busca expansível com cadastro (padrão global aprovado)
Em todas as páginas com botão de novo cadastro e lupa na mesma régua, use `BuscaCadastro` de `src/components/index.tsx` e seus estilos de `src/components/components.css`. Estado fechado: botão primário azul #00759C com ícone oficial novo_mais e rótulo branco; lupa à direita; ação secundária opcional. Estado aberto: botão primário reduzido a 42 × 42 px somente com o + (continua funcional e com nome acessível); ação secundária recolhe e fica indisponível para foco e clique; campo ocupa o espaço restante. Fechar restaura a régua, limpa o filtro e devolve o foco à lupa. Escape fecha a busca. Transição 280 ms, respeita prefers-reduced-motion; temas claro/escuro. Plus Jakarta Sans, 11 px (campo peso 500, placeholder 400); altura visual 42 px, exceção aprovada para esta régua; ícones oficiais 22 px com traço 1,5 px. Em Equipes a ação secundária Testar acesso usa o ID oficial `token`. Não confundir com buscas sem ação de cadastro, que preservam sua variante. Integração local do Gestão via instalador Equipes OKC 02–03; validação visual e publicação dos apps independentes.

## V3.3.12 — Lupa oficial universal (referência Agendamentos)
Substitui o estilo de lupa da V3.3.11 e as variantes anteriores: somente o ícone oficial buscar, sem superfície, borda ou sombra no botão; fechar usa o SVG oficial fechar. Campo com fundo #EAF5FB, borda 1.5 px #007FA6 e raio 13 px, conforme Agendamentos. Expansão direita→esquerda em fluxo (sem sobrepor vizinhos), 360 ms cubic-bezier(.2,.8,.2,1), opacidade/borda 240 ms. Botão de cadastro reduz a +, ações secundárias recolhem. Plus Jakarta Sans 11 px, peso 500 e placeholder 400; ícones 22 px/1.5 px. BuscaCadastro e BuscaExpansivel atualizados; tema escuro e movimento reduzido preservados. Galeria legada e migração de telas que não usam os componentes compartilhados ainda pendentes. Gestão: instalador OKC 04, sem publicação de produção.

## V3.3.13 — PIN ativo e inativo
Ícones oficiais `pin-on.svg` e `pin-off.svg` extraídos da prancheta enviada att2.svg: escudo com confirmação e escudo riscado. Geometria original preservada, transformação uniforme à grade 24 × 24, contorno nominal 1,5 e currentColor. IDs pin-on e pin-off; categoria Gestão. 95 ícones oficiais. Registro TypeScript, manifesto e galeria de ícones atualizados. Integração local da listagem Equipes via teste de layout 04; layout experimental ainda não é padrão global. Sem publicação de aplicativo.

### Errata V3.3.13 — renderização PIN
Coordenadas dos dois vetores normalizadas diretamente na grade 24 × 24, eliminando o grupo com transformação e traço 42.33, incompatível com vector-effect: non-scaling-stroke. Desenhos originais preservados, sem alterar IDs. Correção nos SVGs otimizados, registro e galeria; teste isolado em Chromium confirmou a eliminação dos quadrados. Integração local Gestão: teste de layout 05.

## V3.4.0 — Página em camadas (Layered Page)
Padrão oficial preferencial para todas as páginas internas do Gestão, aprovado a partir de Equipes teste 12. Não altera automaticamente Equipe nem Calculadora.
- Cabeçalho azul institucional #00759C, fixo/sticky durante o gesto, altura visual 40 px mais área segura, título em caixa de frase à esquerda junto à seta, ícones oficiais de 22 px com traço de 1,6 px; ações reais à direita. Não duplicar título/voltar quando redundantes.
- Superfície contínua, branca (ou token escuro correspondente), raio superior 22 px, margens internas 15 px. Não eliminar cards funcionais, mapas, gráficos ou informações necessárias.
- Variantes Layered List, Layered Details e Layered Dashboard. Componente estrutural `LayeredPage` em src/components/index.tsx, CSS em src/components/components.css.
- Listagens: indicadores em linha com sublinhado ativo; lupa expansível conforme BuscaCadastro; divisórias discretas e respiro. Detalhes: seções contínuas e ações contextuais preservadas. Dashboard: preservar indicadores e navegação.
- Atualização por gesto: deslocar somente a superfície; limiar aproximado de 90 px; ícone oficial Atualizar branco sobre azul, gira enquanto a atualização real está pendente; retorno suave, cancelamento de gesto curto e proteção contra duplicação. Usar quando houver callback real de atualização, sem inventar chamadas ou recarregar silenciosamente a página. Não retirar a única ação funcional de atualização antes de integrar o gesto; acessibilidade por teclado preservada.
- Cadastro/edição: Bottom Sheet quando adequado, rolagem interna, cabeçalho e ação de salvar fixos; Toast oficial após gravação confirmada. Não mudar validação ou regras de negócio como parte da migração visual.
- Cabeçalhos e componentes anteriores mantidos por compatibilidade. O componente estrutural não executa requisições: cada módulo integra seus próprios eventos. Sem alteração de SVGs ou publicação de aplicativos.

## V3.4.1 — Header em camadas com submenu segmentado
Padrão oficial para páginas do Gestão que possuem navegação secundária, aprovado em Orçamentos (teste 08, 04/12/2026). A variante sem submenu da V3.4.0 permanece válida.
- Primeira linha: header institucional #00759C, 40 px + safe area, título à esquerda junto ao SVG Voltar e ações contextuais (Mais opções quando aplicável), SVGs oficiais 22 px / traço 1,6 px.
- Segunda linha, ainda na camada azul: host de 38 px, margens laterais 15 px e respiro inferior de 6 px. Barra segmentada de 32 px, fundo #00658A, raio 8 px, padding 3 px e gap 4 px; largura máxima 1230 px.
- Segmentos de 26 px, largura igual, raio 5 px, sem bordas, sombras ou sublinhado. Ativo: fundo #007FA6, texto #FFFFFF, peso 600; inativo: fundo transparente, texto #D6EDF4, peso 400. Plus Jakarta Sans 11 px, line-height 1.3. Transição de cor/fundo de 180 ms; respeitar preferência de movimento reduzido e foco de teclado.
- Superfície contínua branca (escura no tema correspondente) com raio superior 22 px começa abaixo do submenu. Indicadores e lupa permanecem na superfície, com o padrão aprovado em Equipes. O submenu não substitui filtros de status.
- Header e submenu permanecem juntos e imóveis no Pull to Refresh; somente a superfície se desloca. Sem submenu, não reservar espaço adicional. Altura visual do conjunto com submenu: 78 px + safe area.
- Reutilizar `LayeredPage` com prop opcional `submenu={{options:[{id,label}],value,onChange,label}}` ou `LayeredSubmenu`. Estado ativo e ações reais controlados pelo módulo; não mudar filtros ou regras de negócio. O componente não implementa o gesto de atualização por si só.
- Referência visual: Orçamentos → Clientes / Equipes / Parceiros. Mesmas cores no tema escuro; não usar seleção branca nem recuperar o antigo bloco azul-claro.


## V3.4.2 — 17/12/2026

97 ícones. A prancha `documentation/originals/ATT3.svg` atualiza `PDF` e acrescenta `CSV` e `extrato`. Usar `PDF` para documentos, `CSV` para exportação tabular e `extrato` para consultar movimentações.

## V3.4.3 — Pix 2

98 ícones. `pix2.svg` identifica Pix registrados na Carteira. O logo de pagamento `pagamento-pix` permanece inalterado.

## V3.4.4 — Ícones compartilhados de produtos e serviços (18/12/2026)

169 ícones oficiais no total: 98 ícones anteriores preservados e 71 SVGs novos (31 categorias principais, 37 variações e 3 medidas). As variações possuem IDs com prefixo da categoria, por exemplo `sofa_comum`, `poltrona_comum`, `poltrona_ornamental`, `cadeira_comum` e `cadeira_ornamental`. O índice `manifest.json` documenta categoria, tipo, vínculo `parent` e rótulo da variação. As medidas G/M/P pertencem ao grupo Medidas, sem vínculo a um produto específico.

Pranchas originais arquivadas integralmente em `documentation/originals/icones-calculadora-principais.svg` e `documentation/originals/icones-calculadora-variacoes.svg`. Cada SVG em `icons/originals` contém apenas sua geometria original, sem o rótulo da prancha; em `icons/optimized`, a geometria é enquadrada uniformemente em 24 × 24 com currentColor e peso proporcional ao traço original (adaptativo via --sw), preservando a legibilidade dos detalhes. Não aplicar aumento uniforme de traço de ícones de interface aos desenhos de produtos.

Disponíveis na galeria Ícones, manifesto e registro TypeScript para uso por Calculadora, Gestão, Equipe e Parceiros. Não dependem de preços nem de regras comerciais. Nenhum aplicativo consumidor foi alterado ou publicado. IDs anteriores e componentes existentes permanecem intactos.

## V3.4.5 — Renderização dos ícones de produtos

Correção técnica dos 71 SVGs de produtos e medidas. Coordenadas normalizadas diretamente na grade 24 × 24, sem transformação de escala ou cálculos CSS de espessura. Traço explícito em unidades da grade, com mínimo visual de 0,85 para a linha dominante dos desenhos contornados. Proporção entre traços de detalhe preservada; formas preenchidas, identificadores, geometria original e ícones anteriores intactos. A galeria e ImpertisiIcon permitem ajuste de espessura por valores numéricos; a cor permanece currentColor. Os arquivos originais e pranchas permanecem inalterados. Nenhum aplicativo consumidor foi alterado.

## V3.4.6 — Formas de pagamento

Dois novos ícones oficiais Financeiro, extraídos da prancha original `documentation/originals/att5.svg`: `dinheiro` e `transferencia`. Geometria preservada e normalizada em 24 × 24, currentColor, traço 1,5 e extremidades arredondadas. Usar `pix2` para Pix e `pagamentos` para cartões de crédito e débito. Disponíveis na galeria e registro TypeScript; 171 ícones no total. Nenhum app consumidor foi alterado ou publicado.

## V3.4.7 — Atualização do ícone de cartão

O ícone `pagamentos` passa a usar exclusivamente o cartão da prancha `documentation/originals/att5-cartao.svg`, sem alterar seu ID. Aplicável a débito e crédito. Pix usa `pix2`, sem alteração. Mantidos os 171 ícones e demais desenhos. Nenhum app consumidor foi publicado.

## V3.4.8 — Listas suspensas do Gestão

Listas suspensas do Gestão (incluindo Sheet Modal e simulador de taxas): até 6 opções visíveis, demais opções acessíveis por rolagem interna, sem barra de rolagem. Fonte Plus Jakarta Sans 12 px, opção com altura mínima de 36 px. Limitar também à altura disponível da tela. Não usar esta regra para menus de ações, calendários ou listas comuns.
Classe oficial reutilizável: `.ids-six-options`; demonstração na galeria. Aplicativos consumidores devem aplicar a regra aos seus seletores existentes.
