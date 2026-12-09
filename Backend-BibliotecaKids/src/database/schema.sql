-- Estrutura do banco. Pode rodar mais de uma vez: só cria o que ainda não existe.

-- Busca sem diferenciar acentos ("lua" encontra "Lúa").
CREATE EXTENSION IF NOT EXISTS unaccent;

CREATE TABLE IF NOT EXISTS books (
  id              TEXT PRIMARY KEY,
  titulo          TEXT NOT NULL CHECK (btrim(titulo) <> ''),
  autor           TEXT,
  faixa           TEXT NOT NULL CHECK (faixa IN ('3-5', '6-8', '9-12')),
  leituras        INTEGER NOT NULL DEFAULT 0 CHECK (leituras >= 0),
  destaque_do_mes BOOLEAN NOT NULL DEFAULT false,
  frase           TEXT,
  -- Ordem de cadastro (o id é texto, então não serve para ordenar).
  ordem           INTEGER GENERATED ALWAYS AS IDENTITY UNIQUE,
  criado_em       TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp()
);

-- Só pode haver um destaque do mês.
CREATE UNIQUE INDEX IF NOT EXISTS books_um_destaque ON books (destaque_do_mes) WHERE destaque_do_mes;

CREATE TABLE IF NOT EXISTS readers (
  id        INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome      TEXT NOT NULL CHECK (btrim(nome) <> ''),
  idade     INTEGER NOT NULL CHECK (idade BETWEEN 3 AND 12),
  turma     TEXT,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp()
);

CREATE TABLE IF NOT EXISTS loans (
  id              INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  book_id         TEXT NOT NULL REFERENCES books (id) ON DELETE CASCADE,
  reader_id       INTEGER NOT NULL REFERENCES readers (id) ON DELETE CASCADE,
  data_emprestimo DATE NOT NULL DEFAULT current_date,
  data_prevista   DATE NOT NULL,
  data_devolucao  DATE,
  CHECK (data_prevista >= data_emprestimo),
  CHECK (data_devolucao IS NULL OR data_devolucao >= data_emprestimo)
);

-- Um livro só pode ter um empréstimo em aberto por vez.
CREATE UNIQUE INDEX IF NOT EXISTS loans_um_ativo_por_livro ON loans (book_id) WHERE data_devolucao IS NULL;
CREATE INDEX IF NOT EXISTS loans_reader ON loans (reader_id);

CREATE TABLE IF NOT EXISTS librarians (
  id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  usuario    TEXT NOT NULL UNIQUE,
  senha_hash TEXT NOT NULL,
  criado_em  TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp()
);
