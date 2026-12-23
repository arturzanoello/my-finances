# My Finances

Aplicação web de controle financeiro pessoal: registre receitas e despesas, organize por categoria e acompanhe o resumo de cada mês.

Projeto de estudo de Angular, com uma API própria em Express e SQLite. A interface é em inglês.

## Funcionalidades

- **Dashboard:** saldo, receitas e despesas do mês escolhido, comparação das despesas com o mês anterior, percentual da receita poupado e últimas transações.
- **Transações:** criar, editar e excluir, com a lista agrupada por mês.
- **Categorias:** criar, editar e excluir, com nome, tipo, cor e ícone. Uma categoria em uso não pode ser excluída.
- **Conta:** cadastro e login com JWT. Cada usuário só acessa os próprios dados.

## Tecnologias

| Parte    | Tecnologias                                                                 |
| -------- | --------------------------------------------------------------------------- |
| Frontend | Angular 22, TypeScript, Signals, Signal Forms, RxJS, Angular Material, SCSS |
| Backend  | Node.js, Express 5, SQLite (`node:sqlite`), Zod, JWT, bcrypt                |
| Testes   | Vitest                                                                      |

## Como rodar

Pré-requisito: Node.js 24.15 ou superior da linha 24, ou 26+.

1. Clone o projeto e instale as dependências do app e da API:

   ```bash
   git clone https://github.com/arturzanoello/my-finances.git
   cd my-finances
   npm install
   npm --prefix server install
   ```

2. Crie o arquivo de configuração da API:

   ```bash
   cp server/.env.example server/.env
   ```

   Em `server/.env`, troque o `JWT_SECRET` por um valor gerado com `openssl rand -hex 32` e mude `AUTH_REQUIRED` para `true`.

3. Inicie a API e o app juntos:

   ```bash
   npm run dev:server
   ```

4. Abra `http://localhost:4200` e entre com a conta de demonstração:

   - **Email:** `demo@finance.com`
   - **Senha:** `123456`

O banco é criado na primeira execução, com transações de setembro a novembro de 2026. O dashboard abre no mês atual, então volte até esses meses para ver os dados.

## Scripts

| Comando                            | O que faz                                            |
| ---------------------------------- | ---------------------------------------------------- |
| `npm run dev:server`               | Inicia a API (porta 3000) e o app (porta 4200)       |
| `npm start`                        | Inicia só o app                                      |
| `npm run server`                   | Inicia só a API                                      |
| `npm test`                         | Roda os testes                                       |
| `npm run build`                    | Gera o build de produção em `dist/`                  |
| `npm --prefix server run db:reset` | Apaga **todos** os dados e recria os de demonstração |

## Estrutura

```
my-finances/
├─ src/app/
│  ├─ core/        → layout, rotas, guards, interceptors, services e models
│  ├─ features/    → authentication, dashboard, categories, transactions e not-found
│  └─ shared/      → componentes, diretivas, pipes, estilos e funções reutilizáveis
└─ server/         → API REST
```

## Destaques técnicos

- **Estado com signals:** os services guardam as listas, e os totais do dashboard são `computed`. Trocar de mês não faz nova requisição.
- **Rotas com lazy loading:** cada tela é carregada só quando é aberta.
- **Formulários com URL própria:** `/transactions/new` e `/transactions/:id` abrem o diálogo sobre a lista. Categorias funcionam do mesmo jeito.
- **Sessão:** guards protegem as rotas e interceptors enviam o token. Se a sessão expira, a pessoa volta para a página em que estava depois do login.
- **Validação nos dois lados:** o formulário orienta quem usa, e a API valida tudo de novo.
- **Valores em centavos no banco:** evita erros de arredondamento com números decimais.

## API

Endpoints, regras de validação e formato dos erros estão no [README da API](server/README.md).
