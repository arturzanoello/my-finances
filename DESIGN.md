---
name: My Finances
description: Um livro-caixa moderno, preciso e silencioso
colors:
  ledger-paper: "#f3f5f0"
  sheet: "#ffffff"
  ledger-ink: "#163829"
  ink-soft: "#4d5f55"
  rule: "#d9dfd4"
  rule-strong: "#a3b1a2"
  field-line: "#7b8a80"
  income-green: "#1a7034"
  expense-red: "#b42318"
typography:
  headline:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(1.75rem, 1.45rem + 1vw, 2.375rem)"
    fontWeight: 800
    lineHeight: 1
    fontVariation: "'wdth' 68"
  title:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 800
    lineHeight: 1
    fontVariation: "'wdth' 68"
  row:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 600
    lineHeight: 1.3
    fontVariation: "'wdth' 87.5"
  body:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  action:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
  label:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
rounded:
  control: "4px"
  dialog: "6px"
components:
  button-primary:
    backgroundColor: "{colors.ledger-ink}"
    textColor: "{colors.ledger-paper}"
    typography: "{typography.action}"
    rounded: "{rounded.control}"
    padding: "0 1.25rem"
    height: "2.75rem"
  button-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.ledger-ink}"
    typography: "{typography.action}"
    rounded: "{rounded.control}"
    height: "2.75rem"
  button-danger:
    backgroundColor: "{colors.expense-red}"
    textColor: "{colors.sheet}"
    typography: "{typography.action}"
    rounded: "{rounded.control}"
    height: "2.75rem"
  input:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ledger-ink}"
    rounded: "{rounded.control}"
    padding: "0 0.875rem"
    height: "3rem"
  dialog:
    backgroundColor: "{colors.ledger-paper}"
    textColor: "{colors.ledger-ink}"
    rounded: "{rounded.dialog}"
    width: "min(26rem, calc(100vw - 2rem))"
---

# Design System: My Finances

> Os valores do cabeçalho são os que o código usa hoje. Os trechos marcados **Direção** descrevem para onde evoluir e ainda não estão implementados. Cada um é aplicado só quando a tela correspondente for trabalhada, a pedido.

## Overview

**Creative North Star: "O livro-caixa moderno"**

A identidade vem da contabilidade em papel: tinta verde-escura, linhas finas separando lançamentos e números alinhados. Fica a disciplina do livro-caixa, sai a encenação. O que organiza a informação permanece; o que só imita papel é retirado aos poucos.

O resultado deve parecer profissional, moderno e sofisticado por precisão: poucos tamanhos de texto, alinhamentos exatos, espaço bem distribuído e cor usada com motivo.

**Key Characteristics:**

- Linhas finas estruturam a página; caixas são exceção.
- Tinta verde-escura para texto e ações principais.
- Archivo como única família, com títulos condensados.
- Valores monetários alinhados à direita, com algarismos de largura igual.
- Dashboard, listas, formulários e modais com as mesmas peças.

## Colors

Verde-escuro sobre papel claro, com verde e vermelho reservados ao significado financeiro.

### Primary

- **Ledger Ink** (`ledger-ink`): texto principal, valores de despesa, card de saldo, botões primários, aba ativa e foco.

### Neutral

- **Ledger Paper** (`ledger-paper`): fundo da aplicação, do cabeçalho e dos modais.
- O bloco sólido em tinta marca só o saldo, no dashboard, e a capa do login.
- **Sheet** (`sheet`): campos, cards de receitas e despesas e coluna de login.
- **Ink Soft** (`ink-soft`): texto secundário e ícones em repouso.
- **Rule** (`rule`) e **Rule Strong** (`rule-strong`): linhas entre itens e linhas de cabeçalho. Só para linhas: não têm contraste para texto.
- **Field Line** (`field-line`): contorno de campos.

### Semantic

- **Income Green** (`income-green`): receitas e variações favoráveis.
- **Expense Red** (`expense-red`): variações desfavoráveis, erros e exclusão.

O fundo é quase neutro, com apenas um resíduo de verde. A cor da marca vem da tinta, concentrada no saldo, nos botões e na aba ativa.

### Named Rules

**The Meaning Rule.** Verde e vermelho só aparecem quando informam algo: tipo, variação, erro ou exclusão. O sinal (+ ou −) sempre acompanha a cor.

**The Same Amount Rule.** Uma despesa é sempre em tinta, em todas as telas: gastar não é erro. Receita usa `income-green`. O vermelho fica para erros, exclusões, alertas e variações desfavoráveis; sobre fundo em tinta, use `--red-on-ink` e `--green-on-ink`. A única exceção é o livro-caixa ilustrativo da capa do login, que mostra saídas em vermelho e entradas em verde.

## Typography

**Display / Body Font:** Archivo, com `system-ui` como alternativa. A largura variável cria a hierarquia sem uma segunda família.

### Hierarchy

- **Headline** (800, largura 68%): título de página, um por tela.
- **Title** (800, largura 68%): título de modal.
- **Row** (600, largura 87.5%): descrição e valor de cada lançamento; valores em peso 700.
- **Body** (400): textos corridos e campos.
- **Action** (600): botões e navegação.
- **Label** (600): rótulos de campo. O mesmo tamanho em peso 400 serve a metadados.

**Direção:** eliminar tamanhos quase iguais (0.8125, 0.875 e 0.9375rem) e suavizar o peso 800 dos títulos se o fundo neutro os deixar pesados demais.

### Named Rules

**The Tabular Rule.** Todo valor monetário, data ou percentual em coluna usa `font-variant-numeric: tabular-nums`.

**The Condensed Rule.** A largura de 68% é só para títulos e números de destaque. Nunca em textos corridos, rótulos ou botões.

## Layout

- Cabeçalho e conteúdo compartilham a mesma margem lateral, `clamp(1rem, 4vw, 3rem)`.
- Cabeçalho em duas linhas no celular e em uma a partir de 640px; login dividido em duas colunas a partir de 960px. Abaixo disso, o painel do login mostra só marca e título.
- Cards e grupos de categorias quebram sozinhos com `auto-fit`; a linha de transação se adapta ao próprio contêiner (34rem).
- Alturas mínimas: 2.75rem para botões, 3rem para campos, 3.25 a 3.75rem para linhas de lista.

**Direção:** adotar uma escala única de espaçamento (4, 8, 12, 16, 24, 32, 48px) no lugar dos valores avulsos e limitar a largura do conteúdo em telas grandes, para que a descrição não fique longe demais do valor.

### Named Rules

**The Rhythm Rule.** Espaço menor dentro de um grupo, maior entre grupos. Se tudo tem a mesma distância, a hierarquia sumiu.

## Elevation & Depth

Superfícies planas. A profundidade vem do contraste entre fundo, folha e tinta, e das linhas finas. Só o que flutua sobre a página, como modal e lista suspensa, pode ter sombra, discreta.

### Named Rules

**The Flat Page Rule.** Nada que esteja apoiado na página projeta sombra.

## Shapes

- Controles e cards com cantos de 4px; modais com 6px.
- Círculo apenas na moeda da marca. Emojis aparecem soltos, sem fundo.
- A cor da categoria é sempre um marcador de 8px antes do nome (`.category-mark`), nunca fundo ou marca-texto.
- Linhas de 1px. A linha dupla marca a seção ativa e o total do livro-caixa.

**Direção:** a linha dupla é a assinatura visual e fica restrita a esses dois usos.

## Components

As peças compartilhadas ficam em `src/app/shared/styles/` e são carregadas uma vez por `src/styles.scss`, como classes globais. O SCSS de cada componente guarda só o que é próprio dele.

| Arquivo | Peças |
|---|---|
| `_tokens.scss` | Paleta, `--ink-hover`, `--ink-tint`, `--green-on-ink`, `--red-on-ink`, `--radius` |
| `_button.scss` | `.button` e variantes |
| `_row-action.scss` | `.row-action`, `.row-action--danger` |
| `_form-field.scss` | `.form-field` e partes, `.error` |
| `_dialog.scss` | `.dialog`, `.dialog__actions` |
| `_ledger.scss` | `.page-head`, `.title`, `.ruled-list`, `.category-mark`, `.entry__*` (partes da linha), `.status` |

### Buttons

Sólidos e diretos. Primário em tinta, silencioso transparente e perigo em vermelho. Hover clareia a tinta, escurece o vermelho ou aplica 8% de tinta no silencioso. Foco com contorno de 2px. Desabilitado com opacidade de 0.55.

Uma única peça, `.button`, com as variantes `--quiet` e `--danger` e o modificador `--large` (login e cadastro).

### Inputs

Folha branca, contorno `field-line`, rótulo sempre visível acima. Foco escurece o contorno e soma um halo de 3px. O erro aparece abaixo do campo, em vermelho.

Login, cadastro e modais usam a mesma peça: `.form-field`, `.form-field__label`, `.form-field__input` e `.error`. A lista suspensa do Material usa folha branca, texto em tinta e opção ativa em `--ink-tint`.

### Lists

Linhas de lançamento separadas por `rule`, com `rule-strong` no topo. Emoji, descrição com categoria e data logo abaixo, valor à direita, ações discretas e sempre visíveis. Listas longas são divididas por mês, da mais recente para a mais antiga. As peças são `.ruled-list`, `__row` e `__empty`. É o padrão de todas as listagens; uma tabela futura segue as mesmas linhas, alinhamentos e tipografia.

### Cards

Existem apenas para os três indicadores do dashboard, com pesos diferentes. O saldo é a resposta: bloco sólido em tinta, com o maior número da página (até 5.5rem). Receitas e despesas são a explicação: folhas brancas menores, com contorno de 1px e número de até 2.25rem. Todos seguem rótulo com emoji pequeno, valor e nota.

No desktop, o saldo ocupa a coluna maior e os outros dois se empilham ao lado. No celular, o saldo vem no topo e os outros dividem a linha de baixo. O número acompanha a largura do próprio card.

### Dialogs

Título, campos, linha divisória e ações à direita, com a principal por último. A mesma anatomia vale para formulário e confirmação de exclusão.

### Navigation

Barra única no topo. A seção ativa recebe texto em tinta e a linha dupla.

## Do's and Don'ts

### Do:

- **Do** estruturar com alinhamento, espaço e linhas finas antes de pensar em caixas.
- **Do** manter uma única ação primária por tela ou modal.
- **Do** alinhar valores à direita com algarismos tabulares.
- **Do** tratar vazio, carregamento e erro com o mesmo cuidado do estado normal.
- **Do** manter contraste mínimo de 4.5:1 em textos, foco visível e `prefers-reduced-motion`.
- **Do** mudar uma peça compartilhada em vez de criar uma variação local.

### Don't:

- **Don't** colocar card dentro de card, nem usar card para agrupar uma lista.
- **Don't** usar sombras em elementos apoiados na página.
- **Don't** usar gradientes decorativos, vidro fosco ou brilho.
- **Don't** passar de 6px de raio em controles, cards ou modais.
- **Don't** acrescentar ícones, ilustrações ou texturas sem função.
- **Don't** escrever cores da paleta em hexadecimal nos componentes: use os tokens de `src/app/shared/styles/_tokens.scss`.
- **Don't** redesenhar várias telas de uma vez sem pedido explícito.
