import type { BusinessUnitId, LocalizedList, LocalizedString, ProjectShowcaseItem, ProjectStatus, SectorId } from "@/lib/types/iazr";
import { featuredProjects } from "@/lib/data/projects";

/**
 * The project showcase: the nine real deployments (classified by business
 * unit, status taken from their live URL) and reference cases that show each
 * unit's skills. Reference cases are labelled "Caso demostrativo" or
 * "Prototipo funcional": no invented clients, figures or results.
 */

const L = (es: string, en: string): LocalizedString => ({ es, en });
const LL = (es: string[], en: string[]): LocalizedList => ({ es, en });

export const SECTORS: Record<SectorId, LocalizedString> = {
  salud: L("Salud", "Health"),
  comercio: L("Comercio", "Retail"),
  empresas: L("Empresas", "Companies"),
  publico: L("Sector público", "Public sector"),
  educacion: L("Educación", "Education"),
  cultura: L("Cultura y comunidad", "Culture and community"),
  profesionales: L("Profesionales", "Professionals"),
};

type RealMeta = {
  unitIds: BusinessUnitId[];
  sectorId: SectorId;
  primarySkill: LocalizedString;
  need: LocalizedString;
  problem: LocalizedString;
  features: LocalizedList;
};

/** Classification of the real deployments (descriptions stay those in lib/data/projects.ts). */
const REAL: Record<string, RealMeta> = {
  zolaris: {
    unitIds: ["ia-automatizacion", "desarrollo-software"],
    sectorId: "empresas",
    primarySkill: L("Agente de IA, CRM a medida y automatización n8n", "AI agent, custom CRM and n8n automation"),
    need: L("Atender ventas por WhatsApp sin demoras y centralizar la operación comercial y de RRHH.", "Handle WhatsApp sales without delays and centralise commercial and HR operations."),
    problem: L("Consultas sin respuesta fuera de horario e información repartida en herramientas sueltas.", "Unanswered enquiries after hours and information spread across loose tools."),
    features: LL(["Asistente de IA en WhatsApp 24/7", "CRM y RRHH a medida", "Portal corporativo integrado con n8n"], ["24/7 WhatsApp AI assistant", "Custom CRM and HR", "Corporate site wired into n8n"]),
  },
  "la-campana": {
    unitIds: ["desarrollo-software", "presencia-digital-crecimiento", "cloud-infraestructura-iot"],
    sectorId: "comercio",
    primarySkill: L("Web B2B, SEO local y NFC/QR", "B2B website, local SEO and NFC/QR"),
    need: L("Una presencia web que genere contactos B2B y se conecte con el punto de venta.", "A web presence that generates B2B contacts and connects to the point of sale."),
    problem: L("Clientes que no encontraban el negocio en línea ni un canal rápido de contacto.", "Customers who could not find the business online or a quick way to get in touch."),
    features: LL(["Identidad de marca y estructura de conversión", "Posicionamiento SEO local", "Tarjetas y stands NFC y QR"], ["Brand identity and conversion structure", "Local SEO", "NFC and QR cards and stands"]),
  },
  "emssanar-eps": {
    unitIds: ["desarrollo-software"],
    sectorId: "salud",
    primarySkill: L("Portal institucional accesible", "Accessible institutional portal"),
    need: L("Informar a afiliados sobre servicios y canales de atención en un portal claro.", "Inform members about services and support channels in a clear portal."),
    problem: L("Información de servicios dispersa y difícil de consultar para los afiliados.", "Service information that was scattered and hard for members to find."),
    features: LL(["Información de afiliados y servicios", "Canales de atención", "Arquitectura accesible y escalable"], ["Member and service information", "Support channels", "Accessible, scalable architecture"]),
  },
  "paisajes-sonoros": {
    unitIds: ["desarrollo-software"],
    sectorId: "cultura",
    primarySkill: L("Experiencia web inmersiva", "Immersive web experience"),
    need: L("Presentar un proyecto cultural de paisajes sonoros con una experiencia memorable.", "Present a cultural soundscape project with a memorable experience."),
    problem: L("El contenido sonoro necesitaba un soporte web a la altura de su propuesta artística.", "The sound content needed a web home that matched its artistic proposal."),
    features: LL(["Audio inmersivo", "Curaduría editorial", "Diseño visual cinematográfico"], ["Immersive audio", "Editorial curation", "Cinematic visual design"]),
  },
  "dozurcol-pasto": {
    unitIds: ["desarrollo-software", "presencia-digital-crecimiento", "cloud-infraestructura-iot"],
    sectorId: "comercio",
    primarySkill: L("Catálogo B2B, SEO local y NFC/QR", "B2B catalogue, local SEO and NFC/QR"),
    need: L("Mostrar el catálogo B2B de la sede Pasto y facilitar el contacto comercial.", "Show the Pasto branch's B2B catalogue and make sales contact easy."),
    problem: L("Sin canal digital propio para el catálogo ni para el contacto rápido.", "No digital channel of its own for the catalogue or quick contact."),
    features: LL(["Catálogo B2B", "Posicionamiento SEO local", "Contacto rápido con NFC y QR"], ["B2B catalogue", "Local SEO", "Quick contact through NFC and QR"]),
  },
  "portafolio-sandra": {
    unitIds: ["desarrollo-software", "presencia-digital-crecimiento"],
    sectorId: "profesionales",
    primarySkill: L("Sitio profesional y posicionamiento", "Professional site and positioning"),
    need: L("Posicionar una consultoría personal de Seguridad y Salud en el Trabajo.", "Position a personal occupational health and safety consultancy."),
    problem: L("Trayectoria y servicios sin una vitrina profesional en línea.", "A track record and services without a professional online showcase."),
    features: LL(["Hoja de vida interactiva", "Servicios y casos de éxito", "Optimización de rendimiento (Web Vitals)"], ["Interactive résumé", "Services and case studies", "Performance optimisation (Web Vitals)"]),
  },
  "panini-2026": {
    unitIds: ["desarrollo-software"],
    sectorId: "cultura",
    primarySkill: L("Aplicación web con estado y comunidad", "Web app with state and community"),
    need: L("Gestionar colecciones e intercambio de cromos del álbum Panini 2026.", "Manage collections and sticker trading for the Panini 2026 album."),
    problem: L("Coleccionistas sin una herramienta ágil para listas e intercambios.", "Collectors without a quick tool for lists and trades."),
    features: LL(["Intercambio de cromos", "Listas de colección", "Comunidad e interacción fluida"], ["Sticker trading", "Collection lists", "Community and fluid interaction"]),
  },
  "metodo-sonora": {
    unitIds: ["desarrollo-software"],
    sectorId: "educacion",
    primarySkill: L("Plataforma educativa", "Learning platform"),
    need: L("Ofrecer los contenidos de formación musical del Método Sonora en línea.", "Offer Método Sonora's music training content online."),
    problem: L("Contenidos formativos sin una plataforma propia para estudiantes.", "Training content without a platform of its own for students."),
    features: LL(["Contenidos de formación musical", "Progreso del estudiante", "Diseño editorial de alto impacto"], ["Music training content", "Student progress", "High-impact editorial design"]),
  },
  "sst-medsys": {
    unitIds: ["desarrollo-software", "analitica-datos-bi"],
    sectorId: "salud",
    primarySkill: L("Dashboard de indicadores de SST", "OHS indicator dashboard"),
    need: L("Gestionar indicadores y reportes de Seguridad y Salud en el Trabajo.", "Manage occupational health and safety indicators and reports."),
    problem: L("Indicadores y reportes clínicos gestionados a mano.", "Indicators and clinical reports handled by hand."),
    features: LL(["Métricas de SST", "Reportes clínicos", "Control de indicadores en interfaz de datos"], ["OHS metrics", "Clinical reports", "Indicator tracking in a data interface"]),
  },
};

function realItems(): ProjectShowcaseItem[] {
  return featuredProjects.map((p) => {
    const meta = REAL[p.id];
    if (!meta) throw new Error(`Unclassified project ${p.id}`);
    const results: LocalizedString = p.results
      ? L(p.results.es.join(" "), p.results.en.join(" "))
      : L("En producción y accesible públicamente en su dominio.", "In production and publicly available on its domain.");
    return {
      id: p.id,
      slug: p.id,
      name: L(p.name, p.name),
      unitIds: meta.unitIds,
      primarySkill: meta.primarySkill,
      sector: SECTORS[meta.sectorId],
      sectorId: meta.sectorId,
      isRealClientProject: true,
      status: "En producción" as ProjectStatus,
      need: meta.need,
      problem: meta.problem,
      solution: p.description,
      scope: p.role,
      technologies: p.stack,
      features: meta.features,
      deliverables: LL(["Sitio o plataforma en producción", "Código y despliegue gestionados"], ["Site or platform in production", "Managed code and deployment"]),
      resultsSummary: results,
      coverImage: p.image,
      coverAlt: L(`Captura de ${p.name}`, `Screenshot of ${p.name}`),
      liveUrl: p.href,
      year: p.year,
    };
  });
}

type DemoSeed = {
  id: string;
  unitIds: BusinessUnitId[];
  sectorId: SectorId;
  status: Extract<ProjectStatus, "Caso demostrativo" | "Prototipo funcional">;
  name: LocalizedString;
  primarySkill: LocalizedString;
  need: LocalizedString;
  problem: LocalizedString;
  solution: LocalizedString;
  technologies: string[];
  features: LocalizedList;
  deliverables: LocalizedList;
  expected: LocalizedString;
  liveUrl?: string;
};

const DEMOS: DemoSeed[] = [
  {
    id: "asistente-rag-clinica",
    unitIds: ["ia-automatizacion"],
    sectorId: "salud",
    status: "Caso demostrativo",
    name: L("Asistente RAG sobre protocolos clínicos", "RAG assistant over clinical protocols"),
    primarySkill: L("Sistemas RAG", "RAG systems"),
    need: L("Que el personal consulte protocolos y guías internas en segundos.", "Let staff look up internal protocols and guides in seconds."),
    problem: L("Documentos extensos en PDF que nadie encuentra a tiempo.", "Long PDF documents nobody finds in time."),
    solution: L("Indexación de documentos con embeddings, recuperación por similitud y respuestas con la fuente citada, con permisos por rol.", "Document indexing with embeddings, similarity retrieval and answers that cite their source, with role-based permissions."),
    technologies: ["Next.js", "Supabase pgvector", "LLM API", "n8n"],
    features: LL(["Respuestas con cita de la fuente", "Permisos por rol", "Registro de preguntas sin respuesta"], ["Answers that cite the source", "Role-based permissions", "A log of unanswered questions"]),
    deliverables: LL(["Asistente web interno", "Pipeline de indexación", "Panel de uso"], ["Internal web assistant", "Indexing pipeline", "Usage panel"]),
    expected: L("Impacto esperado: menos tiempo buscando información y respuestas consistentes con los protocolos vigentes.", "Expected impact: less time searching and answers consistent with current protocols."),
  },
  {
    id: "clasificador-pqrs-nlp",
    unitIds: ["ia-automatizacion"],
    sectorId: "publico",
    status: "Caso demostrativo",
    name: L("Clasificador de PQRS con procesamiento de lenguaje natural", "Complaint and request classifier with NLP"),
    primarySkill: L("Procesamiento de lenguaje natural", "Natural language processing"),
    need: L("Enrutar peticiones, quejas y reclamos a la dependencia correcta.", "Route petitions, complaints and claims to the right department."),
    problem: L("Clasificación manual lenta que retrasa los tiempos de respuesta.", "Slow manual classification that delays response times."),
    solution: L("Modelo de clasificación de texto con revisión humana, integrado al flujo de radicación mediante n8n.", "A text classification model with human review, integrated into the filing flow through n8n."),
    technologies: ["Python", "scikit-learn", "n8n", "PostgreSQL"],
    features: LL(["Clasificación por dependencia y prioridad", "Revisión humana de casos dudosos", "Tablero de tiempos"], ["Classification by department and priority", "Human review of uncertain cases", "A response-time dashboard"]),
    deliverables: LL(["Modelo entrenado y documentado", "Flujo de enrutamiento", "Tablero de seguimiento"], ["Trained, documented model", "Routing flow", "Follow-up dashboard"]),
    expected: L("Impacto esperado: radicación más rápida y trazabilidad de cada solicitud.", "Expected impact: faster filing and traceability for every request."),
  },
  {
    id: "tablero-ventas-powerbi",
    unitIds: ["analitica-datos-bi"],
    sectorId: "comercio",
    status: "Caso demostrativo",
    name: L("Tablero ejecutivo de ventas y cartera en Power BI", "Executive sales and receivables dashboard in Power BI"),
    primarySkill: L("Tableros ejecutivos", "Executive dashboards"),
    need: L("Una vista diaria de ventas, márgenes y cartera para la gerencia.", "A daily view of sales, margins and receivables for management."),
    problem: L("Informes mensuales armados a mano en Excel.", "Monthly reports assembled by hand in Excel."),
    solution: L("Modelo estrella con medidas DAX, actualización programada y segmentación por sede y vendedor.", "A star schema with DAX measures, scheduled refresh and slicing by branch and salesperson."),
    technologies: ["Power BI", "DAX", "SQL Server", "Excel"],
    features: LL(["KPI con meta y semáforo", "Análisis por sede y vendedor", "Cartera por edades"], ["KPIs with targets and status colours", "Analysis by branch and salesperson", "Receivables by age"]),
    deliverables: LL(["Tablero publicado", "Ficha de indicadores", "Capacitación de lectura"], ["Published dashboard", "Indicator sheet", "Training on reading it"]),
    expected: L("Impacto esperado: decisiones con cifras actualizadas y menos horas en informes.", "Expected impact: decisions on current figures and fewer hours on reports."),
  },
  {
    id: "etl-data-warehouse-retail",
    unitIds: ["analitica-datos-bi"],
    sectorId: "comercio",
    status: "Caso demostrativo",
    name: L("ETL y data warehouse para una cadena de tiendas", "ETL and data warehouse for a store chain"),
    primarySkill: L("ETL y data warehouse", "ETL and data warehouse"),
    need: L("Unificar ventas e inventario de varias tiendas en una sola fuente.", "Unify sales and inventory from several stores into one source."),
    problem: L("Cada tienda reporta en un formato distinto y las cifras no cuadran.", "Each store reports in a different format and the numbers do not match."),
    solution: L("Pipeline ETL programado con validaciones de calidad hacia un data warehouse con historia.", "A scheduled ETL pipeline with quality checks into a data warehouse with history."),
    technologies: ["Python", "PostgreSQL", "dbt", "Power BI"],
    features: LL(["Carga incremental programada", "Reglas de calidad de datos", "Historia por día y tienda"], ["Scheduled incremental loads", "Data quality rules", "History by day and store"]),
    deliverables: LL(["Data warehouse documentado", "Pipeline ETL", "Informe de calidad de datos"], ["Documented data warehouse", "ETL pipeline", "Data quality report"]),
    expected: L("Impacto esperado: una única versión de las cifras para todas las tiendas.", "Expected impact: one version of the numbers for every store."),
  },
  {
    id: "diagnostico-nist-pyme",
    unitIds: ["ciberseguridad"],
    sectorId: "empresas",
    status: "Caso demostrativo",
    name: L("Diagnóstico de postura de seguridad con referencia NIST CSF", "Security posture assessment referencing NIST CSF"),
    primarySkill: L("Diagnóstico de ciberseguridad", "Cybersecurity assessment"),
    need: L("Saber qué tan expuesta está una PYME y por dónde empezar.", "Know how exposed an SME is and where to start."),
    problem: L("Sin inventario de activos, accesos compartidos y sin copias probadas.", "No asset inventory, shared access and untested backups."),
    solution: L("Evaluación por funciones del NIST CSF (identificar, proteger, detectar, responder, recuperar) con matriz de riesgos y plan priorizado.", "An assessment across the NIST CSF functions (identify, protect, detect, respond, recover) with a risk matrix and a prioritised plan."),
    technologies: ["NIST CSF 2.0", "ISO/IEC 27001 (referencia)", "Google Workspace", "Microsoft 365"],
    features: LL(["Puntaje por función", "Matriz de riesgos", "Plan de mejora por costo y esfuerzo"], ["A score per function", "Risk matrix", "Improvement plan by cost and effort"]),
    deliverables: LL(["Informe de diagnóstico", "Matriz de riesgos", "Hoja de ruta de controles"], ["Assessment report", "Risk matrix", "Controls roadmap"]),
    expected: L("Impacto esperado: riesgos críticos identificados y un orden claro para mitigarlos.", "Expected impact: critical risks identified and a clear order to mitigate them."),
  },
  {
    id: "respaldo-3-2-1-consultorio",
    unitIds: ["ciberseguridad", "cloud-infraestructura-iot"],
    sectorId: "salud",
    status: "Caso demostrativo",
    name: L("Plan de respaldo 3-2-1 y recuperación para un consultorio", "3-2-1 backup and recovery plan for a practice"),
    primarySkill: L("Respaldo y recuperación", "Backup and recovery"),
    need: L("Proteger historias clínicas y agenda ante fallas o ransomware.", "Protect patient records and the schedule against failures or ransomware."),
    problem: L("Copias manuales en un disco externo que nunca se habían restaurado.", "Manual copies on an external drive that had never been restored."),
    solution: L("Respaldo automatizado 3-2-1 (tres copias, dos medios, una fuera de sitio) con pruebas de restauración y procedimiento de recuperación.", "Automated 3-2-1 backups (three copies, two media, one off-site) with restore tests and a recovery procedure."),
    technologies: ["Backblaze B2", "Restic", "Cifrado AES-256", "Monitoreo"],
    features: LL(["Copias automáticas cifradas", "Pruebas de restauración", "Procedimiento de recuperación"], ["Automatic encrypted copies", "Restore tests", "A recovery procedure"]),
    deliverables: LL(["Política de respaldo", "Respaldo configurado", "Acta de prueba de restauración"], ["Backup policy", "Configured backups", "Restore test record"]),
    expected: L("Impacto esperado: capacidad comprobada de recuperar la información.", "Expected impact: a proven ability to recover the information."),
  },
  {
    id: "cloud-cicd-aplicacion",
    unitIds: ["cloud-infraestructura-iot"],
    sectorId: "empresas",
    status: "Caso demostrativo",
    name: L("Arquitectura cloud con CI/CD para una aplicación web", "Cloud architecture with CI/CD for a web application"),
    primarySkill: L("Arquitectura cloud y CI/CD", "Cloud architecture and CI/CD"),
    need: L("Desplegar sin interrupciones y con entornos separados.", "Deploy without downtime and with separate environments."),
    problem: L("Despliegues manuales por FTP y un solo servidor sin monitoreo.", "Manual FTP deployments and a single unmonitored server."),
    solution: L("Contenedores Docker, pipeline de pruebas y despliegue, entornos de pruebas y producción, y alertas de disponibilidad.", "Docker containers, a test-and-deploy pipeline, staging and production environments, and uptime alerts."),
    technologies: ["AWS", "Docker", "GitHub Actions", "Terraform"],
    features: LL(["Despliegue en cada cambio aprobado", "Entornos separados", "Alertas y registros centralizados"], ["Deployment on every approved change", "Separate environments", "Centralised alerts and logs"]),
    deliverables: LL(["Diagrama de arquitectura", "Pipeline CI/CD", "Manual de operación"], ["Architecture diagram", "CI/CD pipeline", "Operating manual"]),
    expected: L("Impacto esperado: despliegues repetibles y menos fallas en producción.", "Expected impact: repeatable deployments and fewer production failures."),
  },
  {
    id: "smart-nfc-restaurante",
    unitIds: ["cloud-infraestructura-iot", "ia-automatizacion"],
    sectorId: "comercio",
    status: "Caso demostrativo",
    name: L("Ecosistema Smart NFC para un restaurante", "Smart NFC ecosystem for a restaurant"),
    primarySkill: L("Soluciones NFC y QR dinámico", "NFC solutions and dynamic QR"),
    need: L("Conectar mesas y mostrador con la carta, WhatsApp y las reseñas.", "Connect tables and the counter to the menu, WhatsApp and reviews."),
    problem: L("Clientes satisfechos que se van sin dejar reseña ni datos de contacto.", "Happy customers who leave without a review or contact details."),
    solution: L("Stands y tarjetas NFC con QR dinámico hacia la carta, el pedido por WhatsApp y el enlace de reseñas, con medición de toques.", "NFC stands and cards with dynamic QR leading to the menu, WhatsApp ordering and the review link, with tap tracking."),
    technologies: ["NFC NTAG", "QR dinámico", "WhatsApp", "Supabase"],
    features: LL(["Un toque abre carta o WhatsApp", "Enlace directo a reseñas", "Conteo de toques por punto"], ["One tap opens the menu or WhatsApp", "A direct review link", "Tap counts per touchpoint"]),
    deliverables: LL(["Kit NFC/QR programado", "Página de destino", "Panel de medición"], ["Programmed NFC/QR kit", "Landing page", "Measurement panel"]),
    expected: L("Impacto esperado: más reseñas y contactos registrados desde el punto de venta.", "Expected impact: more reviews and recorded contacts from the point of sale."),
  },
  {
    id: "seo-local-clinica",
    unitIds: ["presencia-digital-crecimiento"],
    sectorId: "salud",
    status: "Caso demostrativo",
    name: L("SEO local y Google Business Profile para una clínica odontológica", "Local SEO and Google Business Profile for a dental clinic"),
    primarySkill: L("SEO local", "Local SEO"),
    need: L("Aparecer cuando alguien busca un odontólogo en su ciudad.", "Show up when someone searches for a dentist in their city."),
    problem: L("Perfil de Google incompleto y un sitio lento sin datos estructurados.", "An incomplete Google profile and a slow site without structured data."),
    solution: L("Auditoría técnica, datos estructurados de LocalBusiness, perfil de Google optimizado y medición de llamadas y reservas.", "A technical audit, LocalBusiness structured data, an optimised Google profile and call and booking tracking."),
    technologies: ["Google Business Profile", "Search Console", "GA4", "Schema.org"],
    features: LL(["Ficha de Google completa", "Datos estructurados", "Medición de llamadas y reservas"], ["A complete Google listing", "Structured data", "Call and booking tracking"]),
    deliverables: LL(["Informe de auditoría", "Perfil optimizado", "Panel de medición"], ["Audit report", "Optimised profile", "Measurement panel"]),
    expected: L("Impacto esperado: más visibilidad local y conversiones medibles.", "Expected impact: more local visibility and measurable conversions."),
  },
  {
    id: "cro-landing-servicios",
    unitIds: ["presencia-digital-crecimiento", "desarrollo-software"],
    sectorId: "profesionales",
    status: "Caso demostrativo",
    name: L("Optimización de conversiones de una landing de servicios", "Conversion optimisation of a services landing page"),
    primarySkill: L("Optimización de conversiones (CRO)", "Conversion rate optimisation (CRO)"),
    need: L("Convertir más visitas en solicitudes de cotización.", "Turn more visits into quote requests."),
    problem: L("Mucho tráfico de campañas y pocas solicitudes.", "Plenty of campaign traffic and few requests."),
    solution: L("Mapa de calor, embudo de eventos, nueva jerarquía del mensaje y formulario corto con prueba A/B.", "Heatmaps, an event funnel, a new message hierarchy and a short form with an A/B test."),
    technologies: ["GA4", "Microsoft Clarity", "Next.js", "Prueba A/B"],
    features: LL(["Embudo medido por eventos", "Mensaje reorganizado", "Formulario simplificado"], ["An event-measured funnel", "A reorganised message", "A simplified form"]),
    deliverables: LL(["Diagnóstico de conversión", "Variante optimizada", "Informe de la prueba"], ["Conversion diagnosis", "Optimised variant", "Test report"]),
    expected: L("Impacto esperado: una tasa de conversión medida y mejorada con evidencia.", "Expected impact: a conversion rate measured and improved with evidence."),
  },
  {
    id: "bpm-proceso-compras",
    unitIds: ["consultoria-empresarial"],
    sectorId: "empresas",
    status: "Caso demostrativo",
    name: L("Modelamiento BPM del proceso de compras", "BPM modelling of the purchasing process"),
    primarySkill: L("Modelamiento BPM", "BPM modelling"),
    need: L("Reducir demoras y reprocesos en las compras.", "Cut delays and rework in purchasing."),
    problem: L("Aprobaciones por correo, sin responsables claros ni tiempos.", "Approvals by email, without clear owners or times."),
    solution: L("Levantamiento AS-IS, modelo BPMN, rediseño TO-BE con indicadores y propuesta de automatización.", "AS-IS discovery, a BPMN model, a TO-BE redesign with indicators and an automation proposal."),
    technologies: ["BPMN 2.0", "Bizagi Modeler", "n8n", "Indicadores"],
    features: LL(["Proceso actual documentado", "Proceso rediseñado con roles", "Indicadores de tiempo y costo"], ["The current process documented", "A redesigned process with roles", "Time and cost indicators"]),
    deliverables: LL(["Modelos AS-IS y TO-BE", "Matriz de responsabilidades", "Propuesta de automatización"], ["AS-IS and TO-BE models", "Responsibility matrix", "Automation proposal"]),
    expected: L("Impacto esperado: un proceso más corto, con responsables y medible.", "Expected impact: a shorter process with owners and measures."),
  },
  {
    id: "plan-estrategico-pyme",
    unitIds: ["consultoria-empresarial"],
    sectorId: "empresas",
    status: "Caso demostrativo",
    name: L("Plan estratégico a tres años para una PYME", "Three-year strategic plan for an SME"),
    primarySkill: L("Planeación estratégica", "Strategic planning"),
    need: L("Dar un rumbo compartido al crecimiento de la empresa.", "Give the company's growth a shared direction."),
    problem: L("Decisiones reactivas y metas sin seguimiento.", "Reactive decisions and targets without follow-up."),
    solution: L("Diagnóstico, talleres con la dirección, mapa estratégico, iniciativas priorizadas y tablero de seguimiento.", "A diagnosis, leadership workshops, a strategy map, prioritised initiatives and a follow-up dashboard."),
    technologies: ["Balanced Scorecard", "OKR", "Power BI", "Talleres"],
    features: LL(["Mapa estratégico", "Iniciativas con responsables", "Tablero de seguimiento trimestral"], ["Strategy map", "Initiatives with owners", "Quarterly follow-up dashboard"]),
    deliverables: LL(["Documento de plan estratégico", "Mapa estratégico", "Tablero de indicadores"], ["Strategic plan document", "Strategy map", "Indicator dashboard"]),
    expected: L("Impacto esperado: prioridades claras y metas con seguimiento.", "Expected impact: clear priorities and targets with follow-up."),
  },
  {
    id: "mga-conectividad-rural",
    unitIds: ["formulacion-gestion-proyectos"],
    sectorId: "publico",
    status: "Caso demostrativo",
    name: L("Proyecto MGA de conectividad para zonas rurales", "MGA project for rural connectivity"),
    primarySkill: L("Formulación MGA", "MGA formulation"),
    need: L("Estructurar un proyecto de inversión pública para conectar veredas.", "Structure a public investment project to connect rural districts."),
    problem: L("La idea existía pero sin árbol de problemas, indicadores ni presupuesto.", "The idea existed but without a problem tree, indicators or budget."),
    solution: L("Formulación completa en MGA: identificación, árboles, actores, alternativas, cadena de valor, indicadores, presupuesto y cronograma.", "Full MGA formulation: identification, trees, stakeholders, alternatives, value chain, indicators, budget and schedule."),
    technologies: ["MGA Web", "Marco lógico", "Excel", "Cartografía"],
    features: LL(["Árboles de problemas y objetivos", "Cadena de valor e indicadores", "Presupuesto por actividades"], ["Problem and objective trees", "Value chain and indicators", "Budget by activity"]),
    deliverables: LL(["Proyecto en MGA Web", "Documento técnico", "Matriz de marco lógico"], ["Project in MGA Web", "Technical document", "Logical framework matrix"]),
    expected: L("Impacto esperado: un proyecto coherente y listo para su evaluación técnica.", "Expected impact: a coherent project ready for technical evaluation."),
  },
  {
    id: "ctei-agricultura-precision",
    unitIds: ["formulacion-gestion-proyectos", "cloud-infraestructura-iot"],
    sectorId: "publico",
    status: "Caso demostrativo",
    name: L("Proyecto CTeI de agricultura de precisión con IoT", "STI project for precision agriculture with IoT"),
    primarySkill: L("Proyectos de Ciencia, Tecnología e Innovación", "Science, Technology and Innovation projects"),
    need: L("Presentar a convocatoria un proyecto de sensores para cultivos.", "Submit a crop-sensor project to a funding call."),
    problem: L("Equipo técnico con buena idea pero sin estructura para la convocatoria.", "A technical team with a good idea but no structure for the call."),
    solution: L("Estructuración CTeI con estado del arte, metodología, productos de nuevo conocimiento, presupuesto e indicadores de impacto.", "STI structuring with state of the art, methodology, new-knowledge outputs, budget and impact indicators."),
    technologies: ["IoT LoRaWAN", "Sensores de humedad", "Marco lógico", "Gestión de proyectos"],
    features: LL(["Estado del arte y metodología", "Productos esperados", "Presupuesto y cronograma"], ["State of the art and methodology", "Expected outputs", "Budget and schedule"]),
    deliverables: LL(["Documento del proyecto", "Presupuesto", "Cronograma y riesgos"], ["Project document", "Budget", "Schedule and risks"]),
    expected: L("Impacto esperado: una propuesta completa y alineada a los términos de la convocatoria.", "Expected impact: a complete proposal aligned with the call's terms."),
  },
  {
    id: "formacion-powerbi-finanzas",
    unitIds: ["formacion-mentorias-academia", "analitica-datos-bi"],
    sectorId: "empresas",
    status: "Caso demostrativo",
    name: L("Programa de formación en Power BI para un equipo financiero", "Power BI training programme for a finance team"),
    primarySkill: L("Capacitación empresarial", "Corporate training"),
    need: L("Que el equipo construya y mantenga sus propios tableros.", "Have the team build and maintain its own dashboards."),
    problem: L("Dependencia de una sola persona para cada informe.", "Every report depends on a single person."),
    solution: L("Programa práctico por módulos con los datos del propio equipo: modelado, DAX, visualización y publicación.", "A practical modular programme using the team's own data: modelling, DAX, visualisation and publishing."),
    technologies: ["Power BI", "DAX", "Power Query", "Excel"],
    features: LL(["Ejercicios con datos reales", "Ruta por niveles", "Proyecto final aplicado"], ["Exercises on real data", "A levelled path", "An applied final project"]),
    deliverables: LL(["Plan del programa", "Materiales y ejercicios", "Tablero final de cada participante"], ["Programme plan", "Materials and exercises", "Each participant's final dashboard"]),
    expected: L("Impacto esperado: autonomía del equipo para producir y mantener informes.", "Expected impact: a team able to produce and maintain its reports."),
  },
  {
    id: "mentoria-proyecto-grado",
    unitIds: ["formacion-mentorias-academia"],
    sectorId: "educacion",
    status: "Caso demostrativo",
    name: L("Ruta de mentoría para un proyecto de grado en analítica", "Mentoring path for an analytics degree project"),
    primarySkill: L("Acompañamiento a proyectos de grado", "Degree project guidance"),
    need: L("Avanzar con método en un proyecto de grado sin perder la autoría.", "Make methodical progress on a degree project without losing authorship."),
    problem: L("Estudiante con datos y pregunta, pero sin diseño metodológico claro.", "A student with data and a question but no clear methodology."),
    solution: L("Sesiones de orientación metodológica, revisión técnica del análisis que hace el estudiante y ensayos de sustentación.", "Methodological guidance sessions, technical review of the student's own analysis and defence rehearsals."),
    technologies: ["Python", "Jupyter", "Estadística", "Normas APA"],
    features: LL(["Plan de trabajo por etapas", "Revisión del análisis propio", "Ensayo de sustentación"], ["A staged work plan", "Review of the student's own analysis", "Defence rehearsal"]),
    deliverables: LL(["Plan de mentoría", "Retroalimentación escrita", "Guía de sustentación"], ["Mentoring plan", "Written feedback", "Defence guide"]),
    expected: L("Impacto esperado: avance ordenado y sustentación preparada, con el trabajo hecho por el estudiante.", "Expected impact: orderly progress and a prepared defence, with the work done by the student."),
  },
  {
    id: "mvp-saas-reservas",
    unitIds: ["desarrollo-software"],
    sectorId: "empresas",
    status: "Caso demostrativo",
    name: L("MVP SaaS de reservas para centros deportivos", "Booking SaaS MVP for sports centres"),
    primarySkill: L("Plataformas SaaS", "SaaS platforms"),
    need: L("Vender a varios centros un sistema de reservas por suscripción.", "Sell a subscription booking system to several centres."),
    problem: L("Cada centro gestiona canchas y horarios por WhatsApp y cuaderno.", "Each centre manages courts and slots over WhatsApp and a notebook."),
    solution: L("Plataforma multiempresa con reservas, pagos, recordatorios y panel por centro.", "A multi-tenant platform with bookings, payments, reminders and a panel per centre."),
    technologies: ["Next.js", "Supabase", "Stripe / Wompi", "n8n"],
    features: LL(["Multiempresa con datos separados", "Reservas y pagos en línea", "Recordatorios automáticos"], ["Multi-tenant with separate data", "Online bookings and payments", "Automatic reminders"]),
    deliverables: LL(["MVP en producción", "Panel de administración", "Documentación técnica"], ["MVP in production", "Admin panel", "Technical documentation"]),
    expected: L("Impacto esperado: un producto validable con los primeros clientes.", "Expected impact: a product ready to validate with first customers."),
  },
  {
    id: "simulador-arquitectura-iazr",
    unitIds: ["ia-automatizacion", "cloud-infraestructura-iot"],
    sectorId: "empresas",
    status: "Prototipo funcional",
    name: L("Simulador de arquitectura IA-ZR Control", "IA-ZR Control architecture simulator"),
    primarySkill: L("Orquestación y automatización", "Orchestration and automation"),
    need: L("Mostrar cómo viaja una transacción por un sistema IA-ZR.", "Show how a transaction travels through an IA-ZR system."),
    problem: L("Las arquitecturas de integración son difíciles de explicar en una reunión.", "Integration architectures are hard to explain in a meeting."),
    solution: L("Simulador en vivo: un contacto de ejemplo pasa por ingreso, intención, orquestación y reporte en el servidor, con tiempos medidos.", "A live simulator: a sample contact passes through intake, intent, orchestration and reporting on the server, with measured timings."),
    technologies: ["Next.js API", "TypeScript", "Clasificador de intención"],
    features: LL(["Tres escenarios por industria", "Payload JSON inspeccionable", "Tiempos medidos en el servidor"], ["Three industry scenarios", "An inspectable JSON payload", "Timings measured on the server"]),
    deliverables: LL(["Simulador público en el laboratorio"], ["A public simulator in the lab"]),
    expected: L("Funciona en este sitio con datos de ejemplo.", "It runs on this site with sample data."),
    liveUrl: "/lab#arquitectura",
  },
  {
    id: "verificador-postura-seguridad",
    unitIds: ["ciberseguridad"],
    sectorId: "empresas",
    status: "Prototipo funcional",
    name: L("Verificador pasivo de postura de seguridad web", "Passive web security posture checker"),
    primarySkill: L("Seguridad de la información", "Information security"),
    need: L("Revisar en segundos las cabeceras de seguridad de un sitio.", "Check a site's security headers in seconds."),
    problem: L("Muchos sitios publican sin cabeceras básicas como HSTS o CSP.", "Many sites go live without basic headers such as HSTS or CSP."),
    solution: L("Revisión pasiva de cabeceras HTTP públicas con protección anti-SSRF y puntaje 0-100 con recomendaciones.", "A passive review of public HTTP headers with SSRF protection and a 0-100 score with recommendations."),
    technologies: ["Next.js API", "Node https", "Zod"],
    features: LL(["Solo cabeceras públicas", "Bloqueo de redes privadas", "Puntaje y recomendaciones"], ["Public headers only", "Private networks blocked", "Score and recommendations"]),
    deliverables: LL(["Herramienta pública en el laboratorio"], ["A public tool in the lab"]),
    expected: L("Funciona en este sitio; no reemplaza una auditoría.", "It runs on this site; it does not replace an audit."),
    liveUrl: "/lab#seguridad",
  },
];

function demoItems(): ProjectShowcaseItem[] {
  return DEMOS.map((d) => ({
    id: d.id,
    slug: d.id,
    name: d.name,
    unitIds: d.unitIds,
    primarySkill: d.primarySkill,
    sector: SECTORS[d.sectorId],
    sectorId: d.sectorId,
    isRealClientProject: false,
    status: d.status,
    need: d.need,
    problem: d.problem,
    solution: d.solution,
    scope: d.primarySkill,
    technologies: d.technologies,
    features: d.features,
    deliverables: d.deliverables,
    resultsSummary: d.expected,
    coverImage: `/images/projects/${d.id}.svg`,
    coverAlt: L(`Ilustración del caso: ${d.name.es}`, `Case illustration: ${d.name.en}`),
    liveUrl: d.liveUrl,
    year: "2026",
  }));
}

export const projectsCatalog: ProjectShowcaseItem[] = [...realItems(), ...demoItems()];

export const projectBySlug = (slug: string) => projectsCatalog.find((p) => p.slug === slug);

/** Ids of the demo cases (for the cover generator). */
export const DEMO_COVER_IDS = DEMOS.map((d) => ({ id: d.id, unit: d.unitIds[0] }));
