import { busca, buscaTodos, menosMovimento } from '../nucleo/util.ts'
import glicinias from '../cenas/glicinias.webp'
import roseiral from '../cenas/roseiral.webp'
import { cenaPixel, cenaVertice, florPixel, florVertice } from './sombreadores.ts'

const flores = import.meta.glob<string>('../flores/*.webp', { eager: true, query: '?url', import: 'default' })

// caixa = altura do chão, do teto e das paredes, medida em cima de cada foto. Fuga é onde as linhas se encontram
interface Cena { proporcao: number; fuga: [number, number]; caixa: [number, number, number, number]; fundo: number; ate: number; porta: [number, number, number, number]; arco: number; suave: number }
// a primeira foto é a mesma que já está no HTML segurando a tela até o WebGL acordar
const cenas: Cena[] = [
  { proporcao: 1500 / 2001, fuga: [0.53, 0.672], caixa: [1, 1.75, 0.86, 0.86], fundo: 9.3, ate: 8.75, porta: [0.531, 0.612, 0.071, 0.122], arco: 1, suave: 0.07 },
  { proporcao: 1500 / 2065, fuga: [0.522, 0.553], caixa: [1, 1.5, 1.05, 1.05], fundo: 9, ate: 8.35, porta: [0.518, 0.535, 0.062, 0.05], arco: 0, suave: 0.6 },
  { proporcao: 1900 / 1069, fuga: [0.517, 0.575], caixa: [1, 3.4, 2, 2], fundo: 9, ate: 5.2, porta: [0, 0, 0, 0], arco: 0, suave: 0 },
]
const semPorta: Cena['porta'] = [0, 0, 0, 0]
const trechos = [0, 0.4, 0.76, 1]

type Flor = 'hortensia-b' | 'hortensia-c' | 'camelia' | 'azaleia' | 'azaleia-b' | 'estrelicia' | 'manaca' | 'orquidea' | 'jasmim' | 'rosa' | 'agapanto' | 'costela' | 'folha'
const plantaDaFlor: Record<Flor, string> = {
  'hortensia-b': 'hortensia', 'hortensia-c': 'hortensia', camelia: 'camelia', azaleia: 'azaleia', 'azaleia-b': 'azaleia', estrelicia: 'estrelicia', manaca: 'manaca',
  orquidea: 'orquidea', jasmim: 'jasmim', rosa: 'roseira', agapanto: 'agapanto', costela: 'costela-de-adao', folha: 'camelia',
}
interface Broto { flor: Flor; x: number; y: number; z: number; tamanho: number; giro: number; espelho: boolean; verga: number; pressa: number; tela?: { x: number; y: number; r: number; dz: number } }

// z é a distância andada até passar pelo ramalhete, lado -1 é a esquerda. Flor solta no ar parece adesivo,
// então cada parada junta folha atrás, uma flor grande e duas menores encostadas
const ramalhetes: [z: number, lado: -1 | 1, y: number, folha: 'costela' | 'folha', grande: Flor, media: Flor, menor: Flor][] = [
  [1.42, -1, 0.34, 'folha', 'hortensia-b', 'azaleia-b', 'jasmim'],
  [1.5, 1, 0.46, 'folha', 'camelia', 'hortensia-c', 'rosa'],
  [1.32, 1, -1.12, 'costela', 'costela', 'folha', 'folha'],
  [2.3, -1, -0.42, 'costela', 'estrelicia', 'azaleia', 'folha'],
  [2.75, 1, 0.3, 'folha', 'jasmim', 'manaca', 'camelia'],
  [3.35, -1, 0.62, 'folha', 'agapanto', 'hortensia-c', 'agapanto'],
  [3.9, 1, -0.5, 'costela', 'orquidea', 'folha', 'orquidea'],
  [4.5, -1, 0.3, 'costela', 'rosa', 'jasmim', 'rosa'],
  [5, 1, 0.66, 'folha', 'hortensia-b', 'manaca', 'hortensia-c'],
  [5.7, -1, -0.92, 'folha', 'orquidea', 'azaleia', 'folha'],
  [6.3, -1, 0.66, 'folha', 'camelia', 'azaleia-b', 'camelia'],
  [6.8, 1, 0.12, 'costela', 'estrelicia', 'agapanto', 'folha'],
  [7.5, -1, 0.42, 'folha', 'hortensia-c', 'hortensia-b', 'jasmim'],
  [8.1, 1, 0.62, 'folha', 'rosa', 'camelia', 'azaleia'],
  [8.8, -1, -0.3, 'costela', 'azaleia-b', 'folha', 'manaca'],
  [9.3, -1, 0.66, 'folha', 'camelia', 'rosa', 'jasmim'],
  [9.9, 1, 0.1, 'folha', 'azaleia', 'azaleia-b', 'folha'],
  [11.35, -1, 0.4, 'folha', 'hortensia-b', 'azaleia-b', 'jasmim'],
  [11.45, 1, 0.46, 'folha', 'camelia', 'hortensia-c', 'rosa'],
]
const tamanhos: Record<Flor, number> = { 'hortensia-b': 0.6, 'hortensia-c': 0.56, camelia: 0.48, azaleia: 0.46, 'azaleia-b': 0.42, estrelicia: 0.8, manaca: 0.46, orquidea: 0.72, jasmim: 0.52, rosa: 0.46, agapanto: 0.6, costela: 1.15, folha: 0.78 }
const brotos: Broto[] = ramalhetes.flatMap(([z, lado, y, folha, ...flores], i) => {
  const acaso = (n: number) => ((Math.sin((i * 7 + n) * 12.9898) * 43758.5453) % 1 + 1) % 1
  const base = { verga: 0, pressa: 0 }
  // a folhona fica mais para fora: em cima do nome da loja ela vira problema com o dono
  const x = lado * (0.86 + acaso(1) * 0.14 + (flores[0] === 'costela' ? 0.38 : 0))
  return [
    { ...base, flor: folha, x: x + lado * 0.16, y: y - 0.26, z: z + 0.1, tamanho: tamanhos[folha], giro: lado * (0.1 + acaso(2) * 0.4), espelho: lado < 0 },
    { ...base, flor: flores[1], x: x + lado * 0.24, y: y - 0.3, z: z + 0.06, tamanho: tamanhos[flores[1]] * 0.82, giro: acaso(3) * 1.2 - 0.6, espelho: lado > 0 },
    { ...base, flor: flores[2], x: x - lado * 0.17, y: y + 0.29, z: z + 0.03, tamanho: tamanhos[flores[2]] * 0.62, giro: acaso(4) * 1.6 - 0.8, espelho: lado < 0 },
    { ...base, flor: flores[0], x, y, z, tamanho: tamanhos[flores[0]], giro: acaso(5) * 0.7 - 0.35, espelho: lado < 0 },
  ]
})
const caminhada = 10

interface Letreiro { linhas: string[]; z: number; largura: number }
const letreiros: Letreiro[] = [
  { linhas: ['Toque', 'Especial'], z: 2.05, largura: 1 },
  { linhas: ['Plantas', 'e grama'], z: 6.2, largura: 0.86 },
  { linhas: ['Jardim', 'pronto'], z: 12.05, largura: 0.86 },
]

const prender = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n))

export function iniciarPasseio(aoTocar: (planta: string, x: number, y: number) => void, aoSoltar: () => void) {
  const trilho = busca('[data-passeio]')!
  const quadro = busca<HTMLCanvasElement>('[data-cena]')!
  const falas = buscaTodos('[data-fala]', trilho)
  const parado = menosMovimento()
  const gl = quadro.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' })
  if (!gl) return void document.documentElement.classList.add('sem-webgl')

  function programa(vertice: string, pixel: string) {
    const p = gl!.createProgram()
    for (const [tipo, fonte] of [[gl!.VERTEX_SHADER, vertice], [gl!.FRAGMENT_SHADER, pixel]] as const) {
      const s = gl!.createShader(tipo)!
      gl!.shaderSource(s, fonte)
      gl!.compileShader(s)
      if (!gl!.getShaderParameter(s, gl!.COMPILE_STATUS)) throw new Error(gl!.getShaderInfoLog(s) ?? 'sombreador não compilou')
      gl!.attachShader(p, s)
    }
    gl!.bindAttribLocation(p, 0, 'canto')
    gl!.linkProgram(p)
    const lugares = new Map<string, WebGLUniformLocation | null>()
    return { p, u: (nome: string) => lugares.get(nome) ?? (lugares.set(nome, gl!.getUniformLocation(p, nome)), lugares.get(nome)!) }
  }
  function textura(imagem: TexImageSource, espelhada: boolean) {
    const t = gl!.createTexture()
    gl!.bindTexture(gl!.TEXTURE_2D, t)
    gl!.pixelStorei(gl!.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, imagem)
    gl!.generateMipmap(gl!.TEXTURE_2D)
    // a foto espelha depois da borda: com a câmera balançando, um pixel de vazio no canto entrega o truque
    const beira = espelhada ? gl!.MIRRORED_REPEAT : gl!.CLAMP_TO_EDGE
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, beira)
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, beira)
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.LINEAR_MIPMAP_LINEAR)
    return t
  }
  const carregar = async (url: string) => {
    const imagem = new Image()
    imagem.src = url
    await imagem.decode()
    return imagem
  }

  const fundo = programa(cenaVertice, cenaPixel)
  const placa = programa(florVertice, florPixel)
  const cantos = (valores: number[]) => {
    const b = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, b)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(valores), gl.STATIC_DRAW)
    return b
  }
  const tudo = cantos([-1, -1, 1, -1, -1, 1, 1, 1])
  const unidade = cantos([0, 0, 1, 0, 0, 1, 1, 1])
  gl.enableVertexAttribArray(0)

  let largura = 1
  let altura = 1
  let densidade = 1
  let alvo = 0
  let andado = 0
  let olhar = { x: 0, y: 0 }
  let olhando = { x: 0, y: 0 }
  let visivel = true
  let agendado = 0
  let antes = 0
  const fotos: (WebGLTexture | null)[] = []
  const petalas = new Map<string, { t: WebGLTexture; proporcao: number }>()
  const palavras: { t: WebGLTexture; proporcao: number }[] = []

  function medir() {
    largura = quadro.clientWidth
    altura = quadro.clientHeight
    densidade = Math.min(devicePixelRatio || 1, largura < 700 ? 2 : 1.6)
    quadro.width = Math.round(largura * densidade)
    quadro.height = Math.round(altura * densidade)
    rolou()
    pedir()
  }
  function rolou() {
    const caixa = trilho.getBoundingClientRect()
    alvo = prender(-caixa.top / Math.max(1, caixa.height - altura))
    pedir()
  }

  // encosta a fuga da foto num ponto da tela e cobre o resto sem sobrar beirada
  function enquadrar(c: Cena) {
    const centro = { x: largura / 2, y: altura * 0.58 }
    const [fx, fy] = c.fuga
    const h = Math.max(centro.x / (Math.min(fx, 1 - fx) * c.proporcao), centro.y / fy, (altura - centro.y) / (1 - fy))
    return { centro, h: h * 1.02 }
  }

  function mandarCena(nome: 'a' | 'b', c: Cena, passo: [number, number, number], centro: { x: number; y: number }, h: number) {
    const u = fundo.u
    gl!.uniform2f(u(`${nome}.fuga`), ...c.fuga)
    gl!.uniform2f(u(`${nome}.centro`), centro.x * densidade, centro.y * densidade)
    gl!.uniform4f(u(`${nome}.caixa`), ...c.caixa)
    gl!.uniform3f(u(`${nome}.passo`), ...passo)
    gl!.uniform1f(u(`${nome}.fundo`), c.fundo)
    gl!.uniform1f(u(`${nome}.altura`), h * densidade)
    gl!.uniform1f(u(`${nome}.proporcao`), c.proporcao)
  }

  function pintarCena(agora: number) {
    let i = 0
    while (i < cenas.length - 1 && andado >= trechos[i + 1]!) i++
    const c = cenas[i]!
    const t = prender((andado - trechos[i]!) / (trechos[i + 1]! - trechos[i]!))
    const z = c.ate * (1 - (1 - t) ** 1.7)
    const passo: [number, number, number] = [olhando.x * 0.16, olhando.y * 0.09 + (parado ? 0 : Math.sin(andado * 90) * 0.012), z]
    const { centro, h } = enquadrar(c)
    gl!.useProgram(fundo.p)
    gl!.bindBuffer(gl!.ARRAY_BUFFER, tudo)
    gl!.vertexAttribPointer(0, 2, gl!.FLOAT, false, 0, 0)
    gl!.disable(gl!.BLEND)
    gl!.uniform2f(fundo.u('tela'), quadro.width, quadro.height)
    gl!.uniform1f(fundo.u('tempo'), (agora / 60) % 97)
    mandarCena('a', c, passo, centro, h)
    const proxima = cenas[i + 1]
    gl!.uniform4f(fundo.u('porta'), ...(proxima && fotos[i + 1] ? c.porta : semPorta))
    gl!.uniform1f(fundo.u('arco'), c.arco)
    gl!.uniform1f(fundo.u('suave'), c.suave)
    gl!.uniform1f(fundo.u('tom'), 1.04)
    if (proxima) {
      // a cena seguinte já está lá dentro da porta, pequena. Quando a porta cobre a tela, ela está em tamanho real
      const perto = c.fundo / (c.fundo - z)
      const outra = enquadrar(proxima)
      const [px, py, pl, pa] = c.porta
      const porta = {
        x: centro.x + ((px - c.fuga[0]) * c.proporcao * h - (passo[0] / c.fundo) * h) * perto,
        y: centro.y + ((py + pa * 0.25 - c.fuga[1]) * h - (passo[1] / c.fundo) * h) * perto,
      }
      const cobre = Math.min((pl * c.proporcao * h * perto) / (largura / 2), (pa * h * perto) / (altura * 0.6))
      const k = prender(cobre * 0.94, 0.02, 1)
      const m = k ** 1.5
      mandarCena('b', proxima, [olhando.x * 0.16 * k, olhando.y * 0.09 * k, 0], { x: porta.x + (outra.centro.x - porta.x) * m, y: porta.y + (outra.centro.y - porta.y) * m }, outra.h * k)
      gl!.activeTexture(gl!.TEXTURE1)
      gl!.bindTexture(gl!.TEXTURE_2D, fotos[i + 1] ?? null)
      gl!.uniform1i(fundo.u('fotoB'), 1)
    }
    gl!.activeTexture(gl!.TEXTURE0)
    gl!.bindTexture(gl!.TEXTURE_2D, fotos[i] ?? null)
    gl!.uniform1i(fundo.u('fotoA'), 0)
    gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4)
  }

  function pintarPlaca(t: WebGLTexture, x: number, y: number, l: number, a: number, giro: number, verga: number, desfoque: number, opaca: number, luz: number, espelho = false) {
    const u = placa.u
    gl!.bindTexture(gl!.TEXTURE_2D, t)
    gl!.uniform2f(u('lugar'), x * densidade, y * densidade)
    gl!.uniform2f(u('tamanho'), l * densidade, a * densidade)
    gl!.uniform1f(u('giro'), giro)
    gl!.uniform1f(u('verga'), verga)
    gl!.uniform1f(u('espelho'), espelho ? 1 : 0)
    gl!.uniform1f(u('desfoque'), desfoque)
    gl!.uniform1f(u('opaca'), opaca)
    gl!.uniform1f(u('luz'), luz)
    gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4)
  }

  function pintarPlacas(agora: number, salto: number) {
    gl!.useProgram(placa.p)
    gl!.bindBuffer(gl!.ARRAY_BUFFER, unidade)
    gl!.vertexAttribPointer(0, 2, gl!.FLOAT, false, 0, 0)
    gl!.enable(gl!.BLEND)
    gl!.blendFunc(gl!.ONE, gl!.ONE_MINUS_SRC_ALPHA)
    gl!.uniform2f(placa.u('tela'), quadro.width, quadro.height)
    gl!.uniform1i(placa.u('foto'), 0)
    const s = andado * caminhada
    const deitada = largura > altura
    // celular é estreito: as flores fecham para dentro e crescem um pouco, senão somem pelas laterais
    const ex = largura * (deitada ? 0.6 : 0.62)
    const ey = altura * (deitada ? 0.5 : 0.42)
    const e = Math.min(largura * 0.72, altura * 0.62)
    const cx = largura / 2
    const cy = altura * 0.56
    const fila = [
      ...brotos.map((b) => ({ z: b.z, b, l: -1 })),
      ...letreiros.map((letreiro, l) => ({ z: letreiro.z, b: null, l })),
    ].sort((a, b) => b.z - a.z)
    for (const { z, b, l } of fila) {
      const dz = z - s
      if (b) b.tela = undefined
      if (dz < 0.16 || dz > 4.4) continue
      const perto = 1 / dz
      if (!b) {
        const palavra = palavras[l]
        if (!palavra) continue
        const opaca = prender((dz - 0.3) / 0.45) * prender((3.4 - dz) / 1.1)
        if (opaca <= 0) continue
        const lado = Math.min(largura * 0.92, altura * 1.14) * letreiros[l]!.largura * Math.max(0.55, 2.05 / Math.max(dz, 0.2))
        pintarPlaca(palavra.t, cx - olhando.x * 26 * perto, altura * 0.43 - olhando.y * 16 * perto, lado, lado / palavra.proporcao, 0, 0, prender(0.9 - dz) * 5, opaca, 1)
        continue
      }
      const petala = petalas.get(b.flor)
      if (!petala) continue
      b.pressa = (b.pressa - b.verga * 90 * salto) * Math.exp(-3.4 * salto)
      b.verga = prender(b.verga + b.pressa * salto, -0.9, 0.9)
      const brisa = parado ? 0 : Math.sin(agora / 1300 + z * 2.1) * 0.035
      const x = cx + (b.x * ex - olhando.x * 38) * perto
      const y = cy + (b.y * ey - olhando.y * 22) * perto
      const lado = b.tamanho * e * perto
      const opaca = prender((dz - 0.16) / 0.3) * prender((4.4 - dz) / 0.7)
      const desfoque = dz < 1 ? (1 - dz) * 5.4 : Math.max(0, dz - 2.6) * 0.75
      pintarPlaca(petala.t, x, y, petala.proporcao > 1 ? lado : lado * petala.proporcao, petala.proporcao > 1 ? lado / petala.proporcao : lado, b.giro + brisa, b.verga + brisa * 0.8, desfoque, opaca, prender(1.05 - Math.max(0, dz - 1.8) * 0.13, 0.55, 1), b.espelho)
      if (opaca > 0.55 && dz > 0.6 && dz < 3.2) b.tela = { x, y, r: lado * 0.46, dz }
    }
  }

  function rodar(agora: number) {
    agendado = 0
    if (!visivel || !fotos[0]) return
    const salto = Math.min(0.04, (agora - antes) / 1000 || 0.016)
    antes = agora
    const puxa = parado ? 1 : 1 - Math.exp(-7 * salto)
    andado += (alvo - andado) * puxa
    olhando.x += (olhar.x + (parado ? 0 : Math.sin(agora / 3100) * 0.22) - olhando.x) * (1 - Math.exp(-4 * salto))
    olhando.y += (olhar.y + (parado ? 0 : Math.cos(agora / 3700) * 0.18) - olhando.y) * (1 - Math.exp(-4 * salto))
    gl!.viewport(0, 0, quadro.width, quadro.height)
    pintarCena(agora)
    pintarPlacas(agora, salto)
    const fase = andado < 0.34 ? 0 : andado < 0.7 ? 1 : 2
    falas.forEach((fala, i) => fala.toggleAttribute('data-ativa', i === fase))
    if (!parado || Math.abs(alvo - andado) > 1e-4) pedir()
  }
  const pedir = () => void (agendado ||= requestAnimationFrame(rodar))

  // ---- o toque

  let ultimo: { x: number; y: number } | null = null
  const lugarDe = (e: PointerEvent) => {
    const caixa = quadro.getBoundingClientRect()
    return { x: e.clientX - caixa.left, y: e.clientY - caixa.top }
  }
  const florEm = (p: { x: number; y: number }) => brotos.filter((b) => b.tela && Math.hypot(b.tela.x - p.x, b.tela.y - p.y) < b.tela.r).sort((a, b) => a.tela!.dz - b.tela!.dz)[0]
  function mexer(p: { x: number; y: number }, impulso: number) {
    for (const b of brotos) {
      if (!b.tela) continue
      const d = Math.hypot(b.tela.x - p.x, b.tela.y - p.y)
      if (d < b.tela.r * 1.25) b.pressa = prender(b.pressa + impulso * (1 - d / (b.tela.r * 1.25)), -9, 9)
    }
  }
  trilho.addEventListener('pointermove', (e) => {
    const p = lugarDe(e)
    if (e.pointerType === 'mouse') {
      olhar = { x: (p.x / largura - 0.5) * 2, y: (p.y / altura - 0.5) * 2 }
      quadro.style.cursor = florEm(p) ? 'pointer' : ''
    }
    if (ultimo) mexer(p, prender((p.x - ultimo.x) * 0.16, -3, 3))
    ultimo = p
  })
  trilho.addEventListener('pointerleave', () => {
    ultimo = null
    olhar = { x: 0, y: 0 }
  })
  quadro.addEventListener('click', (e) => {
    const p = lugarDe(e as PointerEvent)
    const b = florEm(p)
    mexer(p, p.x < (b?.tela?.x ?? largura / 2) ? 7 : -7)
    pedir()
    if (b) aoTocar(plantaDaFlor[b.flor], p.x, p.y)
    else aoSoltar()
  })

  function escrever({ linhas }: Letreiro) {
    const tela = document.createElement('canvas')
    const c = tela.getContext('2d')!
    const corpo = 300
    const letra = `900 ${corpo}px "Overpass Variable", sans-serif`
    c.font = letra
    if ('letterSpacing' in c) c.letterSpacing = '-14px'
    tela.width = Math.min(2048, Math.ceil(Math.max(...linhas.map((l) => c.measureText(l).width)) + 90))
    tela.height = linhas.length * corpo * 0.86 + 130
    c.font = letra
    if ('letterSpacing' in c) c.letterSpacing = '-14px'
    c.textAlign = 'center'
    c.shadowColor = 'rgb(4 18 6 / 0.55)'
    c.shadowBlur = 46
    c.fillStyle = '#fff'
    linhas.forEach((l, i) => c.fillText(l, tela.width / 2 - 7, corpo * (0.92 + i * 0.86)))
    return { t: textura(tela, false)!, proporcao: tela.width / tela.height }
  }

  async function preparar() {
    fotos[0] = textura(await carregar(busca<HTMLImageElement>('.passeio__foto')!.src), true)
    medir()
    quadro.dataset.pronto = ''
    await document.fonts.load('900 300px "Overpass Variable"')
    palavras.push(...letreiros.map(escrever))
    document.documentElement.classList.add('com-webgl')
    const nomes = [...new Set(brotos.map((b) => b.flor))]
    await Promise.all([
      ...nomes.map(async (n) => {
        const imagem = await carregar(flores[`../flores/${n}.webp`]!)
        petalas.set(n, { t: textura(imagem, false)!, proporcao: imagem.naturalWidth / imagem.naturalHeight })
      }),
      ...[glicinias, roseiral].map(async (url, i) => (fotos[i + 1] = textura(await carregar(url), true))),
    ])
    pedir()
  }

  new ResizeObserver(medir).observe(quadro)
  addEventListener('scroll', () => {
    rolou()
    aoSoltar()
  }, { passive: true })
  new IntersectionObserver(([alvoVisto]) => {
    visivel = alvoVisto!.isIntersecting
    if (visivel) pedir()
  }).observe(trilho)
  // aba do iPhone volta do bolso sem contexto. Recarregar é mais honesto que mostrar tela preta
  quadro.addEventListener('webglcontextlost', () => document.documentElement.classList.replace('com-webgl', 'sem-webgl'))
  void preparar().catch(() => document.documentElement.classList.add('sem-webgl'))
}

// RNCWEB · nenhuma flor aqui é desenho: são fotos recortadas, penduradas no espaço
