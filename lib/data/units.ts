import type { BusinessUnit, BusinessUnitId } from "@/lib/types/iazr";

/**
 * The nine IA-ZR business units (U01–U09). Single source for the home grid,
 * the mega menu, the unit pages, the advisor, the quoter and the assistant.
 */
export const units: BusinessUnit[] = [
  {
    id: "ia-automatizacion",
    code: "U01",
    slug: "ia-automatizacion",
    commercialName: "IA & Intelligent Automation",
    name: { es: "Inteligencia Artificial y Automatización Inteligente", en: "Artificial Intelligence and Intelligent Automation" },
    objective: {
      es: "Incorporar inteligencia artificial aplicada en procesos comerciales, administrativos, operativos y de atención, con expectativas técnicas realistas y separando implementación, consumo de modelos y APIs, mantenimiento y acompañamiento.",
      en: "Bring applied artificial intelligence into sales, administrative, operational and service processes with realistic expectations, keeping implementation, model and API usage, maintenance and support apart.",
    },
    summary: {
      es: "Agentes en WhatsApp, asistentes con tus documentos (RAG), automatización y modelos predictivos aplicados a tu operación.",
      en: "WhatsApp agents, assistants grounded in your documents (RAG), automation and predictive models applied to your operation.",
    },
    pain: {
      title: { es: "Consultas sin respuesta y tareas repetitivas", en: "Unanswered enquiries and repetitive tasks" },
      body: {
        es: "Los clientes escriben fuera de horario y el equipo pierde horas copiando datos entre sistemas.",
        en: "Customers write after hours and the team loses hours copying data between systems.",
      },
    },
    icon: "bot",
    sectors: { es: ["Salud", "Comercio", "Servicios profesionales", "Educación"], en: ["Health", "Retail", "Professional services", "Education"] },
    scopeNote: {
      es: "El consumo de modelos y APIs (tokens, WhatsApp Business API) se factura aparte según el uso real del proveedor.",
      en: "Model and API usage (tokens, WhatsApp Business API) is billed separately at the provider's actual usage.",
    },
  },
  {
    id: "desarrollo-software",
    code: "U02",
    slug: "desarrollo-software",
    commercialName: "Software Engineering & Digital Platforms",
    name: { es: "Desarrollo de Software y Soluciones Digitales", en: "Software Development and Digital Solutions" },
    objective: {
      es: "Diseñar y construir ecosistemas digitales escalables con alcances delimitados, arquitecturas mantenibles y posibilidades claras de evolución modular.",
      en: "Design and build scalable digital ecosystems with clear scope, maintainable architectures and a clear path for modular growth.",
    },
    summary: {
      es: "Sitios, portales, tiendas, CRM, ERP y plataformas SaaS a medida, con APIs e integraciones.",
      en: "Websites, portals, online stores, CRMs, ERPs and custom SaaS platforms, with APIs and integrations.",
    },
    pain: {
      title: { es: "Herramientas que no se hablan entre sí", en: "Tools that do not talk to each other" },
      body: {
        es: "Excel, correo y aplicaciones sueltas: nadie tiene la información completa ni un sistema propio.",
        en: "Spreadsheets, email and loose apps: nobody has the full picture or a system of their own.",
      },
    },
    icon: "code",
    sectors: { es: ["Empresas", "Instituciones", "Comercio", "Salud"], en: ["Companies", "Institutions", "Retail", "Health"] },
  },
  {
    id: "analitica-datos-bi",
    code: "U03",
    slug: "analitica-datos-bi",
    commercialName: "Data Analytics & Business Intelligence",
    name: { es: "Analítica de Datos e Inteligencia de Negocios", en: "Data Analytics and Business Intelligence" },
    objective: {
      es: "Transformar datos dispersos en sistemas de información confiables, indicadores ejecutivos y modelos predictivos orientados a decisiones gerenciales.",
      en: "Turn scattered data into reliable information systems, executive indicators and predictive models for management decisions.",
    },
    summary: {
      es: "Power BI, Tableau y SQL: KPI, tableros ejecutivos, ETL, data warehouse y modelos predictivos.",
      en: "Power BI, Tableau and SQL: KPIs, executive dashboards, ETL, data warehousing and predictive models.",
    },
    pain: {
      title: { es: "Decisiones sin datos confiables", en: "Decisions without reliable data" },
      body: {
        es: "Los informes se arman a mano cada mes y nadie confía del todo en las cifras.",
        en: "Reports are assembled by hand every month and nobody fully trusts the figures.",
      },
    },
    icon: "chart",
    sectors: { es: ["Empresas", "Salud", "Sector público", "Comercio"], en: ["Companies", "Health", "Public sector", "Retail"] },
  },
  {
    id: "ciberseguridad",
    code: "U04",
    slug: "ciberseguridad",
    commercialName: "Cybersecurity & Information Security",
    name: { es: "Ciberseguridad y Seguridad de la Información", en: "Cybersecurity and Information Security" },
    objective: {
      es: "Elevar la resiliencia operativa y la protección de activos digitales tomando como referencia marcos como NIST Cybersecurity Framework e ISO/IEC 27001, con un alcance consultivo propio y aliados especializados cuando se requieren auditorías regulatorias o pruebas ofensivas certificadas.",
      en: "Raise operational resilience and the protection of digital assets using frameworks such as the NIST Cybersecurity Framework and ISO/IEC 27001 as reference, with our own advisory scope and specialised partners when regulatory audits or certified offensive testing are needed.",
    },
    summary: {
      es: "Diagnóstico, controles de acceso, respaldo y recuperación, políticas y concienciación del personal.",
      en: "Assessment, access controls, backup and recovery, policies and staff awareness.",
    },
    pain: {
      title: { es: "Riesgo de perder datos o accesos", en: "Risk of losing data or access" },
      body: {
        es: "Contraseñas compartidas, sin copias de seguridad probadas y sin plan ante un incidente.",
        en: "Shared passwords, no tested backups and no plan for an incident.",
      },
    },
    icon: "shield",
    sectors: { es: ["PYMEs", "Salud", "Sector público", "Educación"], en: ["SMEs", "Health", "Public sector", "Education"] },
    scopeNote: {
      es: "No emitimos certificaciones ISO ni realizamos pruebas de penetración certificadas: cuando se requieren, se articulan con aliados especializados.",
      en: "We do not issue ISO certifications or run certified penetration tests: when they are needed, we bring in specialised partners.",
    },
  },
  {
    id: "cloud-infraestructura-iot",
    code: "U05",
    slug: "cloud-infraestructura-iot",
    commercialName: "Cloud, Infrastructure & Connected Solutions",
    name: { es: "Infraestructura, Computación en la Nube e IoT", en: "Infrastructure, Cloud Computing and IoT" },
    objective: {
      es: "Garantizar despliegues confiables, arquitectura cloud eficiente y experiencias físico-digitales (IoT y ecosistema Smart NFC). Los componentes físicos varían según material, proveedor, cantidades y personalización.",
      en: "Deliver reliable deployments, efficient cloud architecture and physical-digital experiences (IoT and the Smart NFC ecosystem). Physical components vary with material, supplier, quantity and customisation.",
    },
    summary: {
      es: "AWS, Azure, Docker y CI/CD, migraciones y respaldos; tarjetas, pines y stands NFC con QR dinámico.",
      en: "AWS, Azure, Docker and CI/CD, migrations and backups; NFC cards, pins and stands with dynamic QR codes.",
    },
    pain: {
      title: { es: "Sistemas frágiles o difíciles de desplegar", en: "Fragile systems that are hard to deploy" },
      body: {
        es: "Servidores sin monitoreo, despliegues manuales y contacto físico con clientes que no deja rastro digital.",
        en: "Unmonitored servers, manual deployments and in-person contact with customers that leaves no digital trace.",
      },
    },
    icon: "cloud",
    sectors: { es: ["Empresas", "Comercio", "Eventos", "Profesionales"], en: ["Companies", "Retail", "Events", "Professionals"] },
    scopeNote: {
      es: "Hosting, dominios y dispositivos NFC (material, impresión y envío) son costos de terceros aparte del honorario técnico.",
      en: "Hosting, domains and NFC devices (material, printing and shipping) are third-party costs separate from the technical fee.",
    },
  },
  {
    id: "presencia-digital-crecimiento",
    code: "U06",
    slug: "presencia-digital-crecimiento",
    commercialName: "Digital Presence & Growth",
    name: { es: "Presencia Digital y Crecimiento", en: "Digital Presence and Growth" },
    objective: {
      es: "Posicionar activos digitales con SEO técnico, SEO local, analítica y optimización de conversiones (CRO), separando el desarrollo de la plataforma de los servicios continuos de posicionamiento y medición.",
      en: "Position digital assets with technical SEO, local SEO, analytics and conversion-rate optimisation (CRO), keeping platform development apart from ongoing ranking and measurement services.",
    },
    summary: {
      es: "SEO técnico y local, Google Business Profile, analítica web y optimización de conversiones.",
      en: "Technical and local SEO, Google Business Profile, web analytics and conversion optimisation.",
    },
    pain: {
      title: { es: "Una web que no atrae ni convierte", en: "A website that neither attracts nor converts" },
      body: {
        es: "Nadie encuentra el negocio en Google y las visitas se van sin escribir ni agendar.",
        en: "Nobody finds the business on Google and visitors leave without writing or booking.",
      },
    },
    icon: "growth",
    sectors: { es: ["Comercio", "Salud", "Profesionales", "Turismo"], en: ["Retail", "Health", "Professionals", "Tourism"] },
    scopeNote: {
      es: "El posicionamiento depende de los buscadores: no garantizamos posiciones específicas en Google.",
      en: "Rankings depend on the search engines: we do not guarantee specific positions on Google.",
    },
  },
  {
    id: "consultoria-empresarial",
    code: "U07",
    slug: "consultoria-empresarial",
    commercialName: "Business Consulting & Organizational Transformation",
    name: { es: "Consultoría Empresarial y Transformación Organizacional", en: "Business Consulting and Organisational Transformation" },
    objective: {
      es: "Resolver retos de eficiencia operativa, gobierno interno, talento y crecimiento con soluciones prácticas centradas en resultados de negocio y procesos medibles.",
      en: "Solve challenges in operational efficiency, internal governance, talent and growth with practical solutions focused on business results and measurable processes.",
    },
    summary: {
      es: "Diagnóstico empresarial, planeación estratégica, BPM, gestión del cambio y del talento humano.",
      en: "Business assessment, strategic planning, BPM, change management and human-talent management.",
    },
    pain: {
      title: { es: "La operación depende del dueño", en: "The business depends on its owner" },
      body: {
        es: "Procesos sin documentar, decisiones sin indicadores y un equipo que espera instrucciones.",
        en: "Undocumented processes, decisions without indicators and a team that waits for instructions.",
      },
    },
    icon: "briefcase",
    sectors: { es: ["PYMEs", "Empresas familiares", "Instituciones", "Organizaciones sociales"], en: ["SMEs", "Family businesses", "Institutions", "Non-profits"] },
  },
  {
    id: "formulacion-gestion-proyectos",
    code: "U08",
    slug: "formulacion-gestion-proyectos",
    commercialName: "Project Management, Public Investment & Innovation",
    name: { es: "Formulación, Dirección y Gestión de Proyectos", en: "Project Formulation, Direction and Management" },
    objective: {
      es: "Estructurar y dirigir proyectos de inversión pública, privada y de Ciencia, Tecnología e Innovación (CTeI), separando formulación, evaluación, ejecución, supervisión y seguimiento, con rigor metodológico y transparencia sobre las decisiones de aprobación, que son externas.",
      en: "Structure and direct public, private and Science, Technology and Innovation (STI) investment projects, separating formulation, evaluation, execution, supervision and monitoring, with methodological rigour and transparency about approval decisions, which are external.",
    },
    summary: {
      es: "MGA, marco lógico, proyectos CTeI, planes de desarrollo, dirección, Scrum y seguimiento.",
      en: "Colombia's MGA methodology, logical framework, STI projects, development plans, direction, Scrum and monitoring.",
    },
    pain: {
      title: { es: "Proyectos que no pasan la evaluación", en: "Projects that fail evaluation" },
      body: {
        es: "Ideas valiosas sin árbol de problemas, indicadores ni presupuesto que resistan una revisión técnica.",
        en: "Valuable ideas without a problem tree, indicators or a budget that can survive a technical review.",
      },
    },
    icon: "landmark",
    sectors: { es: ["Alcaldías", "Entidades públicas", "Universidades", "Organizaciones"], en: ["Municipalities", "Public entities", "Universities", "Organisations"] },
    scopeNote: {
      es: "La aprobación y la financiación dependen de las entidades evaluadoras: acompañamos la formulación, no garantizamos su viabilización.",
      en: "Approval and funding depend on the evaluating bodies: we support the formulation, we do not guarantee approval.",
    },
  },
  {
    id: "formacion-mentorias-academia",
    code: "U09",
    slug: "formacion-mentorias-academia",
    commercialName: "Technology Education & Professional Mentoring",
    name: { es: "Formación, Mentorías y Acompañamiento Académico", en: "Training, Mentoring and Academic Support" },
    objective: {
      es: "Potenciar capacidades técnicas y metodológicas de equipos, profesionales y estudiantes con un compromiso estricto con la autonomía e integridad académica: orientación metodológica, formación, revisión técnica, análisis de datos, prototipado guiado y preparación de sustentaciones.",
      en: "Build the technical and methodological skills of teams, professionals and students with a strict commitment to academic autonomy and integrity: methodological guidance, training, technical review, data analysis, guided prototyping and defence preparation.",
    },
    summary: {
      es: "Mentorías en programación, IA, datos y Power BI; talleres empresariales y acompañamiento de proyectos de grado.",
      en: "Mentoring in programming, AI, data and Power BI; corporate workshops and guidance for degree projects.",
    },
    pain: {
      title: { es: "Equipos que no adoptan la tecnología", en: "Teams that do not adopt the technology" },
      body: {
        es: "Se compran herramientas que nadie sabe usar y los proyectos académicos se estancan sin guía.",
        en: "Tools are bought that nobody knows how to use and academic projects stall without guidance.",
      },
    },
    icon: "graduation",
    sectors: { es: ["Equipos de empresa", "Estudiantes", "Profesionales", "Instituciones educativas"], en: ["Company teams", "Students", "Professionals", "Educational institutions"] },
    scopeNote: {
      es: "No elaboramos trabajos académicos por el estudiante: orientamos, revisamos y formamos para que el trabajo sea suyo.",
      en: "We never write academic work on a student's behalf: we guide, review and teach so the work stays theirs.",
    },
  },
];

export const unitById = (id: BusinessUnitId): BusinessUnit => {
  const unit = units.find((u) => u.id === id);
  if (!unit) throw new Error(`Unknown unit ${id}`);
  return unit;
};

export const isUnitId = (v: string): v is BusinessUnitId => units.some((u) => u.id === v);
