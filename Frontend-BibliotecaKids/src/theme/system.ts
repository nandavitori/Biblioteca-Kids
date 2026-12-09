import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react'

/**
 * Os tokens do Chakra apontam para as variáveis do @theme do Tailwind
 * (src/index.css), que é a fonte única das cores e fontes.
 */
const cor = (nome: string) => ({ value: `var(--color-${nome})` })

const config = defineConfig({
  // O reset fica a cargo do preflight do Tailwind.
  preflight: false,
  cssVarsPrefix: 'ck',
  theme: {
    tokens: {
      colors: {
        fundo: cor('fundo'),
        creme: cor('creme'),
        tinta: cor('tinta'),
        tintaSuave: cor('tinta-suave'),
        menta: cor('menta'),
        ceu: cor('ceu'),
        pessego: cor('pessego'),
        lavanda: cor('lavanda'),
        sol: cor('sol'),
        coral: cor('coral'),
        ouro: cor('ouro'),
        prata: cor('prata'),
        bronze: cor('bronze'),
      },
      fonts: {
        heading: { value: 'var(--font-titulo)' },
        body: { value: 'var(--font-texto)' },
      },
      radii: {
        cartao: { value: 'var(--radius-cartao)' },
        pilula: { value: 'var(--radius-pilula)' },
      },
    },
  },
})

export const system = createSystem(defaultConfig, config)
