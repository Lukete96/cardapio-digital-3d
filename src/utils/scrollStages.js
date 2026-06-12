/**
 * Lógica pura do scroll-telling — sem React, sem Three.js.
 * Recebe progresso global 0..1 e devolve números prontos para a cena.
 */

export function clamp01(v) {
  return Math.min(1, Math.max(0, v));
}

/** Interpolação linear; t fora de 0..1 extrapola além dos extremos (intencional). */
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function easeOutCubic(t) {
  return 1 - Math.pow(1 - clamp01(t), 3);
}

/* easeOutBounce clássico — Plano B: o hambúrguer inteiro "cai e quica" */
export function easeOutBounce(t) {
  t = clamp01(t);
  const n1 = 7.5625;
  const d1 = 2.75;
  if (t < 1 / d1) return n1 * t * t;
  if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
  if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
  return n1 * (t -= 2.625 / d1) * t + 0.984375;
}

/**
 * Progresso local (0..1) da camada `index` dentro do progresso global.
 * Camadas de baixo (index 0) assentam primeiro; as janelas se sobrepõem.
 * Com 1 camada (Plano B), monta nos primeiros 80% do percurso.
 */
export function layerProgress(progress, index, count, windowSize = 0.55) {
  if (count <= 1) return clamp01(progress / 0.8);
  const start = (index / count) * (1 - windowSize);
  return clamp01((progress - start) / windowSize);
}

/**
 * Opacidade trapezoidal para textos de estágio:
 * fade-in em [start, start+fade], platô 1, fade-out em [end-fade, end].
 * Precondição: fade ≤ (end - start) / 2, senão o platô nunca chega a 1.
 */
export function stageOpacity(progress, start, end, fade = 0.08) {
  if (progress <= start || progress >= end) return 0;
  if (progress < start + fade) return (progress - start) / fade;
  if (progress > end - fade) return (end - progress) / fade;
  return 1;
}

/** Rampa só de entrada (estágio final, que não sai mais da tela). */
export function stageIn(progress, start, fade = 0.1) {
  return clamp01((progress - start) / fade);
}
