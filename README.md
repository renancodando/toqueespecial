# Toque Especial

Prévia de site para a Floricultura Toque Especial, em Lajeado RS. Criada pela RNCWEB.

A abertura é um passeio em WebGL dentro de fotos reais. O resto da página tem plantas por quantidade de sol, conta de grama, calendário do jardim, pedido de paisagismo e lista que sai pronta para o WhatsApp.

## Prévias neste repositório

| Loja | Pasta | Endereço |
| --- | --- | --- |
| Toque Especial | `src/` | `/` |
| Flores do Brasil, Sinop MT | `flores-do-brasil/` | `/flores-do-brasil` |

Na Flores do Brasil a rolagem entra pelo miolo das orquídeas. O volume vem de um relevo calculado da própria foto. Dados em `flores-do-brasil/dados.ts` e créditos em `flores-do-brasil/creditos.json`.

O `vercel.json` já leva `floresdobrasil.vercel.app` direto para a página dela. Falta só adicionar esse domínio em Settings, Domains.

## Rodar

```bash
npm install
npm run dev
```

## Antes de virar o site oficial

- Preços, plantas, horário e fotos são de exemplo e ficam em `src/dados.ts`.
- O Google está bloqueado em `index.html` e `vercel.json`.
- Autores e licenças das fotos ficam em `src/creditos.json`.
