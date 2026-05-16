# Protótipo — Tela de Retenção

Convenções específicas desta pasta. Tokens, paleta, escala tipográfica e regras gerais de marca estão em `../ArenaCash-Kit/design-system-arenacash.md` — não duplicar aqui.

## Arquivos
- `index.html` — uma `<article class="screen-wrapper" data-screen="...">` por tela, modais como filhos do `.phone-screen` ao qual pertencem
- `style.css` — tokens em `:root`, depois componentes na ordem em que aparecem no HTML
- `script.js` — vanilla, sem libs. Carregado no fim do `<body>`. IIFE com estado interno (pilha de navegação)

## Modos: app vs demo
- **App mode (padrão):** uma tela visível por vez, labels `Tela 01 · Gatilho` escondidos. Body recebe `.app-mode`. Tela ativa marcada com `.is-active`
- **Demo mode:** todas as 3 telas + labels visíveis. Ativado pelo toggle no topo da página. Body recebe `.demo-mode`

## Frame mobile
- Largura fixa: 390px (iPhone 14/15)
- `.phone-frame` com `border-radius: 36px` simula bordas do device
- `.phone-statusbar` no topo (9:41 + ícones signal/wifi/battery em SVG inline)
- `.phone-screen` é o canvas, `min-height: 720px` pra não colapsar
- Telas com bottom tab levam classe `.has-tabbar` no `.phone-screen` (sobe o logo PA)

## Componentes que emergiram nesta iteração

| Componente | Quando usar |
|------------|-------------|
| `.app-header` | Header interno do app (título + ícone à direita ou botão Voltar) |
| `.profile-card` | Bloco de identidade (avatar + nome + plano), fundo `surface/secondary` |
| `.menu-list` + `.menu-item` | Listas de config agrupadas com borda única externa |
| `.section-label` | Label estilo PA (`C O N T A`, letter-spacing `0.18em`) |
| `.loss-summary` | Card preto com valores — usar pra criar peso visual em momentos críticos |
| `.exit-card` | Card clicável com ícone + body + chevron (padrão de escolha de caminho) |
| `.exit-card-pill` | Tag "Recomendado" verde — no máximo 1× por tela |
| `.danger-link` | CTA destrutivo discreto: borda neutra + texto `semantic/error`, sem fundo |
| `.tertiary-button` | Link sublinhado pra ação de baixa fricção (escape hatch) |
| `.success-screen` | Tela de fim de fluxo — centralizada, sem app-header, ícone grande no topo |
| `.btn-primary` / `.btn-secondary` | Botões padrão; sombra coral aparece só no primário |
| `.bottom-tab` | 5 abas fixas (Home, Investir, Carteira, Cripto, Perfil), uma `.active` |
| `.pa-logo` | Wordmark Product Arena (Archivo 900 vermelho), `position: absolute` no canto |
| `.modal` + `.modal-sheet` | Bottom sheet sobre o frame. Sempre dentro do `.phone-screen` da tela que o dispara. Backdrop fecha ao clicar |
| `.field` + `.field-error` | Wrapper de input/select/textarea com label acima e área de erro abaixo. Erro vai em `[data-error-for="<id>"]` |
| `.checkbox-row` | Checkbox grande dentro de bloco clicável (fundo `surface/secondary`) |
| `.toast` | Feedback efêmero (2,6s). Criado on demand pelo JS, fica no topo da viewport |

## Interatividade (data-attrs)

Tudo via delegação de eventos no `document`. Atributos disponíveis:

| Atributo | Comportamento |
|----------|---------------|
| `data-nav-to="<screen>"` | Navega pra tela. `"profile"` reseta a pilha (home) |
| `data-nav-back` | Pop da pilha. Botão `<` Voltar usa isso |
| `data-modal-open="<name>"` | Abre `#modal-<name>` |
| `data-modal-close` | Fecha o modal pai (também usado no backdrop) |
| `data-error-for="<input-id>"` | Container onde a mensagem de erro do input aparece |

Pilha de navegação no `script.js` — `Voltar` usa `screenStack.pop()`, não hardcoded.

## Convenções de form
- `<form novalidate>` sempre. Validação manual no `submit`, mensagens em pt-BR diretas ("Escolhe um motivo.", não "Campo obrigatório")
- Botões que dependem de validação reativa (checkbox marcado, texto bate com padrão) levam `disabled` inicial + `data-validates="true"` (usado pelo `closeModal` pra resetar)
- Após submit válido: fecha modal → `showToast(...)` → `navigateTo('profile')`
- Erro de campo limpa ao usuário começar a editar de novo

## Ícones
- SVG inline estilo Lucide, stroke 2px, sem dependência externa
- Tamanho via container (`.icon-btn`, `.exit-card-icon`, etc.), não no SVG
- Cor herda de `currentColor` — controlar pelo parent

## Mock data
- Personagem fixa: **Marina Santos** (`marina.santos@email.com`)
- Plano: Pro, R$ 19,90/mês
- Saldo: R$ 8.420,50 · Rendimento 30d: +R$ 47,80 · Reativação: 15/06/2026
- Valores baseados nos ranges do Q1 (ticket Pro ~R$ 2.300, AUM/cliente Pro ~R$ 70k)
- Datas no formato `DD/MM/AAAA`
- **Manter consistência entre as 3 telas** — mesmo nome, mesmo saldo, mesma data

## Preview local
- `python3 -m http.server 8910` dentro desta pasta
- Abrir direto pelo Finder (`file://`) pode bloquear o CSS em alguns browsers — sempre servir via HTTP
