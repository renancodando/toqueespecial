export interface Item { id: string; nome: string; detalhe: string; preco: number }
export interface Linha extends Item { quantidade: number }

export function criarLista(chave: string) {
  const gaveta = `rncweb-lista-${chave}`
  let linhas: Linha[] = []
  const ouvintes = new Set<() => void>()
  try {
    linhas = JSON.parse(localStorage.getItem(gaveta) ?? '[]') as Linha[]
  } catch {
    linhas = []
  }
  const guardar = () => {
    try {
      localStorage.setItem(gaveta, JSON.stringify(linhas))
    } catch {
      // aba anônima recusa às vezes. A lista vive até fechar a página e pronto
    }
    ouvintes.forEach((ouvinte) => ouvinte())
  }
  return {
    linhas: () => linhas,
    quantos: () => linhas.reduce((soma, l) => soma + l.quantidade, 0),
    total: () => linhas.reduce((soma, l) => soma + l.preco * l.quantidade, 0),
    aoMudar: (ouvinte: () => void) => void ouvintes.add(ouvinte),
    por(item: Item, quantidade = 1, troca = false) {
      const linha = linhas.find((l) => l.id === item.id)
      if (linha) Object.assign(linha, item, { quantidade: troca ? quantidade : linha.quantidade + quantidade })
      else linhas.push({ ...item, quantidade })
      linhas = linhas.filter((l) => l.quantidade > 0)
      guardar()
    },
  }
}

// RNCWEB
