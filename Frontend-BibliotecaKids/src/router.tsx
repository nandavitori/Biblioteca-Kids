import { createBrowserRouter, Navigate, Outlet, redirect, type LoaderFunctionArgs } from 'react-router'
import { Carregando } from './components/Carregando'
import { ErroCarregar } from './components/ErroCarregar'
import { Emprestimos, type DadosEmprestimos } from './pages/bibliotecario/Emprestimos'
import { Entrar } from './pages/bibliotecario/Entrar'
import { InicioBibliotecario } from './pages/bibliotecario/Inicio'
import { LayoutBibliotecario } from './pages/bibliotecario/Layout'
import { FormLeitor } from './pages/bibliotecario/FormLeitor'
import { FormLivro } from './pages/bibliotecario/FormLivro'
import { Leitores } from './pages/bibliotecario/Leitores'
import { LivrosBibliotecario } from './pages/bibliotecario/Livros'
import { Estante } from './pages/crianca/Estante'
import { Incentivo } from './pages/crianca/Incentivo'
import { LayoutCrianca } from './pages/crianca/Layout'
import { Inicio } from './pages/Inicio'
import { emprestimosApi } from './services/emprestimos'
import { leitoresApi } from './services/leitores'
import { livrosApi } from './services/livros'
import { estaLogado, ROTA_LOGIN } from './services/sessao'

const carregarLivros = () => livrosApi.listar()

/** Envolve o loader de uma página do bibliotecário: sem login, vai para a tela de entrar. */
const protegido =
  <T,>(carregar: (args: LoaderFunctionArgs) => Promise<T> | T) =>
  (args: LoaderFunctionArgs) => {
    const { request } = args
    if (!estaLogado()) {
      const { pathname, search } = new URL(request.url)
      throw redirect(`${ROTA_LOGIN}?de=${encodeURIComponent(pathname + search)}`)
    }
    return carregar(args)
  }

const carregarEmprestimos = async (): Promise<DadosEmprestimos> => {
  const [livros, leitores, emprestimos] = await Promise.all([
    livrosApi.listar(),
    leitoresApi.listar(),
    emprestimosApi.listar(),
  ])
  return { livros, leitores, emprestimos }
}

export const router = createBrowserRouter([
  {
    hydrateFallbackElement: <Carregando />,
    children: [
      { path: '/', element: <Inicio /> },
      {
        path: '/crianca',
        element: <LayoutCrianca />,
        children: [
          {
            // Se a API falhar, o erro aparece abaixo da barra.
            errorElement: <ErroCarregar />,
            children: [
              { index: true, element: <Navigate to="estante" replace /> },
              { path: 'estante', loader: carregarLivros, element: <Estante /> },
              { path: 'incentivo', loader: carregarLivros, element: <Incentivo /> },
            ],
          },
        ],
      },
      {
        path: ROTA_LOGIN,
        loader: () => (estaLogado() ? redirect('/bibliotecario') : null),
        element: <Entrar />,
      },
      {
        path: '/bibliotecario',
        element: <Outlet />,
        errorElement: <ErroCarregar />,
        children: [
          { index: true, loader: protegido(() => null), element: <InicioBibliotecario /> },
          {
            element: <LayoutBibliotecario />,
            children: [
              {
                errorElement: <ErroCarregar />,
                children: [
                  { path: 'livros', loader: protegido(carregarLivros), element: <LivrosBibliotecario /> },
                  { path: 'livros/novo', loader: protegido(() => null), element: <FormLivro /> },
                  {
                    path: 'livros/:id/editar',
                    loader: protegido(({ params }) => livrosApi.buscar(params.id!)),
                    element: <FormLivro />,
                  },
                  { path: 'leitores', loader: protegido(() => leitoresApi.listar()), element: <Leitores /> },
                  { path: 'leitores/novo', loader: protegido(() => null), element: <FormLeitor /> },
                  {
                    path: 'leitores/:id/editar',
                    loader: protegido(({ params }) => leitoresApi.buscar(Number(params.id))),
                    element: <FormLeitor />,
                  },
                  { path: 'emprestimos', loader: protegido(carregarEmprestimos), element: <Emprestimos /> },
                  { path: 'incentivo', loader: protegido(carregarLivros), element: <Incentivo /> },
                ],
              },
            ],
          },
        ],
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])
