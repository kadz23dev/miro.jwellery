export type LanguageCode = 'en' | 'es' | 'fr';

export type RingCategory = 'all' | 'rings' | 'earrings' | 'necklaces' | 'bracelets';

export type MetalOption = '950 Platinum' | '18k White Gold' | '18k Champagne Gold';

export interface RingProduct {
  id: string;
  name: string;
  shortLabel: string;
  category: Exclude<RingCategory, 'all'>;
  subtitle: string;
  description: string;
  basePrice: number;
  defaultCarat: string;
  clarity: string;
  colorGrade: string;
  certification: string;
  image: string;
  sequenceFolder?: string;
  frameCount?: number;
  previewVideo?: string;
  checkoutVideo?: string;
  alt: string;
}

export interface CartItem {
  cartKey: string;
  ring: RingProduct;
  metal: MetalOption;
  carat: string;
  size: string;
  engraving: string;
  unitPrice: number;
  quantity: number;
}

export const HERO_RING_IMAGE = '/assets/images/ring_solitaire_radiance_1797760746772.jpg';

export const RINGS: RingProduct[] = [
  {
    id: 'sculptural-ruby-infinity',
    name: 'Sculptural Ruby Infinity',
    shortLabel: 'Infinity',
    category: 'rings',
    subtitle: '950 Platinum · Fluid Loop Pavé',
    description:
      'A continuous sculptural ribbon of platinum crowned with a crimson ruby centerpiece and micro-pavé brilliance.',
    basePrice: 14900,
    defaultCarat: '2.0 ct',
    clarity: 'VVS1',
    colorGrade: 'Royal Crimson',
    certification: 'GIA Certified',
    image: '/assets/aistudio/Ruby_Infinity_Loop_Statement_Ring_f89c1dc2.png',
    sequenceFolder: '04_sculptural_ruby_ring',
    frameCount: 300,
    checkoutVideo: '/assets/checkout/pack-02-b0fe802a.mp4',
    alt: 'Sculptural Ruby Infinity statement ring on pure black backdrop',
  },
  {
    id: 'crimson-emerald-ruby',
    name: 'Crimson Emerald Solitaire',
    shortLabel: 'Ruby Cut',
    category: 'rings',
    subtitle: '950 Platinum · Burmese Step-Cut Ruby',
    description:
      'Deep pigeon-blood emerald-cut ruby suspended in twin claw prongs over an open architectural platinum gallery.',
    basePrice: 16800,
    defaultCarat: '2.4 ct',
    clarity: 'IF Loupe-Clean',
    colorGrade: 'Pigeon Blood',
    certification: 'GIA Certified',
    image: '/frames/03_ruby_ring/frame_000300.jpg',
    sequenceFolder: '03_ruby_ring',
    frameCount: 300,
    checkoutVideo: '/assets/checkout/pack-03-08044084.mp4',
    alt: 'Crimson Emerald Solitaire 950 platinum ruby ring on pure black backdrop',
  },
  {
    id: 'radiance-solitaire',
    name: 'The Radiance Solitaire',
    shortLabel: 'Solitaire',
    category: 'rings',
    subtitle: '950 Platinum · Cushion Brilliance',
    description:
      'Low-profile sculpted platinum arch engineered to cradle a high-dispersion cushion-cut solitaire with uninterrupted light return.',
    basePrice: 12400,
    defaultCarat: '2.4 ct',
    clarity: 'VVS1',
    colorGrade: 'D Colorless',
    certification: 'GIA Certified',
    image: HERO_RING_IMAGE,
    sequenceFolder: '05_diamond_solitaire_ring',
    frameCount: 300,
    checkoutVideo: '/assets/checkout/pack-01-472ba17c.mp4',
    alt: 'The Radiance Solitaire 950 platinum ring arch with cushion-cut diamond on pure black backdrop',
  },
  {
    id: 'lumina-oval',
    name: 'Lumina Oval Cathedral',
    shortLabel: 'Cathedral',
    category: 'rings',
    subtitle: '950 Platinum · Split-Shank Gallery',
    description:
      'Tapered split shoulders meet four precision claw prongs, elevating an elongated oval diamond in warm champagne fire.',
    basePrice: 10850,
    defaultCarat: '2.0 ct',
    clarity: 'VS1',
    colorGrade: 'E Colorless',
    certification: 'GIA Certified',
    image: '/assets/images/ring_emerald_bezel_1797760750881.jpg',
    sequenceFolder: '02_diamond_ring_animation',
    frameCount: 300,
    checkoutVideo: '/assets/checkout/pack-06-af663f31.mp4',
    alt: 'Lumina Oval Cathedral platinum diamond engagement ring on pure black backdrop',
  },
  {
    id: 'veritas-eternity-band',
    name: 'Veritas Pavé Eternity',
    shortLabel: 'Eternity',
    category: 'rings',
    subtitle: '950 Platinum · Full-Circle Precision',
    description:
      'Continuous channel-framed band hand-set with calibrated round brilliant diamonds for effortless stacking or solo wear.',
    basePrice: 5600,
    defaultCarat: '1.5 ct',
    clarity: 'VVS2',
    colorGrade: 'E-F Colorless',
    certification: 'GIA Certified',
    image: '/assets/images/ring_eternity_band_1797760749211.jpg',
    sequenceFolder: '01_diamond_ring',
    frameCount: 300,
    checkoutVideo: '/assets/checkout/pack-04-98b3fbc5.mp4',
    alt: 'Veritas Pavé Eternity 950 platinum diamond band on pure black backdrop',
  },
  {
    id: 'twisting-diamond-earrings',
    name: 'Twisting Diamond Drops',
    shortLabel: 'Earrings',
    category: 'earrings',
    subtitle: '950 Platinum · Sculpted Drop Silhouette',
    description:
      'Fluid twisted platinum ribbons set with graduated round brilliant diamonds that catch ambient light with every movement.',
    basePrice: 8900,
    defaultCarat: '2.0 ct',
    clarity: 'VVS1',
    colorGrade: 'D-E Colorless',
    certification: 'GIA Certified',
    image: '/assets/collection/twisting-earrings.png',
    previewVideo: '/assets/collection/twisting-earrings.mp4',
    checkoutVideo: '/assets/checkout-luxury-box.mp4',
    alt: 'Twisting Diamond Drop Earrings in 950 platinum on pure black backdrop',
  },
  {
    id: 'sculptural-ribbon-necklace',
    name: 'Sculptural Ribbon Necklace',
    shortLabel: 'Necklace',
    category: 'necklaces',
    subtitle: '950 Platinum · Graduated Pavé Collar',
    description:
      'An architectural collar necklace sculpted in mirror-finished platinum and lined with precision-matched pavé diamonds.',
    basePrice: 22400,
    defaultCarat: '2.4 ct',
    clarity: 'IF Loupe-Clean',
    colorGrade: 'D Colorless',
    certification: 'GIA Certified',
    image: '/assets/collection/sculptural-necklace.png',
    previewVideo: '/assets/collection/sculptural-necklace.mp4',
    checkoutVideo: '/assets/checkout/pack-05-6031e37f.mp4',
    alt: 'Sculptural Diamond Ribbon Necklace in 950 platinum on pure black backdrop',
  },
  {
    id: 'emerald-wave-cuff',
    name: 'Emerald Wave Diamond Cuff',
    shortLabel: 'Wave Cuff',
    category: 'bracelets',
    subtitle: '950 Platinum · Architectural Wave',
    description:
      'Sculptural open cuff uniting emerald-cut diamond accents along a continuous wave of hand-burnished platinum.',
    basePrice: 18500,
    defaultCarat: '2.4 ct',
    clarity: 'VVS1',
    colorGrade: 'D Colorless',
    certification: 'GIA Certified',
    image: '/assets/collection/emerald-wave-cuff.png',
    previewVideo: '/assets/collection/emerald-wave-cuff.mp4',
    checkoutVideo: '/assets/checkout/pack-07-39b2356c.mp4',
    alt: 'Emerald Wave Diamond Cuff in 950 platinum on pure black backdrop',
  },
  {
    id: 'diamond-screw-bangle',
    name: 'Screw-Motif Diamond Bangle',
    shortLabel: 'Bangle',
    category: 'bracelets',
    subtitle: '950 Platinum · Precision Lock',
    description:
      'Hinged architectural bangle punctuated by signature screw-motif bezels and brilliant-cut diamond stations.',
    basePrice: 15200,
    defaultCarat: '2.0 ct',
    clarity: 'VVS2',
    colorGrade: 'E Colorless',
    certification: 'GIA Certified',
    image: '/assets/collection/diamond-screw-bangle.png',
    previewVideo: '/assets/checkout/pack-08-9adc1f09.mp4',
    checkoutVideo: '/assets/checkout/pack-09-f2063900.mp4',
    alt: 'Diamond Screw-Motif Bangle on black gloss backdrop',
  },
];

export const METAL_PRICE_DELTAS: Record<MetalOption, number> = {
  '950 Platinum': 0,
  '18k White Gold': -650,
  '18k Champagne Gold': -450,
};

export const CARAT_PRICE_MULTIPLIERS: Record<string, number> = {
  '1.5 ct': 0.82,
  '2.0 ct': 1,
  '2.4 ct': 1.24,
};

export const RING_SIZES = ['4', '4.5', '5', '5.5', '6', '6.5', '7', '7.5', '8', '8.5', '9'];

export const TRANSLATIONS: Record<
  LanguageCode,
  {
    nav: {
      home: string;
      shop: string;
      about: string;
      philosophy: string;
      contact: string;
      cart: string;
    };
    hero: {
      line1: string;
      inWord: string;
      line2: string;
      cta: string;
      callout1Title: string;
      callout1Body: string;
      callout2Title: string;
      callout2Body: string;
      scrollLabel: string;
      exploreMore: string;
      bottomCaptionLine1: string;
      bottomCaptionLine2: string;
    };
    shop: {
      kicker: string;
      heading: string;
      all: string;
      solitaires: string;
      bands: string;
      configure: string;
      quickAdd: string;
    };
    about: {
      kicker: string;
      heading: string;
      lead: string;
    };
    philosophy: {
      kicker: string;
      heading: string;
    };
    contact: {
      kicker: string;
      heading: string;
      subtitle: string;
      submit: string;
    };
  }
> = {
  en: {
    nav: {
      home: 'Home',
      shop: 'Shop',
      about: 'About',
      philosophy: 'Philosophy',
      contact: 'Contact',
      cart: 'Cart',
    },
    hero: {
      line1: 'REVEAL',
      inWord: 'in',
      line2: 'RADIANCE',
      cta: 'PRE ORDER NOW',
      callout1Title: 'PURE PLATINUM SETTING',
      callout1Body:
        'Hand-forged 950 platinum band engineered for timeless brilliance and structural balance.',
      callout2Title: '2.4CT CUSHION CUT',
      callout2Body: 'Ethically sourced, GIA certified',
      scrollLabel: 'SCROLL TO',
      exploreMore: 'EXPLORE MORE',
      bottomCaptionLine1: 'CRAFTED TO CAPTURE LIGHT FROM EVERY ANGLE, OUR SIGNATURE SOLITAIRE',
      bottomCaptionLine2: 'UNITES ARCHITECTURAL PRECISION WITH EFFORTLESS RADIANCE.',
    },
    shop: {
      kicker: 'Signature Editions',
      heading: 'The Radiance Collection',
      all: 'All Pieces',
      solitaires: 'Solitaires',
      bands: 'Eternity Bands',
      configure: 'Configure',
      quickAdd: 'Reserve Piece',
    },
    about: {
      kicker: 'Architectural Craft',
      heading: 'Sculpted in 950 Platinum',
      lead: 'Every curvature is milled and hand-burnished to reduce visual mass around the pavilion, allowing light to enter from 360 degrees.',
    },
    philosophy: {
      kicker: 'Atelier Manifesto',
      heading: 'Precision Without Ornament',
    },
    contact: {
      kicker: 'Private Concierge',
      heading: 'Schedule a Private Viewing',
      subtitle:
        'Reserve an in-atelier appointment or consult directly with a master gemologist regarding custom carat proportions.',
      submit: 'Request Appointment',
    },
  },
  es: {
    nav: {
      home: 'Inicio',
      shop: 'Tienda',
      about: 'Taller',
      philosophy: 'Filosofía',
      contact: 'Contacto',
      cart: 'Bolsa',
    },
    hero: {
      line1: 'REVELA',
      inWord: 'en',
      line2: 'RESPLANDOR',
      cta: 'PRE-ORDENAR',
      callout1Title: 'ENGARCE EN PLATINO PURO',
      callout1Body:
        'Banda forjada a mano en platino 950 diseñada para un brillo eterno y equilibrio estructural.',
      callout2Title: 'CORTE COJÍN 2.4CT',
      callout2Body: 'Origen ético, certificado GIA',
      scrollLabel: 'DESLIZA PARA',
      exploreMore: 'EXPLORAR MÁS',
      bottomCaptionLine1: 'TALLADO PARA CAPTURAR LA LUZ DESDE CADA ÁNGULO, NUESTRO SOLITARIO',
      bottomCaptionLine2: 'UNE PRECISIÓN ARQUITECTÓNICA CON RESPLANDOR SIN ESFUERZO.',
    },
    shop: {
      kicker: 'Ediciones Exclusivas',
      heading: 'Colección Radiance',
      all: 'Todas las Piezas',
      solitaires: 'Solitarios',
      bands: 'Alianzas',
      configure: 'Configurar',
      quickAdd: 'Reservar Pieza',
    },
    about: {
      kicker: 'Oficio Arquitectónico',
      heading: 'Esculpido en Platino 950',
      lead: 'Cada curvatura se pule a mano para reducir el peso visual alrededor del pabellón, permitiendo la entrada de luz en 360 grados.',
    },
    philosophy: {
      kicker: 'Manifiesto del Atelier',
      heading: 'Precisión Sin Ornamentos',
    },
    contact: {
      kicker: 'Concierge Privado',
      heading: 'Agendar una Cita Privada',
      subtitle:
        'Reserve una cita presencial o consulte directamente con un gemólogo maestro sobre proporciones a medida.',
      submit: 'Solicitar Cita',
    },
  },
  fr: {
    nav: {
      home: 'Accueil',
      shop: 'Boutique',
      about: 'Atelier',
      philosophy: 'Philosophie',
      contact: 'Contact',
      cart: 'Panier',
    },
    hero: {
      line1: 'RÉVÉLEZ',
      inWord: 'en',
      line2: 'RADIANCE',
      cta: 'PRÉCOMMANDER',
      callout1Title: 'SERTISSAGE PLATINE PUR',
      callout1Body:
        'Anneau forgé à la main en platine 950 conçu pour un éclat intemporel et un équilibre parfait.',
      callout2Title: 'TAILLE COUSSIN 2.4CT',
      callout2Body: 'Source éthique, certifié GIA',
      scrollLabel: 'DÉFILER POUR',
      exploreMore: 'EXPLORER PLUS',
      bottomCaptionLine1: 'SCULPTÉ POUR CAPTER LA LUMIÈRE SOUS CHAQUE ANGLE, NOTRE SOLITAIRE',
      bottomCaptionLine2: 'ALLIE PRÉCISION ARCHITECTURALE ET ÉCLAT NATUREL.',
    },
    shop: {
      kicker: 'Éditions Signature',
      heading: 'La Collection Radiance',
      all: 'Toutes les Pièces',
      solitaires: 'Solitaires',
      bands: 'Alliances',
      configure: 'Configurer',
      quickAdd: 'Réserver',
    },
    about: {
      kicker: 'Savoir-Faire Architectural',
      heading: 'Sculpté en Platine 950',
      lead: 'Chaque courbe est usinée et polie à la main afin de libérer la lumière autour du pavillon sur 360 degrés.',
    },
    philosophy: {
      kicker: 'Manifeste de l’Atelier',
      heading: 'La Précision Sans Artifice',
    },
    contact: {
      kicker: 'Conciergerie Privée',
      heading: 'Planifier une Présentation',
      subtitle:
        'Réservez un rendez-vous privé ou échangez avec un maître gemmologue sur les proportions sur mesure.',
      submit: 'Demander un Rendez-vous',
    },
  },
};
