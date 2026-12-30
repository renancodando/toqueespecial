import { busca, buscaTodos, menosMovimento, reais } from './nucleo/util.ts'
import type { Item } from './nucleo/lista.ts'
import relva from './cenas/relva.webp'
import { gramas, placa } from './dados.ts'

const metros = (n: number) => `${n.toLocaleString('pt-BR')} m`

export function iniciarGramado(por: (item: Item, quantidade: number) => void) {
  const quadro = busca<HTMLCanvasElement>('[data-gramado]')!
  const tela = quadro.getContext('2d')!
  const largura = busca<HTMLInputElement>('[data-largura]')!
  const comprimento = busca<HTMLInputElement>('[data-comprimento]')!
  const botao = busca<HTMLButtonElement>('[data-por-grama]')!
  const opcoes = busca('[data-gramas]')!
  let tipo = gramas[0]!
  let vistas = 0
  let agendado = 0
  let naTela = false
  const foto = new Image()
  foto.src = relva
  foto.decode().then(() => pedir(), () => {})

  opcoes.insertAdjacentHTML('beforeend', gramas.map((g, i) => `<label><input type="radio" name="tipo-grama" value="${g.id}" ${i ? '' : 'checked'} /><strong>${g.nome}</strong><span>${g.detalhe}</span></label>`).join(''))

  const conta = () => {
    const area = Number(largura.value) * Number(comprimento.value)
    // cinco por cento a mais cobre recorte de canto. Faltar três placas no domingo é pior que sobrar
    const placas = Math.ceil((area * 1.05) / (placa.comprimento * placa.largura))
    return { area, placas }
  }

  function desenhar() {
    agendado = 0
    const { clientWidth: l, clientHeight: a } = quadro
    if (!l || !foto.naturalWidth) return
    const densidade = Math.min(devicePixelRatio || 1, 2)
    if (quadro.width !== Math.round(l * densidade)) {
      quadro.width = Math.round(l * densidade)
      quadro.height = Math.round(a * densidade)
    }
    const x = Number(largura.value)
    const y = Number(comprimento.value)
    const deitado = l > a === y > x
    const [horizontal, vertical] = deitado ? [y, x] : [x, y]
    const escala = Math.min((l - 76) / Math.max(horizontal, 4), (a - 70) / Math.max(vertical, 3))
    const cx = (l - horizontal * escala) / 2 + 14
    const cy = (a - vertical * escala) / 2 + 12
    tela.setTransform(densidade, 0, 0, densidade, 0, 0)
    tela.clearRect(0, 0, l, a)
    tela.fillStyle = '#3a261d'
    tela.beginPath()
    tela.roundRect(cx - 7, cy - 7, horizontal * escala + 14, vertical * escala + 14, 5)
    tela.fill()

    const fiadas = Math.ceil(vertical / placa.largura - 1e-6)
    const porFiada = Math.ceil(horizontal / placa.comprimento) + 1
    const total = fiadas * porFiada
    vistas = menosMovimento() ? total : Math.min(total, vistas + Math.max(1, total / 44))
    // sorteio fixo por placa: cada uma corta um pedaço diferente da foto e fica com ele
    const sorte = (n: number) => { const v = Math.sin(n * 91.7) * 43758.5; return v - Math.floor(v) }
    const recorte = Math.min(foto.naturalWidth / 3, 190)
    tela.save()
    tela.beginPath()
    tela.rect(cx, cy, horizontal * escala, vertical * escala)
    tela.clip()
    for (let i = 0; i < total; i++) {
      const fiada = Math.floor(i / porFiada)
      if (i >= vistas) break
      // junta desencontrada, igual tijolo. Alinhada, a chuva abre um rego no meio
      const px = cx + ((i % porFiada) - (fiada % 2 ? 0.5 : 0)) * placa.comprimento * escala
      const py = cy + fiada * placa.largura * escala
      const junta = Math.min(1.6, escala * 0.03)
      const caixa = [px + junta / 2, py + junta / 2, placa.comprimento * escala - junta, placa.largura * escala - junta] as const
      const ate = foto.naturalWidth - recorte
      tela.drawImage(foto, sorte(i + 1) * ate, sorte(i + 7) * ate, recorte, recorte * 0.64, ...caixa)
      tela.fillStyle = sorte(i + 3) > 0.5 ? `rgb(220 255 140 / ${(sorte(i + 3) - 0.5) * 0.2})` : `rgb(0 30 5 / ${(0.5 - sorte(i + 3)) * 0.32})`
      tela.fillRect(...caixa)
    }
    tela.restore()

    tela.fillStyle = '#182218'
    tela.font = '700 15px "Overpass Variable", sans-serif'
    tela.textAlign = 'center'
    tela.fillText(metros(horizontal), cx + (horizontal * escala) / 2, cy - 16)
    tela.save()
    tela.translate(cx - 17, cy + (vertical * escala) / 2)
    tela.rotate(-Math.PI / 2)
    tela.fillText(metros(vertical), 0, 0)
    tela.restore()
    if (vistas < total && naTela) pedir()
  }
  const pedir = () => void (agendado ||= requestAnimationFrame(desenhar))

  function atualizar() {
    const { area, placas } = conta()
    busca('[data-ver-largura]')!.textContent = metros(Number(largura.value))
    busca('[data-ver-comprimento]')!.textContent = metros(Number(comprimento.value))
    busca('[data-metros]')!.textContent = `${area.toLocaleString('pt-BR')} m²`
    busca('[data-placas]')!.textContent = `${placas} placas, já com 5% para os recortes`
    botao.textContent = `Pôr na lista por ${reais(Math.ceil(area * 1.05) * tipo.preco)}`
    pedir()
  }

  for (const regua of [largura, comprimento]) regua.addEventListener('input', atualizar)
  opcoes.addEventListener('change', () => {
    tipo = gramas.find((g) => g.id === busca<HTMLInputElement>('input:checked', opcoes)!.value)!
    vistas = 0
    quadro.style.filter = tipo.tom
    atualizar()
  })
  botao.addEventListener('click', () => {
    const { area } = conta()
    por({ id: `grama-${tipo.id}`, nome: `Grama ${tipo.nome}`, detalhe: `m² para ${metros(Number(largura.value))} x ${metros(Number(comprimento.value))}`, preco: tipo.preco }, Math.ceil(area * 1.05))
  })
  new ResizeObserver(pedir).observe(quadro)
  new IntersectionObserver(([alvo]) => {
    naTela = alvo!.isIntersecting
    if (naTela) pedir()
  }, { threshold: 0.25 }).observe(quadro)
  for (const regua of buscaTodos<HTMLInputElement>('input[type=range]')) {
    const pintar = () => regua.style.setProperty('--cheio', `${((Number(regua.value) - Number(regua.min)) / (Number(regua.max) - Number(regua.min))) * 100}%`)
    regua.addEventListener('input', pintar)
    pintar()
  }
  atualizar()
}

// RNCWEB
