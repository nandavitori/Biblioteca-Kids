# Teca Kids — Backend

API REST da biblioteca infantil **Cantinho da Leitura**: livros, leitores, empréstimos e login do
bibliotecário. Node.js (22.9 ou mais novo), TypeScript, Express e PostgreSQL ([Neon](https://neon.tech)), em MVC.

## Rodar

```bash
npm install
# coloque na raiz o arquivo .env recebido da equipe (veja as variáveis abaixo)
npm run db:setup       # cria as tabelas e o bibliotecário
npm run db:seed        # opcional: livros e leitores do protótipo, para demonstração
npm run dev            # http://localhost:3333/api
```

Produção: `npm run build && npm start`.

| Script | O que faz |
|---|---|
| `npm run dev` | Servidor em modo desenvolvimento (recarrega ao salvar) |
| `npm run build` / `npm start` | Compila para `dist/` e roda a versão compilada |
| `npm run db:setup` | Cria as tabelas que faltam e cria/atualiza o bibliotecário do `.env`. Pode rodar de novo sem perder dados |
| `npm run db:seed` | Cadastra os 9 livros e 8 leitores do protótipo, só se as tabelas estiverem vazias |
| `npm test` | Testes de validação e de integração (veja abaixo) |

### Variáveis de ambiente

| Variável | Para quê |
|---|---|
| `DATABASE_URL` | String de conexão do Neon (já vem com `?sslmode=require`) |
| `JWT_SECRET` | Segredo que assina os tokens de login |
| `ADMIN_USUARIO`, `ADMIN_SENHA` | Bibliotecário criado pelo `db:setup` (senha com 8+ caracteres). Para trocar a senha, mude e rode `db:setup` de novo |
| `CORS_ORIGIN` | Endereço(s) do front, separados por vírgula. Padrão: `http://localhost:5173` |
| `PORT`, `HOST` | Padrão `3333` e `127.0.0.1`. Use `HOST=0.0.0.0` para aceitar conexões de outras máquinas |
| `TZ_BIBLIOTECA` | Fuso usado para a data dos empréstimos. Padrão: `America/Sao_Paulo` |

## Organização (MVC)

```
src/
  repositories/        Contratos (interfaces) de Livro, Leitor, Empréstimo e Bibliotecário
  models/              Implementam os contratos com PostgreSQL: só SQL, não sabem nada de HTTP
  views/               Formatam o JSON das respostas
  controllers/         Recebem a requisição, validam, chamam o repositório e escolhem a visão
  routes/              Ligam URL → controlador e dizem o que exige login
  middlewares/         autenticar (token) e errorHandler
  app.ts               criarApp(dependências): monta a API com os repositórios recebidos
  container.ts         Liga os contratos aos modelos do Postgres (único lugar que faz isso)
  server.ts            criarApp(dependenciasPostgres) e sobe o servidor
  config/database.ts   Conexão com o Postgres (Pool) e helper de transação
  database/            schema.sql, setup (db:setup) e seed (db:seed)
  utils/               Hash de senha (scrypt), token (JWT) e datas
```

**Inversão de dependência:** os controladores não importam os modelos. Cada um recebe os
repositórios de que precisa (`criarLoanController({ books, readers, loans, hoje })`) e só conhece
os contratos de `src/repositories`. Quem escolhe a implementação é `container.ts`. O teste
`test/memoria.test.ts` roda a mesma API com repositórios em memória, sem banco.

## Rotas

Base: `/api`. Rotas marcadas com 🔒 exigem `Authorization: Bearer <token>`.

### Login

| Método | Rota | Respostas |
|---|---|---|
| POST | `/auth/login` — `{ "usuario": "...", "senha": "..." }` | 200 `{ token, expiraEm, bibliotecario }`, 400, 401 |
| GET 🔒 | `/auth/me` | 200, 401 |

O token vale 8 horas.

### Livros

| Método | Rota | Respostas |
|---|---|---|
| GET | `/books?faixa=6-8&q=lua&destaque=true&disponivel=true` (filtros opcionais) | 200, 400 |
| GET | `/books/:id` | 200, 404 |
| POST 🔒 | `/books` | 201, 400 |
| PUT 🔒 | `/books/:id` | 200, 400, 404 |
| DELETE 🔒 | `/books/:id` | 204, 404, 409 (livro emprestado) |

```json
{ "titulo": "A Pipa Azul", "autor": "Mila Santos", "faixa": "3-5", "leituras": 0, "destaqueDoMes": false, "frase": null }
```

- Só `titulo` e `faixa` (`3-5`, `6-8` ou `9-12`) são obrigatórios.
- O `id` é gerado a partir do título (`a-pipa-azul`, `a-pipa-azul-2`...).
- No PUT, campos opcionais não enviados mantêm o valor atual. `"frase": null` apaga a frase.
- Marcar um livro como destaque do mês desmarca o anterior.
- A resposta traz `disponivel`, calculado a partir dos empréstimos em aberto.
- A busca `q` procura no título e no autor, sem diferenciar maiúsculas e acentos.

### Leitores 🔒

| Método | Rota | Respostas |
|---|---|---|
| GET | `/readers` | 200 |
| GET | `/readers/:id` | 200, 404 |
| POST | `/readers` — `{ "nome": "Bruno", "idade": 6, "turma": "1º B" }` | 201, 400 |
| PUT | `/readers/:id` | 200, 400, 404 |
| DELETE | `/readers/:id` | 204, 404, 409 (criança com livro emprestado) |

`nome` é obrigatório e `idade` vai de 3 a 12.

### Empréstimos 🔒

| Método | Rota | Respostas |
|---|---|---|
| GET | `/loans` (empréstimos em aberto) | 200 |
| POST | `/loans` — `{ "bookId": "o-sapo-cantor", "readerId": 2, "dataPrevista": "2026-12-20" }` | 201, 400, 404, 409 (livro já emprestado) |
| PATCH | `/loans/:id/prazo` — `{ "dataPrevista": "2026-12-27" }` (estender) | 200, 400, 404, 409 (já devolvido) |
| PATCH | `/loans/:id/devolucao` | 200, 404, 409 (já devolvido) |

- Datas no formato `AAAA-MM-DD`. Sem `dataPrevista`, o prazo é de 7 dias.
- A data de devolução precisa ser depois de hoje e no máximo 60 dias à frente.
- Para estender, a nova data precisa ser depois da data atual (ou de hoje, se já estiver atrasado).
- Cada empréstimo soma 1 em `leituras` do livro (ranking "Mais lidos").
- O banco garante no máximo um empréstimo em aberto por livro, mesmo com dois pedidos ao mesmo tempo.

### Erros

```json
{ "erro": { "mensagem": "Dados inválidos", "detalhes": ["titulo é obrigatório"] } }
```

## Testes

```bash
npm test
```

- Validações dos controladores, sem banco.
- A API inteira com repositórios em memória (`test/memoria.test.ts`), sem banco.
- Integração: sobe a API e testa login, livros, leitores, empréstimo, extensão do prazo e devolução por HTTP.
  Sem configurar nada, usa um Postgres em memória ([PGlite](https://pglite.dev)).
  Para testar contra o Neon, crie um **branch de testes** e rode com `TEST_DATABASE_URL=... npm test`.
  As tabelas desse banco são esvaziadas no início do teste: nunca use o banco principal.
