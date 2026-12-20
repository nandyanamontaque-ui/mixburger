export interface ToppingSprite {
  id: string;
  labelEs: string;
  labelEn: string;
  src: string;
  filename: string;
  /** Natural rendered width as % of the 4:3 pizza viewport */
  widthPct: number;
  /** Stacking layer: 10 cheeses, 20 meats, 30 veggies, 40 crown toppings, 50 olives/herbs */
  zIndex: number;
  /** Slight visual opacity for translucent/melty toppings (default 1) */
  opacity?: number;
  /** Blend softly into hot cheese when true (cheeses, onions) */
  softBlend?: boolean;
  /** Extra pieces per slice at 1x density (1 = 1 per slice, 2 = 2 scattered per slice) */
  piecesPerSlice: 1 | 2;
}

export const TOPPING_SPRITES: Record<string, ToppingSprite> = {
  muzzarella: {
    id: 'muzzarella',
    labelEs: 'Muzzarella Fundida',
    labelEn: 'Melted Muzzarella',
    src: '/assets/toppings/muzzarella.png',
    filename: 'mix-topping-muzzarella.png',
    widthPct: 18,
    zIndex: 10,
    opacity: 0.9,
    softBlend: true,
    piecesPerSlice: 1,
  },
  provolone: {
    id: 'provolone',
    labelEs: 'Provolone Gratinado',
    labelEn: 'Gratinated Provolone',
    src: '/assets/toppings/provolone.png',
    filename: 'mix-topping-provolone.png',
    widthPct: 13.5,
    zIndex: 12,
    opacity: 0.96,
    piecesPerSlice: 1,
  },
  roquefort: {
    id: 'roquefort',
    labelEs: 'Queso Roquefort',
    labelEn: 'Blue Cheese (Roquefort)',
    src: '/assets/toppings/roquefort.png',
    filename: 'mix-topping-roquefort.png',
    widthPct: 14.5,
    zIndex: 14,
    opacity: 0.94,
    softBlend: true,
    piecesPerSlice: 1,
  },
  jamon: {
    id: 'jamon',
    labelEs: 'Jamón Cocido Natural',
    labelEn: 'Natural Cooked Ham',
    src: '/assets/toppings/jamon.png',
    filename: 'mix-topping-jamon-cocido.png',
    widthPct: 13.5,
    zIndex: 20,
    piecesPerSlice: 1,
  },
  matambre: {
    id: 'matambre',
    labelEs: 'Matambre Arrollado Casero',
    labelEn: 'Homemade Rolled Matambre',
    src: '/assets/toppings/matambre.png',
    filename: 'mix-topping-matambre.png',
    widthPct: 13,
    zIndex: 22,
    piecesPerSlice: 1,
  },
  calabresa: {
    id: 'calabresa',
    labelEs: 'Calabresa / Cantimpalo',
    labelEn: 'Spiced Calabresa Sausage',
    src: '/assets/toppings/calabresa.png',
    filename: 'mix-topping-calabresa.png',
    widthPct: 13.5,
    zIndex: 24,
    piecesPerSlice: 1,
  },
  panceta: {
    id: 'panceta',
    labelEs: 'Panceta Ahumada Crocante',
    labelEn: 'Crispy Smoked Panceta',
    src: '/assets/toppings/panceta.png',
    filename: 'mix-topping-panceta.png',
    widthPct: 14,
    zIndex: 26,
    piecesPerSlice: 1,
  },
  cebolla: {
    id: 'cebolla',
    labelEs: 'Cebolla Caramelizada al Horno',
    labelEn: 'Oven-Caramelized Onion',
    src: '/assets/toppings/cebolla.png',
    filename: 'mix-topping-cebolla.png',
    widthPct: 16.5,
    zIndex: 28,
    opacity: 0.94,
    softBlend: true,
    piecesPerSlice: 1,
  },
  tomate: {
    id: 'tomate',
    labelEs: 'Tomate Fresco en Rodajas',
    labelEn: 'Fresh Sliced Tomato',
    src: '/assets/toppings/tomate.png',
    filename: 'mix-topping-tomate.png',
    widthPct: 11.5,
    zIndex: 30,
    piecesPerSlice: 1,
  },
  morron: {
    id: 'morron',
    labelEs: 'Morrones Asados',
    labelEn: 'Roasted Red Peppers',
    src: '/assets/toppings/morron.png',
    filename: 'mix-topping-morron.png',
    widthPct: 12.5,
    zIndex: 32,
    piecesPerSlice: 1,
  },
  champinones: {
    id: 'champinones',
    labelEs: 'Champiñones Salteados',
    labelEn: 'Sautéed Mushrooms',
    src: '/assets/toppings/champinones.png',
    filename: 'mix-topping-champinones.png',
    widthPct: 12.5,
    zIndex: 33,
    piecesPerSlice: 1,
  },
  palmitos: {
    id: 'palmitos',
    labelEs: 'Palmitos Tiernos',
    labelEn: 'Hearts of Palm',
    src: '/assets/toppings/palmitos.png',
    filename: 'mix-topping-palmitos.png',
    widthPct: 8.5,
    zIndex: 34,
    piecesPerSlice: 2,
  },
  anana: {
    id: 'anana',
    labelEs: 'Ananá Caramelizado',
    labelEn: 'Caramelized Pineapple',
    src: '/assets/toppings/anana.png',
    filename: 'mix-topping-anana.png',
    widthPct: 10.5,
    zIndex: 35,
    piecesPerSlice: 1,
  },
  ajies: {
    id: 'ajies',
    labelEs: 'Ajíes en Vinagre',
    labelEn: 'Pickled Ajíes Peppers',
    src: '/assets/toppings/ajies.png',
    filename: 'mix-topping-ajies.png',
    widthPct: 10,
    zIndex: 36,
    piecesPerSlice: 1,
  },
  anchoa: {
    id: 'anchoa',
    labelEs: 'Filete de Anchoas',
    labelEn: 'Cured Anchovy Fillet',
    src: '/assets/toppings/anchoa.png',
    filename: 'mix-topping-anchoas.png',
    widthPct: 11.5,
    zIndex: 37,
    piecesPerSlice: 1,
  },
  huevo: {
    id: 'huevo',
    labelEs: 'Huevo Duro / a la Plancha',
    labelEn: 'Hard-Boiled / Fried Egg',
    src: '/assets/toppings/huevo.png',
    filename: 'mix-topping-huevo.png',
    widthPct: 9.8,
    zIndex: 40,
    piecesPerSlice: 1,
  },
  rucula: {
    id: 'rucula',
    labelEs: 'Rúcula Fresca',
    labelEn: 'Fresh Wild Arugula',
    src: '/assets/toppings/rucula.png',
    filename: 'mix-topping-rucula.png',
    widthPct: 13.5,
    zIndex: 42,
    piecesPerSlice: 1,
  },
  jamonCrudo: {
    id: 'jamonCrudo',
    labelEs: 'Jamón Crudo',
    labelEn: 'Cured Jamón Crudo',
    src: '/assets/toppings/jamon-crudo.png',
    filename: 'mix-topping-jamon-crudo.png',
    widthPct: 13,
    zIndex: 44,
    piecesPerSlice: 1,
  },
  ajoPerejil: {
    id: 'ajoPerejil',
    labelEs: 'Ajo y Perejil Provenzal',
    labelEn: 'Garlic & Parsley Provenzal',
    src: '/assets/toppings/ajo-perejil.png',
    filename: 'mix-topping-ajo-perejil.png',
    widthPct: 11,
    zIndex: 46,
    piecesPerSlice: 1,
  },
  aceitunaVerde: {
    id: 'aceitunaVerde',
    labelEs: 'Aceitunas Verdes',
    labelEn: 'Green Olives',
    src: '/assets/toppings/aceituna-verde.png',
    filename: 'mix-topping-aceitunas-verdes.png',
    widthPct: 5.2,
    zIndex: 50,
    piecesPerSlice: 1,
  },
  aceitunaNegra: {
    id: 'aceitunaNegra',
    labelEs: 'Aceitunas Negras',
    labelEn: 'Black Olives',
    src: '/assets/toppings/aceituna-negra.png',
    filename: 'mix-topping-aceitunas-negras.png',
    widthPct: 5.2,
    zIndex: 52,
    piecesPerSlice: 1,
  },
};

export const ALL_TOPPING_SPRITES: ToppingSprite[] = Object.values(TOPPING_SPRITES);

/**
 * Resolves any Spanish/English ingredient string or modifier optionId
 * to its real photographic transparent PNG topping sprite.
 */
export function resolveIngredientSprite(labelOrOptionId: string): ToppingSprite | null {
  const key = labelOrOptionId.toLowerCase().trim();

  // Direct modifier option IDs (pizza & burger extras)
  switch (key) {
    case 'px-panceta':
    case 'ex-panceta':
      return TOPPING_SPRITES.panceta;
    case 'px-muzza':
    case 'ex-muzza':
      return TOPPING_SPRITES.muzzarella;
    case 'px-provolone':
    case 'ex-provoleta':
    case 'ex-cheddar':
      return TOPPING_SPRITES.provolone;
    case 'px-jamon':
      return TOPPING_SPRITES.jamon;
    case 'px-crudo':
      return TOPPING_SPRITES.jamonCrudo;
    case 'px-rucula':
      return TOPPING_SPRITES.rucula;
    case 'px-huevo':
    case 'ex-huevo':
      return TOPPING_SPRITES.huevo;
    case 'px-morron':
      return TOPPING_SPRITES.morron;
    case 'px-aceitunas-neg':
      return TOPPING_SPRITES.aceitunaNegra;
    case 'px-ajo':
      return TOPPING_SPRITES.ajoPerejil;
    case 'ex-cebolla-car':
      return TOPPING_SPRITES.cebolla;
    case 'ex-roquefort':
      return TOPPING_SPRITES.roquefort;
    case 'ex-medallon':
      return TOPPING_SPRITES.matambre;
    case 'ex-salsa-mix':
      return TOPPING_SPRITES.morron;
  }

  // Fuzzy match on natural Spanish/English ingredient names
  if (key.includes('jamón crudo') || key.includes('jamon crudo') || key.includes('crudo')) {
    return TOPPING_SPRITES.jamonCrudo;
  }
  if (key.includes('jamón') || key.includes('jamon') || key.includes('ham')) {
    return TOPPING_SPRITES.jamon;
  }
  if (key.includes('panceta') || key.includes('bacon')) {
    return TOPPING_SPRITES.panceta;
  }
  if (key.includes('calabresa') || key.includes('longaniza') || key.includes('cantimpalo')) {
    return TOPPING_SPRITES.calabresa;
  }
  if (key.includes('matambre') || key.includes('lomo') || key.includes('milanesa') || key.includes('carne')) {
    return TOPPING_SPRITES.matambre;
  }
  if (key.includes('aceitunas negras') || key.includes('black olive')) {
    return TOPPING_SPRITES.aceitunaNegra;
  }
  if (key.includes('aceituna') || key.includes('olive')) {
    return TOPPING_SPRITES.aceitunaVerde;
  }
  if (key.includes('morrón') || key.includes('morron') || key.includes('pepper')) {
    return TOPPING_SPRITES.morron;
  }
  if (key.includes('salsa de tomate') || key.includes('salsa golf') || key.includes('salsa picante') || key.includes('barbacoa') || key.includes('criolla')) {
    return TOPPING_SPRITES.tomate;
  }
  if (key.includes('tomate') || key.includes('tomato')) {
    return TOPPING_SPRITES.tomate;
  }
  if (key.includes('huevo') || key.includes('egg')) {
    return TOPPING_SPRITES.huevo;
  }
  if (key.includes('rúcula') || key.includes('rucula') || key.includes('lechuga') || key.includes('apio') || key.includes('arugula')) {
    return TOPPING_SPRITES.rucula;
  }
  if (key.includes('champiñ') || key.includes('champin') || key.includes('mushroom') || key.includes('berenjena')) {
    return TOPPING_SPRITES.champinones;
  }
  if (key.includes('cebolla') || key.includes('onion')) {
    return TOPPING_SPRITES.cebolla;
  }
  if (key.includes('roquefort') || key.includes('blue cheese') || key.includes('queso crema')) {
    return TOPPING_SPRITES.roquefort;
  }
  if (key.includes('provolone') || key.includes('provoleta') || key.includes('cheddar') || key.includes('parmesano')) {
    return TOPPING_SPRITES.provolone;
  }
  if (key.includes('muzza') || key.includes('queso')) {
    return TOPPING_SPRITES.muzzarella;
  }
  if (key.includes('palmito')) {
    return TOPPING_SPRITES.palmitos;
  }
  if (key.includes('ananá') || key.includes('anana') || key.includes('pineapple')) {
    return TOPPING_SPRITES.anana;
  }
  if (key.includes('ají') || key.includes('ajie') || key.includes('pepino')) {
    return TOPPING_SPRITES.ajies;
  }
  if (key.includes('anchoa') || key.includes('anchov')) {
    return TOPPING_SPRITES.anchoa;
  }
  if (key.includes('ajo') || key.includes('perejil') || key.includes('provenzal') || key.includes('orégano') || key.includes('oregano') || key.includes('oliva') || key.includes('nuez') || key.includes('nueces')) {
    return TOPPING_SPRITES.ajoPerejil;
  }

  return null;
}
