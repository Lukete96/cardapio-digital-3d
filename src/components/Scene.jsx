/**
 * ============================================================
 *  SCENE — Atmosfera cinematográfica do app
 *  1. Foto de burger FIXA atrás de tudo (efeito parallax:
 *     o conteúdo rola por cima, a foto não se move).
 *  2. Véu de gradiente: foto visível no hero, dissolvendo
 *     para preto conforme se desce a página.
 *  3. Brasas: fagulhas laranjas que sobem a tela em loop,
 *     como faíscas de churrasqueira.
 * ============================================================
 */

// Foto dark de burger artesanal (Unsplash, alta resolução)
const PHOTO =
  "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1600&q=70&auto=format&fit=crop";

/* Partículas pré-definidas (determinísticas) — left, tamanho,
   duração, atraso, deriva horizontal e opacidade máxima */
const EMBERS = [
  { left: "6%",  s: 4, d: 11, delay: 0,    drift: "30px",  o: 0.55 },
  { left: "14%", s: 3, d: 14, delay: 3,    drift: "-24px", o: 0.4 },
  { left: "23%", s: 5, d: 9,  delay: 6,    drift: "18px",  o: 0.65 },
  { left: "31%", s: 2, d: 16, delay: 1.5,  drift: "-36px", o: 0.35 },
  { left: "42%", s: 4, d: 12, delay: 8,    drift: "26px",  o: 0.5 },
  { left: "51%", s: 3, d: 10, delay: 4.5,  drift: "-16px", o: 0.6 },
  { left: "60%", s: 5, d: 15, delay: 2,    drift: "34px",  o: 0.45 },
  { left: "68%", s: 2, d: 13, delay: 9,    drift: "-28px", o: 0.4 },
  { left: "77%", s: 4, d: 9,  delay: 5.5,  drift: "20px",  o: 0.6 },
  { left: "85%", s: 3, d: 17, delay: 7,    drift: "-20px", o: 0.35 },
  { left: "93%", s: 4, d: 11, delay: 10,   drift: "24px",  o: 0.55 },
  { left: "37%", s: 6, d: 13, delay: 11.5, drift: "-30px", o: 0.5 },
];

export default function Scene() {
  return (
    <>
      {/* Foto fixa + véu de gradiente (z-negativo: atrás de todo o conteúdo) */}
      <div
        aria-hidden
        className="fixed inset-0 -z-10 bg-cover bg-center"
        style={{ backgroundImage: `url(${PHOTO})` }}
      />
      <div
        aria-hidden
        className="fixed inset-0 -z-10"
        style={{
          background: `
            radial-gradient(ellipse 80% 50% at 50% -12%, rgba(255,107,26,0.18), transparent 60%),
            linear-gradient(180deg,
              rgba(10,8,7,0.60) 0%,
              rgba(10,8,7,0.78) 30%,
              rgba(10,8,7,0.92) 55%,
              rgba(10,8,7,0.985) 80%,
              #0A0807 100%)
          `,
        }}
      />

      {/* Brasas subindo — pointer-events none, acima do conteúdo, abaixo de nav/sheets */}
      <div aria-hidden className="ember-field pointer-events-none fixed inset-0 z-[5] overflow-hidden">
        {EMBERS.map((e, i) => (
          <span
            key={i}
            className="ember"
            style={{
              left: e.left,
              "--s": `${e.s}px`,
              "--d": `${e.d}s`,
              "--delay": `${e.delay}s`,
              "--drift": e.drift,
              "--o": e.o,
            }}
          />
        ))}
      </div>
    </>
  );
}
