import { busca, buscaTodos, limpar, menosMovimento, reais, transicionar } from './nucleo/util.ts'
import { criarLista, type Item } from './nucleo/lista.ts'
import { juntar, linkDoZap } from './nucleo/zap.ts'
import creditos from './creditos.json'
import { estacaoDe, loja, meses, nomesDaLuz, plantas, presentes, type Luz } from './dados.ts'
import { iniciarGramado } from './gramado.ts'
import { iniciarPasseio } from './passeio/passeio.ts'

const fotos = import.meta.glob<string>('./fotos/*.webp', { eager: true, query: '?url', import: 'default' })
const fotoDe = (id: string) => fotos[`./fotos/${id}.webp`]!
const acharPlanta = (id: string) => plantas.find((p) => p.id === id)!
const voz = busca('[data-voz]')!
const lista = criarLista('toque-especial')

// ---- passeio

const etiqueta = busca('[data-etiqueta]')!
const porDaEtiqueta = busca('[data-etiqueta-por]', etiqueta)!
iniciarPasseio((id, x, y) => {
  const p = acharPlanta(id)
  busca('[data-etiqueta-nome]', etiqueta)!.textContent = p.nome
  busca('[data-etiqueta-texto]', etiqueta)!.textContent = `${p.detalhe}. ${nomesDaLuz[p.luz]}.`
  porDaEtiqueta.dataset.por = id
  etiqueta.hidden = false
  atualizarLista()
  const { offsetWidth: l, offsetHeight: a, parentElement: janela } = etiqueta
  const embaixo = y - a - 26 < 76
  etiqueta.dataset.lado = embaixo ? 'baixo' : 'cima'
  const esquerda = Math.min(Math.max(12, x - l / 2), janela!.clientWidth - l - 12)
  etiqueta.style.translate = `${esquerda}px ${embaixo ? y + 24 : y - a - 24}px`
  etiqueta.style.setProperty('--ponta', `${Math.min(l - 24, Math.max(24, x - esquerda))}px`)
}, () => (etiqueta.hidden = true))

// ---- bancada de plantas

let luz: Luz | '' = ''
const mesa = busca('[data-mesa]')!
const desenhoDaLuz: Record<Luz | '', string> = {
  '': '<circle cx="12" cy="12" r="5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  pleno: '<circle cx="12" cy="12" r="6" fill="currentColor"/><path d="M12 1.5v2.500M12 20v2.500M1.500 12H4M20 12h2.500M4.600 4.600l1.700 1.700M17.700 17.700l1.700 1.700M19.400 4.600l-1.700 1.700M6.300 17.700l-1.700 1.700"/>',
  meio: '<path d="M12 6a6 6 0 0 0 0 12Z" fill="currentColor"/><circle cx="12" cy="12" r="6"/><path d="M12 1.500V4M12 20v2.500M1.500 12H4M4.600 4.600l1.700 1.700M6.300 17.700l-1.700 1.700"/>',
  dentro: '<path d="M4 11 12 4l8 7v9H4Z"/><path d="M12 20v-7M12 15c-3 0-4-1.500-4-3.500M12 14c2.500 0 3.500-1 3.500-3"/>',
}
busca('[data-luzes]')!.innerHTML = (['', 'pleno', 'meio', 'dentro'] as const).map((l) =>
  `<button type="button" data-luz="${l}" aria-pressed="${l === ''}"><svg viewBox="0 0 24 24" aria-hidden="true">${desenhoDaLuz[l]}</svg>${l ? nomesDaLuz[l] : 'Ver tudo'}</button>`).join('')

mesa.innerHTML = plantas.map((p, i) => `
  <li class="muda" data-planta="${p.id}">
    <figure><img src="${fotoDe(p.id)}" width="640" height="800" ${i > 5 ? 'loading="lazy"' : ''} decoding="async" alt="" /><span class="muda__preco">${reais(p.preco)}</span></figure>
    <h3>${limpar(p.nome)}</h3>
    <p>${limpar(p.detalhe)}</p>
    <button type="button" data-por="${p.id}" aria-label="Pôr ${limpar(p.nome)} na lista"><span>Pôr na lista</span><small>${limpar(p.formato)}</small></button>
  </li>`).join('')
for (const item of buscaTodos('.muda', mesa)) item.style.viewTransitionName = `muda-${item.dataset.planta}`

busca('[data-luzes]')!.addEventListener('click', (evento) => {
  const botao = (evento.target as Element).closest<HTMLElement>('[data-luz]')
  if (!botao) return
  luz = botao.dataset.luz as Luz | ''
  for (const b of buscaTodos('[data-luz]')) b.setAttribute('aria-pressed', String(b === botao))
  transicionar(() => {
    for (const item of buscaTodos('.muda', mesa)) item.hidden = !!luz && acharPlanta(item.dataset.planta!).luz !== luz
  })
})
for (const lugar of [mesa, etiqueta]) lugar.addEventListener('click', (evento) => {
  const botao = (evento.target as Element).closest<HTMLElement>('[data-por]')
  if (!botao) return
  const p = acharPlanta(botao.dataset.por!)
  por({ id: p.id, nome: p.nome, detalhe: p.formato, preco: p.preco })
})

// ---- calendário

const tiras = busca('[data-meses]')!
const agora = new Date().getMonth()
tiras.innerHTML = meses.map((m, i) => `<button type="button" data-ver-mes="${i}">${m.nome}</button>`).join('')
function verMes(i: number) {
  const mes = meses[i]!
  busca('[data-mes]')!.textContent = mes.nome
  for (const b of buscaTodos('[data-ver-mes]', tiras)) b.setAttribute('aria-pressed', String(Number(b.dataset.verMes) === i))
  busca('[data-tarefas]')!.innerHTML = ([['Plantar', mes.plantar], ['Podar', mes.podar], ['Cuidar', mes.cuidar]] as const)
    .map(([titulo, tarefas]) => `<div><h3>${titulo}</h3><ul>${tarefas.map((t) => `<li>${limpar(t)}</li>`).join('')}</ul></div>`).join('')
  for (const foto of buscaTodos('[data-estacao]')) foto.toggleAttribute('data-ativa', foto.dataset.estacao === estacaoDe(i))
  const atual = busca('[aria-pressed=true]', tiras)!
  tiras.scrollTo({ left: atual.offsetLeft - (tiras.clientWidth - atual.offsetWidth) / 2, behavior: menosMovimento() ? 'instant' : 'smooth' })
}
tiras.addEventListener('click', (evento) => {
  const botao = (evento.target as Element).closest<HTMLElement>('[data-ver-mes]')
  if (botao) transicionar(() => verMes(Number(botao.dataset.verMes)))
})
verMes(agora)

// ---- flores para presente

busca('[data-presentes]')!.innerHTML = presentes.map((p) => `
  <li><img src="${p.foto}" loading="lazy" decoding="async" alt="" /><h3>${limpar(p.nome)}</h3><p>${reais(p.preco)}</p><button type="button" data-presente="${p.id}" aria-label="Pôr ${limpar(p.nome)} na lista">Pôr na lista</button></li>`).join('')
busca('[data-presentes]')!.addEventListener('click', (evento) => {
  const id = (evento.target as Element).closest<HTMLElement>('[data-presente]')?.dataset.presente
  const p = presentes.find((item) => item.id === id)
  if (p) por({ id: p.id, nome: p.nome, detalhe: 'flor para presente', preco: p.preco })
})

// ---- lista e WhatsApp

const caixa = busca<HTMLDialogElement>('[data-lista]')!
const textoDaLista = () => lista.quantos() ? `*Minha lista*\n${lista.linhas().map((l) => `${l.quantidade} x ${l.nome} (${l.detalhe})`).join('\n')}` : ''

function por(item: Item, quantidade = 1) {
  lista.por(item, quantidade, quantidade > 1)
  voz.textContent = `${item.nome} na lista`
}

function atualizarLista() {
  const quantos = lista.linhas().length
  for (const conta of buscaTodos('[data-conta]')) conta.textContent = String(quantos)
  busca('[data-flutua]')!.toggleAttribute('data-cheia', quantos > 0)
  for (const botao of buscaTodos('[data-por], [data-presente]')) {
    const id = botao.dataset.por ?? botao.dataset.presente
    const linha = lista.linhas().find((l) => l.id === id)
    const alvo = busca('span', botao) ?? botao
    alvo.textContent = linha ? `Na lista: ${linha.quantidade}` : botao === porDaEtiqueta ? `Pôr na lista por ${reais(acharPlanta(id!).preco)}` : 'Pôr na lista'
    botao.toggleAttribute('data-dentro', !!linha)
  }
  busca('[data-lista-miolo]')!.innerHTML = quantos
    ? `<ul>${lista.linhas().map((l) => `<li><p><strong>${limpar(l.nome)}</strong><span>${reais(l.preco)}, ${limpar(l.detalhe)}</span></p><div class="passo"><button type="button" data-menos="${l.id}" aria-label="Diminuir ${limpar(l.nome)}">−</button><b>${l.quantidade}</b><button type="button" data-mais="${l.id}" aria-label="Aumentar ${limpar(l.nome)}">+</button></div></li>`).join('')}</ul>`
    : '<p class="lista__vazia">Nada aqui ainda. Toque em “Pôr na lista” nas plantas que você gostar.</p>'
  busca('[data-total]')!.textContent = reais(lista.total())
  busca('[data-levar-lista]')!.hidden = !quantos
  const enviar = busca<HTMLAnchorElement>('[data-enviar]')!
  enviar.toggleAttribute('data-parado', !quantos)
  enviar.href = linkDoZap(loja.whatsapp, juntar('Oi! Montei esta lista pelo site:', textoDaLista(), `Total de exemplo: ${reais(lista.total())}`, 'Podem confirmar o que tem e o valor?'))
  pintarConversa()
}
lista.aoMudar(atualizarLista)

function abrirLista() {
  atualizarLista()
  caixa.showModal()
}
document.addEventListener('click', (evento) => {
  const alvo = evento.target as Element
  if (alvo.closest('[data-abrir-lista]')) abrirLista()
  if (alvo.closest('[data-fechar-lista]') || alvo === caixa) caixa.close()
  for (const [atributo, passo] of [['menos', -1], ['mais', 1]] as const) {
    const id = alvo.closest<HTMLElement>(`[data-${atributo}]`)?.dataset[atributo]
    const linha = lista.linhas().find((l) => l.id === id)
    if (linha) lista.por(linha, passo)
  }
})

// ---- orçamento de paisagismo

const pedido = busca<HTMLFormElement>('[data-pedido]')!
function textoDoPedido() {
  const d = Object.fromEntries(new FormData(pedido)) as Record<string, string>
  return juntar(
    `Oi! ${d.nome ? `Sou ${d.nome} e quero` : 'Quero'} um orçamento de paisagismo.`,
    `*Serviço:* ${d.servico}\n*Tamanho:* ${d.tamanho}\n*Sol:* ${d.sol}${d.lugar ? `\n*Local:* ${d.lugar}` : ''}${d.recado ? `\n*Observação:* ${d.recado}` : ''}`,
    !!d.lista && textoDaLista(),
  )
}
function pintarConversa() {
  busca('[data-conversa]')!.innerHTML = limpar(textoDoPedido()).replace(/\*(.+?)\*/g, '<strong>$1</strong>').replace(/\n/g, '<br />')
}
pedido.addEventListener('input', pintarConversa)
pedido.addEventListener('submit', (evento) => {
  evento.preventDefault()
  window.open(linkDoZap(loja.whatsapp, textoDoPedido()), '_blank', 'noopener')
})

// ---- acabamento

iniciarGramado(por)
busca<HTMLAnchorElement>('[data-mapa]')!.href = loja.mapa
busca<HTMLAnchorElement>('[data-zap]')!.href = linkDoZap(loja.whatsapp, 'Oi! Vim pelo site e queria uma ajuda.')
busca('[data-creditos]')!.innerHTML = Object.entries(creditos).map(([id, c]) => `<li>${limpar(acharPlanta(id).nome)}: <a target="_blank" rel="noopener" href="${c.origem}">${limpar(c.autor || 'domínio público')}</a>, ${c.licenca}</li>`).join('') + '<li>Cenas, rosa, folhas e buquês: Unsplash License</li>'
new IntersectionObserver(([alvo]) => (busca('[data-flutua]')!.hidden = alvo!.isIntersecting)).observe(busca('[data-passeio]')!)
atualizarLista()

// RNCWEB
