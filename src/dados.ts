import caixaPessego from './presentes/caixa-pessego.webp'
import coralNoVidro from './presentes/coral-no-vidro.webp'
import jardimRosado from './presentes/jardim-rosado.webp'
import jarraAzul from './presentes/jarra-azul.webp'

export const loja = {
  nome: 'Toque Especial',
  whatsapp: '555183280136',
  mapa: 'https://www.google.com/maps/search/?api=1&query=Floricultura+Toque+Especial+BR-386+Lajeado+RS',
}

export type Luz = 'pleno' | 'meio' | 'dentro'

// preço de exemplo, escolhido para a prévia. Na versão final entra a tabela da loja
export interface Planta { id: string; nome: string; luz: Luz; detalhe: string; formato: string; preco: number }

export const plantas: Planta[] = [
  { id: 'hortensia', nome: 'Hortênsia', luz: 'meio', detalhe: 'Gosta do sol da manhã. Até 1,3 m', formato: 'pote 17', preco: 32.9 },
  { id: 'roseira', nome: 'Roseira', luz: 'pleno', detalhe: 'Floresce quase o ano todo. Até 1 m', formato: 'pote 17', preco: 34.9 },
  { id: 'buxinho', nome: 'Buxinho', luz: 'pleno', detalhe: 'Para bordas e cercas podadas', formato: 'pote 15', preco: 24.9 },
  { id: 'manaca', nome: 'Manacá-da-serra', luz: 'pleno', detalhe: 'Abre branco e termina roxo. Até 4 m', formato: 'muda de 1 m', preco: 89.9 },
  { id: 'azaleia', nome: 'Azaleia', luz: 'meio', detalhe: 'Enche de flor no inverno. Até 1,5 m', formato: 'pote 17', preco: 36.9 },
  { id: 'agapanto', nome: 'Agapanto', luz: 'pleno', detalhe: 'Flor azul no verão, folha o ano todo', formato: 'pote 15', preco: 19.9 },
  { id: 'camelia', nome: 'Camélia', luz: 'meio', detalhe: 'Cresce devagar e vive décadas', formato: 'pote 20', preco: 69.9 },
  { id: 'lavanda', nome: 'Lavanda', luz: 'pleno', detalhe: 'Pouca água, muito sol e perfume', formato: 'pote 13', preco: 19.9 },
  { id: 'fenix', nome: 'Palmeira-fênix', luz: 'pleno', detalhe: 'Boa para entrada e piscina. Até 3 m', formato: 'muda de 80 cm', preco: 149.9 },
  { id: 'moreia', nome: 'Moreia', luz: 'pleno', detalhe: 'Forra rápido e quase não pede cuidado', formato: 'pote 13', preco: 14.9 },
  { id: 'estrelicia', nome: 'Estrelícia', luz: 'pleno', detalhe: 'Flor que dura semanas. Até 1,2 m', formato: 'pote 20', preco: 54.9 },
  { id: 'jasmim', nome: 'Jasmim-do-cabo', luz: 'meio', detalhe: 'Perfuma a varanda inteira', formato: 'pote 17', preco: 42.9 },
  { id: 'amor-perfeito', nome: 'Amor-perfeito', luz: 'pleno', detalhe: 'Colore o canteiro no frio', formato: 'caixa com 15', preco: 39.9 },
  { id: 'costela-de-adao', nome: 'Costela-de-adão', luz: 'dentro', detalhe: 'Perto da janela, sem sol direto', formato: 'pote 20', preco: 69.9 },
  { id: 'espada', nome: 'Espada-de-são-jorge', luz: 'dentro', detalhe: 'Aguenta esquecimento. Água a cada 15 dias', formato: 'pote 17', preco: 34.9 },
  { id: 'lirio-da-paz', nome: 'Lírio-da-paz', luz: 'dentro', detalhe: 'Murcha quando tem sede e volta com água', formato: 'pote 17', preco: 32.9 },
  { id: 'orquidea', nome: 'Orquídea branca', luz: 'dentro', detalhe: 'Luz clara e água uma vez por semana', formato: 'com vaso', preco: 89.9 },
  { id: 'suculenta', nome: 'Suculenta', luz: 'dentro', detalhe: 'Precisa de uma janela bem clara', formato: 'pote 9', preco: 12.9 },
]

export const nomesDaLuz: Record<Luz, string> = { pleno: 'Sol o dia todo', meio: 'Meio período de sol', dentro: 'Dentro de casa' }

// placa padrão de 62,5 x 40 cm: quatro fazem um metro quadrado
export const placa = { comprimento: 0.625, largura: 0.4 }
export const gramas = [
  { id: 'esmeralda', nome: 'Esmeralda', detalhe: 'Para sol o dia todo. Folha fina, fecha bem.', preco: 14.9, tom: 'none' },
  { id: 'sao-carlos', nome: 'São Carlos', detalhe: 'Aceita meia-sombra e frio. Folha larga.', preco: 16.9, tom: 'saturate(1.15) hue-rotate(-8deg) brightness(1.08)' },
  { id: 'santo-agostinho', nome: 'Santo Agostinho', detalhe: 'Vai bem onde a casa faz sombra.', preco: 18.9, tom: 'hue-rotate(14deg) brightness(0.82)' },
]

export type Estacao = 'verao' | 'outono' | 'inverno' | 'primavera'
export const estacaoDe = (mes: number): Estacao => (mes < 2 || mes === 11 ? 'verao' : mes < 5 ? 'outono' : mes < 8 ? 'inverno' : 'primavera')
export const meses = [
  { nome: 'janeiro', plantar: ['Grama, com rega diária nas duas primeiras semanas', 'Palmeiras'], podar: ['Flores murchas da roseira, para ela florir de novo'], cuidar: ['Regue antes das 9h', 'Cubra a terra com casca de pinus'] },
  { nome: 'fevereiro', plantar: ['Moreia e outras forrações', 'Agapanto, dividindo a touceira'], podar: ['Hortênsia, logo depois da flor'], cuidar: ['Regue antes das 9h', 'Procure cochonilha nas folhas'] },
  { nome: 'março', plantar: ['Buxinho e cerca-viva', 'Jasmim-do-cabo'], podar: ['Cerca-viva, para entrar no frio com forma'], cuidar: ['Adube o gramado antes de esfriar'] },
  { nome: 'abril', plantar: ['Amor-perfeito', 'Camélia'], podar: ['Só galhos secos'], cuidar: ['Diminua a rega aos poucos'] },
  { nome: 'maio', plantar: ['Azaleia', 'Camélia', 'Amor-perfeito'], podar: ['Só galhos secos'], cuidar: ['Junte as folhas caídas e faça adubo'] },
  { nome: 'junho', plantar: ['Amor-perfeito', 'Roseiras, no fim do mês'], podar: ['Nada pesado antes das geadas'], cuidar: ['Cubra as mudas nas noites de geada'] },
  { nome: 'julho', plantar: ['Roseiras', 'Árvores que perdem a folha'], podar: ['Roseiras, no fim do mês'], cuidar: ['Cubra as mudas nas noites de geada', 'Regue pouco'] },
  { nome: 'agosto', plantar: ['Roseiras', 'Árvores e arbustos'], podar: ['Roseiras, até o meio do mês'], cuidar: ['Adube para a brotação'] },
  { nome: 'setembro', plantar: ['Lavanda', 'Grama', 'Moreia'], podar: ['Azaleia e camélia, logo depois da flor'], cuidar: ['Adube os canteiros'] },
  { nome: 'outubro', plantar: ['Grama', 'Palmeiras', 'Agapanto'], podar: ['Cerca-viva, de leve'], cuidar: ['Olhe os brotos: é época de pulgão'] },
  { nome: 'novembro', plantar: ['Palmeiras', 'Hortênsia', 'Manacá-da-serra'], podar: ['Buxinho, para manter a bola'], cuidar: ['Aumente a rega'] },
  { nome: 'dezembro', plantar: ['Agapanto', 'Suculentas', 'Moreia'], podar: ['Flores murchas da roseira'], cuidar: ['Regue antes das 9h', 'Cubra a terra com casca de pinus'] },
]

export const presentes = [
  { id: 'buque-rosado', nome: 'Buquê rosado', preco: 259.9, foto: jardimRosado },
  { id: 'rosas-na-caixa', nome: 'Rosas na caixa', preco: 319.9, foto: caixaPessego },
  { id: 'jarra-com-rosas', nome: 'Jarra com rosas', preco: 199.9, foto: jarraAzul },
  { id: 'coral-no-vidro', nome: 'Arranjo coral', preco: 239.9, foto: coralNoVidro },
]

// RNCWEB
