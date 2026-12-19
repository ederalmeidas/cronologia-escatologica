export const terraVert = /* glsl */ `
varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vPosW;
void main() {
  vUv = uv;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 p = modelMatrix * vec4(position, 1.0);
  vPosW = p.xyz;
  gl_Position = projectionMatrix * viewMatrix * p;
}
`;

/** Terra: dia, noite com luzes das cidades, nuvens, reflexo no mar e borda da atmosfera. */
export const terraFrag = /* glsl */ `
uniform sampler2D uDia;
uniform sampler2D uNoite;
uniform sampler2D uNuvens;
uniform sampler2D uAgua;
uniform float uTemNuvens;
uniform float uTemAgua;
uniform vec3 uSol;
uniform float uTempo;
uniform float uOpacidade;
uniform vec3 uTinta;
uniform float uTintaQtd;
varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vPosW;

void main() {
  vec3 n = normalize(vNormalW);
  vec3 v = normalize(cameraPosition - vPosW);
  float l = dot(n, uSol);
  float dia = smoothstep(-0.18, 0.32, l);

  vec3 corDia = texture2D(uDia, vUv).rgb;
  vec3 corNoite = texture2D(uNoite, vUv).rgb;
  float nuvem = pow(texture2D(uNuvens, vUv + vec2(uTempo * 0.0035, 0.0)).r, 1.6) * uTemNuvens;
  float agua = mix(0.0, texture2D(uAgua, vUv).r, uTemAgua);

  vec3 noite = corNoite * vec3(1.0, 0.82, 0.55) * 1.8 * (1.0 - nuvem);
  vec3 iluminada = corDia * (max(l, 0.0) * 0.95 + 0.02);
  vec3 cor = mix(noite, iluminada, dia);

  // Nuvens claras do lado do dia, quase invisíveis à noite.
  cor = mix(cor, vec3(0.92, 0.95, 1.0) * (max(l, 0.0) * 0.85 + 0.01), nuvem * 0.55);

  // Reflexo do sol no mar.
  vec3 h = normalize(uSol + v);
  float brilho = pow(max(dot(n, h), 0.0), 70.0) * agua * (1.0 - nuvem) * dia;
  cor += vec3(1.0, 0.93, 0.8) * brilho * 0.9;

  // Borda azul da atmosfera, alaranjada no terminador.
  float fresnel = pow(1.0 - max(dot(n, v), 0.0), 3.0);
  vec3 atm = mix(vec3(1.0, 0.45, 0.22), vec3(0.32, 0.58, 1.0), smoothstep(-0.15, 0.5, l));
  cor += atm * fresnel * smoothstep(-0.35, 0.55, l) * 0.9;

  cor = mix(cor, cor * uTinta * 1.35 + uTinta * 0.03, uTintaQtd);

  gl_FragColor = vec4(cor, uOpacidade);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

/** Halo da atmosfera, numa esfera um pouco maior vista por dentro. */
export const atmosferaFrag = /* glsl */ `
uniform vec3 uSol;
uniform float uOpacidade;
uniform float uLimbo;
varying vec3 vNormalW;
varying vec3 vPosW;
void main() {
  vec3 n = normalize(vNormalW);
  vec3 v = normalize(cameraPosition - vPosW);
  float c = dot(n, v);
  float halo = pow(clamp(-c / uLimbo, 0.0, 1.0), 1.6);
  float sol = smoothstep(-0.5, 0.6, dot(n, uSol)) * 0.9 + 0.1;
  vec3 cor = mix(vec3(1.0, 0.5, 0.3), vec3(0.35, 0.62, 1.0), sol);
  gl_FragColor = vec4(cor * halo * sol * 0.8 * uOpacidade, halo * sol * uOpacidade);
  #include <colorspace_fragment>
}
`;

/** Partículas que sobem ou descem em laço, calculadas só na GPU. */
export const fluxoVert = /* glsl */ `
uniform float uTempo;
uniform float uDirecao;
uniform float uAltura;
uniform float uTamanho;
attribute float aFase;
attribute float aVel;
varying float vAlpha;
void main() {
  float t = fract(aFase + uTempo * aVel);
  vec3 p = position;
  p.y += uDirecao * t * uAltura;
  vAlpha = sin(t * 3.14159);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uTamanho * (1.0 / -mv.z);
}
`;

export const fluxoFrag = /* glsl */ `
uniform vec3 uCor;
uniform float uOpacidade;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  gl_FragColor = vec4(uCor, a * vAlpha * uOpacidade);
}
`;
