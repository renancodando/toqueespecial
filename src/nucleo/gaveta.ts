import type { criarLista, Item } from './lista.ts'
import { busca, buscaTodos, limpar, reais } from './util.ts'
import { juntar, linkDoZap } from './zap.ts'

interface Opcoes { lista: ReturnType<typeof criarLista>; whatsapp: string; vazia: string; aoMudar?: () => void }

// RNCWEB: gaveta da lista, com quantidade, total e a mensagem que sai pronta para a loja
export function criarGaveta({ lista, whatsapp, vazia, aoMudar }: Opcoes) {
  const caixa = busca<HTMLDialogElement>('[data-lista]')!
  const voz = busca('[data-voz]')!
  const texto = () => lista.quantos() ? `*Minha lista*\n${lista.linhas().map((l) => `${l.quantidade} x ${l.nome} (${l.detalhe})`).join('\n')}` : ''

  function atualizar() {
    const linhas = lista.linhas()
    for (const conta of buscaTodos('[data-conta]')) conta.textContent = String(linhas.length)
    for (const botao of buscaTodos('[data-abrir-lista]')) botao.toggleAttribute('data-cheia', linhas.length > 0)
    busca('[data-lista-miolo]')!.innerHTML = linhas.length
      ? `<ul>${linhas.map((l) => `<li><p><strong>${limpar(l.nome)}</strong><span>${reais(l.preco)}, ${limpar(l.detalhe)}</span></p><div class="passo"><button type="button" data-menos="${l.id}" aria-label="Diminuir ${limpar(l.nome)}">−</button><b>${l.quantidade}</b><button type="button" data-mais="${l.id}" aria-label="Aumentar ${limpar(l.nome)}">+</button></div></li>`).join('')}</ul>`
      : `<p class="lista__vazia">${limpar(vazia)}</p>`
    busca('[data-total]')!.textContent = reais(lista.total())
    const enviar = busca<HTMLAnchorElement>('[data-enviar]')!
    enviar.toggleAttribute('data-parado', !linhas.length)
    if (linhas.length) enviar.href = linkDoZap(whatsapp, juntar('Oi! Montei esta lista pelo site:', texto(), `Total de exemplo: ${reais(lista.total())}`, 'Podem confirmar o que tem e o valor?'))
    else enviar.removeAttribute('href')
    aoMudar?.()
  }

  document.addEventListener('click', (evento) => {
    const alvo = evento.target as Element
    if (alvo.closest('[data-abrir-lista]')) caixa.showModal()
    if (alvo.closest('[data-fechar-lista]') || alvo === caixa) caixa.close()
    for (const [atributo, passo] of [['menos', -1], ['mais', 1]] as const) {
      const id = alvo.closest<HTMLElement>(`[data-${atributo}]`)?.dataset[atributo]
      const linha = lista.linhas().find((l) => l.id === id)
      if (linha) lista.por(linha, passo)
    }
  })
  lista.aoMudar(atualizar)
  return {
    texto,
    atualizar,
    por(item: Item) {
      lista.por(item)
      voz.textContent = `${item.nome} na lista`
    },
  }
}
