import type { BusinessUnitId, LocalizedList, LocalizedString, SectorId } from "@/lib/types/iazr";

/**
 * Bilingual content shared by the home and the inner pages: client paths,
 * method, sectors, FAQ, the IA-ZR Control product and the lab modules.
 */
const L = (es: string, en: string): LocalizedString => ({ es, en });
const LL = (es: string[], en: string[]): LocalizedList => ({ es, en });

export type ClientPath = {
  id: "pymes" | "empresas" | "publico" | "profesionales";
  title: LocalizedString;
  body: LocalizedString;
  unitIds: BusinessUnitId[];
  /** Representative service ids (unit/slug). */
  serviceIds: string[];
  packageId?: string;
};

export const clientPaths: ClientPath[] = [
  {
    id: "pymes",
    title: L("PYMEs y emprendedores", "SMEs and entrepreneurs"),
    body: L(
      "Atender más rápido, vender por WhatsApp, aparecer en Google y ordenar la operación sin un área de sistemas.",
      "Serve faster, sell on WhatsApp, show up on Google and organise operations without an IT department."
    ),
    unitIds: ["ia-automatizacion", "desarrollo-software", "presencia-digital-crecimiento"],
    serviceIds: ["ia-automatizacion/agentes-ia-whatsapp", "desarrollo-software/sitios-web-corporativos", "presencia-digital-crecimiento/seo-local"],
    packageId: "negocio-inteligente",
  },
  {
    id: "empresas",
    title: L("Medianas y grandes empresas", "Mid-size and large companies"),
    body: L(
      "Integrar sistemas, automatizar procesos, centralizar datos y gobernar la seguridad y la transformación digital.",
      "Integrate systems, automate processes, centralise data and govern security and digital transformation."
    ),
    unitIds: ["desarrollo-software", "analitica-datos-bi", "ciberseguridad", "consultoria-empresarial"],
    serviceIds: ["desarrollo-software/integraciones-sistemas", "analitica-datos-bi/tableros-ejecutivos", "ciberseguridad/diagnostico-inicial-seguridad"],
    packageId: "transformacion-360",
  },
  {
    id: "publico",
    title: L("Sector público y alcaldías", "Public sector and municipalities"),
    body: L(
      "Formular proyectos con MGA, acompañar planes de desarrollo, digitalizar trámites y medir con indicadores.",
      "Formulate MGA projects, support development plans, digitise procedures and measure with indicators."
    ),
    unitIds: ["formulacion-gestion-proyectos", "desarrollo-software", "analitica-datos-bi"],
    serviceIds: ["formulacion-gestion-proyectos/metodologia-mga", "formulacion-gestion-proyectos/proyectos-ctei", "desarrollo-software/portales-institucionales"],
  },
  {
    id: "profesionales",
    title: L("Profesionales y estudiantes", "Professionals and students"),
    body: L(
      "Presencia profesional, mentorías técnicas y orientación metodológica, respetando siempre la autoría académica.",
      "A professional presence, technical mentoring and methodological guidance, always respecting academic authorship."
    ),
    unitIds: ["formacion-mentorias-academia", "desarrollo-software", "presencia-digital-crecimiento"],
    serviceIds: ["formacion-mentorias-academia/acompanamiento-proyectos-grado", "formacion-mentorias-academia/mentoria-power-bi", "desarrollo-software/sitios-web-profesionales"],
  },
];

export const methodology = [
  {
    id: "diagnostico",
    title: L("Diagnóstico", "Diagnosis"),
    body: L("Entendemos el proceso, los datos, las personas y las restricciones antes de proponer.", "We understand the process, data, people and constraints before proposing anything."),
    deliverable: L("Informe de diagnóstico y prioridades", "Diagnosis report and priorities"),
  },
  {
    id: "diseno",
    title: L("Diseño de solución", "Solution design"),
    body: L("Definimos alcance, arquitectura, costos y cronograma, con exclusiones explícitas.", "We define scope, architecture, costs and schedule, with explicit exclusions."),
    deliverable: L("Propuesta técnica y económica", "Technical and financial proposal"),
  },
  {
    id: "desarrollo",
    title: L("Desarrollo e implementación", "Development and implementation"),
    body: L("Construimos por iteraciones con un entorno de pruebas visible para ti.", "We build in iterations with a test environment you can see."),
    deliverable: L("Entregas parciales funcionando", "Working partial deliveries"),
  },
  {
    id: "validacion",
    title: L("Validación", "Validation"),
    body: L("Probamos con usuarios reales, medimos y ajustamos antes de salir a producción.", "We test with real users, measure and adjust before going live."),
    deliverable: L("Acta de pruebas y salida a producción", "Test record and go-live"),
  },
  {
    id: "acompanamiento",
    title: L("Acompañamiento y mejora", "Support and improvement"),
    body: L("Capacitamos, documentamos y acompañamos la evolución con indicadores.", "We train, document and support the evolution with indicators."),
    deliverable: L("Manual, capacitación y plan de mejora", "Manual, training and improvement plan"),
  },
];

export const sectorsContent: Array<{ id: SectorId; body: LocalizedString; unitIds: BusinessUnitId[] }> = [
  { id: "salud", body: L("Portales institucionales, tableros de indicadores, agendamiento y protección de datos sensibles.", "Institutional portals, indicator dashboards, booking and protection of sensitive data."), unitIds: ["desarrollo-software", "analitica-datos-bi", "ciberseguridad", "ia-automatizacion"] },
  { id: "comercio", body: L("Catálogos, tiendas, WhatsApp comercial, NFC/QR en el punto de venta y SEO local.", "Catalogues, online stores, sales on WhatsApp, NFC/QR at the point of sale and local SEO."), unitIds: ["desarrollo-software", "cloud-infraestructura-iot", "presencia-digital-crecimiento", "ia-automatizacion"] },
  { id: "empresas", body: L("Integración de sistemas, automatización, BI, seguridad y transformación organizacional.", "System integration, automation, BI, security and organisational transformation."), unitIds: ["desarrollo-software", "analitica-datos-bi", "consultoria-empresarial", "ciberseguridad"] },
  { id: "publico", body: L("Formulación MGA, planes de desarrollo, proyectos CTeI, portales y analítica de gestión.", "MGA formulation, development plans, STI projects, portals and management analytics."), unitIds: ["formulacion-gestion-proyectos", "desarrollo-software", "analitica-datos-bi"] },
  { id: "educacion", body: L("Plataformas educativas, formación de equipos y acompañamiento académico con integridad.", "Learning platforms, team training and academic support with integrity."), unitIds: ["formacion-mentorias-academia", "desarrollo-software"] },
  { id: "cultura", body: L("Experiencias web inmersivas y comunidades digitales para proyectos culturales.", "Immersive web experiences and digital communities for cultural projects."), unitIds: ["desarrollo-software", "presencia-digital-crecimiento"] },
  { id: "profesionales", body: L("Sitios profesionales, posicionamiento y mentorías para crecer en el mercado.", "Professional websites, positioning and mentoring to grow in the market."), unitIds: ["desarrollo-software", "presencia-digital-crecimiento", "formacion-mentorias-academia"] },
];

export const faqs: Array<{ q: LocalizedString; a: LocalizedString }> = [
  {
    q: L("¿Los precios publicados son definitivos?", "Are the published prices final?"),
    a: L(
      "No. Son valores de referencia «desde». El valor final se confirma en una propuesta escrita tras el diagnóstico, según el alcance real.",
      "No. They are “from” reference values. The final value is confirmed in a written proposal after the diagnosis, based on the real scope."
    ),
  },
  {
    q: L("¿Qué costos no están incluidos?", "Which costs are not included?"),
    a: L(
      "Los de terceros: hosting, dominio, licencias, consumo de APIs y tokens de IA, WhatsApp Business API, pasarelas de pago, dispositivos NFC, impresión y envío. Te los informamos antes de empezar.",
      "Third-party costs: hosting, domain, licences, AI API and token usage, WhatsApp Business API, payment gateways, NFC devices, printing and shipping. We tell you about them before starting."
    ),
  },
  {
    q: L("¿Cuánto tarda un proyecto?", "How long does a project take?"),
    a: L(
      "Desde una o dos semanas para una landing o una automatización sencilla hasta varios meses por fases para plataformas a medida. Cada ficha indica un tiempo estimado.",
      "From one or two weeks for a landing page or a simple automation to several months in phases for custom platforms. Every service sheet shows an estimated time."
    ),
  },
  {
    q: L("¿El código y los datos son míos?", "Do I own the code and data?"),
    a: L(
      "Sí. El código se entrega en tu repositorio y las cuentas de servicios quedan a nombre de tu organización.",
      "Yes. The code is delivered to your repository and service accounts are set up under your organisation's name."
    ),
  },
  {
    q: L("¿Cómo protegen la información?", "How do you protect information?"),
    a: L(
      "Con permisos por rol, cifrado, copias de seguridad y proveedores que no usan tus datos para entrenar modelos. Las llaves y credenciales nunca se exponen en el navegador.",
      "With role-based permissions, encryption, backups and providers that do not use your data to train models. Keys and credentials are never exposed in the browser."
    ),
  },
  {
    q: L("¿La inteligencia artificial puede equivocarse?", "Can artificial intelligence make mistakes?"),
    a: L(
      "Sí. Por eso limitamos sus respuestas a tus fuentes, definimos cuándo deriva a una persona y revisamos su desempeño con indicadores.",
      "Yes. That is why we limit its answers to your sources, define when it hands off to a person and review its performance with indicators."
    ),
  },
  {
    q: L("¿Trabajan con clientes fuera de Colombia?", "Do you work with clients outside Colombia?"),
    a: L(
      "Sí. Trabajamos de forma remota con clientes en Estados Unidos y Latinoamérica, en la franja GMT-5. Los precios pueden verse en COP o USD.",
      "Yes. We work remotely with clients in the US and Latin America, in the GMT-5 time zone. Prices can be shown in COP or USD."
    ),
  },
  {
    q: L("¿Cómo son los pagos?", "How do payments work?"),
    a: L(
      "En proyectos, normalmente 50 % al aprobar y 50 % contra entrega, o por hitos. Horas y mentorías se pagan por anticipado y los planes mensuales, mes anticipado.",
      "For projects, usually 50% on approval and 50% on delivery, or by milestones. Hours and mentoring are paid in advance and monthly plans a month in advance."
    ),
  },
  {
    q: L("¿Hacen trabajos académicos por el estudiante?", "Do you write academic work for students?"),
    a: L(
      "No. Orientamos la metodología, revisamos y preparamos la sustentación; el trabajo y la autoría son del estudiante.",
      "No. We guide the methodology, review and prepare the defence; the work and authorship belong to the student."
    ),
  },
  {
    q: L("¿Garantizan resultados en Google o la aprobación de proyectos?", "Do you guarantee Google rankings or project approval?"),
    a: L(
      "No. El posicionamiento depende de los buscadores y la aprobación de proyectos de las entidades evaluadoras. Garantizamos rigor técnico y transparencia.",
      "No. Rankings depend on the search engines and project approval on the evaluating bodies. We guarantee technical rigour and transparency."
    ),
  },
  {
    q: L("¿Con quién hablo durante el proyecto?", "Who do I talk to during the project?"),
    a: L(
      "Con el fundador, que dirige cada proyecto; cuando el alcance lo requiere, articulamos aliados especializados bajo su coordinación.",
      "With the founder, who leads every project; when the scope requires it, we bring in specialised partners under his coordination."
    ),
  },
];

export const controlProduct = {
  modules: [
    { id: "agente", title: L("Agente de IA en WhatsApp", "WhatsApp AI agent"), body: L("Responde, califica y agenda las 24 horas.", "Answers, qualifies and books around the clock.") },
    { id: "agenda", title: L("Agenda y recordatorios", "Booking and reminders"), body: L("Citas en tu calendario y recordatorio automático.", "Appointments in your calendar and automatic reminders.") },
    { id: "crm", title: L("CRM y captación de prospectos", "CRM and lead capture"), body: L("Cada contacto queda registrado con su historial.", "Every contact is recorded with its history.") },
    { id: "automatizacion", title: L("Automatización comercial", "Sales automation"), body: L("Seguimientos y tareas que se ejecutan solos con n8n.", "Follow-ups and tasks that run themselves with n8n.") },
    { id: "nfc", title: L("Tarjetas y stands NFC, QR dinámicos", "NFC cards and stands, dynamic QR"), body: L("El punto de venta conectado al sistema.", "The point of sale connected to the system.") },
    { id: "resenas", title: L("Reseñas e integraciones", "Reviews and integrations"), body: L("Enlace de reseñas en Google e integración con tus herramientas.", "A Google review link and integration with your tools.") },
  ],
  plans: [
    {
      id: "esencial",
      name: "Control Esencial",
      for: L("Para empezar a automatizar la atención.", "To start automating customer service."),
      initialTariff: "chatbot-basico",
      recurringPlan: "soporte-automatizaciones",
      includes: LL(["Chatbot en web o WhatsApp", "Agenda y recordatorios", "Mini-CRM"], ["Chatbot on the web or WhatsApp", "Booking and reminders", "Mini-CRM"]),
    },
    {
      id: "pro",
      name: "Control Pro",
      for: L("Para vender y atender con un agente de IA.", "To sell and serve with an AI agent."),
      initialTariff: "agente-whatsapp",
      recurringPlan: "administracion-agentes",
      includes: LL(["Agente de IA en WhatsApp", "Agenda, recordatorios y CRM", "Captación y seguimiento de prospectos", "Enlace de reseñas"], ["WhatsApp AI agent", "Booking, reminders and CRM", "Lead capture and follow-up", "Review link"]),
    },
    {
      id: "negocio",
      name: "Control Negocio Inteligente",
      for: L("Plataforma, agente, automatización y punto de venta conectados.", "Platform, agent, automation and point of sale connected."),
      initialPackage: "negocio-inteligente",
      recurringPlan: "administracion-agentes",
      includes: LL(["Todo lo de Pro", "Plataforma digital", "Automatización del flujo de leads", "Kit NFC/QR"], ["Everything in Pro", "A digital platform", "Lead-flow automation", "An NFC/QR kit"]),
    },
  ],
  requirements: LL(
    [
      "Número de WhatsApp Business verificado por Meta (o a través de un proveedor autorizado)",
      "Cuenta de Google para calendario y perfil de empresa",
      "Contenidos base: servicios, precios, horarios y preguntas frecuentes",
      "Una persona responsable para recibir las conversaciones derivadas",
      "Dominio y hosting (si se incluye plataforma web)",
    ],
    [
      "A WhatsApp Business number verified by Meta (or through an authorised provider)",
      "A Google account for the calendar and business profile",
      "Base content: services, prices, hours and FAQs",
      "A person responsible for conversations handed off by the agent",
      "Domain and hosting (if a web platform is included)",
    ]
  ),
  thirdParty: LL(
    ["Tarifas de conversación de WhatsApp Business API", "Consumo de tokens del modelo de IA", "Hosting y base de datos", "Dispositivos NFC (material, impresión y envío)"],
    ["WhatsApp Business API conversation fees", "AI model token usage", "Hosting and database", "NFC devices (material, printing and shipping)"]
  ),
  portal: {
    status: L("Desarrollo conceptual", "Concept"),
    body: L(
      "Hoy el sitio no tiene un backend con cuentas de clientes, por eso no mostramos vistas de portal con datos simulados. Esta es la arquitectura propuesta:",
      "Today the site has no backend with client accounts, so we do not show portal views with simulated data. This is the proposed architecture:"
    ),
    points: LL(
      [
        "Autenticación sin contraseñas con passkeys (WebAuthn) y enlace mágico de respaldo",
        "Base de datos PostgreSQL con Row Level Security: cada organización solo ve sus datos",
        "Roles: administrador, operador y cliente, con registro de auditoría",
        "Módulos: solicitudes, avances del proyecto, documentos, facturas y tableros embebidos",
        "Cifrado en reposo y en tránsito, copias de seguridad y monitoreo",
        "Hoja de ruta: 1) autenticación y organizaciones, 2) solicitudes y documentos, 3) tableros e integraciones",
      ],
      [
        "Passwordless authentication with passkeys (WebAuthn) and a magic link as backup",
        "A PostgreSQL database with Row Level Security: each organisation sees only its own data",
        "Roles: admin, operator and client, with an audit log",
        "Modules: requests, project progress, documents, invoices and embedded dashboards",
        "Encryption at rest and in transit, backups and monitoring",
        "Roadmap: 1) authentication and organisations, 2) requests and documents, 3) dashboards and integrations",
      ]
    ),
  },
};

export type LabModuleStatus = "demo" | "simulation" | "concept" | "product" | "case";

export const labModules: Array<{ id: string; title: LocalizedString; body: LocalizedString; status: LabModuleStatus }> = [
  { id: "asesor", title: L("Asesor inteligente de soluciones", "Solution advisor"), body: L("Responde seis preguntas y recibe las unidades y servicios recomendados, con el porqué.", "Answer six questions and get the recommended units and services, with the reasons."), status: "demo" },
  { id: "cotizador", title: L("Cotizador por categoría", "Quote builder by category"), body: L("Un rango orientativo en COP o USD a partir del tarifario, exportable a PDF.", "An orientative range in COP or USD from the price list, exportable to PDF."), status: "demo" },
  { id: "seguridad", title: L("Verificador de postura de seguridad", "Security posture checker"), body: L("Revisa las cabeceras HTTP públicas de un sitio y entrega un puntaje 0-100.", "Checks a site's public HTTP headers and gives a 0-100 score."), status: "demo" },
  { id: "nfc", title: L("Visor 3D de tarjeta Smart NFC", "Smart NFC card 3D viewer"), body: L("Gira la tarjeta, elige el acabado y previsualiza tu nombre y empresa.", "Turn the card, choose a finish and preview your name and company."), status: "product" },
  { id: "roi", title: L("Simulador de ROI", "ROI simulator"), body: L("Mueve tus cifras y mira el retorno estimado de automatizar.", "Move your figures and see the estimated return on automating."), status: "simulation" },
  { id: "arquitectura", title: L("Simulador de arquitectura", "Architecture simulator"), body: L("Una transacción de ejemplo recorre canal, IA, orquestación y reportes en el servidor.", "A sample transaction travels through channel, AI, orchestration and reports on the server."), status: "demo" },
  { id: "flujo", title: L("Flujo CRM de IA-ZR Control", "IA-ZR Control CRM flow"), body: L("Un cliente de principio a fin, paso a paso.", "One customer end to end, step by step."), status: "simulation" },
  { id: "bi", title: L("Tablero ejecutivo BI", "Executive BI dashboard"), body: L("Un tablero con datos de ejemplo para explorar indicadores.", "A dashboard with sample data to explore indicators."), status: "simulation" },
  { id: "escaner", title: L("Escáner de visión con cámara", "Camera vision scanner"), body: L("Analiza la imagen de tu cámara en el navegador; nada se envía.", "Analyses your camera image in the browser; nothing is sent."), status: "demo" },
  { id: "portal", title: L("Acceso biométrico (passkey)", "Biometric sign-in (passkey)"), body: L("Una ceremonia WebAuthn real en tu dispositivo, como demostración local.", "A real WebAuthn ceremony on your device, as a local demo."), status: "demo" },
  { id: "evaluaciones", title: L("Evaluaciones empresariales", "Business assessments"), body: L("Madurez digital, preparación para IA, seguridad básica y analítica de datos.", "Digital maturity, AI readiness, basic security and data analytics."), status: "demo" },
];

/** The three ways to hire IA-ZR (models A, B and C). */
export const commercialModels: Array<{ id: "A" | "B" | "C"; title: LocalizedString; body: LocalizedString; charge: LocalizedString; href: string }> = [
  {
    id: "A",
    title: L("Producto IA-ZR Control", "The IA-ZR Control product"),
    body: L(
      "Un sistema listo para atender, agendar y vender: implementación inicial y un plan mensual de administración.",
      "A ready system to serve, book and sell: an initial implementation and a monthly administration plan."
    ),
    charge: L("Implementación + plan mensual", "Implementation + monthly plan"),
    href: "/soluciones/iazr-control",
  },
  {
    id: "B",
    title: L("Proyectos a la medida", "Custom projects"),
    body: L(
      "Software, datos, seguridad, consultoría o formulación de proyectos con alcance, entregables y cronograma por escrito.",
      "Software, data, security, consulting or project formulation with written scope, deliverables and schedule."
    ),
    charge: L("Por proyecto, por hora o por unidad", "Per project, per hour or per unit"),
    href: "/servicios",
  },
  {
    id: "C",
    title: L("Planes recurrentes", "Recurring plans"),
    body: L(
      "Mantenimiento web, soporte de automatizaciones, administración de agentes, SEO y analítica, y acompañamiento tecnológico.",
      "Website maintenance, automation support, agent administration, SEO and analytics, and technology advisory."
    ),
    charge: L("Por mes, mes anticipado", "Monthly, paid in advance"),
    href: "/tarifario#planes",
  },
];

/** What the firm brings to a project. */
export const capabilities: Array<{ title: LocalizedString; body: LocalizedString; unitIds: BusinessUnitId[] }> = [
  { title: L("Estrategia y gestión", "Strategy and management"), body: L("Consultoría, procesos, indicadores y formulación de proyectos públicos y privados.", "Consulting, processes, indicators and formulation of public and private projects."), unitIds: ["consultoria-empresarial", "formulacion-gestion-proyectos"] },
  { title: L("Ingeniería de software y nube", "Software and cloud engineering"), body: L("Plataformas, integraciones, infraestructura y despliegue con prácticas de producción.", "Platforms, integrations, infrastructure and deployment with production practices."), unitIds: ["desarrollo-software", "cloud-infraestructura-iot"] },
  { title: L("Inteligencia artificial y automatización", "Artificial intelligence and automation"), body: L("Agentes, asistentes, clasificación de documentos y flujos que se ejecutan solos.", "Agents, assistants, document classification and workflows that run themselves."), unitIds: ["ia-automatizacion"] },
  { title: L("Datos, analítica y seguridad", "Data, analytics and security"), body: L("Tableros, modelos de datos y controles de seguridad proporcionales al riesgo.", "Dashboards, data models and security controls proportional to the risk."), unitIds: ["analitica-datos-bi", "ciberseguridad"] },
  { title: L("Formación y presencia", "Training and presence"), body: L("Capacitación de equipos, mentorías y crecimiento digital medible.", "Team training, mentoring and measurable digital growth."), unitIds: ["formacion-mentorias-academia", "presencia-digital-crecimiento"] },
];

/** How a project is run, whatever its size. */
export const workPrinciples: Array<{ title: LocalizedString; body: LocalizedString }> = [
  { title: L("Alcance por escrito", "Written scope"), body: L("Cada propuesta lista lo que incluye, lo que no incluye y los costos de terceros.", "Every proposal lists what is included, what is not and the third-party costs.") },
  { title: L("Avance visible", "Visible progress"), body: L("Entregas parciales en un entorno de pruebas que puedes revisar.", "Partial deliveries in a test environment you can review.") },
  { title: L("Cambios con impacto claro", "Changes with a clear impact"), body: L("Si el alcance cambia, se acuerda por escrito su efecto en tiempo y costo.", "If the scope changes, its effect on time and cost is agreed in writing.") },
  { title: L("Tuyo al final", "Yours at the end"), body: L("Código, datos y cuentas a nombre de tu organización, con manual y capacitación.", "Code, data and accounts in your organisation's name, with a manual and training.") },
];

/** Partners: described by specialty, never by name, until the owner confirms them. */
export const allies = L(
  "Cuando el alcance lo requiere, IA-ZR articula aliados especializados (diseño gráfico, asesoría legal, fabricación de dispositivos NFC e infraestructura) bajo la coordinación del fundador. Cada aliado se informa en la propuesta.",
  "When the scope requires it, IA-ZR brings in specialised partners (graphic design, legal advice, NFC device manufacturing and infrastructure) under the founder's coordination. Every partner is named in the proposal."
);

/** The home matrix: a short name, one line (at most 14 words) and three key services per unit. */
export const unitHighlights: Record<BusinessUnitId, { short: LocalizedString; line: LocalizedString; featured: [string, string, string] }> = {
  "ia-automatizacion": {
    short: L("IA y automatización", "AI and automation"),
    line: L("Agentes de WhatsApp, RAG documental y flujos autónomos conectados a tu operación.", "WhatsApp agents, document RAG and autonomous workflows wired into your operation."),
    featured: ["ia-automatizacion/agentes-ia-whatsapp", "ia-automatizacion/sistemas-rag", "ia-automatizacion/automatizacion-procesos-ia"],
  },
  "desarrollo-software": {
    short: L("Software a la medida", "Custom software"),
    line: L("Sitios, plataformas, CRM e integraciones construidos para crecer con tu negocio.", "Websites, platforms, CRM and integrations built to grow with your business."),
    featured: ["desarrollo-software/sitios-web-corporativos", "desarrollo-software/crm-personalizado", "desarrollo-software/integraciones-sistemas"],
  },
  "analitica-datos-bi": {
    short: L("Datos y BI", "Data and BI"),
    line: L("Tableros Power BI, modelos de datos y ETL para decidir con evidencia.", "Power BI dashboards, data models and ETL to decide with evidence."),
    featured: ["analitica-datos-bi/power-bi", "analitica-datos-bi/tableros-ejecutivos", "analitica-datos-bi/procesos-etl-elt"],
  },
  ciberseguridad: {
    short: L("Ciberseguridad", "Cybersecurity"),
    line: L("Diagnóstico, controles, copias de seguridad y cultura para proteger tu información.", "Diagnosis, controls, backups and culture to protect your information."),
    featured: ["ciberseguridad/diagnostico-inicial-seguridad", "ciberseguridad/estrategia-copias-seguridad", "ciberseguridad/concienciacion-personal"],
  },
  "cloud-infraestructura-iot": {
    short: L("Nube, infraestructura e IoT", "Cloud, infrastructure and IoT"),
    line: L("Despliegues en la nube, CI/CD, respaldos y soluciones NFC conectadas.", "Cloud deployments, CI/CD, backups and connected NFC solutions."),
    featured: ["cloud-infraestructura-iot/despliegue-aplicaciones", "cloud-infraestructura-iot/soluciones-nfc", "cloud-infraestructura-iot/migraciones"],
  },
  "presencia-digital-crecimiento": {
    short: L("Presencia digital", "Digital presence"),
    line: L("SEO, analítica y conversión para que te encuentren y te elijan.", "SEO, analytics and conversion so people find you and choose you."),
    featured: ["presencia-digital-crecimiento/seo-local", "presencia-digital-crecimiento/optimizacion-conversiones", "presencia-digital-crecimiento/google-business-profile"],
  },
  "consultoria-empresarial": {
    short: L("Consultoría empresarial", "Business consulting"),
    line: L("Procesos, estrategia e indicadores para transformar la organización con método.", "Processes, strategy and indicators to transform the organisation with method."),
    featured: ["consultoria-empresarial/diagnostico-empresarial", "consultoria-empresarial/gestion-por-procesos", "consultoria-empresarial/transformacion-digital"],
  },
  "formulacion-gestion-proyectos": {
    short: L("Formulación de proyectos", "Project formulation"),
    line: L("MGA, marco lógico, proyectos CTeI y dirección con seguimiento verificable.", "MGA, logical framework, STI projects and management with verifiable tracking."),
    featured: ["formulacion-gestion-proyectos/metodologia-mga", "formulacion-gestion-proyectos/proyectos-ctei", "formulacion-gestion-proyectos/direccion-proyectos"],
  },
  "formacion-mentorias-academia": {
    short: L("Formación y mentorías", "Training and mentoring"),
    line: L("Talleres, mentorías y acompañamiento académico que dejan capacidad instalada.", "Workshops, mentoring and academic support that leave lasting capability."),
    featured: ["formacion-mentorias-academia/talleres-especializados", "formacion-mentorias-academia/capacitacion-empresarial", "formacion-mentorias-academia/mentoria-power-bi"],
  },
};
