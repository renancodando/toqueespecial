import bracada from './buques/bracada-de-rosas.webp'
import caraDeFlor from './buques/cara-de-flor.webp'
import manhaAmarela from './buques/manha-amarela.webp'
import orquideaNoVaso from './buques/orquidea-no-vaso.webp'
import punhadoDeSol from './buques/punhado-de-sol.webp'
import rosasNoKraft from './buques/rosas-no-kraft.webp'

export const loja = {
  whatsapp: '556696861780',
  mapa: 'https://www.google.com/maps/search/?api=1&query=Flores+do+Brasil+Avenida+das+Figueiras+568+Centro+Sinop+MT',
}

export const meses = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']

export interface Orquidea { id: string; nome: string; detalhe: string; preco: number; floresce: [de: number, ate: number] }
// preço é exemplo. Floração segue o costume no Brasil, e o cultivo adianta ou atrasa
export const orquideas: Orquidea[] = [
  { id: 'violacea', nome: 'Cattleya violacea', detalhe: 'Nativa da Amazônia, gosta de calor', preco: 89.9, floresce: [12, 5] },
  { id: 'nobilior-b', nome: 'Cattleya nobilior', detalhe: 'Nativa do Cerrado, floresce na seca', preco: 94.9, floresce: [6, 10] },
  { id: 'phal', nome: 'Orquídea-borboleta', detalhe: 'Dentro de casa, a flor dura meses', preco: 64.9, floresce: [1, 12] },
  { id: 'nobile-rosa', nome: 'Olho-de-boneca', detalhe: 'Enche a haste inteira de flor', preco: 49.9, floresce: [8, 10] },
  { id: 'chuva', nome: 'Chuva-de-ouro', detalhe: 'Um cacho com dezenas de flores', preco: 59.9, floresce: [3, 6] },
  { id: 'vanda', nome: 'Vanda azul', detalhe: 'Raiz solta no ar, sem vaso', preco: 129.9, floresce: [8, 1] },
  { id: 'paph', nome: 'Sapatinho', detalhe: 'Vai bem na sombra clara', preco: 79.9, floresce: [5, 9] },
  { id: 'zygo', nome: 'Zygopetalum', detalhe: 'Perfumada, para perto da porta', preco: 74.9, floresce: [4, 7] },
  { id: 'cattleya-par', nome: 'Cattleya trianae', detalhe: 'Flor grande, boa de presentear', preco: 99.9, floresce: [6, 8] },
  { id: 'denphal', nome: 'Denphal', detalhe: 'Aguenta calor e muita claridade', preco: 54.9, floresce: [2, 7] },
  { id: 'miltonia', nome: 'Miltônia roxa', detalhe: 'Brasileira, uma flor larga por haste', preco: 69.9, floresce: [1, 4] },
  { id: 'miltonia-branca', nome: 'Miltônia branca', detalhe: 'Brasileira, abre no verão', preco: 69.9, floresce: [11, 3] },
]
export const emFlor = ({ floresce: [de, ate] }: Orquidea, mes: number) => (de <= ate ? mes >= de && mes <= ate : mes >= de || mes <= ate)

export type Epoca = 'seca' | 'chuva'
export type Canto = 'varanda' | 'janela' | 'arvore'
export const regas: Record<Epoca, Record<Canto, { quanto: string; como: string }>> = {
  seca: {
    varanda: { quanto: 'Dia sim, dia não', como: 'Bem cedo, até escorrer. Molhe também o piso em volta: a umidade sobe para as folhas.' },
    janela: { quanto: 'Duas vezes por semana', como: 'Leve para a pia, molhe tudo e deixe escorrer antes de voltar. Fuja do vento do ar-condicionado.' },
    arvore: { quanto: 'Todo dia cedinho', como: 'Molhe raiz e casca do tronco. Sem chuva, a árvore não guarda água para ela.' },
  },
  chuva: {
    varanda: { quanto: 'Uma vez por semana', como: 'Só com o substrato seco. Tire de baixo da goteira e deixe vento entre os vasos.' },
    janela: { quanto: 'Uma vez por semana', como: 'Confira com o dedo: se o substrato estiver úmido, espere. Nada de água parada no pratinho.' },
    arvore: { quanto: 'Deixe com a chuva', como: 'Só confira se a raiz seca entre um temporal e outro e se não junta água no miolo das folhas.' },
  },
}
export const epocaDe = (mes: number): Epoca => (mes >= 5 && mes <= 9 ? 'seca' : 'chuva')

export const buques = [
  { id: 'cara-de-flor', nome: 'Arranjo lilás', preco: 249.9, foto: caraDeFlor },
  { id: 'rosas-no-kraft', nome: 'Rosas no kraft', preco: 219.9, foto: rosasNoKraft },
  { id: 'punhado-de-sol', nome: 'Girassóis', preco: 139.9, foto: punhadoDeSol },
  { id: 'manha-amarela', nome: 'Arranjo amarelo', preco: 229.9, foto: manhaAmarela },
  { id: 'bracada-de-rosas', nome: 'Braçada de rosas', preco: 289.9, foto: bracada },
  { id: 'orquidea-no-vaso', nome: 'Orquídea no vaso', preco: 129.9, foto: orquideaNoVaso },
]

// RNCWEB
