import { criarApp } from './app'
import { dependenciasPostgres } from './container'

const app = criarApp(dependenciasPostgres)

const porta = Number(process.env.PORT ?? 3333)
// Em produção, use HOST=0.0.0.0 para aceitar conexões de fora da máquina.
const host = process.env.HOST ?? '127.0.0.1'

app.listen(porta, host, (erro) => {
  if (erro) throw erro
  console.log(`API em http://${host === '0.0.0.0' ? 'localhost' : host}:${porta}/api`)
})
