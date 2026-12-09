# Teca Kids — Front-end

Interface da biblioteca infantil **Cantinho da Leitura**, baseada no protótipo do Figma.
Tem a área da criança (estante e incentivo à leitura) e a do bibliotecário (livros, leitores,
empréstimos e devoluções). Os dados vêm da API do repositório `teca-kids-backend`.

## Tecnologias

- [React 19](https://react.dev) + [TypeScript](https://www.typescriptlang.org) + [Vite](https://vite.dev)
- [Tailwind CSS v4](https://tailwindcss.com): estilos e tokens de design
- [Chakra UI v3](https://chakra-ui.com): componentes
- [React Router](https://reactrouter.com): rotas
- [Lucide](https://lucide.dev): ícones (provisórios)
- Fontes Baloo 2 e Quicksand via [Fontsource](https://fontsource.org)

## Como rodar

Requisitos: Node.js 20.19+ ou 22.12+ (exigência do Vite) e o backend rodando
(veja o README do backend).

```bash
npm install
npm run dev
```

Acesse http://localhost:5173.

O front procura a API em `http://localhost:3333/api`. Para usar outro endereço, crie um `.env`
com `VITE_API_URL=...`.

| Script            | O que faz                         |
| ----------------- | --------------------------------- |
| `npm run dev`     | Servidor de desenvolvimento       |
| `npm run build`   | Checa tipos e gera build em `dist/` |
| `npm run preview` | Serve o build localmente          |
| `npm run lint`    | Roda o ESLint                     |

## Rotas

| Rota                           | Tela                                   |
| ------------------------------ | -------------------------------------- |
| `/`                            | Início: escolha "Sou criança" / "Sou bibliotecário" |
| `/crianca/estante`             | Estante de livros                      |
| `/crianca/estante?faixa=3-5`   | Estante filtrada (`3-5`, `6-8`, `9-12`) |
| `/crianca/incentivo`           | Incentivo à leitura                    |
| `/bibliotecario/entrar`        | Login do bibliotecário (não há link para ela) |
| `/bibliotecario`               | Início do bibliotecário                |
| `/bibliotecario/livros`        | Estante com filtro, cadastro, edição e remoção |
| `/bibliotecario/livros/novo`   | Novo livro                             |
| `/bibliotecario/livros/:id/editar` | Editar livro                       |
| `/bibliotecario/leitores`      | Leitores: lista, edição e remoção      |
| `/bibliotecario/leitores/novo` | Novo leitor                            |
| `/bibliotecario/leitores/:id/editar` | Editar leitor                    |
| `/bibliotecario/emprestimos`   | Emprestar (com data de devolução), estender o prazo e devolver |
| `/bibliotecario/incentivo`     | Incentivo à leitura                    |

As rotas `/bibliotecario/*` exigem login: sem ele, o navegador é levado para
`/bibliotecario/entrar` e volta para a página pedida depois de entrar. O usuário e a senha são
criados no backend (`npm run db:setup`). "Trocar de pessoa" encerra a sessão.

## Estrutura

```
src/
  main.tsx            Entrada: fontes, Chakra Provider e rotas
  router.tsx          Definição das rotas
  index.css           Tailwind + @theme (cores, fontes, raios, sombra)
  theme/system.ts     Tema do Chakra, ligado às variáveis do @theme
  services/           Chamadas à API (api.ts), login e sessão
  data/               Tipos (Livro, Leitor, Empréstimo) e funções de consulta
  components/         Componentes reutilizáveis (barra, cartões, campos, avisos...)
  pages/              Telas: Inicio, crianca/*, bibliotecario/*
```

## Design system

As cores e fontes ficam definidas uma única vez no `@theme` de [`src/index.css`](src/index.css).
Elas geram classes do Tailwind (`bg-menta`, `text-tinta`, `font-titulo`, `rounded-cartao`...)
e também são usadas pelo tema do Chakra, em [`src/theme/system.ts`](src/theme/system.ts).

| Token         | Cor       | Uso                          |
| ------------- | --------- | ---------------------------- |
| `fundo`       | `#f5ebdd` | Fundo da página              |
| `creme`       | `#fff8ee` | Cartões e superfícies claras |
| `tinta`       | `#5b4636` | Títulos, contornos, ícones   |
| `tinta-suave` | `#7a6352` | Subtítulos e descrições      |
| `menta`       | `#d6ead0` | Destaques verdes             |
| `ceu`         | `#d3e0f2` | Destaques azuis              |
| `pessego`     | `#f9d5c7` | Destaques rosados            |
| `lavanda`     | `#e3d4f0` | Destaques lilás              |
| `sol`         | `#f7e3a3` | Seleção, estrelas, logo      |
| `coral`       | `#f2c1b6` | Coração                      |

Para mudar uma cor, edite só o `@theme`.

## Dados

Não há dados fixos no front: cada tela busca o que precisa na API pelo `loader` da sua rota
(veja [`src/router.tsx`](src/router.tsx)). Depois de salvar, remover, emprestar ou devolver, a tela
recarrega os dados. Se a API não responder, aparece um aviso com o botão "Tentar de novo".

## Pendências

- Confirmar no Figma as cores inferidas (filtro selecionado, tags de faixa, medalhas).
- Trocar os ícones do Lucide pelos SVGs exportados do Figma.
- A tela de login do bibliotecário não existe no Figma: foi feita com os mesmos componentes.
