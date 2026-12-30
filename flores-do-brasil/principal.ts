import { criarGaveta } from '../src/nucleo/gaveta.ts'
import { criarLista } from '../src/nucleo/lista.ts'
import { busca, buscaTodos, limpar, reais, transicionar } from '../src/nucleo/util.ts'
import { juntar, linkDoZap } from '../src/nucleo/zap.ts'
import creditos from './creditos.json'
import { buques, emFlor, epocaDe, loja, meses, orquideas, regas, type Canto, type Epoca } from './dados.ts'
import { iniciarMergulho } from './mergulho/mergulho.ts'

const fotos = import.meta.glob<string>('./orquideas/*.webp', { eager: true, query: '?url', import: 'default' })
const acharOrquidea = (id: string) => orquideas.find((o) => o.id === id)!
const mesDeHoje = new Date().getMonth() + 1
const lista = criarLista('flores-do-brasil')
const gaveta = criarGaveta({ lista, whatsapp: loja.whatsapp, vazia: 'Nada aqui ainda. Escolha uma orquídea ou um buquê e ela aparece nesta lista.', aoMudar: marcarBotoes })

iniciarMergulho()

// ---- quem floresce em cada mês

const regua = busca<HTMLInputElement>('[data-mes]')!
const orquidario = busca('[data-orquidario]')!
orquidario.innerHTML = orquideas.map((o, i) => `
  <li data-orquidea="${o.id}" style="--i:${i}">
    <figure><img src="${fotos[`./orquideas/${o.id}.webp`]}" ${i > 3 ? 'loading="lazy"' : ''} decoding="async" alt="" /></figure>
    <h3>${limpar(o.nome)}</h3>
    <p>${limpar(o.detalhe)}</p>
    <p class="quando" data-quando></p>
    <p class="preco">${reais(o.preco)}</p>
    <button type="button" data-por="${o.id}" aria-label="Pôr ${limpar(o.nome)} na lista"><span></span></button>
  </li>`).join('')

function verMes(mes: number) {
  regua.value = String(mes)
  regua.setAttribute('aria-valuetext', meses[mes - 1]!)
  let abertas = 0
  for (const item of buscaTodos('[data-orquidea]', orquidario)) {
    const o = acharOrquidea(item.dataset.orquidea!)
    const aberta = emFlor(o, mes)
    abertas += Number(aberta)
    item.toggleAttribute('data-dormindo', !aberta)
    const [de, ate] = o.floresce
    busca('[data-quando]', item)!.textContent = ate - de === 11 ? 'Tem flor o ano todo' : aberta ? `Em flor até ${meses[ate - 1]}` : `Volta em ${meses[de - 1]}`
  }
  busca('[data-nome-do-mes]')!.textContent = meses[mes - 1]!
  busca('[data-abertas]')!.textContent = `${abertas} de ${orquideas.length} em flor`
}
regua.addEventListener('input', () => verMes(Number(regua.value)))
verMes(mesDeHoje)

function porOrquidea(id: string) {
  const o = acharOrquidea(id)
  gaveta.por({ id: o.id, nome: o.nome, detalhe: 'orquídea', preco: o.preco })
}
document.addEventListener('click', (evento) => {
  const id = (evento.target as Element).closest<HTMLElement>('[data-por]')?.dataset.por
  if (id) porOrquidea(id)
})
function marcarBotoes() {
  for (const botao of buscaTodos('[data-por]')) {
    const linha = lista.linhas().find((l) => l.id === botao.dataset.por)
    busca('span', botao)!.textContent = linha ? `Na lista: ${linha.quantidade}` : botao.closest('[data-fala]') ? `Pôr na lista, ${reais(acharOrquidea(botao.dataset.por!).preco)}` : 'Pôr na lista'
    botao.toggleAttribute('data-dentro', !!linha)
  }
}

// ---- rega

const rega = busca<HTMLFormElement>('[data-rega]')!
const cuidado = busca('[data-cuidado]')!
const escolher = (nome: string, valor: string) => (busca<HTMLInputElement>(`[name=${nome}][value=${valor}]`, rega)!.checked = true)
escolher('epoca', epocaDe(mesDeHoje))
function verRega() {
  const d = new FormData(rega)
  const epoca = d.get('epoca') as Epoca
  const { quanto, como } = regas[epoca][d.get('canto') as Canto]
  cuidado.dataset.epoca = epoca
  busca('[data-quanto]')!.textContent = quanto
  busca('[data-como]')!.textContent = como
}
rega.addEventListener('change', () => transicionar(verRega))
verRega()

// ---- buquê com recado

const encomenda = busca<HTMLFormElement>('[data-encomenda]')!
busca('[data-buques]')!.insertAdjacentHTML('beforeend', buques.map((b, i) => `<label><input type="radio" name="buque" value="${b.id}" ${i ? '' : 'checked'} /><img src="${b.foto}" loading="lazy" decoding="async" alt="${limpar(b.nome)}" /></label>`).join(''))
const lerEncomenda = () => {
  const d = Object.fromEntries(new FormData(encomenda)) as Record<string, string>
  return { buque: buques.find((b) => b.id === d.buque)!, recado: d.recado!.trim(), nome: d.assina!.trim() }
}
function verRecado() {
  const { recado, nome } = lerEncomenda()
  busca('[data-recado]')!.textContent = recado || 'Escreva aqui o que a flor vai dizer'
  busca('[data-assina]')!.textContent = nome
}
function verBuque() {
  const { buque } = lerEncomenda()
  const foto = busca<HTMLImageElement>('[data-buque]')!
  foto.src = buque.foto
  foto.alt = buque.nome
  busca('[data-nome-do-buque]')!.textContent = `${buque.nome}, ${reais(buque.preco)}`
}
encomenda.addEventListener('input', verRecado)
encomenda.addEventListener('change', (evento) => {
  if ((evento.target as HTMLInputElement).name === 'buque') transicionar(verBuque)
})
encomenda.addEventListener('submit', (evento) => {
  evento.preventDefault()
  const { buque, recado, nome } = lerEncomenda()
  gaveta.por({ id: buque.id, nome: buque.nome, detalhe: recado ? `cartão: “${recado}”${nome ? ` ${nome}` : ''}` : 'sem cartão', preco: buque.preco })
  busca<HTMLDialogElement>('[data-lista]')!.showModal()
})
verBuque()
verRecado()

// ---- viveiro

const projeto = busca<HTMLFormElement>('[data-projeto]')!
projeto.addEventListener('submit', (evento) => {
  evento.preventDefault()
  const d = Object.fromEntries(new FormData(projeto)) as Record<string, string>
  const texto = juntar(`Oi! Sou ${d.nome} e queria um orçamento do viveiro.`, `*Preciso de:* ${d.falta}\n*Espaço:* ${d.espaco}\n*Bairro:* ${d.bairro}`, gaveta.texto())
  window.open(linkDoZap(loja.whatsapp, texto), '_blank', 'noopener')
})

// ---- acabamento

for (const link of buscaTodos<HTMLAnchorElement>('[data-mapa]')) link.href = loja.mapa
for (const link of buscaTodos<HTMLAnchorElement>('[data-zap]')) link.href = linkDoZap(loja.whatsapp, 'Oi! Vim pelo site e queria uma ajuda.')
busca('[data-creditos]')!.innerHTML = Object.entries(creditos).map(([id, c]) => `<li>${limpar(acharOrquidea(id).nome)}: <a target="_blank" rel="noopener" href="${c.origem}">${limpar(c.autor || 'domínio público')}</a>, ${c.licenca}, recortada</li>`).join('') + '<li>Cenas e buquês: Unsplash License</li>'
new IntersectionObserver(([visto]) => (busca('[data-flutua]')!.hidden = visto!.isIntersecting)).observe(busca('[data-mergulho]')!)
gaveta.atualizar()

// RNCWEB
