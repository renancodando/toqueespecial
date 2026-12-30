// A foto vira um corredor: chão, paredes, teto e fundo. Cada pixel lança um raio na caixa e volta para a
// foto no ponto certo. Por isso o caminho passa por baixo de quem anda, em vez de só dar zoom
export const cenaVertice = `#version 300 es
in vec2 canto; void main() { gl_Position = vec4(canto, 0.0, 1.0); }`

export const cenaPixel = `#version 300 es
precision highp float;
uniform vec2 tela;
uniform float tempo;
uniform sampler2D fotoA, fotoB;
struct Cena { vec2 fuga; vec2 centro; vec4 caixa; vec3 passo; float fundo; float altura; float proporcao; };
uniform Cena a, b;
uniform vec4 porta;
uniform float arco, suave, tom;
out vec4 cor;

vec2 lancar(Cena c, vec2 p) {
  vec2 q = (p - c.centro) / c.altura;
  vec3 raio = vec3(q, 1.0);
  float t = (c.fundo - c.passo.z);
  if (raio.y > 1e-5) t = min(t, (c.caixa.x - c.passo.y) / raio.y);
  if (raio.y < -1e-5) t = min(t, (-c.caixa.y - c.passo.y) / raio.y);
  if (raio.x < -1e-5) t = min(t, (-c.caixa.z - c.passo.x) / raio.x);
  if (raio.x > 1e-5) t = min(t, (c.caixa.w - c.passo.x) / raio.x);
  vec3 alvo = c.passo + raio * t;
  vec2 plano = alvo.xy / alvo.z;
  return c.fuga + vec2(plano.x / c.proporcao, plano.y);
}
vec3 iluminar(vec3 c) { c = pow(c, vec3(0.94)); return mix(vec3(dot(c, vec3(0.3, 0.6, 0.1))), c, 1.12); }

void main() {
  vec2 p = vec2(gl_FragCoord.x, tela.y - gl_FragCoord.y);
  vec2 uv = lancar(a, p);
  vec3 c = iluminar(texture(fotoA, uv).rgb);
  if (porta.z > 0.0) {
    vec2 d = (uv - porta.xy) / porta.zw;
    // porta em arco: retângulo embaixo, meia-lua em cima
    float fora = arco > 0.5 ? (d.y < 0.0 ? length(d) : max(abs(d.x), d.y)) : length(d + 0.09 * vec2(sin(d.y * 7.0), cos(d.x * 6.0)));
    float entra = 1.0 - smoothstep(1.0 - suave, 1.0 + suave * 0.35, fora);
    if (entra > 0.0) c = mix(c, iluminar(texture(fotoB, lancar(b, p)).rgb), entra);
  }
  vec2 v = p / tela - 0.5;
  c *= 1.0 - dot(v, v) * 0.55;
  c *= tom;
  c += (fract(sin(dot(p + tempo, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.035;
  cor = vec4(c, 1.0);
}`

export const florVertice = `#version 300 es
in vec2 canto;
uniform vec2 tela, lugar, tamanho;
uniform float giro, verga, espelho;
out vec2 uv;
void main() {
  uv = vec2(espelho > 0.5 ? 1.0 - canto.x : canto.x, canto.y);
  vec2 q = canto - 0.5;
  // a base fica presa e a ponta vai com o dedo
  q.x += verga * (0.5 - q.y) * (0.6 + 0.4 * (0.5 - q.y));
  q *= tamanho;
  q = mat2(cos(giro), sin(giro), -sin(giro), cos(giro)) * q;
  vec2 p = (lugar + q) / tela * 2.0 - 1.0;
  gl_Position = vec4(p.x, -p.y, 0.0, 1.0);
}`

export const florPixel = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D foto;
uniform float desfoque, opaca, luz;
out vec4 cor;
void main() {
  vec4 c = textureLod(foto, uv, desfoque);
  if (desfoque > 1.0) {
    float r = exp2(desfoque) / 620.0 * 0.6;
    c = (c * 2.0 + textureLod(foto, uv + vec2(r, r * 0.4), desfoque) + textureLod(foto, uv + vec2(-r * 0.4, r), desfoque)
      + textureLod(foto, uv - vec2(r, r * 0.4), desfoque) + textureLod(foto, uv + vec2(r * 0.4, -r), desfoque)) / 6.0;
  }
  cor = vec4(c.rgb * luz, c.a) * opaca;
}`

// RNCWEB
