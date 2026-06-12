/**
 * ============================================================
 *  SCENE — Atmosfera cinematográfica do app
 *  1. Véu de gradiente fixo: brilho quente no topo, dissolvendo
 *     para o preto da marca. (A foto fixa do projeto base saiu:
 *     o palco visual agora é o hero 3D.)
 *  2. Brasas: fagulhas laranjas que sobem a tela em loop.
 * ============================================================
 */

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
      <div
        aria-hidden
        className="fixed inset-0 -z-10"
        style={{
          background: `
            radial-gradient(ellipse 80% 50% at 50% -12%, rgba(255,107,26,0.16), transparent 60%),
            #0A0807
          `,
        }}
      />

      {/* Brasas subindo — acima do canvas 3D (z-0), abaixo de nav/sheets */}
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
