import {
  GameState,
  subscribeState,
  spendMoney,
  formatMoney,
  updateDecorSettings,
  addDecorScore,
  updateStoreBranding,
  updateExteriorConfig,
} from '../core/state.js';
import { setLightingPreset } from '../core/graphics.js';
import { showToast } from './hud.js';

const EXTERIOR_MARQUEE_THEMES = [
  { id: 'classic_yellow', label: 'Clásico Amarillo', bg: '#e8e600', text: '#ffffff', border: '#b8a800' },
  { id: 'glam_pink', label: 'Rosa Glamour', bg: '#f472b6', text: '#ffffff', border: '#be185d' },
  { id: 'luxury_black_gold', label: 'Negro & Oro', bg: '#18181b', text: '#fde047', border: '#d4af37' },
  { id: 'pastel_lilac', label: 'Lila Pastel', bg: '#c084fc', text: '#ffffff', border: '#7e22ce' },
  { id: 'neon_mint', label: 'Menta Neón', bg: '#2dd4bf', text: '#ffffff', border: '#0f766e' },
];

const EXTERIOR_FACADE_COLORS = [
  { hex: '#d8a7d8', label: 'Lila Pastel' },
  { hex: '#f7b2d9', label: 'Rosa Glamour' },
  { hex: '#f4f4f6', label: 'Blanco Mármol' },
  { hex: '#26282e', label: 'Negro Elegante' },
  { hex: '#f3e5d0', label: 'Crema Boutique' },
  { hex: '#bce8dc', label: 'Menta Suave' },
];

const EXTERIOR_FRAME_COLORS = [
  { hex: '#2f3640', label: 'Negro Industrial' },
  { hex: '#d4af37', label: 'Dorado Luxury' },
  { hex: '#ffffff', label: 'Blanco Moderno' },
  { hex: '#e06c9f', label: 'Rosa Metálico' },
];

const EXTERIOR_AWNING_STYLES = [
  { id: 'none', label: 'Sin toldo', preview: 'linear-gradient(135deg,#e2e8f0,#cbd5e1)' },
  { id: 'pink_white', label: 'Rosa & Blanco', preview: 'repeating-linear-gradient(90deg,#f472b6 0 10px,#fff 10px 20px)' },
  { id: 'black_gold', label: 'Negro & Oro', preview: 'repeating-linear-gradient(90deg,#18181b 0 10px,#d4af37 10px 20px)' },
  { id: 'lilac_cream', label: 'Lila & Crema', preview: 'repeating-linear-gradient(90deg,#c084fc 0 10px,#fdf8ee 10px 20px)' },
];

const EXTERIOR_LANTERN_STYLES = [
  { id: 'copper', label: 'Cobre Clásico', dot: '#d97736' },
  { id: 'gold', label: 'Oro Luxury', dot: '#d4af37' },
  { id: 'neon_pink', label: 'Neón Rosa', dot: '#ff4fd8' },
  { id: 'modern_black', label: 'Negro Moderno', dot: '#1e293b' },
];

const EXTERIOR_PLANTER_STYLES = [
  { id: 'classic_shrub', label: 'Arbusto Clásico', icon: '🌿' },
  { id: 'pink_roses', label: 'Rosales Rosas', icon: '🌹' },
  { id: 'mini_palms', label: 'Mini Palmeras', icon: '🌴' },
  { id: 'gold_topiary', label: 'Topiario Dorado', icon: '✨' },
];

const EXTERIOR_CARPET_STYLES = [
  { id: 'pink_gold', label: 'Rosa & Oro', dot: '#f472b6' },
  { id: 'red_vip', label: 'Rojo VIP', dot: '#b91c1c' },
  { id: 'black_gold', label: 'Negro & Oro', dot: '#18181b' },
  { id: 'none', label: 'Sin alfombra', dot: '#cbd5e1' },
];

export const DECORATION_CATEGORIES = [
  {
    id: 'lights',
    label: 'Luces',
    bg: '#fef9c3',
    accent: '#eab308',
    svg: `<svg viewBox="0 0 64 64" width="42" height="42" aria-hidden="true">
      <line x1="32" y1="4" x2="32" y2="16" stroke="#ca8a04" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M18 32a14 14 0 0 1 28 0v4H18v-4z" fill="#fde047" stroke="#854d0e" stroke-width="2.5"/>
      <circle cx="32" cy="40" r="6" fill="#fffbeb" stroke="#ca8a04" stroke-width="2"/>
      <line x1="20" y1="50" x2="15" y2="56" stroke="#facc15" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="32" y1="51" x2="32" y2="58" stroke="#facc15" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="44" y1="50" x2="49" y2="56" stroke="#facc15" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`,
    options: [
      {
        id: 'decor_pendant_gold',
        name: 'Lámpara Aro Dorado LED',
        desc: 'Luminaria de pie con aro dorado y luz cálida.',
        cost: 220,
        action: 'place',
        itemType: 'decor_pendant_gold',
        decorPoints: 10,
        accent: '#eab308',
      },
      {
        id: 'decor_ring_light',
        name: 'Ring Light con Trípode Selfie',
        desc: 'Aro LED profesional para zona de fotos.',
        cost: 280,
        action: 'place',
        itemType: 'decor_ring_light',
        decorPoints: 14,
        accent: '#f59e0b',
      },
      {
        id: 'decor_neon_glow',
        name: 'Letrero Neón Pared "GLOW UP"',
        desc: 'Panel neón rosa y dorado estilo boutique.',
        cost: 350,
        action: 'place',
        itemType: 'decor_neon_glow',
        decorPoints: 18,
        accent: '#ec4899',
      },
      {
        id: 'decor_crystal_lamp',
        name: 'Plafón Cristal Glam',
        desc: 'Lámpara colgante de cristales facetados.',
        cost: 190,
        action: 'place',
        itemType: 'decor_crystal_lamp',
        decorPoints: 8,
        accent: '#38bdf8',
      },
      {
        id: 'light_warm',
        name: 'Ambiente Blanco Cálido',
        desc: 'Iluminación boutique suave y acogedora.',
        cost: 0,
        action: 'lights',
        value: 'warm',
        decorPoints: 2,
        accent: '#fbbf24',
      },
      {
        id: 'light_glamour',
        name: 'Ambiente Glamour Rosa',
        desc: 'Tinte rosado cosmético ideal para maquillaje.',
        cost: 180,
        action: 'lights',
        value: 'glamour',
        decorPoints: 10,
        accent: '#f472b6',
      },
      {
        id: 'light_bright',
        name: 'Ambiente Estudio Brillante',
        desc: 'Luz blanca nítida de estudio profesional.',
        cost: 220,
        action: 'lights',
        value: 'bright',
        decorPoints: 12,
        accent: '#60a5fa',
      },
    ],
  },
  {
    id: 'furniture',
    label: 'Muebles',
    bg: '#fce7f3',
    accent: '#ec4899',
    svg: `<svg viewBox="0 0 64 64" width="42" height="42" aria-hidden="true">
      <rect x="12" y="10" width="40" height="44" rx="5" fill="#ffffff" stroke="#db2777" stroke-width="2.5"/>
      <line x1="14" y1="24" x2="50" y2="24" stroke="#f472b6" stroke-width="2.5"/>
      <line x1="14" y1="38" x2="50" y2="38" stroke="#f472b6" stroke-width="2.5"/>
      <circle cx="24" cy="18" r="3.5" fill="#fb7185"/>
      <circle cx="38" cy="18" r="3.5" fill="#38bdf8"/>
      <rect x="20" y="29" width="8" height="7" rx="1.5" fill="#c084fc"/>
      <rect x="35" y="29" width="8" height="7" rx="1.5" fill="#f59e0b"/>
    </svg>`,
    options: [
      {
        id: 'decor_hollywood_vanity',
        name: 'Tocador Hollywood con Espejo y Bombillas LED',
        desc: 'Tocador iluminado con espejo y taburete rosa.',
        cost: 600,
        action: 'place',
        itemType: 'decor_hollywood_vanity',
        decorPoints: 25,
        accent: '#ec4899',
      },
      {
        id: 'decor_glass_showcase',
        name: 'Vitrina Cristal y Oro',
        desc: 'Exhibidor de cristal con zócalo dorado y muestra LED.',
        cost: 450,
        action: 'place',
        itemType: 'decor_glass_showcase',
        decorPoints: 20,
        accent: '#eab308',
      },
      {
        id: 'decor_perfume_island',
        name: 'Isla Probador de Perfumes',
        desc: 'Isla circular con frascos probadores de lujo.',
        cost: 520,
        action: 'place',
        itemType: 'decor_perfume_island',
        decorPoints: 22,
        accent: '#a855f7',
      },
      {
        id: 'decor_floating_console',
        name: 'Consola Boutique Rosa/Oro',
        desc: 'Consola elegante con cubierta efecto mármol.',
        cost: 380,
        action: 'place',
        itemType: 'decor_floating_console',
        decorPoints: 16,
        accent: '#f472b6',
      },
    ],
  },
  {
    id: 'plants',
    label: 'Plantas',
    bg: '#dcfce7',
    accent: '#22c55e',
    svg: `<svg viewBox="0 0 64 64" width="42" height="42" aria-hidden="true">
      <polygon points="20,38 44,38 40,56 24,56" fill="#fb923c" stroke="#9a3412" stroke-width="2.5"/>
      <rect x="18" y="34" width="28" height="6" rx="2" fill="#fdba74" stroke="#9a3412" stroke-width="2"/>
      <path d="M32 34V16" stroke="#15803d" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="22" cy="23" rx="9" ry="5" transform="rotate(-25 22 23)" fill="#4ade80" stroke="#15803d" stroke-width="2"/>
      <ellipse cx="42" cy="23" rx="9" ry="5" transform="rotate(25 42 23)" fill="#22c55e" stroke="#15803d" stroke-width="2"/>
      <ellipse cx="32" cy="14" rx="6" ry="8" fill="#4ade80" stroke="#15803d" stroke-width="2"/>
    </svg>`,
    options: [
      {
        id: 'decor_monstera',
        name: 'Maceta Alta Monstera',
        desc: 'Maceta cerámica con aro dorado y hojas tropicales.',
        cost: 140,
        action: 'place',
        itemType: 'decor_monstera',
        decorPoints: 9,
        accent: '#22c55e',
      },
      {
        id: 'decor_rose_planter',
        name: 'Jardinera Rosas Pastel',
        desc: 'Jardinera blanca con rosas frescas.',
        cost: 180,
        action: 'place',
        itemType: 'decor_rose_planter',
        decorPoints: 12,
        accent: '#f472b6',
      },
      {
        id: 'decor_cherry_blossom',
        name: 'Árbol de Cerezo en Maceta Dorada',
        desc: 'Árbol ornamental rosa en maceta dorada.',
        cost: 320,
        action: 'place',
        itemType: 'decor_cherry_blossom',
        decorPoints: 18,
        accent: '#ec4899',
      },
      {
        id: 'decor_cactus_white',
        name: 'Cactus Cerámico Blanco',
        desc: 'Detalle minimalista de fácil cuidado.',
        cost: 95,
        action: 'place',
        itemType: 'decor_cactus_white',
        decorPoints: 6,
        accent: '#10b981',
      },
    ],
  },
  {
    id: 'chairs',
    label: 'Sillas',
    bg: '#e0e7ff',
    accent: '#6366f1',
    svg: `<svg viewBox="0 0 64 64" width="42" height="42" aria-hidden="true">
      <rect x="18" y="12" width="28" height="22" rx="6" fill="#f9a8d4" stroke="#4f46e5" stroke-width="2.5"/>
      <rect x="15" y="32" width="34" height="10" rx="4" fill="#f472b6" stroke="#4f46e5" stroke-width="2.5"/>
      <line x1="20" y1="42" x2="18" y2="56" stroke="#ca8a04" stroke-width="3" stroke-linecap="round"/>
      <line x1="44" y1="42" x2="46" y2="56" stroke="#ca8a04" stroke-width="3" stroke-linecap="round"/>
    </svg>`,
    options: [
      {
        id: 'decor_boucle_chair',
        name: 'Sillón Curvo Bouclé Blanco',
        desc: 'Butaca envolvente en tela bouclé y patas doradas.',
        cost: 180,
        action: 'place',
        itemType: 'decor_boucle_chair',
        decorPoints: 10,
        accent: '#6366f1',
      },
      {
        id: 'decor_velvet_sofa',
        name: 'Sofá Loveseat Terciopelo Rosa',
        desc: 'Sofá doble acogedor para zona de espera.',
        cost: 360,
        action: 'place',
        itemType: 'decor_velvet_sofa',
        decorPoints: 20,
        accent: '#ec4899',
      },
      {
        id: 'decor_gold_pouf',
        name: 'Puf Redondo Rosa/Oro',
        desc: 'Asiento compacto con base metálica dorada.',
        cost: 130,
        action: 'place',
        itemType: 'decor_gold_pouf',
        decorPoints: 8,
        accent: '#f472b6',
      },
      {
        id: 'decor_makeup_stool',
        name: 'Taburete Giratorio Maquillaje',
        desc: 'Taburete alto cromado en oro para tocadores.',
        cost: 160,
        action: 'place',
        itemType: 'decor_makeup_stool',
        decorPoints: 9,
        accent: '#eab308',
      },
    ],
  },
  {
    id: 'tables',
    label: 'Mesas',
    bg: '#ffedd5',
    accent: '#f97316',
    svg: `<svg viewBox="0 0 64 64" width="42" height="42" aria-hidden="true">
      <ellipse cx="32" cy="24" rx="22" ry="7" fill="#ffffff" stroke="#ea580c" stroke-width="2.5"/>
      <rect x="29" y="30" width="6" height="20" fill="#fbbf24" stroke="#b45309" stroke-width="2"/>
      <ellipse cx="32" cy="52" rx="14" ry="4" fill="#fbbf24" stroke="#b45309" stroke-width="2"/>
      <rect x="28" y="13" width="8" height="10" rx="2" fill="#38bdf8" stroke="#0369a1" stroke-width="1.8"/>
    </svg>`,
    options: [
      {
        id: 'decor_marble_table',
        name: 'Mesa Auxiliar Mármol y Oro',
        desc: 'Mesa redonda de mármol blanco y pedestal dorado.',
        cost: 200,
        action: 'place',
        itemType: 'decor_marble_table',
        decorPoints: 11,
        accent: '#f97316',
      },
      {
        id: 'decor_light_pedestal',
        name: 'Pedestal Exhibidor con Luz',
        desc: 'Columna iluminada para destacar cosméticos.',
        cost: 240,
        action: 'place',
        itemType: 'decor_light_pedestal',
        decorPoints: 14,
        accent: '#eab308',
      },
      {
        id: 'decor_gold_cart',
        name: 'Carrito Cosmético Dorado',
        desc: 'Carrito de dos niveles con bandejas espejo.',
        cost: 290,
        action: 'place',
        itemType: 'decor_gold_cart',
        decorPoints: 16,
        accent: '#d97706',
      },
      {
        id: 'decor_acrylic_table',
        name: 'Mesa Baja Acrílica',
        desc: 'Diseño transparente moderno estilo boutique.',
        cost: 175,
        action: 'place',
        itemType: 'decor_acrylic_table',
        decorPoints: 9,
        accent: '#38bdf8',
      },
    ],
  },
  {
    id: 'windows',
    label: 'Espejos y Ventanas',
    bg: '#e0f2fe',
    accent: '#0284c7',
    svg: `<svg viewBox="0 0 64 64" width="42" height="42" aria-hidden="true">
      <rect x="10" y="12" width="44" height="40" rx="4" fill="#bae6fd" stroke="#0369a1" stroke-width="3"/>
      <line x1="32" y1="12" x2="32" y2="52" stroke="#0369a1" stroke-width="3"/>
      <line x1="10" y1="32" x2="54" y2="32" stroke="#0369a1" stroke-width="3"/>
      <line x1="16" y1="18" x2="24" y2="26" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`,
    options: [
      {
        id: 'decor_selfie_mirror',
        name: 'Espejo Cuerpo Entero Arco Dorado',
        desc: 'Espejo de pie con marco arqueado dorado.',
        cost: 340,
        action: 'place',
        itemType: 'decor_selfie_mirror',
        decorPoints: 19,
        accent: '#eab308',
      },
      {
        id: 'decor_art_triptych',
        name: 'Tríptico Cuadros Fashion',
        desc: 'Set de tres cuadros glamurosos con marco oro.',
        cost: 210,
        action: 'place',
        itemType: 'decor_art_triptych',
        decorPoints: 12,
        accent: '#ec4899',
      },
      {
        id: 'win_dark',
        name: 'Marcos Negro Industrial',
        desc: 'Perfilería oscura clásica del centro comercial.',
        cost: 0,
        action: 'windows',
        value: 'dark',
        decorPoints: 2,
        accent: '#334155',
      },
      {
        id: 'win_gold',
        name: 'Marcos Dorado Luxury',
        desc: 'Marcos dorados brillantes en vitrinas y fachada.',
        cost: 250,
        action: 'windows',
        value: 'gold',
        decorPoints: 12,
        accent: '#d97706',
      },
      {
        id: 'win_white',
        name: 'Marcos Blanco Pastel',
        desc: 'Marcos limpios en tono blanco perla.',
        cost: 250,
        action: 'windows',
        value: 'white',
        decorPoints: 9,
        accent: '#0284c7',
      },
    ],
  },
  {
    id: 'doors',
    label: 'Puertas y Arcos',
    bg: '#f3e8ff',
    accent: '#a855f7',
    svg: `<svg viewBox="0 0 64 64" width="42" height="42" aria-hidden="true">
      <rect x="12" y="10" width="20" height="44" rx="2" fill="#e9d5ff" stroke="#7e22ce" stroke-width="2.5"/>
      <rect x="32" y="10" width="20" height="44" rx="2" fill="#e9d5ff" stroke="#7e22ce" stroke-width="2.5"/>
      <circle cx="27" cy="34" r="2.5" fill="#eab308"/>
      <circle cx="37" cy="34" r="2.5" fill="#eab308"/>
    </svg>`,
    options: [
      {
        id: 'decor_flower_arch',
        name: 'Arco de Flores Pastel',
        desc: 'Arco floral dorado de bienvenida transitable.',
        cost: 420,
        action: 'place',
        itemType: 'decor_flower_arch',
        decorPoints: 24,
        accent: '#ec4899',
      },
      {
        id: 'decor_led_curtain',
        name: 'Cortina Luces LED Escaparate',
        desc: 'Cascada de luces cálidas para vitrina o entrada.',
        cost: 260,
        action: 'place',
        itemType: 'decor_led_curtain',
        decorPoints: 15,
        accent: '#eab308',
      },
      {
        id: 'decor_vip_doors',
        name: 'Puertas Dobles con Tiradores Dorados',
        desc: 'Realza el neón de entrada y tiradores dorados premium.',
        cost: 300,
        action: 'door',
        value: true,
        decorPoints: 15,
        accent: '#a855f7',
      },
      {
        id: 'door_classic',
        name: 'Puerta Estándar',
        desc: 'Puertas dobles de cristal con manija clásica.',
        cost: 0,
        action: 'door',
        value: false,
        decorPoints: 0,
        accent: '#64748b',
      },
    ],
  },
  {
    id: 'floors_walls',
    label: 'Pintura y Pisos',
    bg: '#ccfbf1',
    accent: '#0d9488',
    svg: `<svg viewBox="0 0 64 64" width="42" height="42" aria-hidden="true">
      <rect x="12" y="12" width="32" height="14" rx="4" fill="#1de9d8" stroke="#0f766e" stroke-width="2.5"/>
      <path d="M44 19h6v12H32v8" fill="none" stroke="#334155" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="28" y="39" width="8" height="16" rx="3" fill="#fb7185" stroke="#881337" stroke-width="2"/>
    </svg>`,
    options: [
      {
        id: 'floor_checkered',
        name: 'Piso Ajedrezado Rosa/Blanco',
        desc: 'Baldosas brillantes clásicas estilo boutique.',
        cost: 0,
        action: 'floor',
        value: 'checkered',
        decorPoints: 2,
        accent: '#f472b6',
      },
      {
        id: 'floor_wood',
        name: 'Piso Madera Barnizada',
        desc: 'Tablones cálidos de roble barnizado premium.',
        cost: 500,
        action: 'floor',
        value: 'wood',
        decorPoints: 16,
        accent: '#b45309',
      },
      {
        id: 'floor_marble_gold',
        name: 'Piso Mármol Blanco y Oro',
        desc: 'Baldosas pulidas con vetas doradas diagonales.',
        cost: 850,
        action: 'floor',
        value: 'marble_gold',
        decorPoints: 24,
        accent: '#eab308',
      },
      {
        id: 'floor_terrazzo_pastel',
        name: 'Piso Terrazo Pastel',
        desc: 'Base crema con motas rosa, dorado y menta.',
        cost: 650,
        action: 'floor',
        value: 'terrazzo_pastel',
        decorPoints: 20,
        accent: '#14b8a6',
      },
      {
        id: 'wall_classic',
        name: 'Pared Blanco Clásico',
        desc: 'Acabado luminoso neutro.',
        cost: 0,
        action: 'wall',
        value: 'classic',
        decorPoints: 2,
        accent: '#94a3b8',
      },
      {
        id: 'wall_cream',
        name: 'Pared Crema Geométrico',
        desc: 'Tono crema cálido de alta gama.',
        cost: 150,
        action: 'wall',
        value: 'cream',
        decorPoints: 8,
        accent: '#f59e0b',
      },
      {
        id: 'wall_pink',
        name: 'Pared Rosa Pastel',
        desc: 'Ambiente dulce y femenino.',
        cost: 180,
        action: 'wall',
        value: 'pink',
        decorPoints: 10,
        accent: '#ec4899',
      },
      {
        id: 'wall_lilac',
        name: 'Pared Lila Suave',
        desc: 'Paredes lavanda modernas.',
        cost: 180,
        action: 'wall',
        value: 'lilac',
        decorPoints: 10,
        accent: '#a855f7',
      },
      {
        id: 'wall_wood_slats_led',
        name: 'Listones de Madera + LED',
        desc: 'Pared acento con listones cálidos y tiras LED.',
        cost: 400,
        action: 'wall',
        value: 'wood_slats_led',
        decorPoints: 18,
        accent: '#d97706',
      },
    ],
  },
  {
    id: 'rugs',
    label: 'Alfombras y Detalles',
    bg: '#ffe4e6',
    accent: '#e11d48',
    svg: `<svg viewBox="0 0 64 64" width="42" height="42" aria-hidden="true">
      <rect x="10" y="18" width="44" height="28" rx="4" fill="#fbcfe8" stroke="#be123c" stroke-width="2.5"/>
      <rect x="16" y="23" width="32" height="18" rx="2" fill="#fef2f2" stroke="#f59e0b" stroke-width="2"/>
      <line x1="6" y1="22" x2="10" y2="22" stroke="#be123c" stroke-width="2"/>
      <line x1="6" y1="32" x2="10" y2="32" stroke="#be123c" stroke-width="2"/>
      <line x1="6" y1="42" x2="10" y2="42" stroke="#be123c" stroke-width="2"/>
      <line x1="54" y1="22" x2="58" y2="22" stroke="#be123c" stroke-width="2"/>
      <line x1="54" y1="32" x2="58" y2="32" stroke="#be123c" stroke-width="2"/>
      <line x1="54" y1="42" x2="58" y2="42" stroke="#be123c" stroke-width="2"/>
    </svg>`,
    options: [
      {
        id: 'decor_fluffy_rug',
        name: 'Alfombra Redonda Peluda Rosa',
        desc: 'Tapete circular suave con borde dorado.',
        cost: 180,
        action: 'place',
        itemType: 'decor_fluffy_rug',
        decorPoints: 10,
        accent: '#f472b6',
      },
      {
        id: 'decor_vip_carpet',
        name: 'Alfombra VIP Pasarela',
        desc: 'Pasarela aterciopelada roja con ribete oro.',
        cost: 260,
        action: 'place',
        itemType: 'decor_vip_carpet',
        decorPoints: 14,
        accent: '#e11d48',
      },
      {
        id: 'decor_velvet_stanchion',
        name: 'Separadores Dorados con Cordón Terciopelo',
        desc: 'Postes dorados VIP con cordón elegante.',
        cost: 220,
        action: 'place',
        itemType: 'decor_velvet_stanchion',
        decorPoints: 12,
        accent: '#eab308',
      },
      {
        id: 'decor_boutique_bags',
        name: 'Set Bolsas Boutique y Regalos',
        desc: 'Bolsas y cajas de regalo decorativas.',
        cost: 150,
        action: 'place',
        itemType: 'decor_boutique_bags',
        decorPoints: 9,
        accent: '#ec4899',
      },
    ],
  },
];

function getDecorOptionPreviewSvg(opt) {
  const accent = opt.accent || '#ec4899';
  if (opt.action === 'floor') {
    if (opt.value === 'marble_gold') {
      return `<svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true">
        <rect x="4" y="4" width="40" height="40" rx="8" fill="#fbfbfc" stroke="#eab308" stroke-width="2.5"/>
        <path d="M8 38 L22 18 L36 10 M16 42 L40 20" stroke="#d4af37" stroke-width="2" fill="none"/>
        <line x1="24" y1="4" x2="24" y2="44" stroke="#e5c17d" stroke-width="1.5"/>
        <line x1="4" y1="24" x2="44" y2="24" stroke="#e5c17d" stroke-width="1.5"/>
      </svg>`;
    }
    if (opt.value === 'terrazzo_pastel') {
      return `<svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true">
        <rect x="4" y="4" width="40" height="40" rx="8" fill="#faf4ea" stroke="#14b8a6" stroke-width="2.5"/>
        <circle cx="14" cy="14" r="3" fill="#f472b6"/><circle cx="32" cy="14" r="2.5" fill="#6ee7b7"/>
        <circle cx="24" cy="26" r="3.2" fill="#eab308"/><circle cx="14" cy="34" r="2.5" fill="#6ee7b7"/>
        <circle cx="35" cy="34" r="3" fill="#f472b6"/>
      </svg>`;
    }
    if (opt.value === 'wood') {
      return `<svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true">
        <rect x="4" y="4" width="40" height="40" rx="8" fill="#b45309" stroke="#78350f" stroke-width="2.5"/>
        <line x1="4" y1="16" x2="44" y2="16" stroke="#78350f" stroke-width="2"/>
        <line x1="4" y1="28" x2="44" y2="28" stroke="#78350f" stroke-width="2"/>
        <line x1="24" y1="4" x2="24" y2="16" stroke="#78350f" stroke-width="2"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true">
      <rect x="4" y="4" width="40" height="40" rx="8" fill="#fff" stroke="#f472b6" stroke-width="2.5"/>
      <rect x="6" y="6" width="18" height="18" fill="#fbcfe8"/><rect x="24" y="24" width="18" height="18" fill="#fbcfe8"/>
    </svg>`;
  }

  if (opt.action === 'wall') {
    if (opt.value === 'wood_slats_led') {
      return `<svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true">
        <rect x="4" y="4" width="40" height="40" rx="8" fill="#7c4a2d" stroke="#d97706" stroke-width="2.5"/>
        <rect x="11" y="6" width="4" height="36" fill="#9c6644"/><rect x="19" y="6" width="4" height="36" fill="#fef08a"/>
        <rect x="27" y="6" width="4" height="36" fill="#9c6644"/><rect x="35" y="6" width="4" height="36" fill="#9c6644"/>
      </svg>`;
    }
    const wallFill = opt.value === 'pink' ? '#fbcfe8' : opt.value === 'lilac' ? '#e9d5ff' : opt.value === 'cream' ? '#fef3c7' : '#f8fafc';
    return `<svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true">
      <rect x="4" y="4" width="40" height="40" rx="8" fill="${wallFill}" stroke="${accent}" stroke-width="2.5"/>
      <line x1="12" y1="36" x2="36" y2="36" stroke="${accent}" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`;
  }

  return `<svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true">
    <rect x="4" y="4" width="40" height="40" rx="10" fill="${accent}1a" stroke="${accent}" stroke-width="2.2"/>
    <circle cx="24" cy="21" r="8" fill="${accent}44" stroke="${accent}" stroke-width="2"/>
    <path d="M15 35h18" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="34" cy="14" r="3" fill="#fde047" stroke="#ca8a04" stroke-width="1.2"/>
  </svg>`;
}

let decorCallbacks = {};
let decorRoot = null;
let decorUnsubscribe = null;
let isDecorOpen = false;
let selectedCategoryId = null;
let activeTab = 'interior';

function playDecorChime() {
  if (typeof window === 'undefined' || GameState.soundMuted) return;
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    const ctx = new AudioCtor();
    const now = ctx.currentTime;
    [740, 987.77].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.07);
      gain.gain.setValueAtTime(0.001, now + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.12, now + i * 0.07 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.18);
    });
  } catch {
    // noop
  }
}

function isOptionActive(opt) {
  const settings = GameState.decorSettings || {};
  if (opt.action === 'floor') return settings.floor === opt.value;
  if (opt.action === 'wall') return settings.wall === opt.value;
  if (opt.action === 'lights') return settings.lights === opt.value;
  if (opt.action === 'windows') return settings.windowFinish === opt.value;
  if (opt.action === 'door') return Boolean(settings.doorUpgraded) === Boolean(opt.value);
  return false;
}

function handleSelectOption(opt) {
  if (!opt) return;

  if (opt.action !== 'place' && isOptionActive(opt)) {
    showToast(`${opt.name} ya está aplicado`, 'info');
    return;
  }

  if (opt.cost > 0 && GameState.money < opt.cost) {
    showToast('Dinero insuficiente', 'error');
    return;
  }

  if (opt.cost > 0) {
    const paid = spendMoney(opt.cost, 'upgrade');
    if (!paid) {
      showToast('Dinero insuficiente', 'error');
      return;
    }
  }

  playDecorChime();

  if (opt.action === 'place') {
    if (opt.decorPoints > 0) {
      addDecorScore(opt.decorPoints);
    }
    closeDecorationKiosk();
    if (typeof decorCallbacks.onPurchasePlaceable === 'function') {
      decorCallbacks.onPurchasePlaceable(opt.itemType, opt.cost, opt.name, opt.decorPoints || 0);
    }
    return;
  }

  if (opt.action === 'lights') {
    setLightingPreset(opt.value);
    updateDecorSettings({ lights: opt.value });
  } else if (opt.action === 'floor') {
    updateDecorSettings({ floor: opt.value });
  } else if (opt.action === 'wall') {
    updateDecorSettings({ wall: opt.value });
  } else if (opt.action === 'windows') {
    updateDecorSettings({ windowFinish: opt.value });
  } else if (opt.action === 'door') {
    updateDecorSettings({ doorUpgraded: Boolean(opt.value) });
  }

  if (opt.decorPoints > 0) {
    addDecorScore(opt.decorPoints);
  }

  if (typeof decorCallbacks.onApplyDecorStyle === 'function') {
    decorCallbacks.onApplyDecorStyle(opt.action, opt.value, opt);
  }

  showToast(`Decoración aplicada: ${opt.name}`, 'success');
  renderDecorationBody();
}

function escapeHtmlAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function renderExteriorTab(bodyEl) {
  const ext = GameState.exterior || {};
  const storeName = GameState.storeName || 'MAKEUP STORE';
  const ownerName = GameState.ownerName || 'josh';
  const promoText = ext.promoSignText || '¡Cosméticos originales y precios justos!';

  const panel = document.createElement('div');
  panel.className = 'decor-exterior-panel';
  panel.innerHTML = `
    <div class="decor-branding-card">
      <div class="decor-section-title">Identidad y Cartel Exterior</div>
      <div class="decor-input-group">
        <label class="decor-input-label" for="decor-store-name-input">Nombre de la Tienda (máx. 22)</label>
        <input id="decor-store-name-input" class="decor-text-input" type="text" maxlength="22" value="${escapeHtmlAttr(storeName)}" placeholder="MAKEUP STORE" />
      </div>
      <div class="decor-input-row">
        <div class="decor-input-group">
          <label class="decor-input-label" for="decor-owner-name-input">Dueño</label>
          <input id="decor-owner-name-input" class="decor-text-input" type="text" maxlength="16" value="${escapeHtmlAttr(ownerName)}" placeholder="josh" />
        </div>
        <div class="decor-input-group decor-input-grow">
          <label class="decor-input-label" for="decor-promo-text-input">Frase del cartel exterior</label>
          <input id="decor-promo-text-input" class="decor-text-input" type="text" maxlength="60" value="${escapeHtmlAttr(promoText)}" placeholder="¡Cosméticos originales y precios justos!" />
        </div>
      </div>
      <button id="decor-apply-branding-btn" type="button" class="decor-apply-btn">Aplicar Nombre</button>
    </div>

    <div class="decor-ext-section">
      <div class="decor-section-title">Estilo del Letrero</div>
      <div class="decor-style-grid">
        ${EXTERIOR_MARQUEE_THEMES.map(
          (t) => `
          <button type="button" class="decor-style-card ${ext.marqueeStyle === t.id ? 'is-active' : ''}" data-ext-key="marqueeStyle" data-ext-val="${t.id}">
            <span class="decor-marquee-chip" style="background:${t.bg};color:${t.text};border-color:${t.border}">ABC</span>
            <span class="decor-style-label">${t.label}</span>
          </button>`,
        ).join('')}
      </div>
      <label class="decor-toggle-row">
        <span>Luces LED perimetrales</span>
        <input id="decor-marquee-led-toggle" type="checkbox" ${ext.marqueeBorderLED !== false ? 'checked' : ''} />
      </label>
    </div>

    <div class="decor-ext-section">
      <div class="decor-section-title">Color de Fachada</div>
      <div class="decor-swatch-grid">
        ${EXTERIOR_FACADE_COLORS.map(
          (c) => `
          <button type="button" class="decor-swatch-btn ${String(ext.facadeColor).toLowerCase() === c.hex.toLowerCase() ? 'is-active' : ''}" data-ext-key="facadeColor" data-ext-val="${c.hex}">
            <span class="decor-swatch-dot" style="background:${c.hex}"></span>
            <span class="decor-swatch-label">${c.label}</span>
          </button>`,
        ).join('')}
      </div>
    </div>

    <div class="decor-ext-section">
      <div class="decor-section-title">Marcos y Puertas</div>
      <div class="decor-swatch-grid">
        ${EXTERIOR_FRAME_COLORS.map(
          (c) => `
          <button type="button" class="decor-swatch-btn ${String(ext.frameColor).toLowerCase() === c.hex.toLowerCase() ? 'is-active' : ''}" data-ext-key="frameColor" data-ext-val="${c.hex}">
            <span class="decor-swatch-dot" style="background:${c.hex}"></span>
            <span class="decor-swatch-label">${c.label}</span>
          </button>`,
        ).join('')}
      </div>
    </div>

    <div class="decor-ext-section">
      <div class="decor-section-title">Toldos Exteriores</div>
      <div class="decor-style-grid">
        ${EXTERIOR_AWNING_STYLES.map(
          (a) => `
          <button type="button" class="decor-style-card ${(ext.awningStyle || 'none') === a.id ? 'is-active' : ''}" data-ext-key="awningStyle" data-ext-val="${a.id}">
            <span class="decor-awning-chip" style="background:${a.preview}"></span>
            <span class="decor-style-label">${a.label}</span>
          </button>`,
        ).join('')}
      </div>
    </div>

    <div class="decor-ext-section">
      <div class="decor-section-title">Faroles</div>
      <div class="decor-swatch-grid">
        ${EXTERIOR_LANTERN_STYLES.map(
          (l) => `
          <button type="button" class="decor-swatch-btn ${(ext.lanternStyle || 'copper') === l.id ? 'is-active' : ''}" data-ext-key="lanternStyle" data-ext-val="${l.id}">
            <span class="decor-swatch-dot" style="background:${l.dot}"></span>
            <span class="decor-swatch-label">${l.label}</span>
          </button>`,
        ).join('')}
      </div>
    </div>

    <div class="decor-ext-section">
      <div class="decor-section-title">Macetas de Entrada</div>
      <div class="decor-style-grid">
        ${EXTERIOR_PLANTER_STYLES.map(
          (p) => `
          <button type="button" class="decor-style-card ${(ext.planterStyle || 'classic_shrub') === p.id ? 'is-active' : ''}" data-ext-key="planterStyle" data-ext-val="${p.id}">
            <span class="decor-emoji-chip">${p.icon}</span>
            <span class="decor-style-label">${p.label}</span>
          </button>`,
        ).join('')}
      </div>
    </div>

    <div class="decor-ext-section">
      <div class="decor-section-title">Alfombra VIP</div>
      <div class="decor-swatch-grid">
        ${EXTERIOR_CARPET_STYLES.map(
          (c) => `
          <button type="button" class="decor-swatch-btn ${(ext.carpetStyle || 'pink_gold') === c.id ? 'is-active' : ''}" data-ext-key="carpetStyle" data-ext-val="${c.id}">
            <span class="decor-swatch-dot" style="background:${c.dot}"></span>
            <span class="decor-swatch-label">${c.label}</span>
          </button>`,
        ).join('')}
      </div>
    </div>
  `;

  panel.querySelector('#decor-apply-branding-btn')?.addEventListener('click', () => {
    const nextStore = panel.querySelector('#decor-store-name-input')?.value || '';
    const nextOwner = panel.querySelector('#decor-owner-name-input')?.value || '';
    const nextPromo = panel.querySelector('#decor-promo-text-input')?.value || '';
    const res = updateStoreBranding({ storeName: nextStore, ownerName: nextOwner });
    updateExteriorConfig({ promoSignText: nextPromo });
    playDecorChime();
    if (typeof decorCallbacks.onUpdateBranding === 'function') {
      decorCallbacks.onUpdateBranding(res);
    }
    if (typeof decorCallbacks.onApplyExterior === 'function') {
      decorCallbacks.onApplyExterior(GameState.exterior);
    }
    showToast(`Nombre actualizado: ${res.storeName}`, 'success');
    renderDecorationBody();
  });

  panel.querySelectorAll('[data-ext-key]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.extKey;
      const val = btn.dataset.extVal;
      if (!key || val === undefined) return;
      updateExteriorConfig({ [key]: val });
      playDecorChime();
      if (typeof decorCallbacks.onApplyExterior === 'function') {
        decorCallbacks.onApplyExterior(GameState.exterior);
      }
      renderDecorationBody();
    });
  });

  panel.querySelector('#decor-marquee-led-toggle')?.addEventListener('change', (e) => {
    updateExteriorConfig({ marqueeBorderLED: Boolean(e.target.checked) });
    if (typeof decorCallbacks.onApplyExterior === 'function') {
      decorCallbacks.onApplyExterior(GameState.exterior);
    }
  });

  bodyEl.innerHTML = '';
  bodyEl.appendChild(panel);
}

function renderDecorationBody() {
  if (!decorRoot) return;

  const balanceEl = decorRoot.querySelector('#decor-balance-chip');
  const scoreEl = decorRoot.querySelector('#decor-score-chip');
  const bodyEl = decorRoot.querySelector('#decor-modal-body');
  const backBtn = decorRoot.querySelector('#decor-back-btn');
  const titleEl = decorRoot.querySelector('#decor-modal-title');

  decorRoot.querySelectorAll('.decor-tab-btn').forEach((tabBtn) => {
    tabBtn.classList.toggle('is-active', tabBtn.dataset.decorTab === activeTab);
  });

  if (balanceEl) balanceEl.textContent = formatMoney(GameState.money);
  if (scoreEl) scoreEl.textContent = `Estilo: ${GameState.decorScore || 0}`;
  if (!bodyEl) return;

  if (activeTab === 'exterior') {
    if (backBtn) backBtn.style.display = 'none';
    if (titleEl) titleEl.textContent = 'Exterior y Nombre';
    renderExteriorTab(bodyEl);
    return;
  }

  const activeCategory = DECORATION_CATEGORIES.find((c) => c.id === selectedCategoryId) || null;
  if (backBtn) {
    backBtn.style.display = activeCategory ? 'inline-flex' : 'none';
  }
  if (titleEl) {
    titleEl.textContent = activeCategory ? activeCategory.label : 'Decoration';
  }

  if (!activeCategory) {
    const grid = document.createElement('div');
    grid.className = 'decor-grid';
    DECORATION_CATEGORIES.forEach((cat) => {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'decor-tile';
      tile.dataset.categoryId = cat.id;
      tile.style.setProperty('--tile-bg', cat.bg);
      tile.style.setProperty('--tile-accent', cat.accent);
      tile.innerHTML = `
        <span class="decor-tile-icon">${cat.svg}</span>
        <span class="decor-tile-label">${cat.label}</span>
      `;
      tile.addEventListener('click', () => {
        selectedCategoryId = cat.id;
        renderDecorationBody();
      });
      grid.appendChild(tile);
    });
    bodyEl.innerHTML = '';
    bodyEl.appendChild(grid);
    return;
  }

  const subWrap = document.createElement('div');
  subWrap.className = 'decor-subpanel';

  const backRow = document.createElement('button');
  backRow.type = 'button';
  backRow.className = 'decor-subback-btn';
  backRow.textContent = '← Volver a categorías';
  backRow.addEventListener('click', () => {
    selectedCategoryId = null;
    renderDecorationBody();
  });
  subWrap.appendChild(backRow);

  const list = document.createElement('div');
  list.className = 'decor-subgrid';

  activeCategory.options.forEach((opt) => {
    const active = isOptionActive(opt);
    const card = document.createElement('article');
    card.className = `decor-item-card ${active ? 'is-applied' : ''}`;
    card.dataset.optionId = opt.id;

    const btnText = active
      ? 'Aplicado'
      : opt.action === 'place'
        ? `Comprar y Colocar`
        : opt.cost === 0
          ? 'Aplicar Gratis'
          : 'Aplicar';

    const priceLabel = opt.cost > 0 ? formatMoney(opt.cost) : 'Gratis';

    card.innerHTML = `
      <div class="decor-item-top">
        <span class="decor-item-svg">${getDecorOptionPreviewSvg(opt)}</span>
        <span class="decor-option-pts">+${opt.decorPoints} Estética</span>
      </div>
      <div class="decor-option-info">
        <div class="decor-option-name">${opt.name}</div>
        <div class="decor-option-desc">${opt.desc}</div>
      </div>
      <div class="decor-item-footer">
        <span class="decor-item-price">${priceLabel}</span>
        <button type="button" class="decor-option-btn ${active ? 'is-applied' : ''}" ${active ? 'disabled' : ''}>
          ${btnText}
        </button>
      </div>
    `;

    card.querySelector('.decor-option-btn')?.addEventListener('click', () => {
      handleSelectOption(opt);
    });

    list.appendChild(card);
  });

  subWrap.appendChild(list);
  bodyEl.innerHTML = '';
  bodyEl.appendChild(subWrap);
}

export function openDecorationKiosk(initialCategoryId = null, initialTab = 'interior') {
  if (!decorRoot) return;
  if (initialCategoryId === 'exterior' || initialTab === 'exterior') {
    activeTab = 'exterior';
    selectedCategoryId = null;
  } else {
    activeTab = 'interior';
    selectedCategoryId = initialCategoryId;
  }
  isDecorOpen = true;
  decorRoot.classList.add('is-open');
  document.body.dataset.modalOpen = 'true';
  renderDecorationBody();
}

export function closeDecorationKiosk() {
  if (!decorRoot) return;
  isDecorOpen = false;
  decorRoot.classList.remove('is-open');
  if (document.body.dataset.checkoutOpen !== 'true') {
    document.body.dataset.modalOpen = 'false';
  }
}

export function initDecorationUI(callbacks = {}) {
  decorCallbacks = callbacks || {};
  const modalLayer = document.getElementById('modal-layer');
  if (!modalLayer) return () => {};

  if (decorUnsubscribe) {
    decorUnsubscribe();
    decorUnsubscribe = null;
  }

  const existing = document.getElementById('decoration-modal');
  if (existing) existing.remove();

  decorRoot = document.createElement('div');
  decorRoot.id = 'decoration-modal';
  decorRoot.innerHTML = `
    <div class="decor-window" role="dialog" aria-modal="true" aria-labelledby="decor-modal-title">
      <div class="decor-header">
        <button id="decor-back-btn" type="button" aria-label="Volver a categorías">←</button>
        <h2 id="decor-modal-title" class="decor-title">Decoration</h2>
        <button id="decor-close-btn" type="button" aria-label="Cerrar Decoration">✕</button>
      </div>
      <div class="decor-tabs" role="tablist">
        <button type="button" class="decor-tab-btn" data-decor-tab="exterior">Exterior y Nombre</button>
        <button type="button" class="decor-tab-btn" data-decor-tab="interior">Interior 3x3</button>
      </div>
      <div class="decor-status-strip">
        <span id="decor-score-chip" class="decor-status-badge">Estilo: 0</span>
        <span id="decor-balance-chip" class="decor-balance-badge">$150.00</span>
      </div>
      <div id="decor-modal-body" class="decor-modal-body"></div>
    </div>
  `;
  modalLayer.appendChild(decorRoot);

  decorRoot.querySelectorAll('.decor-tab-btn').forEach((tabBtn) => {
    tabBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const nextTab = tabBtn.dataset.decorTab === 'exterior' ? 'exterior' : 'interior';
      activeTab = nextTab;
      if (nextTab === 'exterior') selectedCategoryId = null;
      renderDecorationBody();
    });
  });

  decorRoot.querySelector('#decor-close-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    closeDecorationKiosk();
  });

  decorRoot.querySelector('#decor-back-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    selectedCategoryId = null;
    renderDecorationBody();
  });

  decorRoot.addEventListener('click', (e) => {
    if (e.target === decorRoot) {
      closeDecorationKiosk();
    }
  });

  const onKeyDown = (e) => {
    if (e.key === 'Escape' && isDecorOpen) {
      closeDecorationKiosk();
    }
  };
  window.addEventListener('keydown', onKeyDown);

  decorUnsubscribe = subscribeState((state) => {
    if (!isDecorOpen || !decorRoot) return;
    const balanceEl = decorRoot.querySelector('#decor-balance-chip');
    const scoreEl = decorRoot.querySelector('#decor-score-chip');
    if (balanceEl) balanceEl.textContent = formatMoney(state.money);
    if (scoreEl) scoreEl.textContent = `Estilo: ${state.decorScore || 0}`;
  });

  return () => {
    window.removeEventListener('keydown', onKeyDown);
    if (decorUnsubscribe) {
      decorUnsubscribe();
      decorUnsubscribe = null;
    }
    if (decorRoot && decorRoot.parentNode) {
      decorRoot.parentNode.removeChild(decorRoot);
    }
    decorRoot = null;
    isDecorOpen = false;
  };
}
