# Cardápio Digital 3D — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construir o `cardapio-digital-3d`: cardápio order-to-WhatsApp (cópia funcional do `cardapio-digital`) com hero 3D onde um hambúrguer realista se monta conforme o scroll, ingredientes que se espalham como decoração ao entrar no cardápio, e animações de revelar em todo o site.

**Architecture:** Um único `<Canvas>` (react-three-fiber) fixo atrás do conteúdo (z-0), carregado via `React.lazy` para o cardápio abrir instantâneo. Um GLB realista de hambúrguer é normalizado e fatiado em camadas automaticamente (ordenadas por altura Y); o progresso de scroll do hero (Framer Motion `useScroll`) dirige a montagem, e o scroll da página dirige a dispersão decorativa. Toda a matemática progresso→posição vive em `src/utils/scrollStages.js` (puro, testado com Vitest). Plano B automático: se o modelo tiver < 3 camadas, o hambúrguer inteiro "cai e quica" no lugar.

**Tech Stack:** Vite 5 · React 18 · Tailwind 3 · three@0.160 · @react-three/fiber@8 · @react-three/drei@9 · framer-motion@11 · vitest@2

**Diretório de trabalho de TODOS os comandos:** `C:\Users\GALAXY BOOK\projetos\lanchonetes\cardapio-digital-3d` (em bash: `/c/Users/GALAXY BOOK/projetos/lanchonetes/cardapio-digital-3d`). Sempre cite os caminhos entre aspas (há espaço em "GALAXY BOOK").

**Regra de qualidade do projeto (memória do usuário):** nenhuma task de UI é "done" sem verificação em viewport mobile (~375px) E desktop (~1280px+).

**Compatibilidade de versões (NÃO alterar):** React 18 exige `@react-three/fiber` v8 e `@react-three/drei` v9 (as versões 9/10 dessas libs exigem React 19). Não rode `npm install three@latest` nem aceite sugestões de upgrade.

---

### Task 1: Scaffold do projeto

**Files:**
- Create: `package.json`
- Copy from base: `index.html`, `postcss.config.js`, `tailwind.config.js`, `vite.config.js`, `.gitignore`, `src/` (inteiro)

- [ ] **Step 1: Copiar os arquivos do projeto base**

```bash
cd "/c/Users/GALAXY BOOK/projetos/lanchonetes"
cp cardapio-digital/index.html cardapio-digital/postcss.config.js cardapio-digital/tailwind.config.js cardapio-digital/vite.config.js cardapio-digital/.gitignore cardapio-digital-3d/
cp -r cardapio-digital/src cardapio-digital-3d/src
mkdir -p cardapio-digital-3d/public/models
```

Não copiar: `node_modules`, `dist`, `.git`, `package-lock.json`, `README.md`.

- [ ] **Step 2: Criar o package.json com as novas dependências**

Escrever `package.json` com exatamente este conteúdo:

```json
{
  "name": "cardapio-digital-3d",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest run"
  },
  "dependencies": {
    "@react-three/drei": "^9.122.0",
    "@react-three/fiber": "^8.18.0",
    "framer-motion": "^11.18.0",
    "lucide-react": "^0.383.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "three": "^0.160.1"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.1",
    "autoprefixer": "^10.4.19",
    "postcss": "^8.4.38",
    "tailwindcss": "^3.4.4",
    "vite": "^5.3.1",
    "vitest": "^2.1.9"
  }
}
```

- [ ] **Step 3: Instalar dependências**

```bash
cd "/c/Users/GALAXY BOOK/projetos/lanchonetes/cardapio-digital-3d"
npm install
```

Expected: termina sem erros (warnings de peer deps de versões minor são aceitáveis; erro `ERESOLVE` não é — se ocorrer, confira se as versões batem com o Step 2).

- [ ] **Step 4: Smoke test do dev server**

```bash
npm run dev
```

(rodar em background). Depois:

```bash
curl -s -o /dev/null -w "%{http_code}" http://localhost:5173
```

Expected: `200`. O app neste ponto é idêntico ao base. Parar o servidor após o teste.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: scaffold a partir do cardapio-digital com deps 3D"
```

---

### Task 2: Lógica pura de scroll (`scrollStages`) — TDD

**Files:**
- Create: `src/utils/scrollStages.js`
- Test: `src/utils/scrollStages.test.js`

- [ ] **Step 1: Escrever os testes (que devem falhar)**

Criar `src/utils/scrollStages.test.js`:

```js
import { describe, it, expect } from "vitest";
import {
  clamp01,
  lerp,
  easeOutCubic,
  easeOutBounce,
  layerProgress,
  stageOpacity,
  stageIn,
} from "./scrollStages.js";

describe("clamp01", () => {
  it("limita a faixa 0..1", () => {
    expect(clamp01(-0.5)).toBe(0);
    expect(clamp01(0.5)).toBe(0.5);
    expect(clamp01(1.5)).toBe(1);
  });
});

describe("lerp", () => {
  it("interpola linearmente", () => {
    expect(lerp(0, 10, 0.5)).toBe(5);
    expect(lerp(2, 4, 0)).toBe(2);
    expect(lerp(2, 4, 1)).toBe(4);
  });
});

describe("easeOutCubic", () => {
  it("começa em 0 e termina em 1", () => {
    expect(easeOutCubic(0)).toBe(0);
    expect(easeOutCubic(1)).toBe(1);
  });
  it("desacelera no fim (t=0.5 -> 0.875)", () => {
    expect(easeOutCubic(0.5)).toBeCloseTo(0.875, 6);
  });
});

describe("easeOutBounce", () => {
  it("começa em 0 e termina em 1", () => {
    expect(easeOutBounce(0)).toBe(0);
    expect(easeOutBounce(1)).toBeCloseTo(1, 6);
  });
  it("primeira parábola: t=0.2 -> 7.5625*0.04", () => {
    expect(easeOutBounce(0.2)).toBeCloseTo(0.3025, 6);
  });
});

describe("layerProgress", () => {
  it("camada 0 começa imediatamente", () => {
    expect(layerProgress(0, 0, 5)).toBe(0);
    expect(layerProgress(0.275, 0, 5)).toBeCloseTo(0.5, 6); // janela 0.55
    expect(layerProgress(0.55, 0, 5)).toBe(1);
  });
  it("última camada começa depois e termina antes de 1", () => {
    // start da camada 4 de 5 = (4/5) * (1 - 0.55) = 0.36
    expect(layerProgress(0.36, 4, 5)).toBe(0);
    expect(layerProgress(0.91, 4, 5)).toBe(1);
  });
  it("nunca sai da faixa 0..1", () => {
    expect(layerProgress(-1, 2, 5)).toBe(0);
    expect(layerProgress(2, 2, 5)).toBe(1);
  });
  it("camada única (Plano B) monta nos primeiros 80%", () => {
    expect(layerProgress(0, 0, 1)).toBe(0);
    expect(layerProgress(0.4, 0, 1)).toBeCloseTo(0.5, 6);
    expect(layerProgress(0.8, 0, 1)).toBe(1);
    expect(layerProgress(0.95, 0, 1)).toBe(1);
  });
});

describe("stageOpacity", () => {
  it("zero fora da janela", () => {
    expect(stageOpacity(0.1, 0.2, 0.8)).toBe(0);
    expect(stageOpacity(0.9, 0.2, 0.8)).toBe(0);
    expect(stageOpacity(0.2, 0.2, 0.8)).toBe(0); // borda inclusive
  });
  it("um no platô central", () => {
    expect(stageOpacity(0.5, 0.2, 0.8)).toBe(1);
  });
  it("rampas de fade nas bordas (fade=0.08)", () => {
    expect(stageOpacity(0.24, 0.2, 0.8)).toBeCloseTo(0.5, 6);
    expect(stageOpacity(0.76, 0.2, 0.8)).toBeCloseTo(0.5, 6);
  });
});

describe("stageIn", () => {
  it("rampa só de entrada, sem fade-out", () => {
    expect(stageIn(0.7, 0.8)).toBe(0);
    expect(stageIn(0.86, 0.8, 0.12)).toBeCloseTo(0.5, 6);
    expect(stageIn(1, 0.8, 0.12)).toBe(1);
  });
});
```

- [ ] **Step 2: Rodar e confirmar que falham**

```bash
npm test
```

Expected: FAIL — `Cannot find module './scrollStages.js'` (ou equivalente).

- [ ] **Step 3: Implementar `src/utils/scrollStages.js`**

```js
/**
 * Lógica pura do scroll-telling — sem React, sem Three.js.
 * Recebe progresso global 0..1 e devolve números prontos para a cena.
 */

export function clamp01(v) {
  return Math.min(1, Math.max(0, v));
}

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
```

- [ ] **Step 4: Rodar e confirmar que passam**

```bash
npm test
```

Expected: PASS — 8 suites de describe, 0 falhas.

- [ ] **Step 5: Commit**

```bash
git add src/utils/scrollStages.js src/utils/scrollStages.test.js
git commit -m "feat: lógica pura de estágios de scroll com testes"
```

---

### Task 3: Obter, otimizar e licenciar o modelo 3D

**Files:**
- Create: `public/models/burger.glb`
- Create: `ASSETS.md`
- Modify: `src/data/menu.js` (adicionar export `MODEL_CREDIT` no fim do arquivo)

- [ ] **Step 1: Buscar um GLB realista de hambúrguer com licença limpa**

Critérios, em ordem de prioridade:
1. Licença **CC0** ou **CC-BY** (anotar autor/URL).
2. Formato **glTF/GLB** baixável.
3. Visual **realista** (PBR com texturas), não cartoon/low-poly.
4. Idealmente com **nós separados por ingrediente** (pão de cima, carne, queijo, alface, pão de baixo) — isso ativa o Plano A. Se vier como peça única, o código cai no Plano B automaticamente; o projeto funciona dos dois jeitos.

Fontes (usar WebSearch/WebFetch):
- Poly Pizza: `https://poly.pizza/search/burger` (download direto, checar licença por modelo)
- Sketchfab: `https://sketchfab.com/search?features=downloadable&q=hamburger&type=models` com filtro de licença CC0/CC-BY na interface

**Contingência:** o download no Sketchfab exige login. Se nenhuma fonte permitir download direto via ferramenta, PARAR e pedir ao usuário: "Baixe um modelo .glb de hambúrguer (licença CC0 ou CC-BY) — sugestões: [listar 2-3 links encontrados] — e salve como `cardapio-digital-3d\public\models\burger-raw.glb`. Me avise quando estiver lá, junto com nome/autor/licença/URL do modelo."

Salvar o arquivo bruto como `public/models/burger-raw.glb`.

- [ ] **Step 2: Inspecionar a estrutura do modelo**

```bash
cd "/c/Users/GALAXY BOOK/projetos/lanchonetes/cardapio-digital-3d"
npx --yes @gltf-transform/cli inspect public/models/burger-raw.glb
```

Anotar: quantos meshes/nós existem e seus nomes. ≥3 nós de ingrediente = Plano A será ativado pelo código; caso contrário, Plano B (automático — nenhuma mudança de código necessária).

- [ ] **Step 3: Otimizar e comprimir**

```bash
npx --yes @gltf-transform/cli optimize public/models/burger-raw.glb public/models/burger.glb --compress draco --texture-compress webp --texture-size 1024
ls -lh public/models/
```

Expected: `burger.glb` < 2 MB. Se ainda > 2 MB, repetir com `--texture-size 512`.
(O decoder Draco é resolvido automaticamente pelo `useGLTF` do drei via CDN — nenhuma config extra.)

Depois remover o bruto do versionamento (manter só o otimizado):

```bash
rm public/models/burger-raw.glb
```

- [ ] **Step 4: Registrar a licença**

Criar `ASSETS.md` (preencher os campos com os dados reais do modelo baixado no Step 1):

```markdown
# Créditos de Assets

## Modelo 3D do hambúrguer (`public/models/burger.glb`)

- **Nome:** <nome do modelo>
- **Autor:** <autor>
- **Fonte:** <URL da página do modelo>
- **Licença:** <CC0 1.0 | CC BY 4.0>
- **Modificações:** compressão Draco, texturas convertidas para WebP 1024px (gltf-transform)

> Se CC-BY: o crédito é exibido no rodapé do site (obrigatório).
> Se CC0: crédito exibido por cortesia.

## Foto de fallback do hero

- Unsplash (licença Unsplash), mesma foto do projeto base:
  https://images.unsplash.com/photo-1568901346375-23c9450c58cd
```

- [ ] **Step 5: Adicionar `MODEL_CREDIT` ao `src/data/menu.js`**

Anexar ao FIM do arquivo (preencher com os dados reais; é config white-label como o resto do arquivo):

```js
/* Crédito do modelo 3D do hero — exibido no rodapé.
   Deixe `name` vazio ("") para ocultar a linha de crédito. */
export const MODEL_CREDIT = {
  name: "<nome do modelo>",
  author: "<autor>",
  license: "<CC0 1.0 ou CC BY 4.0>",
  url: "<URL da página do modelo>",
};
```

- [ ] **Step 6: Commit**

```bash
git add public/models/burger.glb ASSETS.md src/data/menu.js
git commit -m "feat: modelo 3D de hambúrguer otimizado com licença registrada"
```

---

### Task 4: Hero com scroll-telling (DOM, ainda sem 3D)

O hero funciona de ponta a ponta usando só o fallback estático; o 3D entra na Task 5 sem mudar a estrutura.

**Files:**
- Create: `src/components/HeroFallback.jsx`
- Create: `src/components/HeroSection.jsx`
- Modify: `src/data/menu.js` (adicionar export `HERO_STAGES`)
- Modify: `src/App.jsx` (inserir `<HeroSection />`)
- Modify: `src/components/Scene.jsx` (remover foto fixa; manter véu + brasas)
- Modify: `src/components/Header.jsx` (remover bloco de marca; adicionar `id="cardapio"`)

- [ ] **Step 1: Adicionar `HERO_STAGES` ao `src/data/menu.js`**

Anexar ao fim do arquivo (antes de `MODEL_CREDIT` se já existir, a ordem não importa):

```js
/* Estágios de texto do hero 3D — `at` é a janela [início, fim] do scroll (0..1).
   Edite livremente para outro restaurante (white-label). */
export const HERO_STAGES = [
  {
    at: [0.05, 0.3],
    title: "Pão brioche artesanal",
    sub: "Selado na manteiga, dourado na chapa",
  },
  {
    at: [0.32, 0.56],
    title: "Blend 180g na brasa",
    sub: "Carne selecionada no ponto perfeito",
  },
  {
    at: [0.58, 0.78],
    title: "Queijo derretido na hora",
    sub: "Cheddar inglês escorrendo pelas bordas",
  },
];
```

- [ ] **Step 2: Criar `src/components/HeroFallback.jsx`**

```jsx
/* Palco estático do hero: foto + véu. Visível enquanto o 3D carrega,
   e permanentemente quando não há WebGL ou o usuário prefere menos movimento. */
const PHOTO =
  "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1600&q=70&auto=format&fit=crop";

export default function HeroFallback() {
  return (
    <div aria-hidden className="absolute inset-0">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${PHOTO})` }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(10,8,7,0.55) 0%, rgba(10,8,7,0.72) 55%, #0A0807 100%)",
        }}
      />
    </div>
  );
}
```

- [ ] **Step 3: Criar `src/components/HeroSection.jsx` (versão sem 3D)**

```jsx
import { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { STORE, HERO_STAGES } from "../data/menu";
import { stageOpacity, stageIn } from "../utils/scrollStages";
import HeroFallback from "./HeroFallback";

function scrollToMenu() {
  document.getElementById("cardapio")?.scrollIntoView({ behavior: "smooth" });
}

/* Texto que entra e sai numa janela do percurso de scroll */
function Stage({ progress, start, end, className, children }) {
  const opacity = useTransform(progress, (p) => stageOpacity(p, start, end));
  const y = useTransform(progress, (p) => (1 - stageOpacity(p, start, end)) * 28);
  return (
    <motion.div style={{ opacity, y }} className={className}>
      {children}
    </motion.div>
  );
}

/* Estágio final: só entra, não sai */
function FinalStage({ progress, className, children }) {
  const opacity = useTransform(progress, (p) => stageIn(p, 0.8, 0.12));
  const y = useTransform(progress, (p) => (1 - stageIn(p, 0.8, 0.12)) * 28);
  return (
    <motion.div style={{ opacity, y }} className={className}>
      {children}
    </motion.div>
  );
}

function CtaButton() {
  return (
    <button
      onClick={scrollToMenu}
      className="press pointer-events-auto mt-2 flex items-center gap-2 rounded-full bg-gradient-to-b from-brand-400 to-brand-600 px-7 py-3.5 font-semibold text-white shadow-glow"
    >
      Ver cardápio <ChevronDown size={18} />
    </button>
  );
}

export default function HeroSection() {
  const trackRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  /* Acessibilidade: sem scroll-telling para quem prefere menos movimento */
  if (prefersReduced) {
    return (
      <section className="relative h-svh">
        <HeroFallback />
        <div className="relative z-10 flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
          <h1 className="font-display text-5xl font-semibold tracking-tight md:text-7xl">
            {STORE.name}
          </h1>
          <p className="max-w-md text-base font-light text-ink-300">{STORE.tagline}</p>
          <CtaButton />
        </div>
      </section>
    );
  }

  return (
    <section ref={trackRef} className="relative h-[300vh]">
      <div className="sticky top-0 h-screen overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <HeroFallback />
        </div>

        {/* Textos por cima do palco (e do canvas 3D, quando existir) */}
        <div className="pointer-events-none relative z-10 h-full">
          <Stage
            progress={scrollYProgress}
            start={-0.01}
            end={0.08}
            className="absolute inset-x-0 bottom-10 flex flex-col items-center gap-1.5 text-ink-300"
          >
            <span className="text-xs font-light uppercase tracking-[0.2em]">
              Role para montar
            </span>
            <ChevronDown size={18} className="animate-bounce text-brand-400" />
          </Stage>

          {HERO_STAGES.map((s, i) => (
            <Stage
              key={i}
              progress={scrollYProgress}
              start={s.at[0]}
              end={s.at[1]}
              className={`absolute inset-x-0 px-6 text-center ${
                i % 2 === 0 ? "top-[12%]" : "bottom-[14%]"
              }`}
            >
              <h2 className="font-display text-3xl font-semibold tracking-tight md:text-5xl">
                {s.title}
              </h2>
              <p className="mt-2 text-sm font-light text-ink-300 md:text-base">{s.sub}</p>
            </Stage>
          ))}

          <FinalStage
            progress={scrollYProgress}
            className="absolute inset-x-0 bottom-[10%] flex flex-col items-center gap-3 px-6 text-center"
          >
            <h1 className="font-display text-4xl font-semibold tracking-tight md:text-6xl">
              {STORE.name}
            </h1>
            <p className="max-w-md text-sm font-light text-ink-300 md:text-base">
              {STORE.tagline}
            </p>
            <CtaButton />
          </FinalStage>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Modificar `src/components/Scene.jsx`**

Substituir o arquivo inteiro (sai a foto fixa — o palco agora é o hero; ficam o véu de gradiente e as brasas):

```jsx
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
```

- [ ] **Step 5: Modificar `src/components/Header.jsx`**

Substituir o arquivo inteiro — sai o bloco de logo/título (a marca agora vive no hero), ficam badges e busca; o header vira a âncora `#cardapio`:

```jsx
import { Search, Clock, Bike } from "lucide-react";
import { STORE } from "../data/menu";
import { formatBRL } from "../utils/whatsapp";

export default function Header({ search, onSearch }) {
  return (
    <header id="cardapio" className="relative scroll-mt-2 overflow-hidden">
      {/* Brasa ambiente atrás do cabeçalho */}
      <div className="pointer-events-none absolute -top-32 left-1/2 h-80 w-[130%] -translate-x-1/2 animate-ember-drift rounded-full bg-brand-500/15 blur-3xl" />

      <div className="relative mx-auto max-w-5xl px-5 pb-6 pt-10 md:pb-8 md:pt-14">
        {/* Badges de status */}
        <div className="flex flex-wrap items-center gap-2 text-xs animate-fade-up md:justify-center">
          <span
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-medium tracking-wide ${
              STORE.isOpen
                ? "border border-green-400/20 bg-green-400/[0.08] text-green-300"
                : "border border-red-400/20 bg-red-400/[0.08] text-red-300"
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${STORE.isOpen ? "animate-pulse bg-green-400" : "bg-red-400"}`} />
            {STORE.isOpen ? "Aberto agora" : "Fechado"}
          </span>
          <span className="hairline glass flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-light text-ink-300">
            <Clock size={12} className="text-ink-400" /> {STORE.avgTime}
          </span>
          <span className="hairline glass flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-light text-ink-300">
            <Bike size={12} className="text-ink-400" /> Entrega {formatBRL(STORE.deliveryFee)}
          </span>
        </div>

        {/* Busca */}
        <div
          className="hairline glass mt-5 flex items-center gap-3 rounded-2xl px-4 py-4 backdrop-blur-xl transition-all duration-300 focus-within:border-brand-500/40 focus-within:shadow-glow-sm animate-fade-up md:mx-auto md:mt-7 md:max-w-xl"
          style={{ animationDelay: "80ms" }}
        >
          <Search size={18} className="ml-1 shrink-0 text-ink-400" />
          <input
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            type="search"
            placeholder="O que você quer comer hoje?"
            className="w-full bg-transparent text-[15px] font-light outline-none placeholder:text-ink-400"
          />
        </div>
      </div>
    </header>
  );
}
```

- [ ] **Step 6: Modificar `src/App.jsx`**

Apenas duas mudanças no `Shell`: importar e renderizar `<HeroSection />` antes do `<Header />`:

```jsx
import { useMemo, useRef, useState } from "react";
import { CartProvider } from "./context/CartContext";
import { PRODUCTS } from "./data/menu";
import Scene from "./components/Scene";
import HeroSection from "./components/HeroSection";
import Header from "./components/Header";
import CategoryNav from "./components/CategoryNav";
import Menu from "./components/Menu";
import Footer from "./components/Footer";
import FloatingCart from "./components/FloatingCart";
import ProductSheet from "./components/ProductSheet";
import CartSheet from "./components/CartSheet";
import CheckoutSheet from "./components/CheckoutSheet";
import Toast from "./components/Toast";

export default function App() {
  return (
    <CartProvider>
      <Shell />
    </CartProvider>
  );
}

function Shell() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  // Controle dos sheets
  const [activeProduct, setActiveProduct] = useState(null);
  const [productOpen, setProductOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  // Toast de feedback
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const showToast = (msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  };

  const openProduct = (product) => {
    setActiveProduct(product);
    setProductOpen(true);
  };

  const closeProduct = () => {
    setProductOpen(false);
    // aguarda a animação de saída antes de desmontar o conteúdo
    setTimeout(() => setActiveProduct(null), 360);
  };

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      const matchCategory = category === "all" || p.categoryId === category;
      const matchSearch =
        !term ||
        p.name.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term);
      return matchCategory && matchSearch;
    });
  }, [search, category]);

  return (
    <div className="min-h-dvh text-stone-100">
      <Scene />
      <HeroSection />
      <Header search={search} onSearch={setSearch} />
      <CategoryNav active={category} onSelect={setCategory} />
      <Menu products={filteredProducts} onSelect={openProduct} />
      <Footer />

      <FloatingCart onOpen={() => setCartOpen(true)} />

      <ProductSheet
        product={activeProduct}
        open={productOpen}
        onClose={closeProduct}
        onAdded={(name) => {
          closeProduct();
          showToast(`${name} na sacola!`);
        }}
      />

      <CartSheet
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutSheet
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        onSent={() => {
          setCheckoutOpen(false);
          showToast("Pedido enviado no WhatsApp ✅");
        }}
      />

      <Toast message={toast} />
    </div>
  );
}
```

- [ ] **Step 7: Verificar no navegador (mobile E desktop)**

`npm run dev` (background) e verificar — usando a skill `verify`/`run` se disponível, ou screenshots de navegador:
- Desktop (~1280px): hero ocupa a tela; ao rolar, os 3 estágios de texto entram/saem; no fim aparecem nome + CTA; CTA rola suave até a busca; cardápio/carrinho funcionam.
- Mobile (~375px): mesmos comportamentos, textos legíveis, sem overflow horizontal.

Expected: tudo acima OK (o palco ainda é a foto estática — o 3D vem na Task 5).

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: hero com scroll-telling (estágios de texto + fallback estático)"
```

---

### Task 5: Cena 3D — montagem do hambúrguer no scroll

**Files:**
- Create: `src/three/ThreeErrorBoundary.jsx`
- Create: `src/three/SceneCanvas.jsx`
- Create: `src/three/BurgerModel.jsx`
- Modify: `src/components/HeroSection.jsx` (ligar o canvas lazy)

- [ ] **Step 1: Criar `src/three/ThreeErrorBoundary.jsx`**

```jsx
import { Component } from "react";

/* Qualquer falha no mundo 3D (GLB corrompido, WebGL perdido) some em
   silêncio: o HeroFallback continua no lugar, o site nunca quebra. */
export default class ThreeErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error("Falha no 3D — usando fallback estático:", error);
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
```

- [ ] **Step 2: Criar `src/three/BurgerModel.jsx`**

```jsx
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import {
  clamp01,
  easeOutBounce,
  easeOutCubic,
  layerProgress,
  lerp,
} from "../utils/scrollStages";

const MODEL_URL = "/models/burger.glb";

/* Destinos da dispersão decorativa pós-montagem (x, y, z, rotZ em
   unidades de mundo) — ciclam por índice de camada */
const SCATTER = [
  [-2.6, 1.1, -1.2, 0.5],
  [2.8, -0.4, -1.6, -0.45],
  [-2.2, -1.0, -0.8, 0.3],
  [2.4, 1.4, -1.0, -0.6],
  [-3.0, 0.2, -1.8, 0.4],
  [2.0, 0.6, -0.6, -0.3],
];

function containsMesh(node) {
  let found = false;
  node.traverse((o) => {
    if (o.isMesh) found = true;
  });
  return found;
}

/**
 * Normaliza o modelo (altura ~2.2, centrado na origem) e extrai as
 * camadas de ingrediente ordenadas de baixo para cima.
 * Funciona com qualquer GLB: os nós são detectados pela estrutura.
 */
export function buildLayers(root) {
  root.updateMatrixWorld(true);
  const bbox = new THREE.Box3().setFromObject(root);
  const size = bbox.getSize(new THREE.Vector3());
  const center = bbox.getCenter(new THREE.Vector3());
  const baseScale = 2.2 / (size.y || 1);
  root.scale.setScalar(baseScale);
  root.position.set(-center.x * baseScale, -center.y * baseScale, -center.z * baseScale);
  root.updateMatrixWorld(true);
  const basePos = root.position.clone();

  let nodes = root.children.filter(containsMesh);
  if (nodes.length === 1) {
    // alguns GLB têm um único wrapper; tenta um nível abaixo
    const inner = nodes[0].children.filter(containsMesh);
    if (inner.length > 1) nodes = inner;
  }

  const tmp = new THREE.Box3();
  const layers = nodes.map((node) => {
    tmp.setFromObject(node);
    return {
      node,
      worldY: (tmp.min.y + tmp.max.y) / 2,
      rest: node.position.clone(),
      restRot: node.rotation.clone(),
    };
  });
  layers.sort((a, b) => a.worldY - b.worldY);

  // posições "explodidas": cada camada flutua mais alto que a anterior,
  // alternando o lado. Offsets de mundo divididos por baseScale porque
  // node.position vive no espaço local do root (que está escalado).
  layers.forEach((l, i) => {
    l.exploded = l.rest.clone();
    l.exploded.y += (0.9 + i * 0.55) / baseScale;
    l.exploded.x += ((i % 2 === 0 ? -1 : 1) * 0.35) / baseScale;
    l.tilt = (i % 2 === 0 ? 1 : -1) * 0.35;
  });

  return { layers, baseScale, basePos };
}

export default function BurgerModel({ progress, scrollY, onReady }) {
  const { scene } = useGLTF(MODEL_URL);
  const spinRef = useRef(0);

  const { layers, baseScale, basePos } = useMemo(() => {
    scene.traverse((o) => {
      if (o.isMesh && o.material) {
        o.material.transparent = true; // permite esmaecer na fase decorativa
      }
    });
    return buildLayers(scene);
  }, [scene]);

  /* < 3 camadas detectadas = Plano B: o hambúrguer inteiro cai e quica */
  const singlePiece = layers.length < 3;

  useEffect(() => {
    onReady?.();
  }, [onReady]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const p = progress.get();
    const vh = window.innerHeight || 800;

    // dispersão decorativa: começa quando o sticky do hero solta (2*vh)
    const drift = (scrollY.get() - vh * 2) / 900;
    const scatter = easeOutCubic(clamp01(drift));
    const parallax = Math.max(0, drift - 1); // deriva contínua após dispersar

    // telas estreitas: aproxima os destinos laterais para continuarem visíveis
    const ax = Math.min(1, Math.max(0.45, state.viewport.aspect / 1.8));
    const w = (v) => v / baseScale; // mundo -> espaço local do root

    if (singlePiece) {
      const drop = easeOutBounce(layerProgress(p, 0, 1));
      const sc = SCATTER[0];
      scene.position.set(
        basePos.x + sc[0] * ax * scatter,
        basePos.y +
          lerp(3.4, 0, drop) +
          Math.sin(t * 0.7) * 0.06 * (1 - drop) +
          sc[1] * scatter -
          parallax * 0.25,
        basePos.z + sc[2] * scatter
      );
      spinRef.current += delta * (0.5 * (1 - drop) + 0.25 * clamp01((p - 0.85) / 0.15) * (1 - scatter));
      scene.rotation.y = spinRef.current;
      scene.scale.setScalar(baseScale * (1 - 0.4 * scatter));
    } else {
      layers.forEach((l, i) => {
        const local = easeOutCubic(layerProgress(p, i, layers.length));
        const float = (1 - local) * 0.07; // amplitude do flutuar (some ao assentar)
        const sc = SCATTER[i % SCATTER.length];
        l.node.position.set(
          lerp(l.exploded.x, l.rest.x, local) + w(sc[0] * ax * scatter),
          lerp(l.exploded.y, l.rest.y, local) +
            w(Math.sin(t * (0.7 + i * 0.17) + i * 2) * float + sc[1] * scatter - sc[1] * parallax * 0.2),
          l.rest.z + w(sc[2] * scatter)
        );
        l.node.rotation.set(
          l.restRot.x,
          l.restRot.y + (1 - local) * 0.25 * Math.sin(t * 0.4 + i),
          l.restRot.z + l.tilt * (1 - local) + sc[3] * scatter
        );
      });

      // vitrine: hambúrguer montado gira devagar até começar a dispersar
      const spinAmount = clamp01((p - 0.9) / 0.1) * (1 - scatter);
      spinRef.current += delta * 0.25 * spinAmount;
      scene.rotation.y = spinRef.current;
    }

    // esmaece na fase decorativa para não competir com o cardápio
    const fade = 1 - 0.55 * scatter;
    scene.traverse((o) => {
      if (o.isMesh && o.material) o.material.opacity = fade;
    });
  });

  return <primitive object={scene} />;
}

useGLTF.preload(MODEL_URL);
```

- [ ] **Step 3: Criar `src/three/SceneCanvas.jsx`**

```jsx
import { Suspense, useEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import BurgerModel from "./BurgerModel";

/* Renderização sob demanda: desenha quando o scroll muda e, enquanto a
   cena ainda está "viva" (montagem/dispersão), num tique de ~30fps para
   o flutuar dos ingredientes. Parado e disperso = zero frames. */
function Invalidator({ progress, scrollY }) {
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    const unsubs = [
      progress.on("change", () => invalidate()),
      scrollY.on("change", () => invalidate()),
    ];
    return () => unsubs.forEach((u) => u());
  }, [progress, scrollY, invalidate]);

  useEffect(() => {
    const id = setInterval(() => {
      const vh = window.innerHeight || 800;
      const sceneAlive = progress.get() < 0.999 || scrollY.get() < vh * 2 + 900;
      if (sceneAlive) invalidate();
    }, 33);
    return () => clearInterval(id);
  }, [progress, scrollY, invalidate]);

  return null;
}

export default function SceneCanvas({ progress, scrollY, onReady }) {
  return (
    <Canvas
      style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }}
      camera={{ position: [0, 0.7, 4.6], fov: 35 }}
      dpr={[1, 2]}
      frameloop="demand"
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      {/* luz de estúdio quente, coerente com a paleta "brasa" */}
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 6, 4]} intensity={1.6} />
      <directionalLight position={[-4, 2, -3]} intensity={0.5} color="#ffd9b3" />
      <pointLight position={[0, -2, 3]} intensity={0.4} color="#ff6b1a" />

      <Suspense fallback={null}>
        <BurgerModel progress={progress} scrollY={scrollY} onReady={onReady} />
        <ContactShadows position={[0, -1.2, 0]} opacity={0.5} scale={9} blur={2.6} far={2.6} />
      </Suspense>

      <Invalidator progress={progress} scrollY={scrollY} />
    </Canvas>
  );
}
```

- [ ] **Step 4: Atualizar `src/components/HeroSection.jsx` (versão final, com 3D lazy)**

Substituir o arquivo inteiro por:

```jsx
import { lazy, Suspense, useRef, useState } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { STORE, HERO_STAGES } from "../data/menu";
import { stageOpacity, stageIn } from "../utils/scrollStages";
import HeroFallback from "./HeroFallback";
import ThreeErrorBoundary from "../three/ThreeErrorBoundary";

/* O mundo 3D inteiro (three + fiber + drei + GLB) só baixa depois que o
   cardápio já está utilizável — carregamento progressivo */
const SceneCanvas = lazy(() => import("../three/SceneCanvas"));

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function scrollToMenu() {
  document.getElementById("cardapio")?.scrollIntoView({ behavior: "smooth" });
}

/* Texto que entra e sai numa janela do percurso de scroll */
function Stage({ progress, start, end, className, children }) {
  const opacity = useTransform(progress, (p) => stageOpacity(p, start, end));
  const y = useTransform(progress, (p) => (1 - stageOpacity(p, start, end)) * 28);
  return (
    <motion.div style={{ opacity, y }} className={className}>
      {children}
    </motion.div>
  );
}

/* Estágio final: só entra, não sai */
function FinalStage({ progress, className, children }) {
  const opacity = useTransform(progress, (p) => stageIn(p, 0.8, 0.12));
  const y = useTransform(progress, (p) => (1 - stageIn(p, 0.8, 0.12)) * 28);
  return (
    <motion.div style={{ opacity, y }} className={className}>
      {children}
    </motion.div>
  );
}

function CtaButton() {
  return (
    <button
      onClick={scrollToMenu}
      className="press pointer-events-auto mt-2 flex items-center gap-2 rounded-full bg-gradient-to-b from-brand-400 to-brand-600 px-7 py-3.5 font-semibold text-white shadow-glow"
    >
      Ver cardápio <ChevronDown size={18} />
    </button>
  );
}

export default function HeroSection() {
  const trackRef = useRef(null);
  const [ready, setReady] = useState(false);
  const prefersReduced = useReducedMotion();
  const [webgl] = useState(supportsWebGL);
  const show3D = webgl && !prefersReduced;

  const { scrollYProgress, scrollY } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  /* Acessibilidade / sem WebGL: hero estático de uma tela, sem scroll-telling */
  if (!show3D && prefersReduced) {
    return (
      <section className="relative h-svh">
        <HeroFallback />
        <div className="relative z-10 flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
          <h1 className="font-display text-5xl font-semibold tracking-tight md:text-7xl">
            {STORE.name}
          </h1>
          <p className="max-w-md text-base font-light text-ink-300">{STORE.tagline}</p>
          <CtaButton />
        </div>
      </section>
    );
  }

  return (
    <section ref={trackRef} className="relative h-[300vh]">
      <div className="sticky top-0 h-screen overflow-hidden">
        {/* Fallback estático: cobre o canvas até o 3D ficar pronto;
            permanece para sempre se não houver WebGL */}
        <motion.div
          className="pointer-events-none absolute inset-0 z-[1]"
          animate={{ opacity: ready ? 0 : 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <HeroFallback />
        </motion.div>

        {show3D && (
          <ThreeErrorBoundary>
            <Suspense fallback={null}>
              <SceneCanvas
                progress={scrollYProgress}
                scrollY={scrollY}
                onReady={() => setReady(true)}
              />
            </Suspense>
          </ThreeErrorBoundary>
        )}

        {/* Textos por cima do palco e do canvas */}
        <div className="pointer-events-none relative z-10 h-full">
          <Stage
            progress={scrollYProgress}
            start={-0.01}
            end={0.08}
            className="absolute inset-x-0 bottom-10 flex flex-col items-center gap-1.5 text-ink-300"
          >
            <span className="text-xs font-light uppercase tracking-[0.2em]">
              Role para montar
            </span>
            <ChevronDown size={18} className="animate-bounce text-brand-400" />
          </Stage>

          {HERO_STAGES.map((s, i) => (
            <Stage
              key={i}
              progress={scrollYProgress}
              start={s.at[0]}
              end={s.at[1]}
              className={`absolute inset-x-0 px-6 text-center ${
                i % 2 === 0 ? "top-[12%]" : "bottom-[14%]"
              }`}
            >
              <h2 className="font-display text-3xl font-semibold tracking-tight md:text-5xl">
                {s.title}
              </h2>
              <p className="mt-2 text-sm font-light text-ink-300 md:text-base">{s.sub}</p>
            </Stage>
          ))}

          <FinalStage
            progress={scrollYProgress}
            className="absolute inset-x-0 bottom-[10%] flex flex-col items-center gap-3 px-6 text-center"
          >
            <h1 className="font-display text-4xl font-semibold tracking-tight md:text-6xl">
              {STORE.name}
            </h1>
            <p className="max-w-md text-sm font-light text-ink-300 md:text-base">
              {STORE.tagline}
            </p>
            <CtaButton />
          </FinalStage>
        </div>
      </div>
    </section>
  );
}
```

Nota sobre o branch reduzido: quando `prefersReduced` é true mas há WebGL, ainda mostramos o hero estático (sem 3D, sem scroll-telling) — a condição `!show3D && prefersReduced` cobre isso porque `show3D` já é false com `prefersReduced`. Quando apenas falta WebGL (`!webgl`, sem preferência de movimento), mantemos o scroll-telling com o fallback estático de palco.

- [ ] **Step 5: Verificar no navegador (mobile E desktop)**

`npm run dev` (background). Verificar:
- Desktop: ingredientes flutuando no ar ao abrir; rolar monta o hambúrguer camada a camada (ou queda+quique no Plano B); montado, ele gira devagar; seguir rolando dispersa os ingredientes para as bordas (esmaecidos) enquanto o cardápio sobe; console sem erros.
- Mobile (~375px): mesma sequência; dispersão mais próxima do centro (fator `ax`); rolagem fluida, sem travadas perceptíveis.
- Rede lenta (DevTools → Network → Slow 3G): cardápio utilizável imediatamente, foto de fallback no hero, 3D entra com fade quando pronto.

Expected: os três cenários OK.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: hambúrguer 3D montado pelo scroll com dispersão decorativa"
```

---

### Task 6: Animações de revelar no cardápio

**Files:**
- Modify: `src/components/Menu.jsx`
- Modify: `src/components/ProductCard.jsx`

- [ ] **Step 1: Modificar `src/components/Menu.jsx`**

Substituir o arquivo inteiro (cabeçalhos de seção entram com fade-up ao aparecer na tela):

```jsx
import { SearchX } from "lucide-react";
import { motion } from "framer-motion";
import { CATEGORIES } from "../data/menu";
import ProductCard from "./ProductCard";

export default function Menu({ products, onSelect }) {
  if (products.length === 0) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center gap-3 px-5 py-24 text-center">
        <SearchX size={36} className="text-ink-600" strokeWidth={1.5} />
        <p className="font-display text-xl font-semibold">Nada encontrado</p>
        <p className="max-w-[15rem] text-sm font-light text-ink-400">
          Tente buscar por outro nome ou limpar os filtros.
        </p>
      </div>
    );
  }

  const sections = CATEGORIES.map((cat) => ({
    ...cat,
    items: products.filter((p) => p.categoryId === cat.id),
  })).filter((s) => s.items.length > 0);

  return (
    <main className="mx-auto max-w-5xl px-5 pb-28">
      {sections.map((section) => (
        <section key={section.id} className="pt-9 md:pt-12">
          {/* Cabeçalho editorial: revela ao entrar na tela */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="mb-4 flex items-baseline gap-3"
          >
            <h2 className="font-display text-[1.45rem] font-semibold tracking-tight">
              {section.label}
            </h2>
            <span className="text-xs font-light tabular-nums text-ink-400">
              {section.items.length} {section.items.length === 1 ? "item" : "itens"}
            </span>
            <div className="h-px flex-1 bg-gradient-to-r from-white/10 to-transparent" />
          </motion.div>

          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:gap-5 lg:grid-cols-4">
            {section.items.map((product, i) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={onSelect}
                index={i}
              />
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
```

- [ ] **Step 2: Modificar `src/components/ProductCard.jsx`**

Substituir o arquivo inteiro — o card vira `motion.button` com revelar dirigido por viewport (`whileInView`) no lugar da animação CSS de montagem (que só rodava uma vez no mount):

```jsx
import { Plus, Star } from "lucide-react";
import { motion } from "framer-motion";
import { formatBRL } from "../utils/whatsapp";

/**
 * Spotlight radial por categoria — luz de palco atrás do produto,
 * como fotografia de comida em fundo escuro.
 */
const SPOTLIGHTS = {
  burgers: "radial-gradient(circle at 50% 42%, rgba(255,140,50,0.28), rgba(255,107,26,0.07) 55%, transparent 75%)",
  pizzas: "radial-gradient(circle at 50% 42%, rgba(255,90,70,0.26), rgba(229,62,46,0.07) 55%, transparent 75%)",
  porcoes: "radial-gradient(circle at 50% 42%, rgba(240,180,60,0.26), rgba(229,185,100,0.07) 55%, transparent 75%)",
  bebidas: "radial-gradient(circle at 50% 42%, rgba(80,170,255,0.22), rgba(56,140,255,0.06) 55%, transparent 75%)",
  sobremesas: "radial-gradient(circle at 50% 42%, rgba(240,120,190,0.24), rgba(219,80,160,0.06) 55%, transparent 75%)",
};

const GLOWS = {
  burgers: "drop-shadow(0 12px 24px rgba(255,107,26,0.45))",
  pizzas: "drop-shadow(0 12px 24px rgba(229,62,46,0.45))",
  porcoes: "drop-shadow(0 12px 24px rgba(229,185,100,0.4))",
  bebidas: "drop-shadow(0 12px 24px rgba(56,140,255,0.4))",
  sobremesas: "drop-shadow(0 12px 24px rgba(219,80,160,0.4))",
};

export default function ProductCard({ product, onSelect, index = 0 }) {
  const fromPrice = product.sizes
    ? Math.min(...product.sizes.map((s) => s.price))
    : product.basePrice;

  return (
    <motion.button
      onClick={() => onSelect(product)}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        duration: 0.55,
        ease: [0.22, 1, 0.36, 1],
        delay: (index % 4) * 0.06,
      }}
      className="press group flex flex-col overflow-hidden rounded-[1.6rem] border border-white/[0.06] bg-gradient-to-b from-ink-800/80 to-ink-900 text-left shadow-card transition-shadow duration-300 ease-ios hover:border-brand-500/25 hover:shadow-lift"
    >
      {/* Palco do produto: spotlight + emoji com glow colorido */}
      <div className="relative flex h-32 items-center justify-center overflow-hidden md:h-40">
        <div
          className="absolute inset-0 opacity-80 transition-opacity duration-500 group-hover:opacity-100"
          style={{ background: SPOTLIGHTS[product.categoryId] ?? SPOTLIGHTS.burgers }}
        />
        {/* linha de luz no topo do card */}
        <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

        <span
          className="relative text-[3.4rem] leading-none transition-transform duration-500 ease-ios group-hover:-translate-y-1 group-hover:scale-110"
          style={{ filter: GLOWS[product.categoryId] ?? GLOWS.burgers }}
        >
          {product.emoji}
        </span>

        {product.popular && (
          <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full border border-gold-400/25 bg-ink-950/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-gold-300 backdrop-blur">
            <Star size={9} fill="currentColor" strokeWidth={0} />
            Mais pedido
          </span>
        )}
      </div>

      {/* Infos */}
      <div className="flex flex-1 flex-col gap-1 px-4 pb-4 pt-1">
        <h3 className="font-display text-[15px] font-semibold leading-tight tracking-tight">
          {product.name}
        </h3>
        <p className="line-clamp-2 text-xs font-light leading-snug text-ink-400">
          {product.description}
        </p>
        <div className="mt-auto flex items-end justify-between pt-3">
          <div>
            {product.sizes && (
              <span className="block text-[10px] font-light uppercase tracking-[0.08em] text-ink-400">
                a partir de
              </span>
            )}
            <span className="text-[15px] font-semibold tabular-nums tracking-tight text-stone-50">
              {formatBRL(fromPrice)}
            </span>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-b from-brand-400 to-brand-600 text-white shadow-glow-sm transition-transform duration-300 ease-ios group-hover:rotate-90 group-hover:scale-110">
            <Plus size={16} strokeWidth={2.6} />
          </span>
        </div>
      </div>
    </motion.button>
  );
}
```

Atenção a 2 detalhes desta conversão:
1. Saíram `animate-fade-up` e o `style={{ animationDelay }}` — o Framer Motion assume o revelar.
2. `transition-all` virou `transition-shadow` e saiu o `hover:-translate-y-1` — o Framer controla `transform`; deixar o CSS competir pelo transform causa "pulos". O feedback de hover continua pelo glow/sombra e pelos micro-movimentos internos (emoji, botão +).

- [ ] **Step 3: Verificar no navegador (mobile E desktop)**

Com `npm run dev`: rolar o cardápio inteiro nos dois viewports. Cards e cabeçalhos de seção entram com fade-up uma única vez; busca e filtros de categoria seguem funcionando; sem layout shift.

- [ ] **Step 4: Commit**

```bash
git add src/components/Menu.jsx src/components/ProductCard.jsx
git commit -m "feat: animações de revelar nos cards e seções do cardápio"
```

---

### Task 7: Crédito do modelo, metadados e README

**Files:**
- Modify: `src/components/Footer.jsx` (linha de crédito do modelo)
- Modify: `index.html` (título/descrição)
- Create: `README.md`

- [ ] **Step 1: Modificar `src/components/Footer.jsx`**

Duas mudanças: importar `MODEL_CREDIT` e acrescentar o crédito na linha final. O import passa a ser:

```jsx
import { STORE, MODEL_CREDIT } from "../data/menu";
```

E o bloco da linha final (último `<div>` do componente) passa a ser:

```jsx
      {/* Linha final */}
      <div className="relative border-t border-white/[0.04] py-5 text-center text-xs font-light text-ink-400">
        © {year} {STORE.name} · Cardápio digital próprio, sem taxas de marketplace
        <Flame size={11} className="ml-1.5 inline-block text-brand-500" fill="currentColor" />
        {MODEL_CREDIT.name && (
          <span className="mt-1 block">
            Modelo 3D “{MODEL_CREDIT.name}” por{" "}
            <a
              href={MODEL_CREDIT.url}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-ink-600 underline-offset-2 transition-colors hover:text-ink-300"
            >
              {MODEL_CREDIT.author}
            </a>{" "}
            ({MODEL_CREDIT.license})
          </span>
        )}
      </div>
```

O restante do arquivo permanece idêntico ao base.

- [ ] **Step 2: Atualizar `index.html`**

Trocar apenas título e descrição:

```html
<meta name="description" content="Cardápio digital 3D — monte seu hambúrguer com o scroll e peça direto pelo WhatsApp" />
<title>Brasa · Cardápio Digital 3D</title>
```

- [ ] **Step 3: Criar `README.md`**

```markdown
# 🍔 Cardápio Digital 3D (Order-to-WhatsApp)

Evolução do `cardapio-digital`: o hambúrguer se monta em 3D conforme o
scroll (Three.js), os ingredientes se dispersam como decoração quando o
cardápio entra, e todo o fluxo de pedido continua indo direto para o
WhatsApp — sem backend, sem mensalidade.

## Como rodar

1. Node.js 18+.
2. Nesta pasta:

```bash
npm install
npm run dev
```

3. Abra http://localhost:5173.

## Testes e build

```bash
npm test        # lógica de scroll (Vitest)
npm run build   # produção (pasta dist/)
```

## White-label

Edite `src/data/menu.js`:
- `STORE`, `CATEGORIES`, `PRODUCTS` — como no projeto base.
- `HERO_STAGES` — textos que aparecem durante a montagem 3D.
- `MODEL_CREDIT` — crédito do modelo 3D exibido no rodapé.

Cores da marca: paleta `brand` em `tailwind.config.js`.

## Modelo 3D

`public/models/burger.glb` — fonte e licença em `ASSETS.md`. Para trocar:
qualquer GLB funciona; o código normaliza a escala e detecta as camadas
automaticamente (≥3 nós = montagem por camadas; senão, queda com quique).

## Arquitetura 3D

- `src/three/SceneCanvas.jsx` — canvas único fixo, render sob demanda
- `src/three/BurgerModel.jsx` — normalização, camadas e coreografia
- `src/utils/scrollStages.js` — matemática pura do scroll (testada)
- `src/components/HeroSection.jsx` — trilho de scroll + textos + fallback

Carregamento progressivo: o cardápio abre antes do 3D; sem WebGL ou com
`prefers-reduced-motion`, um hero estático assume o lugar.
```

- [ ] **Step 4: Commit**

```bash
git add src/components/Footer.jsx index.html README.md
git commit -m "feat: crédito do modelo 3D, metadados e README"
```

---

### Task 8: Portão de qualidade — mobile e desktop

Regra do projeto: NENHUMA entrega sem este passo completo.

- [ ] **Step 1: Testes e build de produção**

```bash
npm test
npm run build
```

Expected: testes PASS; build sem erros. Conferir no resumo do build que o chunk do three/fiber está separado do principal (efeito do `lazy()` — haverá um chunk grande contendo "three" que NÃO é o entry).

- [ ] **Step 2: Preview de produção**

```bash
npm run preview
```

(background; porta padrão 4173)

```bash
curl -s -o /dev/null -w "%{http_code}" http://localhost:4173
```

Expected: `200`.

- [ ] **Step 3: Checklist funcional — DESKTOP (~1280px+)**

No preview (usar a skill `verify`/`run` ou navegador com screenshots):
- [ ] Hero: ingredientes flutuando → montagem por camadas no scroll → giro de vitrine → dispersão ao continuar
- [ ] Estágios de texto entram/saem nas janelas certas; estágio final com nome + CTA
- [ ] CTA "Ver cardápio" rola suave até a busca
- [ ] Busca filtra produtos; navegação de categorias filtra e está sticky
- [ ] Fluxo completo: abrir produto → personalizar → adicionar → carrinho → checkout → o link gerado é `https://wa.me/<numero>?text=...` com o pedido formatado (NÃO enviar a mensagem)
- [ ] Console do navegador sem erros

- [ ] **Step 4: Checklist funcional — MOBILE (~375px)**

Mesmo checklist do Step 3 em viewport 375×812, mais:
- [ ] Sem overflow horizontal em nenhuma seção
- [ ] Scroll do hero fluido (sem travadas perceptíveis)
- [ ] Sheets (produto/carrinho/checkout) abrem/fecham com gesto/botão e respeitam o safe-area

- [ ] **Step 5: Cenários degradados**

- [ ] DevTools → Network → Slow 3G + hard reload: cardápio utilizável de imediato; foto de fallback no hero; 3D entra com fade depois
- [ ] DevTools → Rendering → Emulate `prefers-reduced-motion`: hero estático de uma tela, site funcional
- [ ] Simular falha do modelo (renomear temporariamente `dist/models/burger.glb` no preview, ou bloquear a URL no DevTools): site continua com fallback, sem tela quebrada — restaurar depois

- [ ] **Step 6: Corrigir o que falhar e commitar**

Qualquer falha encontrada: corrigir, re-verificar o item, e então:

```bash
git add -A
git commit -m "fix: ajustes do portão de qualidade mobile/desktop"
```

(Se nada falhou, não há commit — registrar no resumo que o portão passou limpo.)

---

## Self-review (executado na escrita do plano)

- **Cobertura da spec:** redesign com scroll em todo o site (Tasks 4-6) ✔ · 3D real Three.js (Task 5) ✔ · modelo realista CC0/CC-BY + ASSETS.md + crédito (Tasks 3, 7) ✔ · carregamento progressivo + fallbacks (Tasks 4-5) ✔ · Plano B automático (Task 5, `singlePiece`) ✔ · fluxo WhatsApp intacto (Task 1 cópia + Task 8 verificação) ✔ · Vitest na lógica pura (Task 2) ✔ · qualidade mobile+desktop (Task 8 e steps de verificação por task) ✔
- **Desvio consciente da spec:** a decoração entre seções não usa `<View>` do drei — o mesmo efeito (ingredientes 3D decorando o cardápio) é obtido dispersando as camadas do próprio hambúrguer no canvas único já existente. Mais simples, mesmo resultado, mesma restrição respeitada (um único canvas).
- **Tipos/nomes consistentes entre tasks:** `layerProgress/stageOpacity/stageIn/easeOutCubic/easeOutBounce/lerp/clamp01` (Task 2) usados com as mesmas assinaturas nas Tasks 4-5; `MODEL_CREDIT`/`HERO_STAGES` (Tasks 3-4) consumidos nas Tasks 5-7 ✔
