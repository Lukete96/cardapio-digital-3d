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
