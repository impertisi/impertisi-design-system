# Impertisi Design System — V3.2.2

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
