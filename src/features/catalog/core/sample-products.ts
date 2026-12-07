import { ProductFull, Category } from "@/shared/domain/types";

export const MOCK_CATEGORIES: Category[] = [
  {
    id: "cat-rostro",
    name: "Rostro",
    slug: "rostro",
    description:
      "Productos para preparar, corregir y unificar el tono de la piel.",
    cover: "assets/products/cover-02.jpeg",
    parentId: null,
    isActive: true,
    createdAt: "2026-01-15T08:00:00.000Z",
  },
  {
    id: "cat-bases",
    name: "Bases de Maquillaje",
    slug: "bases-de-maquillaje",
    description: "Bases líquidas, en crema y polvo para todo tipo de piel.",
    cover: null,
    parentId: "cat-rostro",
    isActive: true,
    createdAt: "2026-01-15T08:30:00.000Z",
  },
  {
    id: "cat-labios",
    name: "Labios",
    slug: "labios",
    description: "Color, hidratación y definición para tus labios.",
    cover: "assets/products/cover-01.jpeg",
    parentId: null,
    isActive: true,
    createdAt: "2026-01-16T09:00:00.000Z",
  },
  {
    id: "cat-labiales",
    name: "Labiales Líquidos",
    slug: "labiales-liquidos",
    description: "Labiales de larga duración con acabados mate y gloss.",
    cover: null,
    parentId: "cat-labios",
    isActive: true,
    createdAt: "2026-01-16T09:15:00.000Z",
  },
  {
    id: "cat-ojos",
    name: "Ojos",
    slug: "ojos",
    description: "Sombras, delineadores y pestañinas para resaltar tu mirada.",
    cover: "assets/products/cover-03.jpeg",
    parentId: null,
    isActive: true,
    createdAt: "2026-01-17T10:00:00.000Z",
  },
  {
    id: "cat-paletas",
    name: "Paletas de Sombras",
    slug: "paletas-de-sombras",
    description: "Combinaciones de sombras compactas de alta pigmentación.",
    cover: null,
    parentId: "cat-ojos",
    isActive: true,
    createdAt: "2026-01-17T10:45:00.000Z",
  },
];

export const MOCK_PRODUCTS: ProductFull[] = [
  {
    id: "prod-01",
    categoryId: "cat-bases",
    name: "Base Mate Fluida Alta Cobertura",
    marca: "Kristen",
    slug: "base-mate-fluida-alta-cobertura",
    description:
      "Una base de maquillaje líquida de larga duración que controla el brillo durante 24 horas y ofrece un acabado mate natural impecable.",
    details:
      "Aplica una pequeña cantidad en el centro del rostro y difumina hacia afuera con brocha, esponja húmeda o los dedos. Construye la cobertura por capas.\n\nFórmula libre de aceites, apta para piel mixta y grasa. Controla el brillo hasta 24 horas y no transfiere a la ropa.\n\nConsejo: sella con polvo traslúcido en la zona T para una duración aún mayor.",
    price: 249, // Representado en número (ej: $24,900 o 24.90 con lógica interna)
    compareAtPrice: 324,
    cover: "assets/products/cover-01.jpeg",
    images: ["assets/products/cover-01.jpeg"],
    count: 45,
    isActive: true,
    saleCount: 120,
    createdAt: "2026-02-01T14:22:00.000Z",
    updatedAt: "2026-05-20T11:15:00.000Z",
    category: MOCK_CATEGORIES.find((c) => c.id === "cat-bases") || null,
    characteristics: [
      { label: "Acabado", value: "Mate" },
      { label: "Cobertura", value: "Alta" },
      { label: "Tipo de Piel", value: "Grasa a Mixta" },
    ],
  },
  {
    id: "prod-02",
    categoryId: "cat-labiales",
    name: "Labial Líquido Indeleble Velvet",
    marca: "Kristen",

    slug: "labial-liquido-indeleble-velvet",
    description:
      "Labial líquido de transferencia cero con una textura aterciopelada que hidrata tus labios mientras proporciona un color intenso.",
    details: "",
    price: 155,
    compareAtPrice: null,
    cover: "assets/products/cover-02.jpeg",
    images: ["assets/products/cover-02.jpeg"],
    count: 80,
    isActive: true,
    saleCount: 340,
    createdAt: "2026-02-05T10:05:00.000Z",
    updatedAt: "2026-05-22T09:30:00.000Z",
    category: MOCK_CATEGORIES.find((c) => c.id === "cat-labiales") || null,
    characteristics: [
      { label: "Acabado", value: "Mate Terciopelo" },
      { label: "Duración", value: "16 Horas" },
      { label: "Atributo", value: "Cruelty-Free" },
    ],
  },
  {
    id: "prod-03",
    categoryId: "cat-paletas",
    name: "Paleta de Sombras Nude Sensations",
    slug: "paleta-de-sombras-nude-sensations",
    marca: "Kristen",

    description:
      "Una paleta experta con 12 tonos neutros altamente pigmentados, que van desde mates suaves hasta metálicos deslumbrantes.",

    details: "",
    price: 320,
    compareAtPrice: 400,
    cover: "assets/products/cover-03.jpeg",
    images: ["assets/products/cover-03.jpeg"],
    count: 15,
    isActive: true,
    saleCount: 95,
    createdAt: "2026-02-10T16:40:00.000Z",
    updatedAt: "2026-04-18T15:20:00.000Z",
    category: MOCK_CATEGORIES.find((c) => c.id === "cat-paletas") || null,
    characteristics: [
      { label: "Tonos", value: "Neutros / Nudes" },
      { label: "Pigmentación", value: "Ultra Alta" },
      { label: "Contenido", value: "12 Sombras" },
    ],
  },
  {
    id: "prod-04",
    categoryId: "cat-bases",
    name: "Corrector Hidratante Efecto Filtro",
    slug: "corrector-hidratante-efecto-filtro",
    marca: "Kristen",

    description:
      "Corrector cremoso enriquecido con ácido hialurónico. Camufla ojeras e imperfecciones al instante sin cuartearse en las líneas de expresión.",

    details: "",
    price: 129,
    compareAtPrice: null,
    cover: "assets/products/cover-02.jpeg",
    images: ["assets/products/cover-02.jpeg"],
    count: 60,
    isActive: true,
    saleCount: 210,
    createdAt: "2026-02-12T11:10:00.000Z",
    updatedAt: "2026-05-28T18:00:00.000Z",
    category: MOCK_CATEGORIES.find((c) => c.id === "cat-bases") || null,
    characteristics: [
      { label: "Acabado", value: "Luminoso / Natural" },
      { label: "Cobertura", value: "Media a Construible" },
      { label: "Componente", value: "Ácido Hialurónico" },
    ],
  },
  {
    id: "prod-05",
    categoryId: "cat-rostro", // Mapeado directamente a una categoría principal de prueba
    name: "Iluminador Líquido Golden Glow",
    marca: "Kristen",

    slug: "iluminador-liquido-golden-glow",
    description:
      "Gotas iluminadoras multiusos que aportan una luz radiante instantánea a tus pómulos o mezclado con tu base favorita.",
    details: "",
    price: 185,
    compareAtPrice: null,
    cover: "assets/products/cover-05.jpeg",
    images: ["assets/products/cover-05.jpeg"],
    count: 0, // Stock en cero para que pruebes el filtro de "Disponibilidad"
    isActive: false, // Desactivado para probar filtros de visibilidad en el CRUD
    saleCount: 55,
    createdAt: "2026-02-20T09:00:00.000Z",
    updatedAt: "2026-05-01T10:00:00.000Z",
    category: MOCK_CATEGORIES.find((c) => c.id === "cat-rostro") || null,
    characteristics: [
      { label: "Acabado", value: "Brillante / Dewy" },
      { label: "Tono", value: "Dorado / Champagne" },
      { label: "Fórmula", value: "Vegana" },
    ],
  },
];
