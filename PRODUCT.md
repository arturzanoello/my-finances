# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Uma pessoa controlando as próprias finanças: registra o que entrou e o que saiu, organiza por categoria e confere o resultado do mês.

Público secundário: quem avalia o projeto como portfólio.

## Product Purpose

O My Finances registra receitas e despesas, associa cada lançamento a uma categoria e mostra o resumo do mês. Funciona bem quando a pessoa lança uma transação rapidamente e entende receitas, despesas e saldo sem precisar fazer contas.

O projeto também existe para estudo de Angular e para portfólio.

## Operating Context

- Lançamento: criar, editar e excluir transações em modais com rota própria (`/transactions/new`, `/transactions/:id`).
- Organização: criar, editar e excluir categorias, separadas em receitas e despesas (`/categories`).
- Conferência: o dashboard resume o mês escolhido, compara as despesas com o mês anterior, calcula quanto da receita foi poupado e lista as últimas transações.
- Acesso: login e cadastro com nome, e-mail e senha.

## Capabilities and Constraints

- Angular 22 com Angular Material e CDK, SCSS por componente. API própria em `server/`; `json-server` como alternativa.
- As funcionalidades existentes devem ser preservadas. A evolução visual é gradual e feita por pedido, nunca um redesenho automático de tudo.
- Interface em inglês, com locale `en-US` e moeda `USD`.
- Termos do produto: Dashboard, Categories, Transactions, Income, Expenses, Balance.
- Transação: descrição, valor, tipo, categoria, data e notas opcionais. Categoria: nome, tipo, cor e ícone emoji escolhidos pela pessoa.

### Em aberto

- O que é obrigatório preservar entre: cards do dashboard, emojis das categorias, cor por categoria e marca com a moeda. Perguntar antes de remover ou substituir qualquer um deles.

## Brand Commitments

- Nome: "my finances", em minúsculas na marca.
- A identidade de livro-caixa é mantida e refinada, não substituída.
- Personalidade pedida: profissional, moderna, sofisticada, limpa e elegante.

## Evidence on Hand

- Dados de demonstração em `server/src/database/seed-data.ts` e `api/db.json`.
- Não há depoimentos, métricas de uso ou clientes. Não inventar.

## Product Principles

1. A informação vem primeiro: valores, datas e descrições pesam mais que a moldura.
2. A mesma tarefa se resolve do mesmo jeito em transações e categorias.
3. Evoluir sem quebrar: mudanças visuais mantêm comportamento, rotas e textos.
4. Mudanças ousadas são descritas ou esboçadas antes de serem construídas.

## Accessibility & Inclusion

Nenhum padrão formal foi definido. O código já oferece foco visível, rótulos ARIA, alvos de toque de 40 a 44px e suporte a `prefers-reduced-motion`; novas mudanças não devem regredir isso.
