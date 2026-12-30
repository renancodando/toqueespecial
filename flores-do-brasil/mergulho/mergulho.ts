import { busca, buscaTodos, menosMovimento } from '../../src/nucleo/util.ts'
import { pixel, vertice } from './sombreadores.ts'

const fotos = import.meta.glob<string>('./flores/*.webp', { eager: true, query: '?url', import: 'default' })

// garganta é o miolo da flor, em fração da foto. Errou o ponto, a pessoa entra pela pétala
interface Nivel { flor?: string; cor: string; tinta: string; linhas: string[]; garganta: [number, number]; proporcao: number }
const niveis: Nivel[] = [
  { flor: 'violacea', cor: '#ffb01f', tinta: '#4a0d3c', linhas: ['Flores', 'do Brasil'], garganta: [0.535, 0.665], proporcao: 326 / 283 },
  { flor: 'nobile-rosa', cor: '#0e5a42', tinta: '#ffd9e8', linhas: ['Olho-de-', 'boneca'], garganta: [0.5, 0.62], proporcao: 326 / 278 },
  { flor: 'paph', cor: '#ff93b7', tinta: '#4a0d3c', linhas: ['Sapatinho'], garganta: [0.53, 0.61], proporcao: 326 / 299 },
  { flor: 'phal', cor: '#3b1f9e', tinta: '#ffc64d', linhas: ['Orquídea', 'borboleta'], garganta: [0.5, 0.6], proporcao: 326 / 201 },
  { flor: 'zygo', cor: '#ff6a3d', tinta: '#4a0d3c', linhas: ['Zygo-', 'petalum'], garganta: [0.5, 0.45], proporcao: 326 / 291 },
  { cor: '#fbe4ee', tinta: '#4a0d3c', linhas: [], garganta: [0.5, 0.5], proporcao: 1 },
]
const mergulhos = niveis.length - 1

const prender = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n))
const rgb = (cor: string) => [1, 3, 5].map((i) => parseInt(cor.slice(i, i + 2), 16) / 255) as [number, number, number]

export function iniciarMergulho() {
  const trilho = busca('[data-mergulho]')!
  const janela = busca('[data-janela]')!
  const quadro = busca<HTMLCanvasElement>('[data-cena]')!
  const falas = buscaTodos('[data-fala]', trilho)
  const parado = menosMovimento()
  const raiz = document.documentElement
  const gl = quadro.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' })
  if (!gl) return void raiz.classList.add('sem-webgl')

  const programa = gl.createProgram()
  for (const [tipo, fonte] of [[gl.VERTEX_SHADER, vertice], [gl.FRAGMENT_SHADER, pixel]] as const) {
    const s = gl.createShader(tipo)!
    gl.shaderSource(s, fonte)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(s))
      return void raiz.classList.add('sem-webgl')
    }
    gl.attachShader(programa, s)
  }
  gl.linkProgram(programa)
  gl.useProgram(programa)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  const canto = gl.getAttribLocation(programa, 'canto')
  gl.enableVertexAttribArray(canto)
  gl.vertexAttribPointer(canto, 2, gl.FLOAT, false, 0, 0)
  const lugares = new Map<string, WebGLUniformLocation | null>()
  const u = (nome: string) => {
    if (!lugares.has(nome)) lugares.set(nome, gl.getUniformLocation(programa, nome))
    return lugares.get(nome)!
  }
  ;['florA', 'relevoA', 'letraA', 'florB', 'relevoB', 'letraB'].forEach((nome, i) => gl.uniform1i(u(nome), i))

  function textura(imagem: TexImageSource) {
    const t = gl!.createTexture()
    gl!.bindTexture(gl!.TEXTURE_2D, t)
    gl!.pixelStorei(gl!.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, imagem)
    gl!.generateMipmap(gl!.TEXTURE_2D)
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE)
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE)
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.LINEAR_MIPMAP_LINEAR)
    return t
  }
  const carregar = async (nome: string) => {
    const imagem = new Image()
    imagem.src = fotos[`./flores/${nome}.webp`]!
    await imagem.decode()
    return textura(imagem)
  }

  interface Pronto { flor?: WebGLTexture; relevo?: WebGLTexture; letra?: WebGLTexture; aspecto: number }
  const prontos: Pronto[] = niveis.map(() => ({ aspecto: 1 }))

  let largura = 1
  let altura = 1
  let densidade = 1
  let alvo = 0
  let andado = 0
  let olhar = { x: 0, y: 0 }
  const giro = { x: 0, y: 0, vx: 0, vy: 0 }
  let visivel = true
  let agendado = 0
  let antes = 0
  let atual = -1

  const deitada = () => largura > altura * 1.02
  const ancora = () => (deitada() ? { x: largura * 0.7, y: altura * 0.54 } : { x: largura / 2, y: altura * 0.55 })

  function medidas(i: number) {
    const n = niveis[i]!
    const { x, y } = ancora()
    const l = deitada() ? Math.min(largura * 0.52, altura * 0.82 * n.proporcao) : Math.min(largura * 0.98, altura * 0.42 * n.proporcao)
    const a = l / n.proporcao
    const flor = { l, a, topo: y - a * n.garganta[1], esquerda: x - l * n.garganta[0] }
    const margem = deitada() ? largura * 0.044 : Math.max(17, largura * 0.044)
    const { aspecto } = prontos[i]!
    if (deitada()) {
      const lt = Math.min(flor.esquerda + l * 0.03 - margem, (altura - 250) * aspecto)
      return { flor, letra: { x: margem, y: Math.max(70, altura * 0.42 - lt / aspecto / 2), l: lt, a: lt / aspecto } }
    }
    // em pé, o nome mora em cima. Deixei a flor invadir uma vez e em tela pequena ela comia o B de Brasil
    const livre = flor.topo + a * 0.02 - 72
    const lt = Math.min(largura - margem * 2, livre * aspecto)
    return { flor, letra: { x: margem, y: 72 + Math.max(0, livre - lt / aspecto) * 0.55, l: lt, a: lt / aspecto } }
  }

  function medir() {
    largura = quadro.clientWidth
    altura = quadro.clientHeight
    densidade = Math.min(devicePixelRatio || 1, largura < 700 ? 2 : 1.5)
    quadro.width = Math.round(largura * densidade)
    quadro.height = Math.round(altura * densidade)
    gl!.viewport(0, 0, quadro.width, quadro.height)
    rolou()
  }
  function rolou() {
    const caixa = trilho.getBoundingClientRect()
    alvo = prender(-caixa.top / Math.max(1, caixa.height - altura)) * mergulhos
    pedir()
  }

  function mandar(nome: 'a' | 'b', i: number, escala: number, vaga: number) {
    const n = niveis[i]!
    const p = prontos[i]!
    const { flor, letra } = medidas(i)
    gl!.uniform3f(u(`${nome}.cor`), ...rgb(n.cor))
    gl!.uniform3f(u(`${nome}.tinta`), ...rgb(n.tinta))
    gl!.uniform2f(u(`${nome}.garganta`), ...n.garganta)
    gl!.uniform2f(u(`${nome}.tamanho`), flor.l * densidade, flor.a * densidade)
    gl!.uniform4f(u(`${nome}.letreiro`), letra.x * densidade, letra.y * densidade, letra.l * densidade, letra.a * densidade)
    gl!.uniform1f(u(`${nome}.escala`), escala)
    gl!.uniform1f(u(`${nome}.temFlor`), p.flor && p.relevo ? 1 : 0)
    gl!.uniform1f(u(`${nome}.temLetra`), p.letra ? 1 : 0)
    for (const [k, t] of [p.flor, p.relevo, p.letra].entries()) {
      gl!.activeTexture(gl!.TEXTURE0 + vaga + k)
      gl!.bindTexture(gl!.TEXTURE_2D, t ?? null)
    }
  }

  function rodar(agora: number) {
    agendado = 0
    if (!visivel) return
    const salto = Math.min(0.04, (agora - antes) / 1000 || 0.016)
    antes = agora
    andado += (alvo - andado) * (parado ? 1 : 1 - Math.exp(-6.5 * salto))
    const meta = { x: olhar.x + (parado ? 0 : Math.sin(agora / 1700) * 0.42), y: olhar.y + (parado ? 0 : Math.cos(agora / 2300) * 0.3) }
    for (const e of ['x', 'y'] as const) {
      const v = e === 'x' ? 'vx' : 'vy'
      giro[v] = (giro[v] + (meta[e] - giro[e]) * 46 * salto) * Math.exp(-5.5 * salto)
      giro[e] = prender(giro[e] + giro[v] * salto, -1.5, 1.5)
    }

    const i = Math.min(mergulhos - 1, Math.floor(andado + 1e-4))
    const f = prender(andado - i)
    const centro = ancora()
    const cobre = Math.hypot(Math.max(centro.x, largura - centro.x), Math.max(centro.y, altura - centro.y)) * 1.18
    const zoom = (1 + f * 0.06) * Math.exp(prender((f - 0.2) / 0.8) ** 1.4 * Math.log(5.2))
    const furo = cobre * prender((f - 0.32) / 0.66) ** 2
    const chega = 1 - (1 - prender((f - 0.3) / 0.7)) ** 2
    gl!.uniform2f(u('tela'), quadro.width, quadro.height)
    gl!.uniform2f(u('ancora'), centro.x * densidade, centro.y * densidade)
    gl!.uniform2f(u('giro'), giro.x, giro.y)
    gl!.uniform1f(u('grao'), (agora / 70) % 91)
    gl!.uniform1f(u('furo'), furo * densidade)
    gl!.uniform1f(u('assenta'), prender((f - 0.6) / 0.4))
    gl!.uniform1f(u('textura'), i === mergulhos - 1 ? 1 - prender((f - 0.4) / 0.5) : 1)
    mandar('a', i, zoom, 0)
    mandar('b', i + 1, 0.3 + 0.7 * chega, 3)
    gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4)

    const fase = f > 0.78 ? i + 1 : i
    if (fase !== atual) {
      atual = fase
      janela.style.setProperty('--nivel', niveis[fase]!.cor)
      janela.style.setProperty('--nivel-tinta', niveis[fase]!.tinta)
    }
    falas.forEach((fala, k) => fala.toggleAttribute('data-ativa', k === fase && (f < 0.36 || f > 0.78)))
    if (!parado || Math.abs(alvo - andado) > 1e-4) pedir()
  }
  const pedir = () => void (agendado ||= requestAnimationFrame(rodar))

  function escrever({ linhas, tinta }: Nivel) {
    const tela = document.createElement('canvas')
    const c = tela.getContext('2d')!
    const corpo = 260
    const letra = `400 ${corpo}px Caprasimo, serif`
    c.font = letra
    tela.width = Math.min(2048, Math.ceil(Math.max(...linhas.map((l) => c.measureText(l).width)) + 16))
    tela.height = Math.ceil(corpo * (linhas.length * 0.86 + 0.34))
    c.font = letra
    c.fillStyle = tinta
    linhas.forEach((l, i) => c.fillText(l, 4, corpo * (0.86 + i * 0.86)))
    return { letra: textura(tela), aspecto: tela.width / tela.height }
  }

  // ---- o dedo gira a flor

  let ultimo: { x: number; y: number } | null = null
  trilho.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') olhar = { x: (e.clientX / largura - 0.5) * 1.9, y: (e.clientY / altura - 0.5) * 1.6 }
    else if (ultimo) giro.vx = prender(giro.vx + (e.clientX - ultimo.x) * 0.16, -16, 16)
    ultimo = { x: e.clientX, y: e.clientY }
    pedir()
  })
  trilho.addEventListener('pointerleave', () => {
    ultimo = null
    olhar = { x: 0, y: 0 }
  })
  quadro.addEventListener('click', (e) => {
    const c = ancora()
    giro.vx += prender((e.clientX - c.x) / 14, -11, 11)
    giro.vy += prender((e.clientY - c.y) / 14, -11, 11)
    pedir()
  })

  async function preparar() {
    const buscar = async (i: number) => {
      const { flor } = niveis[i]!
      if (!flor) return
      const [f, r] = await Promise.all([carregar(flor), carregar(`${flor}-relevo`)])
      Object.assign(prontos[i]!, { flor: f, relevo: r })
      pedir()
    }
    await Promise.all([buscar(0), document.fonts.load('400 260px Caprasimo')])
    niveis.forEach((n, i) => n.linhas.length && Object.assign(prontos[i]!, escrever(n)))
    medir()
    quadro.dataset.pronto = ''
    raiz.classList.add('com-webgl')
    await Promise.all(niveis.slice(1).map((_, i) => buscar(i + 1)))
  }

  new ResizeObserver(medir).observe(quadro)
  addEventListener('scroll', rolou, { passive: true })
  new IntersectionObserver(([visto]) => {
    visivel = visto!.isIntersecting
    if (visivel) pedir()
  }).observe(trilho)
  quadro.addEventListener('webglcontextlost', () => raiz.classList.replace('com-webgl', 'sem-webgl'))
  void preparar().catch(() => raiz.classList.add('sem-webgl'))
}

// RNCWEB · o relevo de cada orquídea foi calculado da própria foto. Nada aqui é modelo 3D comprado
