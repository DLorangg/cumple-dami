export interface ScheduleBlock {
  time: string;
  title: string;
  description: string;
  accent: "sun" | "coral";
}

export interface GiftItem {
  id: string;
  title: string;
  priceEstimate: string;
  description: string;
  url: string;
  category?: string;
}

export const EVENT_CONFIG = {
  /** Ruta pública de la foto en /public */
  photoUrl: "/foto-dami.jpg",
  photoAlt: "Foto de Dami",
  polaroidCaption: "Dami",

  /** Etiquetas del sticker en la polaroid */
  badgeDay: "9",
  badgeMonth: "ENE",
  badgeYear: "2027",

  /** Textos principales del hero */
  title: "Cumple bien petroka",
  subtitle: "Cumple de Dami · Sábado 9 de enero de 2027",

  /** Fechas en ISO con zona horaria Argentina (-03:00) */
  startIso: "2027-01-09T17:00:00-03:00",
  endIso: "2027-01-10T02:30:00-03:00",

  /** Lugar y mapa */
  placeTitle: "Camping de Petroleros · Richard Dewey",
  placeAddress:
    "Salón Centenario (Quincho) — Calle 7 a 500 m de Ruta Provincial N° 7, Centenario, Neuquén",
  mapsUrl: "https://maps.app.goo.gl/GUv9v3LHjX8TV3NB6",
  mapsEmbedUrl:
    "https://www.google.com/maps?q=-38.8166649,-68.1284657&z=16&output=embed",

  /** Cronograma editable */
  schedules: [
    {
      time: "17:00 hs",
      title: "Tarde con amigos",
      description:
        "Mates en la sombra, picadito/juegos tranqui y algo fresco mientras arranca el fuego.",
      accent: "sun",
    },
    {
      time: "21:00 hs",
      title: "Cena todos juntos",
      description:
        "Llega la familia, sale la cena, torta y un juego grupal de preguntas y respuestas.",
      accent: "coral",
    },
  ] satisfies ScheduleBlock[],

  /** Recordatorios clave */
  foodNote: "Solo traé lo que quieras tomar.",
  dniNotePrefix: "Llevá ",
  dniNoteStrong: "DNI físico",
  dniNoteSuffix:
    " para entrar en portería. Si todavía no pasaste tu nombre completo y DNI para la lista, mandámelo por WhatsApp.",

  /** Wishlist */
  wishlistHeading: "Ideas de regalo",
  wishlistIntro:
    "Con que vengas a pasar el rato ya está re bien. Si igual tenés ganas de regalarme algo y no sabés qué, chusmeá estas ideas.",

  gifts: [
    {
      id: "humidificador-gadnic-500ml",
      title: "Difusor Humidificador Gadnic LED 500 ml",
      priceEstimate: "~$32.148 (ref. dic. 2026)",
      description:
        "Con control remoto, timer y luz LED de 7 colores para el depto.",
      url: "https://www.gadnic.com.ar/purificadores-de-aire/difusor-humidificador-aromatizante-led-500ml?source=shopping",
      category: "Para el depto",
    },
    {
      id: "molinillo-cafe-gadnic",
      title: "Molinillo de Café Manual Gadnic Pro",
      priceEstimate: "~$65.549 (ref. dic. 2026)",
      description:
        "De acero inoxidable con regulador de molienda de 36 pasos para preparar buen café.",
      url: "https://www.gadnic.com.ar/molinillos/molinillo-de-cafe-manual-gadnic-profesional-con-regulador-de-molida",
      category: "Café",
    },
    {
      id: "mousepad-logitech-studio-70x30",
      title: "Mousepad Logitech Studio Desk 70×30 cm Gris",
      priceEstimate: "~$52.000 - $60.000 (ref. dic. 2026)",
      description:
        "Antideslizante, resistente a salpicaduras y de tela suave para todo el escritorio.",
      url: "https://www.mercadolibre.com.ar/mouse-pad-logitech-70x30-mat-studio-desk-premium-color-gris/p/MLA24727672?pdp_filters=item_id%3AMLA3869808806",
      category: "Setup PC",
    },
    {
      id: "soporte-auriculares-escritorio",
      title: "Soporte de Auriculares para Escritorio (tipo clamp)",
      priceEstimate: "~$4.900 (ref. dic. 2026)",
      description:
        "De este estilo reforzado con prensa para colgar los auriculares en el borde de la mesa.",
      url: "https://www.mercadolibre.com.ar/soporte-auriculares-reforzado-escritorio-mesa-stand-clamp/p/MLA2092259774?pdp_filters=item_id%3AMLA1772772310",
      category: "Setup PC",
    },
  ] satisfies GiftItem[],

  /** Tarjeta libre (sin reserva) */
  freeGiftTitle: "Alguna otra cosa que te guste y hayas pensado para mí :D",
  freeGiftDescription:
    "Si se te ocurrió algo distinto o viste algo copado, re vale igual. No hace falta marcarlo acá.",

  /** Aporte libre / Alias */
  alias: "dlorang.lemon",
  aliasHolder: "Damián",
  aliasBank: "Lemon Cash",
  gpuTitle: "Plan ahorro placa de video",
  gpuDescription:
    "La mía ya pide jubilación y cualquier aporte suma un montón para cambiarla.",

  footerText: "¡Nos vemos el sábado 9 de enero!",
} as const;
