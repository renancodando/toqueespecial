export const vertice = `#version 300 es
in vec2 canto; void main() { gl_Position = vec4(canto, 0.0, 1.0); }`

export const pixel = `#version 300 es
precision highp float;
uniform vec2 tela, ancora, giro;
uniform float grao;
struct Nivel { vec3 cor; vec3 tinta; vec2 garganta; vec2 tamanho; vec4 letreiro; float escala; float temFlor; float temLetra; };
uniform Nivel a, b;
uniform float furo, assenta, textura;
uniform sampler2D florA, relevoA, letraA, florB, relevoB, letraB;
out vec4 cor;

// anda pelo relevo de frente para trás até bater na pétala e depois refina o ponto. É o que dá volume à foto.
// Sem o refino a pétala ficava com cara de escada, e sem a caminhada o miolo embaralhava quando girava muito
vec2 alcancar(sampler2D relevo, vec2 uv, vec2 olhar) {
  float cima = 1.0, baixo = 0.0;
  for (int i = 1; i <= 10; i++) {
    float nivel = 1.0 - float(i) * 0.1;
    if (textureLod(relevo, uv - olhar * (nivel - 0.5), 0.0).r >= nivel) { baixo = nivel; break; }
    cima = nivel;
  }
  for (int i = 0; i < 5; i++) {
    float meio = (cima + baixo) * 0.5;
    if (textureLod(relevo, uv - olhar * (meio - 0.5), 0.0).r >= meio) baixo = meio; else cima = meio;
  }
  return uv - olhar * ((cima + baixo) * 0.5 - 0.5);
}

vec3 pintar(Nivel n, sampler2D flor, sampler2D relevo, sampler2D letra, vec2 q) {
  if (n.temFlor < 0.5 && n.temLetra < 0.5) return n.cor;
  vec3 c = n.cor * (1.05 - 0.16 * length(q / tela.y));
  if (n.temLetra > 0.5) {
    vec2 l = (ancora + q / pow(n.escala, 0.6) + giro * tela.y * 0.012 - n.letreiro.xy) / n.letreiro.zw;
    if (all(greaterThan(l, vec2(0.0))) && all(lessThan(l, vec2(1.0)))) c = mix(c, n.tinta, texture(letra, l).a * (1.0 - smoothstep(1.15, 1.8, n.escala)));
  }
  if (n.temFlor < 0.5) return c;
  vec2 uv = n.garganta + q / (n.tamanho * n.escala);
  vec2 longe = abs(uv - 0.5);
  if (max(longe.x, longe.y) > 0.72) return c;
  float sombra = textureLod(flor, uv - vec2(0.012, 0.05) + giro * 0.05, 5.2).a * (1.0 - smoothstep(0.0, 0.1, max(longe.x, longe.y) - 0.47));
  c *= 1.0 - 0.34 * sombra;
  vec2 olhar = giro * 0.064 + (uv - n.garganta) * 0.1 * clamp(n.escala - 0.7, 0.0, 2.0);
  vec2 alvo = alcancar(relevo, uv, olhar);
  if (any(lessThan(alvo, vec2(0.0))) || any(greaterThan(alvo, vec2(1.0)))) return c;
  vec4 p = texture(flor, alvo);
  vec3 r = texture(relevo, alvo).rgb;
  vec3 normal = vec3(r.gb * 2.0 - 1.0, 0.0);
  normal.z = sqrt(max(0.0, 1.0 - dot(normal, normal)));
  vec3 luz = normalize(vec3(-0.45 - giro.x * 1.5, -0.7 - giro.y * 1.5, 0.95));
  float claro = 0.72 + 0.38 * max(0.0, dot(normal, luz)) + 0.1 * r.r;
  float brilho = pow(max(0.0, dot(normal, normalize(luz + vec3(0.0, 0.0, 1.0)))), 26.0) * 0.12;
  return p.rgb * claro + brilho * p.a + c * (1.0 - p.a);
}

void main() {
  vec2 q = vec2(gl_FragCoord.x, tela.y - gl_FragCoord.y) - ancora;
  vec3 c = vec3(0.0);
  float r = length(q);
  float t = atan(q.y, q.x);
  float borda = furo * (1.0 + 0.09 * sin(3.0 * t + 0.7) + 0.045 * sin(5.0 * t - 1.1));
  float dentro = furo > 0.5 ? smoothstep(-1.5, 1.5, borda - r) : 0.0;
  if (dentro > 0.0) c += dentro * pintar(b, florB, relevoB, letraB, q) * mix(0.45, 1.0, max(assenta, smoothstep(0.0, 0.34, (borda - r) / borda)));
  if (dentro < 1.0) {
    // as pétalas abrem caminho em vez de serem cortadas: o que estava no miolo escorre para a beirada
    vec2 s = q;
    float sobra = 1.0;
    if (furo > 0.5) {
      float fora = max(r, borda + 0.5);
      s *= pow(pow(fora, 2.4) - pow(borda, 2.4), 1.0 / 2.4) / fora;
      sobra = mix(0.5, 1.0, smoothstep(0.0, 0.3, (r - borda) / borda));
    }
    c += (1.0 - dentro) * pintar(a, florA, relevoA, letraA, s) * sobra;
  }
  c += (fract(sin(dot(gl_FragCoord.xy + grao, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.028 * textura;
  cor = vec4(c, 1.0);
}`

// RNCWEB
