import { defineConfig } from 'vite'

const daVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
// o cartão do WhatsApp só mostra foto com endereço completo. Caminho relativo ele ignora calado
const site = process.env.SITE ?? (daVercel ? `https://${daVercel}` : '')

export default defineConfig({
  base: './',
  publicDir: 'publico',
  plugins: [{ name: 'rncweb-endereco', transformIndexHtml: (html) => html.replaceAll('{{site}}', site) }],
  build: { target: 'es2022' },
})
