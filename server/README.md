# My Finances — API

Backend de verdade para o My Finances. É o desafio 9 do guia: trocar o json-server por um servidor
real com JWT. **Os endpoints são os mesmos do json-server**, então o `API_URL`
(`http://localhost:3000`) e os services do Angular continuam funcionando sem mudança.

## Stack

| Peça      | Escolha                           | Por quê                                                             |
| --------- | --------------------------------- | ------------------------------------------------------------------- |
| Runtime   | Node 24 rodando TypeScript direto | `node src/server.ts`, sem build, `tsx` nem `ts-node`                |
| Framework | Express 5                         | simples, e erros em rotas `async` já caem no tratador de erros      |
| Banco     | SQLite via `node:sqlite` (nativo) | o banco é um arquivo; nada para instalar                            |
| Validação | Zod 4                             | valida body e query em tempo de execução e gera os tipos TypeScript |
| Auth      | JWT (`jsonwebtoken`) + `bcryptjs` | token assinado de verdade; senha guardada como hash                 |

## Como rodar

```bash
cd server
npm install
cp .env.example .env   # depois troque o JWT_SECRET: openssl rand -hex 32
npm run dev            # reinicia sozinho ao salvar um arquivo
```

> Pare o json-server antes: os dois usam a porta 3000.

Da raiz do projeto também dá: `npm run server` (só a API) ou `npm run dev:server` (API + Angular).

Na primeira execução o banco `data/my-finances.db` é criado com os mesmos dados do `api/db.json`.
**Login:** `demo@finance.com` / `123456`.

| Script              | O que faz                                               |
| ------------------- | ------------------------------------------------------- |
| `npm run dev`       | sobe a API em modo watch                                |
| `npm start`         | sobe a API sem watch                                    |
| `npm run db:reset`  | apaga tudo e recria os dados de exemplo                 |
| `npm run typecheck` | confere os tipos com o `tsc` (o Node só apaga os tipos) |

## Endpoints

| Método | URL                 | Auth | Body                                                      | Resposta               |
| ------ | ------------------- | ---- | --------------------------------------------------------- | ---------------------- |
| POST   | `/auth/login`       | —    | `{ email, password }`                                     | 200 `{ token, user }`  |
| POST   | `/auth/register`    | —    | `{ name, email, password }`                               | 201 `{ token, user }`  |
| GET    | `/auth/me`          | ✔    | —                                                         | 200 `user`             |
| GET    | `/categories`       | ✔    | —                                                         | 200 `Category[]`       |
| GET    | `/categories/:id`   | ✔    | —                                                         | 200 `Category`         |
| POST   | `/categories`       | ✔    | `{ name, color, icon, type }`                             | 201 `Category`         |
| PUT    | `/categories/:id`   | ✔    | `{ name, color, icon, type }`                             | 200 `Category`         |
| DELETE | `/categories/:id`   | ✔    | —                                                         | 204                    |
| GET    | `/transactions`     | ✔    | —                                                         | 200 `Transaction[]`    |
| GET    | `/transactions/:id` | ✔    | —                                                         | 200 `Transaction`      |
| POST   | `/transactions`     | ✔    | `{ description, amount, type, categoryId, date, notes? }` | 201 `Transaction`      |
| PUT    | `/transactions/:id` | ✔    | `{ description, amount, type, categoryId, date, notes? }` | 200 `Transaction`      |
| DELETE | `/transactions/:id` | ✔    | —                                                         | 204                    |
| GET    | `/health`           | —    | —                                                         | 200 `{ status: "ok" }` |

`Category`, `Transaction` e `user` têm exatamente o formato das interfaces de `core/models`.
O `user` nunca traz senha.

**Query params das listas** (mesmos nomes do json-server 0.17):

- `_sort` e `_order`: `?_sort=name`, `?_sort=date&_order=desc`, `?_sort=type,date&_order=asc,desc`.
  - Categorias: `id`, `name`, `type`.
  - Transações: `id`, `date`, `amount`, `description`, `type`, `categoryId`.
- Filtros: `type` (as duas listas); `categoryId`, `date_gte` e `date_lte` (transações).
  Ex.: `/transactions?categoryId=3&date_gte=2026-10-01&date_lte=2026-10-31`.

## Autenticação

1. O front chama `POST /auth/login` e recebe `{ token, user }`.
2. Guarda isso e manda `Authorization: Bearer <token>` em toda requisição (o `authInterceptor`).
3. Token ausente, inválido ou vencido → **401**, e o `errorInterceptor` desloga.

**O que muda no passo 4 do guia:**

- O login é `POST /auth/login` com email e senha no body, e não `GET /users?email=X&password=Y`.
  Senha na URL acaba gravada em logs e no histórico do navegador.
- O token vem pronto e assinado pelo servidor, então não precisa inventar um com `btoa`.
  Um token inventado é recusado com 401.
- Credencial errada responde **401** `{ "message": "Invalid email or password." }`, e não lista vazia.

> ⚠️ O próprio login com senha errada também responde 401. Se o `errorInterceptor` deslogar em
> todo 401, ele vai disparar nesse caso também. Pense em como tratar a requisição de login de um
> jeito diferente, para mostrar a mensagem no formulário.

**`AUTH_REQUIRED` (no `.env`)**: com `false`, uma requisição **sem** token age como o usuário demo.
Assim a API já funciona antes de você terminar os passos 4 e 5. Requisição **com** token é sempre
validada. Quando o `authInterceptor` estiver pronto, mude para `true`.

Cada usuário só enxerga os próprios dados: pedir o id de uma categoria de outra pessoa dá 404.

## Regras validadas no servidor

O Angular valida no formulário, mas a API valida de novo, porque qualquer um pode chamá-la
direto (curl, Postman...).

| Entidade    | Regra                                                                                 |
| ----------- | ------------------------------------------------------------------------------------- |
| Category    | `name` de 2 a 30 caracteres; `color` hex (`#16a34a`); `icon` = 1 emoji; `type` válido |
| Category    | não pode ser apagada se tiver transações (**409**)                                    |
| Category    | não pode trocar de `type` se tiver transações (**409**)                               |
| Transaction | `description` de 3 a 60 caracteres; `amount` > 0 (arredondado para centavos)          |
| Transaction | `date` real no formato `YYYY-MM-DD` e não futura                                      |
| Transaction | `categoryId` precisa existir, ser do usuário e ter o mesmo `type` da transação        |
| Transaction | `notes` opcional, até 200 caracteres                                                  |

## Formato dos erros

Todo erro devolve JSON com `message`. Erros de validação também trazem `errors`:

```json
{
  "message": "Validation failed.",
  "errors": [{ "field": "date", "message": "Date can't be in the future." }]
}
```

| Status | Quando                                                         |
| ------ | -------------------------------------------------------------- |
| 400    | body ou query inválidos, JSON mal formado, id que não é número |
| 401    | sem token, token inválido ou vencido, credenciais erradas      |
| 404    | recurso não existe (ou é de outro usuário), rota inexistente   |
| 409    | conflito: categoria em uso, e-mail já cadastrado               |
| 500    | erro inesperado (os detalhes aparecem só no terminal da API)   |

## Estrutura

```
server/
├─ src/
│  ├─ server.ts              → ponto de entrada: cria os dados de exemplo e chama listen()
│  ├─ app.ts                 → monta o Express: middlewares, rotas, tratamento de erros
│  ├─ config/env.ts          → lê e valida as variáveis de ambiente
│  ├─ database/              → conexão, tabelas (schema), dados de exemplo, reset
│  ├─ middlewares/           → authenticate (JWT), errorHandler, requestLogger
│  ├─ modules/               → uma pasta por recurso
│  │  ├─ auth/               → login, register, me + users.repository
│  │  ├─ categories/
│  │  └─ transactions/
│  ├─ shared/                → HttpError, ordenação, validações, dinheiro, senha
│  └─ types/express.d.ts     → adiciona req.userId ao tipo do Express
├─ data/                     → arquivo do banco (fora do git)
├─ .env.example              → modelo do .env
└─ tsconfig.json
```

Dentro de cada módulo, a mesma divisão de responsabilidades do front:

- **`*.routes.ts`**: a camada HTTP. Lê a requisição, aplica as regras e responde (como um componente).
- **`*.schemas.ts`**: o formato esperado dos dados, com Zod (como os validators de um formulário).
- **`*.repository.ts`**: o único lugar com SQL (como um service que só fala com a API).

## Testando com curl

```bash
# login
TOKEN=$(curl -s -X POST localhost:3000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"demo@finance.com","password":"123456"}' | node -pe 'JSON.parse(require("fs").readFileSync(0)).token')

# listar
curl -s 'localhost:3000/transactions?_sort=date&_order=desc' -H "Authorization: Bearer $TOKEN"

# criar
curl -s -X POST localhost:3000/categories \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"name":"Gym","color":"#123abc","icon":"🏋️","type":"expense"}'

# tentar apagar uma categoria em uso → 409
curl -s -X DELETE localhost:3000/categories/4 -H "Authorization: Bearer $TOKEN"
```

## Ideias para continuar estudando

- Testes automatizados com `node:test` + `supertest` (o `app.ts` já está separado para isso).
- Limitar as tentativas de login (rate limit) para dificultar ataques de força bruta.
- Refresh token, para o usuário não ser deslogado quando o token vence.
- Migrar para PostgreSQL com um ORM (Prisma ou Drizzle) e comparar com o SQL escrito à mão.
