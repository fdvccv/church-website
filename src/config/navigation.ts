/**
 * Site navigation. Structural (developer-maintained); page content itself
 * lives in /content and is edited through the CMS.
 */
export type NavLink = { label: string; href: string; description?: string };
export type NavGroup = { heading?: string; links: NavLink[] };
export type NavItem = {
  label: string;
  href: string;
  /** Overview link label shown at the top of the dropdown */
  overview?: string;
  groups?: NavGroup[];
  feature?: { title: string; text: string; href: string; cta: string; image: string; imageAlt: string };
};

export const mainNav: NavItem[] = [
  {
    label: "Nosotros",
    href: "/nosotros",
    overview: "Conoce nuestra iglesia",
    groups: [
      {
        links: [
          { label: "Soy nuevo", href: "/soy-nuevo", description: "Planea tu primera visita" },
          { label: "Nuestras creencias", href: "/nosotros/creencias", description: "Lo que creemos y por qué" },
          { label: "Liderazgo", href: "/nosotros/liderazgo", description: "Pastores y ancianos" },
          { label: "Equipo", href: "/nosotros/equipo", description: "A quién contactar" },
          { label: "Información de la iglesia", href: "/nosotros/informacion", description: "Campus, estacionamiento, accesibilidad" },
          { label: "Contacto", href: "/contacto", description: "Escríbenos" },
        ],
      },
    ],
    feature: { title: "Planea tu visita", text: "Horarios, qué esperar y lo que ofrecemos para los niños.", href: "/soy-nuevo", cta: "Planear visita", image: "/images/welcome.jpg", imageAlt: "" },
  },
  {
    label: "Ministerios",
    href: "/ministerios",
    overview: "Directorio de ministerios",
    groups: [
      { heading: "Adultos", links: [{ label: "Parejas", href: "/ministerios/parejas" }, { label: "Hombres", href: "/ministerios/hombres" }, { label: "Mujeres", href: "/ministerios/mujeres" }] },
      { heading: "Familias y niños", links: [{ label: "Niños", href: "/ministerios/ninos" }, { label: "Familias", href: "/ministerios/familias" }, { label: "Campamentos y convivios", href: "/ministerios/convivios" }] },
      { heading: "Jóvenes", links: [{ label: "Secundaria", href: "/ministerios/secundaria" }, { label: "Preparatoria", href: "/ministerios/preparatoria" }] },
      { heading: "Idiomas y accesibilidad", links: [{ label: "Ministerio en inglés", href: "/ministerios/ingles" }, { label: "Ministerio de sordos", href: "/ministerios/sordos" }] },
    ],
  },
  {
    label: "Medios",
    href: "/medios",
    overview: "Todos los medios",
    groups: [
      {
        links: [
          { label: "Última enseñanza", href: "/medios/ultima-ensenanza", description: "El mensaje de esta semana" },
          { label: "Biblioteca de enseñanzas", href: "/medios/ensenanzas", description: "Busca cualquier enseñanza" },
          { label: "En vivo", href: "/medios/en-vivo", description: "Mira los servicios en línea" },
          { label: "Alabanza", href: "/medios/alabanza", description: "Nuestro ministerio de alabanza" },
          { label: "Recursos de medios", href: "/medios/recursos", description: "Pódcast, app y más" },
        ],
      },
    ],
    feature: { title: "Biblioteca de enseñanzas", text: "Explora por libro de la Biblia, serie, predicador o tema.", href: "/medios/ensenanzas", cta: "Ver enseñanzas", image: "/images/bible-open.jpg", imageAlt: "" },
  },
  {
    label: "Eventos",
    href: "/eventos",
    overview: "Próximos eventos",
    groups: [
      {
        links: [
          { label: "Próximos eventos", href: "/eventos", description: "Eventos especiales y clases" },
          { label: "Eventos recurrentes", href: "/eventos/recurrentes", description: "Grupos semanales y mensuales" },
          { label: "Calendario", href: "/eventos/calendario", description: "Vista mes por mes" },
        ],
      },
    ],
  },
  {
    label: "Comunidad",
    href: "/comunidad",
    overview: "Toda la comunidad",
    groups: [
      {
        links: [
          { label: "Recursos comunitarios", href: "/comunidad", description: "Cuidado para cada etapa" },
          { label: "Ministerios de apoyo", href: "/comunidad/apoyo", description: "Duelo, restauración, consejería" },
          { label: "Recursos de la iglesia", href: "/comunidad/recursos", description: "Bautismo, presentación, membresía" },
          { label: "Peticiones de oración", href: "/oracion", description: "Déjanos orar por ti" },
        ],
      },
    ],
  },
  {
    label: "Servir",
    href: "/servir",
    overview: "Todas las formas de servir",
    groups: [
      {
        links: [
          { label: "Encuentra dónde servir", href: "/servir", description: "Conoce los equipos" },
          { label: "Solicitud de ministerio", href: "/servir/solicitud", description: "Da el primer paso" },
        ],
      },
    ],
  },
  {
    label: "Misiones",
    href: "/misiones",
    overview: "Todas las misiones",
    groups: [
      {
        links: [
          { label: "Alcance local", href: "/misiones/alcance-local", description: "Nuestros vecinos y ciudad" },
          { label: "Ministerio de compasión", href: "/misiones/compasion", description: "Alimentos, visitas y cuidado" },
          { label: "Misiones internacionales", href: "/misiones/internacional", description: "Hermanos alrededor del mundo" },
        ],
      },
    ],
  },
];

export const footerNav: { heading: string; links: NavLink[] }[] = [
  {
    heading: "Visítanos",
    links: [
      { label: "Soy nuevo", href: "/soy-nuevo" },
      { label: "Horarios", href: "/soy-nuevo#service-times" },
      { label: "Nuestras creencias", href: "/nosotros/creencias" },
      { label: "Liderazgo", href: "/nosotros/liderazgo" },
      { label: "Contacto", href: "/contacto" },
    ],
  },
  {
    heading: "Ministerios",
    links: [
      { label: "Niños", href: "/ministerios/ninos" },
      { label: "Jóvenes", href: "/ministerios/preparatoria" },
      { label: "Mujeres", href: "/ministerios/mujeres" },
      { label: "Hombres", href: "/ministerios/hombres" },
      { label: "Inglés", href: "/ministerios/ingles" },
      { label: "Todos los ministerios", href: "/ministerios" },
    ],
  },
  {
    heading: "Involúcrate",
    links: [
      { label: "Biblioteca de enseñanzas", href: "/medios/ensenanzas" },
      { label: "En vivo", href: "/medios/en-vivo" },
      { label: "Eventos", href: "/eventos" },
      { label: "Servir", href: "/servir" },
      { label: "Misiones", href: "/misiones" },
      { label: "Peticiones de oración", href: "/oracion" },
      { label: "Ofrendar", href: "/ofrendar" },
    ],
  },
];
