/**
 * ============================================================
 *  CONFIGURAÇÃO WHITE-LABEL
 *  Este é o ÚNICO arquivo que precisa ser editado para
 *  adaptar o cardápio a um novo restaurante.
 * ============================================================
 */

export const STORE = {
  name: "Brasa",
  tagline: "Burgers & pizzas artesanais, direto do fogo pra sua casa.",
  // Número do WhatsApp do restaurante (somente dígitos, com DDI + DDD)
  whatsapp: "5561999999999",
  deliveryFee: 7.0,
  minOrder: 25.0,
  isOpen: true,
  hours: "Ter a Dom · 18h às 23h30",
  avgTime: "35-50 min",
  address: "QNN 13, Conjunto A — Ceilândia, Brasília/DF",
  instagram: "brasa.burgers",
};

export const CATEGORIES = [
  { id: "burgers", label: "Burgers", emoji: "🍔" },
  { id: "pizzas", label: "Pizzas", emoji: "🍕" },
  { id: "porcoes", label: "Porções", emoji: "🍟" },
  { id: "bebidas", label: "Bebidas", emoji: "🥤" },
  { id: "sobremesas", label: "Sobremesas", emoji: "🍨" },
];

/**
 * Estrutura de um produto:
 *  - basePrice: preço único (quando não há tamanhos)
 *  - sizes: lista de tamanhos [{ id, label, price }] (substitui basePrice)
 *  - allowHalf: permite "meio a meio" com outro sabor da mesma categoria
 *  - addons: adicionais pagos [{ id, label, price }]
 *  - removable: ingredientes que o cliente pode pedir para remover
 */

const PIZZA_ADDONS = [
  { id: "borda-catupiry", label: "Borda recheada (Catupiry)", price: 8.0 },
  { id: "borda-cheddar", label: "Borda recheada (Cheddar)", price: 8.0 },
  { id: "extra-mussarela", label: "Extra mussarela", price: 6.0 },
];

const BURGER_ADDONS = [
  { id: "bacon", label: "Bacon extra", price: 4.5 },
  { id: "cheddar", label: "Cheddar extra", price: 3.5 },
  { id: "ovo", label: "Ovo caipira", price: 2.5 },
  { id: "onion", label: "Onion rings (3 un)", price: 5.0 },
];

const BURGER_REMOVABLE = ["Alface", "Tomate", "Cebola roxa", "Molho da casa"];
const PIZZA_REMOVABLE = ["Cebola", "Orégano", "Azeitona"];

export const PRODUCTS = [
  // ---------- BURGERS ----------
  {
    id: "brasa-classic",
    categoryId: "burgers",
    name: "Brasa Classic",
    description: "Smash 160g, queijo prato derretido, alface, tomate e molho da casa no brioche selado.",
    emoji: "🍔",
    basePrice: 27.9,
    addons: BURGER_ADDONS,
    removable: BURGER_REMOVABLE,
    popular: true,
  },
  {
    id: "brasa-duplo",
    categoryId: "burgers",
    name: "Brasa Duplo",
    description: "Dois smashes 160g, dobro de queijo, cebola caramelizada e maionese defumada.",
    emoji: "🍔",
    basePrice: 34.9,
    addons: BURGER_ADDONS,
    removable: BURGER_REMOVABLE,
    popular: true,
  },
  {
    id: "brasa-bacon",
    categoryId: "burgers",
    name: "Bacon Lovers",
    description: "Smash 160g, fatias generosas de bacon crocante, cheddar cremoso e barbecue artesanal.",
    emoji: "🥓",
    basePrice: 32.9,
    addons: BURGER_ADDONS,
    removable: BURGER_REMOVABLE,
  },
  {
    id: "brasa-veggie",
    categoryId: "burgers",
    name: "Veggie da Casa",
    description: "Burger de grão-de-bico e cogumelos, queijo minas, rúcula e maionese de ervas.",
    emoji: "🥬",
    basePrice: 29.9,
    addons: BURGER_ADDONS.filter((a) => a.id !== "bacon"),
    removable: ["Rúcula", "Tomate", "Maionese de ervas"],
  },

  // ---------- PIZZAS ----------
  {
    id: "pizza-margherita",
    categoryId: "pizzas",
    name: "Margherita",
    description: "Molho de tomate italiano, mussarela de búfala, manjericão fresco e azeite extravirgem.",
    emoji: "🍕",
    sizes: [
      { id: "p", label: "Pequena (4 fatias)", price: 34.9 },
      { id: "m", label: "Média (6 fatias)", price: 49.9 },
      { id: "g", label: "Grande (8 fatias)", price: 59.9 },
    ],
    allowHalf: true,
    addons: PIZZA_ADDONS,
    removable: PIZZA_REMOVABLE,
    popular: true,
  },
  {
    id: "pizza-calabresa",
    categoryId: "pizzas",
    name: "Calabresa Artesanal",
    description: "Calabresa fatiada na casa, cebola roxa, mussarela e orégano fresco.",
    emoji: "🍕",
    sizes: [
      { id: "p", label: "Pequena (4 fatias)", price: 36.9 },
      { id: "m", label: "Média (6 fatias)", price: 52.9 },
      { id: "g", label: "Grande (8 fatias)", price: 62.9 },
    ],
    allowHalf: true,
    addons: PIZZA_ADDONS,
    removable: PIZZA_REMOVABLE,
    popular: true,
  },
  {
    id: "pizza-quatro-queijos",
    categoryId: "pizzas",
    name: "Quatro Queijos",
    description: "Mussarela, gorgonzola, parmesão e Catupiry sobre molho branco aveludado.",
    emoji: "🧀",
    sizes: [
      { id: "p", label: "Pequena (4 fatias)", price: 39.9 },
      { id: "m", label: "Média (6 fatias)", price: 56.9 },
      { id: "g", label: "Grande (8 fatias)", price: 66.9 },
    ],
    allowHalf: true,
    addons: PIZZA_ADDONS,
    removable: ["Gorgonzola", "Orégano"],
  },
  {
    id: "pizza-pepperoni",
    categoryId: "pizzas",
    name: "Pepperoni Premium",
    description: "Pepperoni importado levemente picante, mussarela e toque de mel no finish.",
    emoji: "🌶️",
    sizes: [
      { id: "p", label: "Pequena (4 fatias)", price: 41.9 },
      { id: "m", label: "Média (6 fatias)", price: 58.9 },
      { id: "g", label: "Grande (8 fatias)", price: 68.9 },
    ],
    allowHalf: true,
    addons: PIZZA_ADDONS,
    removable: ["Mel", "Orégano"],
  },

  // ---------- PORÇÕES ----------
  {
    id: "batata-rustica",
    categoryId: "porcoes",
    name: "Batata Rústica",
    description: "Batatas com casca, alecrim e páprica defumada. Acompanha maionese da casa.",
    emoji: "🍟",
    basePrice: 19.9,
    addons: [{ id: "cheddar-bacon", label: "Cheddar + bacon por cima", price: 7.0 }],
    removable: [],
    popular: true,
  },
  {
    id: "onion-rings",
    categoryId: "porcoes",
    name: "Onion Rings",
    description: "Anéis de cebola empanados na cerveja, crocantes, com barbecue artesanal.",
    emoji: "🧅",
    basePrice: 22.9,
    addons: [],
    removable: [],
  },
  {
    id: "frango-crocante",
    categoryId: "porcoes",
    name: "Frango Crocante",
    description: "Iscas de frango empanadas em panko com molho honey mustard.",
    emoji: "🍗",
    basePrice: 26.9,
    addons: [],
    removable: [],
  },

  // ---------- BEBIDAS ----------
  {
    id: "coca-lata",
    categoryId: "bebidas",
    name: "Coca-Cola Lata",
    description: "350ml gelada.",
    emoji: "🥤",
    basePrice: 6.5,
    addons: [],
    removable: [],
  },
  {
    id: "guarana-lata",
    categoryId: "bebidas",
    name: "Guaraná Lata",
    description: "350ml gelado.",
    emoji: "🥤",
    basePrice: 6.0,
    addons: [],
    removable: [],
  },
  {
    id: "suco-laranja",
    categoryId: "bebidas",
    name: "Suco de Laranja",
    description: "500ml, espremido na hora.",
    emoji: "🍊",
    basePrice: 9.9,
    addons: [],
    removable: [],
  },
  {
    id: "agua",
    categoryId: "bebidas",
    name: "Água Mineral",
    description: "500ml, com ou sem gás.",
    emoji: "💧",
    basePrice: 4.0,
    addons: [],
    removable: [],
  },

  // ---------- SOBREMESAS ----------
  {
    id: "brownie",
    categoryId: "sobremesas",
    name: "Brownie de Chocolate",
    description: "Brownie quentinho com calda de chocolate meio amargo e flor de sal.",
    emoji: "🍫",
    basePrice: 14.9,
    addons: [{ id: "sorvete", label: "Bola de sorvete de creme", price: 6.0 }],
    removable: [],
  },
  {
    id: "milkshake",
    categoryId: "sobremesas",
    name: "Milkshake Ovomaltine",
    description: "Cremoso, com crocante de Ovomaltine e chantilly.",
    emoji: "🥛",
    sizes: [
      { id: "300", label: "300ml", price: 16.9 },
      { id: "500", label: "500ml", price: 21.9 },
    ],
    addons: [],
    removable: ["Chantilly"],
    popular: true,
  },
];

/* Crédito do modelo 3D do hero — exibido no rodapé.
   Deixe `name` vazio ("") para ocultar a linha de crédito. */
export const MODEL_CREDIT = {
  name: "Burger Cheese Double",
  author: "Kenney (kenney.nl)",
  license: "CC0 1.0 Universal",
  url: "https://kenney.nl/assets/food-kit",
};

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
