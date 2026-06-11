# Cardápio Digital 3D — Design

**Data:** 2026-06-11
**Status:** Aprovado em conversa; aguardando revisão final do documento

## Objetivo

Criar o projeto `cardapio-digital-3d`: um redesign completo do `cardapio-digital`
(cardápio white-label order-to-WhatsApp) construído em torno de uma experiência
3D dirigida por scroll — o hambúrguer se monta na tela conforme o usuário rola,
inspirado no efeito do tutorial "3D Animated Hamburger Website" (apenas
referência visual; nenhum asset ou material pago será usado).

O fluxo de pedido (busca → produto → carrinho → checkout → WhatsApp) é mantido
integralmente.

## Decisões de requisito (validadas com o usuário)

| Decisão | Escolha |
|---|---|
| Escopo | Redesign completo com animações de scroll em todo o site |
| Técnica | 3D real com Three.js |
| Estilo dos modelos | Realista (assets gratuitos CC0/CC-BY) |
| Performance | Carregamento progressivo: cardápio abre instantâneo, 3D entra com fade |
| Estrutura | Hero com montagem do hambúrguer + cardápio funcional animado abaixo |
| Qualidade | Testes de qualidade e funcionalidade obrigatórios em mobile E desktop |

## Stack

Base copiada do `cardapio-digital` (Vite + React 18 + Tailwind 3 + lucide-react),
com novas dependências — todas gratuitas e open-source:

- `three` — motor 3D
- `@react-three/fiber` — Three.js declarativo em React
- `@react-three/drei` — helpers: `useGLTF`, `<View>`, câmera, luzes, preload
- `framer-motion` — animações de DOM e `useScroll` (fonte única de progresso)
- `vitest` (dev) — testes de lógica pura

## Arquitetura

```
cardapio-digital-3d/
├── index.html, vite.config.js, tailwind.config.js, postcss.config.js
├── ASSETS.md                       # licenças e créditos dos modelos 3D
├── public/models/burger.glb        # modelo comprimido (Draco/meshopt, < ~2 MB)
└── src/
    ├── main.jsx, index.css
    ├── App.jsx                     # orquestração (base + hero 3D)
    ├── data/menu.js                # copiado sem alteração
    ├── context/CartContext.jsx     # copiado sem alteração
    ├── utils/whatsapp.js           # copiado sem alteração
    ├── utils/scrollStages.js       # NOVO: lógica pura progresso→posições (testável)
    ├── components/                 # base + animações whileInView
    └── three/                      # NOVO
        ├── SceneProvider.jsx       # Canvas único compartilhado, ErrorBoundary, fallbacks
        ├── HeroBurger.jsx          # seção sticky com trilho de scroll (~300vh)
        ├── BurgerModel.jsx         # carrega GLB, mapeia malhas→camadas
        └── FloatingDecor.jsx       # ingredientes decorativos via <View> (canvas compartilhado)
```

**Fluxo de dados do scroll:** `useScroll` (Framer Motion) sobre o contêiner do
hero produz um progresso 0→1. Esse valor alimenta tanto a cena 3D (posições e
rotações das camadas) quanto os textos de marca (opacidade/posição por estágio).
A matemática progresso→transformações vive em `utils/scrollStages.js` como
funções puras, sem dependência de React ou Three.js.

## O efeito principal (hero)

- Seção sticky com trilho de scroll de ~3 alturas de tela.
- **Progresso 0:** ingredientes explodidos no ar, flutuando com rotação suave;
  camadas mais próximas da câmera com blur sutil (profundidade de campo).
- **0→1:** cada camada interpola para a posição montada com easing individual
  (camadas de baixo assentam primeiro).
- **Estágios de texto:** chamadas de marca entram/saem em janelas do percurso
  (ex.: ~20% "Pão artesanal", ~50% "Blend 180g", ~80% nome da casa + CTA).
- **Progresso 1:** hambúrguer montado, CTA "Ver cardápio" visível, página solta
  o sticky e segue para o cardápio normal.

## Modelo 3D e licenciamento

- Buscar GLB realista de hambúrguer **com malhas separadas por ingrediente** em
  fontes com licença limpa: Sketchfab (filtro downloadable + CC0/CC-BY),
  Poly Pizza, etc.
- Comprimir com Draco ou meshopt (`gltf-transform`) até < ~2 MB.
- Registrar fonte, autor e licença em `ASSETS.md`; se CC-BY, exibir crédito no
  rodapé do site.
- **Plano B (decidido antecipadamente):** se nenhum modelo com camadas separadas
  for encontrado, usar um modelo realista inteiro com animação de "cair e
  quicar" no hero. A arquitetura (scroll→transformações) permanece a mesma;
  muda apenas o mapeamento em `BurgerModel.jsx`.

## Performance e carregamento progressivo

- Bundle 3D inteiro em `React.lazy()` + `Suspense`: o cardápio renderiza e é
  utilizável imediatamente, sem esperar Three.js nem o GLB.
- Placeholder do hero: gradiente animado leve; quando o 3D fica pronto, fade-in.
- `dpr` limitado a `[1, 2]`; renderização sob demanda (`frameloop="demand"` +
  `invalidate()` no scroll) para economizar bateria.
- Decoração 3D entre seções usa o **mesmo canvas** via `<View>` do drei —
  nunca múltiplos canvas.
- Sem WebGL disponível → imagem estática do hambúrguer; site segue funcional.

## Tratamento de erros

- `ErrorBoundary` em volta de todo conteúdo 3D: falha ao carregar/renderizar o
  GLB cai para a imagem estática, nunca tela quebrada.
- Timeout de carregamento do GLB: após limite razoável, assume fallback.

## Testes e qualidade

- **Vitest** para lógica pura: `scrollStages.js` (mapeamento progresso→posição,
  janelas dos textos), formatação do pedido WhatsApp (já existente na base).
- **Verificação manual obrigatória em mobile (~375px) e desktop (~1280px+):**
  layout, scroll do hero, sheets (produto/carrinho/checkout), fluxo completo de
  pedido, performance do 3D. Nenhuma entrega é declarada pronta sem esse passo.

## Fora de escopo

- Backend, pagamentos, login — o produto continua sem servidor.
- Editor visual de cardápio — configuração segue via `src/data/menu.js`.
- Modelos 3D próprios/modelagem manual em Blender.
