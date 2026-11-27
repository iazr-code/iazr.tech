import type { BusinessUnitId, ContractModality, LocalizedList, LocalizedString, PricingUnit, ServiceSheet } from "@/lib/types/iazr";
import { recurringPlans, tariffById } from "@/lib/data/pricingCatalog";
import { units } from "@/lib/data/units";

/**
 * Every IA-ZR service, grouped by business unit. Each service is a short seed
 * (slug, names, one-line descriptions, reference price) completed by its
 * unit's template into a full ServiceSheet. A price comes only from the
 * reference tariff (`tariffId`) or a monthly plan (`plan:<id>`); a service
 * without one is a custom quote that needs a diagnosis.
 */

/** [slug, name ES, name EN, short ES, short EN, price reference or null] */
type Seed = [string, string, string, string, string, string | null];

type UnitTemplate = {
  problemSolved: LocalizedString;
  approach: LocalizedString;
  benefits: LocalizedList;
  outcomes: LocalizedList;
  idealClient: LocalizedString;
  useCases: LocalizedList;
  scope: LocalizedString;
  deliverables: LocalizedList;
  included: LocalizedList;
  excluded: LocalizedList;
  costVariables: LocalizedList;
  externalCosts: LocalizedList;
  faqs: Array<{ question: LocalizedString; answer: LocalizedString }>;
  cta: LocalizedString;
  /** A service in another unit that usually goes with this one. */
  crossSell: string;
};

const SEEDS: Record<BusinessUnitId, Seed[]> = {
  "ia-automatizacion": [
    ["consultoria-inteligencia-artificial", "Consultoría de inteligencia artificial", "Artificial intelligence consulting", "Define dónde la IA aporta valor real y dónde no conviene usarla.", "Defines where AI adds real value and where it should not be used.", "diagnostico"],
    ["diagnostico-oportunidades-ia", "Diagnóstico de oportunidades de IA", "AI opportunity assessment", "Mapa priorizado de procesos que pueden automatizarse o asistirse con IA.", "A prioritised map of processes that AI can automate or assist.", "diagnostico"],
    ["implementacion-estrategica-ia", "Implementación estratégica de IA", "Strategic AI implementation", "Lleva un caso de uso de IA de la idea a producción con indicadores.", "Takes an AI use case from idea to production with indicators.", "ia-avanzada"],
    ["agentes-inteligentes", "Agentes inteligentes", "Intelligent agents", "Agentes que consultan, deciden y ejecutan tareas sobre tus sistemas.", "Agents that query, decide and run tasks on your systems.", "ia-avanzada"],
    ["agentes-ia-whatsapp", "Agentes de IA para WhatsApp", "WhatsApp AI agents", "Atiende, califica y agenda clientes en WhatsApp las 24 horas.", "Serves, qualifies and books customers on WhatsApp around the clock.", "agente-whatsapp"],
    ["asistentes-virtuales-empresariales", "Asistentes virtuales empresariales", "Business virtual assistants", "Asistente interno que responde preguntas del equipo sobre la operación.", "An internal assistant that answers the team's questions about operations.", "chatbot-basico"],
    ["chatbots-inteligentes", "Chatbots inteligentes", "Intelligent chatbots", "Chatbot con lenguaje natural para web y canales de mensajería.", "A natural-language chatbot for the website and messaging channels.", "chatbot-basico"],
    ["atencion-automatizada-cliente", "Atención automatizada al cliente", "Automated customer service", "Respuestas inmediatas y derivación a humanos cuando hace falta.", "Instant answers and hand-off to a person when needed.", "agente-whatsapp"],
    ["agentes-de-ventas", "Agentes de ventas", "Sales agents", "Agente que presenta la oferta, resuelve objeciones y registra el lead.", "An agent that presents the offer, handles objections and records the lead.", "agente-whatsapp"],
    ["sistemas-rag", "Sistemas RAG", "RAG systems", "Respuestas basadas en tus documentos, con fuentes citadas.", "Answers grounded in your documents, with cited sources.", "asistente-rag"],
    ["asistentes-documentos-empresariales", "Asistentes con documentos empresariales", "Assistants over business documents", "Consulta manuales, contratos y políticas en lenguaje natural.", "Query manuals, contracts and policies in plain language.", "asistente-rag"],
    ["automatizacion-procesos-ia", "Automatización de procesos con IA", "AI process automation", "Flujos n8n que clasifican, extraen y mueven información sin intervención.", "n8n flows that classify, extract and move information on their own.", "automatizacion-sencilla"],
    ["procesamiento-inteligente-documentos", "Procesamiento inteligente de documentos", "Intelligent document processing", "Lectura de facturas, formularios y PDF para cargar datos estructurados.", "Reads invoices, forms and PDFs to load structured data.", null],
    ["extraccion-informacion", "Extracción de información", "Information extraction", "Extrae campos clave de textos, correos y documentos.", "Extracts key fields from text, email and documents.", null],
    ["procesamiento-lenguaje-natural", "Procesamiento de lenguaje natural", "Natural language processing", "Clasificación, análisis de sentimiento y resumen de textos.", "Text classification, sentiment analysis and summarisation.", "ia-avanzada"],
    ["machine-learning", "Machine Learning", "Machine learning", "Modelos entrenados con tus datos para clasificar o estimar.", "Models trained on your data to classify or estimate.", "ia-avanzada"],
    ["modelos-predictivos", "Modelos predictivos", "Predictive models", "Pronósticos de demanda, deserción o riesgo con validación.", "Validated forecasts of demand, churn or risk.", "ia-avanzada"],
    ["vision-artificial", "Visión artificial", "Computer vision", "Lectura de imágenes y video para conteo, inspección o reconocimiento.", "Image and video analysis for counting, inspection or recognition.", "ia-avanzada"],
    ["copilotos-empresariales", "Copilotos empresariales", "Business copilots", "Asistentes integrados a tus herramientas para redactar y consultar.", "Assistants built into your tools to draft and look things up.", "asistente-rag"],
    ["sistemas-multiagente", "Sistemas multiagente", "Multi-agent systems", "Varios agentes especializados coordinados para un proceso completo.", "Several specialised agents coordinated across a whole process.", "ia-avanzada"],
    ["capacitacion-adopcion-ia", "Capacitación para adopción de IA", "AI adoption training", "Formación práctica para que el equipo use la IA con criterio.", "Hands-on training so the team uses AI with judgement.", "programa-capacitacion"],
  ],
  "desarrollo-software": [
    ["desarrollo-web", "Desarrollo web", "Web development", "Sitios y aplicaciones web rápidos, accesibles y mantenibles.", "Fast, accessible and maintainable websites and web apps.", "landing"],
    ["landing-pages", "Landing pages", "Landing pages", "Página de conversión para una campaña, producto o servicio.", "A conversion page for a campaign, product or service.", "landing"],
    ["sitios-web-corporativos", "Sitios web corporativos", "Corporate websites", "Presencia institucional con servicios, casos y canales de contacto.", "An institutional presence with services, cases and contact channels.", "sitio-corporativo"],
    ["portales-institucionales", "Portales institucionales", "Institutional portals", "Portales con contenido administrable y accesibilidad para entidades.", "Portals with managed content and accessibility for institutions.", "portal-bd"],
    ["sitios-web-profesionales", "Sitios web para profesionales", "Websites for professionals", "Sitio personal con servicios, agenda y canales directos.", "A personal site with services, booking and direct channels.", "landing"],
    ["catalogos-digitales", "Catálogos digitales", "Digital catalogues", "Catálogo de productos con fichas, filtros y pedido por WhatsApp.", "A product catalogue with sheets, filters and WhatsApp ordering.", "catalogo-digital"],
    ["tiendas-virtuales", "Tiendas virtuales", "Online stores", "Tienda con carrito, pagos e inventario conectados.", "A store with cart, payments and connected inventory.", "tienda-virtual"],
    ["comercio-electronico", "Comercio electrónico", "E-commerce", "Canal de venta en línea integrado a la operación comercial.", "An online sales channel integrated with the commercial operation.", "tienda-virtual"],
    ["aplicaciones-web", "Aplicaciones web", "Web applications", "Aplicaciones a medida con usuarios, roles y base de datos.", "Custom applications with users, roles and a database.", "portal-bd"],
    ["aplicaciones-moviles", "Aplicaciones móviles", "Mobile apps", "Aplicaciones para Android e iOS o web instalable (PWA).", "Android and iOS apps or an installable web app (PWA).", null],
    ["sistemas-empresariales-medida", "Sistemas empresariales a medida", "Custom business systems", "Software propio para el proceso que hoy vive en hojas de cálculo.", "Your own software for the process that lives in spreadsheets today.", "modulo-software"],
    ["crm-personalizado", "CRM personalizado", "Custom CRM", "Clientes, oportunidades y seguimiento comercial a tu medida.", "Customers, opportunities and sales follow-up built your way.", "crm-plataforma"],
    ["erp-personalizado", "ERP personalizado", "Custom ERP", "Módulos de operación, inventario y facturación integrados.", "Integrated operations, inventory and invoicing modules.", "crm-plataforma"],
    ["sistemas-administrativos", "Sistemas administrativos", "Administrative systems", "Gestión de solicitudes, aprobaciones y trámites internos.", "Management of requests, approvals and internal procedures.", "modulo-software"],
    ["gestion-documental", "Sistemas de gestión documental", "Document management systems", "Repositorio con versiones, permisos y trazabilidad de documentos.", "A repository with versions, permissions and document traceability.", "modulo-software"],
    ["plataformas-recursos-humanos", "Plataformas de recursos humanos", "HR platforms", "Hojas de vida, novedades, evaluaciones y expedientes del personal.", "CVs, staff changes, evaluations and personnel records.", "modulo-software"],
    ["control-inventarios", "Sistemas de control de inventarios", "Inventory control systems", "Entradas, salidas, existencias y alertas de reposición.", "Stock in and out, levels and reorder alerts.", "modulo-software"],
    ["sistemas-reservas", "Sistemas de reservas", "Booking systems", "Reservas en línea con disponibilidad, pagos y recordatorios.", "Online bookings with availability, payments and reminders.", "modulo-software"],
    ["plataformas-saas", "Plataformas SaaS", "SaaS platforms", "Producto de software por suscripción con multiusuario y pagos.", "A subscription software product with multi-tenancy and billing.", "mvp-saas"],
    ["aplicaciones-bases-datos", "Aplicaciones con bases de datos", "Database applications", "Aplicaciones que centralizan datos con PostgreSQL o Supabase.", "Applications that centralise data in PostgreSQL or Supabase.", "portal-bd"],
    ["dashboards-administrativos", "Dashboards administrativos", "Admin dashboards", "Paneles de gestión con indicadores y acciones sobre los datos.", "Management panels with indicators and actions on the data.", "modulo-software"],
    ["desarrollo-apis", "Desarrollo de APIs", "API development", "APIs seguras y documentadas para conectar sistemas y aplicaciones.", "Secure, documented APIs to connect systems and apps.", "api-sencilla"],
    ["integraciones-sistemas", "Integraciones de sistemas", "System integrations", "Conexión entre ERP, CRM, contabilidad y canales digitales.", "Connections between ERP, CRM, accounting and digital channels.", "integracion-sistemas"],
    ["modernizacion-aplicaciones", "Modernización de aplicaciones", "Application modernisation", "Migración de sistemas antiguos a arquitecturas actuales.", "Moving legacy systems to current architectures.", null],
    ["mantenimiento-evolucion-software", "Mantenimiento y evolución de software", "Software maintenance and evolution", "Soporte, mejoras y actualizaciones continuas de tus sistemas.", "Ongoing support, improvements and updates for your systems.", "plan:mantenimiento-web"],
  ],
  "analitica-datos-bi": [
    ["consultoria-analitica-datos", "Consultoría de analítica de datos", "Data analytics consulting", "Define qué medir, con qué datos y para qué decisiones.", "Defines what to measure, with which data and for which decisions.", "diagnostico"],
    ["power-bi", "Power BI", "Power BI", "Modelos y reportes en Power BI conectados a tus fuentes.", "Power BI models and reports connected to your sources.", "dashboard-powerbi"],
    ["tableau", "Tableau", "Tableau", "Visualizaciones y tableros en Tableau con historias de datos.", "Tableau visualisations and dashboards with data stories.", "dashboard-powerbi"],
    ["sql", "SQL", "SQL", "Consultas, vistas y procedimientos para explotar tus bases de datos.", "Queries, views and procedures to get value from your databases.", null],
    ["diseno-indicadores-kpi", "Diseño de indicadores KPI", "KPI design", "Indicadores con fórmula, fuente, meta y responsable definidos.", "Indicators with defined formula, source, target and owner.", "dashboard-powerbi"],
    ["tableros-ejecutivos", "Tableros ejecutivos", "Executive dashboards", "Vista gerencial de los indicadores clave del negocio.", "A management view of the key business indicators.", "tableros-ejecutivos"],
    ["tableros-operativos", "Tableros operativos", "Operational dashboards", "Seguimiento diario de la operación por área o sede.", "Daily follow-up of operations by area or site.", "dashboard-powerbi"],
    ["modelamiento-datos", "Modelamiento de datos", "Data modelling", "Modelo estrella y relaciones que hacen confiables los reportes.", "A star schema and relationships that make reports reliable.", "etl"],
    ["procesos-etl-elt", "Procesos ETL y ELT", "ETL and ELT processes", "Extracción, transformación y carga automática de datos.", "Automated extraction, transformation and loading of data.", "etl"],
    ["integracion-fuentes", "Integración de fuentes", "Source integration", "Une Excel, ERP, CRM y bases de datos en un solo flujo.", "Brings spreadsheets, ERP, CRM and databases into one flow.", "etl"],
    ["bases-de-datos", "Bases de datos", "Databases", "Diseño y optimización de bases de datos relacionales.", "Design and tuning of relational databases.", null],
    ["data-warehouse", "Data warehouse", "Data warehouse", "Repositorio analítico central con historia y gobierno de datos.", "A central analytical store with history and data governance.", "data-warehouse"],
    ["calidad-datos", "Calidad de datos", "Data quality", "Reglas que detectan duplicados, vacíos e inconsistencias.", "Rules that catch duplicates, gaps and inconsistencies.", "etl"],
    ["limpieza-preparacion", "Limpieza y preparación de información", "Data cleaning and preparation", "Datos depurados y listos para análisis o modelos.", "Cleaned data ready for analysis or models.", "etl"],
    ["analisis-estadistico", "Análisis estadístico", "Statistical analysis", "Pruebas y modelos estadísticos para responder preguntas concretas.", "Statistical tests and models to answer specific questions.", null],
    ["mineria-datos", "Minería de datos", "Data mining", "Patrones, segmentos y asociaciones en grandes volúmenes de datos.", "Patterns, segments and associations in large data volumes.", null],
    ["analisis-exploratorio", "Análisis exploratorio", "Exploratory analysis", "Primera lectura de los datos para encontrar hallazgos y problemas.", "A first read of the data to find insights and issues.", null],
    ["machine-learning-aplicado", "Machine Learning aplicado", "Applied machine learning", "Modelos de clasificación y regresión sobre datos del negocio.", "Classification and regression models on business data.", "ia-avanzada"],
    ["modelos-predictivos-bi", "Modelos predictivos para BI", "Predictive models for BI", "Pronósticos integrados a los tableros de decisión.", "Forecasts built into decision dashboards.", "ia-avanzada"],
    ["reportes-gerenciales", "Reportes gerenciales", "Management reports", "Informes periódicos claros para comités y juntas.", "Clear periodic reports for committees and boards.", "dashboard-powerbi"],
    ["automatizacion-informes", "Automatización de informes", "Report automation", "Informes que se generan y envían solos en la fecha definida.", "Reports that build and send themselves on schedule.", "automatizacion-sencilla"],
    ["capacitacion-analitica", "Capacitación en analítica", "Analytics training", "Formación en Power BI, SQL y lectura de indicadores.", "Training in Power BI, SQL and reading indicators.", "programa-capacitacion"],
  ],
  ciberseguridad: [
    ["diagnostico-inicial-seguridad", "Diagnóstico inicial de seguridad", "Initial security assessment", "Línea base de riesgos y controles con prioridades claras.", "A baseline of risks and controls with clear priorities.", "diag-ciber"],
    ["evaluacion-riesgos-tecnologicos", "Evaluación de riesgos tecnológicos", "Technology risk assessment", "Activos, amenazas, probabilidad e impacto en una matriz priorizada.", "Assets, threats, likelihood and impact in a prioritised matrix.", "plan-riesgos"],
    ["seguridad-informacion", "Seguridad de la información", "Information security", "Protección de la confidencialidad, integridad y disponibilidad.", "Protecting confidentiality, integrity and availability.", "diag-ciber"],
    ["revision-controles-acceso", "Revisión de controles de acceso", "Access control review", "Quién accede a qué, con qué permisos y cómo se revoca.", "Who accesses what, with which permissions and how it is revoked.", "fortalecimiento"],
    ["fortalecimiento-sistemas", "Fortalecimiento de sistemas", "System hardening", "Configuraciones seguras en equipos, servidores y servicios.", "Secure configurations on devices, servers and services.", "fortalecimiento"],
    ["gestion-contrasenas-accesos", "Gestión de contraseñas y accesos", "Password and access management", "Gestor de contraseñas, doble factor y política de accesos.", "A password manager, two-factor login and an access policy.", "fortalecimiento"],
    ["proteccion-datos", "Recomendaciones de protección de datos", "Data protection recommendations", "Medidas prácticas para el tratamiento de datos personales.", "Practical measures for handling personal data.", "diag-ciber"],
    ["seguridad-infraestructura", "Seguridad de infraestructura", "Infrastructure security", "Redes, servidores y nube con controles revisados.", "Networks, servers and cloud with reviewed controls.", "fortalecimiento"],
    ["revision-configuraciones", "Revisión de configuraciones", "Configuration review", "Detección de configuraciones inseguras en servicios críticos.", "Finding insecure configurations in critical services.", "fortalecimiento"],
    ["estrategia-copias-seguridad", "Estrategia de copias de seguridad", "Backup strategy", "Respaldo 3-2-1 automatizado y con restauración probada.", "Automated 3-2-1 backups with tested restores.", "respaldo"],
    ["recuperacion-incidentes", "Recuperación ante incidentes", "Incident recovery", "Plan de respuesta y recuperación con roles y pasos definidos.", "A response and recovery plan with defined roles and steps.", "respaldo"],
    ["continuidad-operativa", "Continuidad operativa", "Business continuity", "Cómo seguir operando si un sistema crítico falla.", "How to keep operating if a critical system fails.", "plan-riesgos"],
    ["concienciacion-personal", "Concienciación del personal", "Staff awareness", "Talleres sobre phishing, contraseñas y manejo de información.", "Workshops on phishing, passwords and information handling.", "taller-2h"],
    ["politicas-procedimientos", "Políticas y procedimientos de seguridad", "Security policies and procedures", "Políticas claras y aplicables para el tamaño de tu organización.", "Clear, workable policies sized to your organisation.", "plan-riesgos"],
    ["planes-mejora", "Planes de mejora", "Improvement plans", "Hoja de ruta de controles por prioridad, costo y esfuerzo.", "A roadmap of controls by priority, cost and effort.", "plan-riesgos"],
    ["consultoria-gestion-seguridad", "Consultoría de gestión de seguridad", "Security management consulting", "Acompañamiento para gobernar la seguridad de forma continua.", "Support to govern security on an ongoing basis.", "diag-ciber"],
  ],
  "cloud-infraestructura-iot": [
    ["arquitectura-cloud", "Arquitectura cloud", "Cloud architecture", "Diseño de servicios en la nube por costo, rendimiento y seguridad.", "Cloud service design balancing cost, performance and security.", "despliegue-cloud"],
    ["implementacion-nube", "Implementación en la nube", "Cloud implementation", "Puesta en marcha de tus aplicaciones en un proveedor cloud.", "Running your applications on a cloud provider.", "despliegue-cloud"],
    ["aws", "AWS", "AWS", "Servicios de Amazon Web Services configurados con buenas prácticas.", "Amazon Web Services configured with good practice.", "despliegue-cloud"],
    ["azure", "Azure", "Azure", "Servicios de Microsoft Azure para aplicaciones y datos.", "Microsoft Azure services for apps and data.", "despliegue-cloud"],
    ["despliegue-aplicaciones", "Despliegue de aplicaciones", "Application deployment", "Publicación estable de aplicaciones con dominios y certificados.", "Stable publishing of applications with domains and certificates.", "despliegue-cloud"],
    ["infraestructura-tecnologica", "Infraestructura tecnológica", "Technology infrastructure", "Servidores, almacenamiento y servicios base de tu operación.", "Servers, storage and the core services of your operation.", "migracion"],
    ["gestion-entornos", "Gestión de entornos", "Environment management", "Entornos de desarrollo, pruebas y producción separados.", "Separate development, testing and production environments.", "despliegue-cloud"],
    ["ci-cd", "CI/CD", "CI/CD", "Pruebas y despliegues automáticos en cada cambio.", "Automatic testing and deployment on every change.", "despliegue-cloud"],
    ["docker", "Docker", "Docker", "Contenedores reproducibles para tus aplicaciones.", "Reproducible containers for your applications.", "despliegue-cloud"],
    ["administracion-bases-datos", "Administración de bases de datos", "Database administration", "Rendimiento, permisos y mantenimiento de bases de datos.", "Database performance, permissions and maintenance.", null],
    ["migraciones", "Migraciones", "Migrations", "Traslado de sistemas y datos con mínima interrupción.", "Moving systems and data with minimal downtime.", "migracion"],
    ["respaldos", "Respaldos", "Backups", "Copias automáticas y verificadas de sistemas y datos.", "Automatic, verified copies of systems and data.", "respaldo"],
    ["monitoreo", "Monitoreo", "Monitoring", "Alertas de disponibilidad, errores y rendimiento.", "Alerts on uptime, errors and performance.", null],
    ["integracion-servicios", "Integración de servicios", "Service integration", "Conexión entre servicios cloud, APIs y aplicaciones.", "Connections between cloud services, APIs and apps.", "api-sencilla"],
    ["redes-conectividad", "Redes y conectividad", "Networks and connectivity", "Diseño y revisión de redes para sedes y equipos.", "Network design and review for sites and devices.", null],
    ["internet-de-las-cosas", "Internet de las cosas", "Internet of Things", "Sensores y dispositivos conectados que envían datos útiles.", "Connected sensors and devices that send useful data.", null],
    ["iot-empresas", "IoT aplicado a empresas", "IoT for business", "Casos de IoT para inventario, energía o trazabilidad.", "IoT cases for inventory, energy or traceability.", null],
    ["dispositivos-inteligentes", "Dispositivos inteligentes", "Smart devices", "Integración de dispositivos inteligentes a tus sistemas.", "Integrating smart devices with your systems.", null],
    ["soluciones-nfc", "Soluciones NFC", "NFC solutions", "Contacto, reseñas y catálogo con un toque del teléfono.", "Contact, reviews and catalogue with a phone tap.", "kit-nfc-qr"],
    ["tarjetas-digitales", "Tarjetas digitales", "Digital business cards", "Tarjeta de presentación digital con perfil y enlaces.", "A digital business card with profile and links.", "tarjeta-nfc"],
    ["tarjetas-inteligentes", "Tarjetas inteligentes", "Smart cards", "Tarjetas NFC personalizadas con tu marca.", "Branded, personalised NFC cards.", "tarjeta-nfc"],
    ["pines-nfc", "Pines NFC", "NFC pins", "Pines con chip NFC para equipos de venta o eventos.", "Pins with an NFC chip for sales teams or events.", null],
    ["stands-nfc", "Stands NFC", "NFC stands", "Stands de mostrador para reseñas, WhatsApp o catálogo.", "Counter stands for reviews, WhatsApp or the catalogue.", "kit-nfc-qr"],
    ["qr-dinamicos", "Códigos QR dinámicos", "Dynamic QR codes", "QR editables con destino y medición de escaneos.", "Editable QR codes with destination and scan tracking.", "kit-nfc-qr"],
    ["experiencias-fisico-digitales", "Soluciones de conectividad y experiencias físico-digitales", "Connectivity and physical-digital experiences", "Del punto de venta al CRM: cada contacto físico deja rastro digital.", "From the point of sale to the CRM: every physical contact leaves a digital trace.", "kit-nfc-qr"],
  ],
  "presencia-digital-crecimiento": [
    ["diseno-presencia-digital", "Diseño de presencia digital", "Digital presence design", "Sitio, perfiles y canales coherentes con tu marca.", "A website, profiles and channels consistent with your brand.", "landing"],
    ["seo-tecnico", "SEO técnico", "Technical SEO", "Velocidad, indexación, datos estructurados y arquitectura del sitio.", "Speed, indexing, structured data and site architecture.", "auditoria-seo"],
    ["seo-local", "SEO local", "Local SEO", "Aparecer en búsquedas y mapas de tu ciudad.", "Show up in searches and maps in your city.", "auditoria-seo"],
    ["optimizacion-sitios-web", "Optimización de sitios web", "Website optimisation", "Mejoras de rendimiento, accesibilidad y experiencia.", "Performance, accessibility and experience improvements.", "auditoria-seo"],
    ["analitica-web", "Analítica web", "Web analytics", "Medición continua del tráfico, el comportamiento y los objetivos.", "Ongoing measurement of traffic, behaviour and goals.", "plan:seo-analitica"],
    ["configuracion-medicion", "Configuración de medición", "Measurement setup", "Eventos, conversiones y paneles listos desde el primer día.", "Events, conversions and dashboards ready from day one.", "auditoria-seo"],
    ["optimizacion-conversiones", "Optimización de conversiones", "Conversion rate optimisation", "Pruebas y ajustes para que más visitas escriban o compren.", "Tests and changes so more visitors write or buy.", "cro"],
    ["experiencia-usuario", "Experiencia de usuario", "User experience", "Recorridos más claros y sin fricción en tu sitio.", "Clearer, frictionless journeys on your site.", "cro"],
    ["estrategia-digital", "Estrategia digital", "Digital strategy", "Plan de canales, contenidos y metas medibles.", "A plan of channels, content and measurable goals.", "diagnostico"],
    ["google-business-profile", "Google Business Profile", "Google Business Profile", "Perfil optimizado con fotos, horarios, reseñas y publicaciones.", "An optimised profile with photos, hours, reviews and posts.", "auditoria-seo"],
    ["integracion-formularios-canales", "Integración de formularios y canales comerciales", "Form and sales-channel integration", "Formularios y WhatsApp que llegan directo a tu CRM.", "Forms and WhatsApp that land straight in your CRM.", "api-sencilla"],
    ["optimizacion-landing-pages", "Optimización de landing pages", "Landing page optimisation", "Mensajes, estructura y velocidad orientados a conversión.", "Messaging, structure and speed tuned for conversion.", "cro"],
    ["posicionamiento-contenidos", "Posicionamiento de contenidos", "Content positioning", "Contenidos que responden a lo que busca tu cliente.", "Content that answers what your customer searches for.", "plan:seo-analitica"],
    ["analitica-campanas", "Analítica de campañas", "Campaign analytics", "Atribución y retorno de cada campaña y canal.", "Attribution and return of every campaign and channel.", "plan:seo-analitica"],
    ["estrategias-crecimiento-digital", "Estrategias de crecimiento digital", "Digital growth strategies", "Experimentos de adquisición y retención con métricas.", "Acquisition and retention experiments with metrics.", "plan:seo-analitica"],
  ],
  "consultoria-empresarial": [
    ["consultoria-administrativa", "Consultoría administrativa", "Administrative consulting", "Orden en la gestión: procesos, roles e indicadores.", "Order in management: processes, roles and indicators.", "diagnostico"],
    ["diagnostico-empresarial", "Diagnóstico empresarial", "Business diagnosis", "Radiografía de la organización con hallazgos priorizados.", "An x-ray of the organisation with prioritised findings.", "diagnostico"],
    ["planeacion-estrategica", "Planeación estratégica", "Strategic planning", "Misión, objetivos, iniciativas y metas medibles.", "Mission, objectives, initiatives and measurable targets.", "plan-estrategico"],
    ["direccionamiento-estrategico", "Direccionamiento estratégico", "Strategic direction", "Rumbo claro para la dirección y los equipos.", "A clear course for leadership and teams.", "plan-estrategico"],
    ["planeacion-organizacional", "Planeación organizacional", "Organisational planning", "Estructura, cargos y responsabilidades alineadas a la estrategia.", "Structure, roles and responsibilities aligned to strategy.", "plan-estrategico"],
    ["gestion-por-procesos", "Gestión por procesos", "Process management", "La organización vista y gestionada como procesos.", "Seeing and managing the organisation as processes.", "mapeo-procesos"],
    ["modelamiento-bpm", "Modelamiento BPM", "BPM modelling", "Procesos documentados en BPMN listos para mejorar o automatizar.", "Processes documented in BPMN, ready to improve or automate.", "mapeo-procesos"],
    ["optimizacion-procesos", "Optimización de procesos", "Process optimisation", "Menos pasos, menos tiempo y menos errores.", "Fewer steps, less time and fewer errors.", "mapeo-procesos"],
    ["gestion-del-cambio", "Gestión del cambio", "Change management", "Adopción real de nuevas formas de trabajo.", "Real adoption of new ways of working.", "plan:acompanamiento"],
    ["transformacion-digital", "Transformación digital", "Digital transformation", "Hoja de ruta que conecta estrategia, procesos y tecnología.", "A roadmap connecting strategy, processes and technology.", "hoja-ruta"],
    ["modelos-de-negocio", "Modelos de negocio", "Business models", "Propuesta de valor, segmentos e ingresos revisados.", "Value proposition, segments and revenue revisited.", "plan-estrategico"],
    ["planes-de-negocio", "Planes de negocio", "Business plans", "Plan con mercado, operación y proyecciones financieras.", "A plan with market, operations and financial projections.", "plan-estrategico"],
    ["gestion-administrativa", "Gestión administrativa", "Administrative management", "Acompañamiento continuo a la gestión diaria.", "Ongoing support for day-to-day management.", "plan:acompanamiento"],
    ["gestion-talento-humano", "Gestión del talento humano", "Human talent management", "Perfiles, evaluación y desarrollo del equipo.", "Profiles, evaluation and team development.", "diagnostico"],
    ["gestion-organizacional", "Gestión organizacional", "Organisational management", "Cultura, comunicación y coordinación entre áreas.", "Culture, communication and cross-area coordination.", "diagnostico"],
    ["gestion-indicadores", "Gestión de indicadores", "Indicator management", "Tablero de indicadores para dirigir con datos.", "An indicator dashboard to lead with data.", "dashboard-powerbi"],
    ["gestion-documental-organizacional", "Gestión documental", "Document management", "Documentos controlados, vigentes y fáciles de encontrar.", "Controlled, current, easy-to-find documents.", "mapeo-procesos"],
    ["optimizacion-operaciones", "Optimización de operaciones", "Operations optimisation", "Capacidad, tiempos y costos de la operación revisados.", "Operational capacity, times and costs reviewed.", "mapeo-procesos"],
    ["gestion-de-equipos", "Gestión de equipos", "Team management", "Rituales, roles y seguimiento para equipos de alto desempeño.", "Rituals, roles and follow-up for high-performing teams.", "plan:acompanamiento"],
    ["acompanamiento-directivo", "Acompañamiento directivo", "Executive support", "Un aliado estratégico para las decisiones de la dirección.", "A strategic ally for leadership decisions.", "plan:acompanamiento"],
  ],
  "formulacion-gestion-proyectos": [
    ["formulacion-proyectos", "Formulación de proyectos", "Project formulation", "Del problema a un proyecto estructurado y presentable.", "From a problem to a structured, presentable project.", "mga"],
    ["metodologia-mga", "Metodología General Ajustada (MGA)", "MGA methodology", "Formulación en la MGA Web para inversión pública en Colombia.", "Formulation in MGA Web for public investment in Colombia.", "mga"],
    ["estructuracion-tecnica-proyectos", "Estructuración técnica de proyectos", "Technical project structuring", "Alternativas, especificaciones y soporte técnico del proyecto.", "Alternatives, specifications and technical support for the project.", "mga"],
    ["identificacion-problemas", "Identificación de problemas", "Problem identification", "Problema central, causas y efectos con evidencia.", "The core problem, causes and effects, with evidence.", null],
    ["arbol-problemas-objetivos", "Árbol de problemas y objetivos", "Problem and objective trees", "Árboles coherentes que sostienen la lógica del proyecto.", "Consistent trees that hold up the project logic.", null],
    ["analisis-actores", "Análisis de actores", "Stakeholder analysis", "Actores, intereses y roles frente al proyecto.", "Stakeholders, interests and roles around the project.", null],
    ["estudios-viabilidad", "Estudios de viabilidad", "Feasibility studies", "Viabilidad técnica, financiera, social y ambiental.", "Technical, financial, social and environmental feasibility.", null],
    ["marco-logico", "Marco lógico", "Logical framework", "Matriz de marco lógico con supuestos e indicadores.", "A logical framework matrix with assumptions and indicators.", "mga"],
    ["indicadores-producto-resultado", "Indicadores de producto y resultado", "Output and outcome indicators", "Indicadores medibles con línea base y meta.", "Measurable indicators with baseline and target.", null],
    ["presupuestos", "Presupuestos", "Budgets", "Costeo detallado de actividades y productos.", "Detailed costing of activities and outputs.", null],
    ["cronogramas", "Cronogramas", "Schedules", "Cronograma de actividades con dependencias y hitos.", "An activity schedule with dependencies and milestones.", null],
    ["planes-de-trabajo", "Planes de trabajo", "Work plans", "Plan operativo con responsables y entregables.", "An operating plan with owners and deliverables.", null],
    ["proyectos-ctei", "Proyectos de Ciencia, Tecnología e Innovación", "Science, Technology and Innovation projects", "Proyectos CTeI estructurados para convocatorias.", "STI projects structured for funding calls.", "ctei"],
    ["desarrollo-territorial", "Proyectos de desarrollo territorial", "Territorial development projects", "Proyectos alineados a planes y necesidades del territorio.", "Projects aligned with regional plans and needs.", "mga"],
    ["acompanamiento-planes-desarrollo", "Acompañamiento a planes de desarrollo", "Development plan support", "Apoyo técnico en la formulación de planes de desarrollo municipal.", "Technical support for municipal development plans.", null],
    ["planeacion-institucional", "Planeación institucional", "Institutional planning", "Planes institucionales con metas y seguimiento.", "Institutional plans with targets and follow-up.", "plan-estrategico"],
    ["seguimiento-evaluacion", "Seguimiento y evaluación", "Monitoring and evaluation", "Medición de avance, resultados y lecciones aprendidas.", "Measuring progress, results and lessons learned.", "direccion-proyectos"],
    ["gestion-proyectos", "Gestión de proyectos", "Project management", "Alcance, tiempo, costo y calidad bajo control.", "Scope, time, cost and quality under control.", "direccion-proyectos"],
    ["direccion-proyectos", "Dirección de proyectos", "Project direction", "Dirección técnica y administrativa de proyectos en ejecución.", "Technical and administrative direction of running projects.", "direccion-proyectos"],
    ["gestion-portafolios", "Gestión de portafolios", "Portfolio management", "Priorización y seguimiento de varios proyectos a la vez.", "Prioritising and tracking several projects at once.", "direccion-proyectos"],
    ["metodologias-agiles", "Metodologías ágiles", "Agile methodologies", "Entregas incrementales y equipos autoorganizados.", "Incremental delivery and self-organising teams.", "direccion-proyectos"],
    ["scrum", "Scrum", "Scrum", "Sprints, backlog y ceremonias aplicadas a tu equipo.", "Sprints, backlog and ceremonies applied to your team.", "direccion-proyectos"],
    ["gestion-riesgos-proyectos", "Gestión de riesgos", "Risk management", "Riesgos identificados, valorados y con respuesta.", "Risks identified, assessed and with a response.", "direccion-proyectos"],
    ["informes-avance", "Informes de avance", "Progress reports", "Informes técnicos y financieros para supervisores y financiadores.", "Technical and financial reports for supervisors and funders.", "direccion-proyectos"],
    ["consultoria-entidades-publicas", "Consultoría para organizaciones y entidades públicas", "Consulting for organisations and public entities", "Apoyo técnico a entidades públicas y organizaciones sociales.", "Technical support for public entities and social organisations.", "diagnostico"],
  ],
  "formacion-mentorias-academia": [
    ["mentoria-programacion", "Mentoría en programación", "Programming mentoring", "Sesiones uno a uno para avanzar en lógica y código.", "One-to-one sessions to progress in logic and code.", "mentoria-hora"],
    ["mentoria-desarrollo-web", "Mentoría en desarrollo web", "Web development mentoring", "HTML, CSS, JavaScript, React y Next.js con proyectos reales.", "HTML, CSS, JavaScript, React and Next.js with real projects.", "mentoria-hora"],
    ["mentoria-inteligencia-artificial", "Mentoría en inteligencia artificial", "Artificial intelligence mentoring", "Fundamentos y práctica de IA aplicada y agentes.", "Fundamentals and practice of applied AI and agents.", "mentoria-hora"],
    ["mentoria-automatizacion", "Mentoría en automatización", "Automation mentoring", "n8n, APIs e integraciones paso a paso.", "n8n, APIs and integrations step by step.", "mentoria-hora"],
    ["mentoria-ciencia-datos", "Mentoría en ciencia de datos", "Data science mentoring", "Python, estadística y modelos con datos reales.", "Python, statistics and models with real data.", "mentoria-hora"],
    ["mentoria-power-bi", "Mentoría en Power BI", "Power BI mentoring", "Modelado, DAX y tableros con acompañamiento.", "Modelling, DAX and dashboards with guidance.", "mentoria-hora"],
    ["capacitacion-herramientas-digitales", "Capacitación en herramientas digitales", "Digital tools training", "Uso productivo de herramientas de oficina, nube e IA.", "Productive use of office, cloud and AI tools.", "taller-2h"],
    ["capacitacion-empresarial", "Capacitación empresarial", "Corporate training", "Programas a la medida de las necesidades del equipo.", "Programmes tailored to the team's needs.", "programa-capacitacion"],
    ["talleres-especializados", "Talleres especializados", "Specialised workshops", "Talleres prácticos de dos horas sobre un tema concreto.", "Hands-on two-hour workshops on a specific topic.", "taller-2h"],
    ["formacion-de-equipos", "Formación de equipos", "Team training", "Ruta de formación por roles con práctica guiada.", "A role-based learning path with guided practice.", "programa-capacitacion"],
    ["programas-transformacion-digital", "Programas de transformación digital", "Digital transformation programmes", "Formación para adoptar nuevas herramientas y procesos.", "Training to adopt new tools and processes.", "programa-capacitacion"],
    ["preparacion-entrevistas-tecnicas", "Preparación para entrevistas técnicas", "Technical interview preparation", "Simulacros, retroalimentación y plan de estudio.", "Mock interviews, feedback and a study plan.", "mentoria-hora"],
    ["revision-tecnica-portafolios", "Revisión técnica de portafolios", "Technical portfolio review", "Revisión de proyectos y perfil para el mercado laboral.", "Reviewing projects and profile for the job market.", "mentoria-hora"],
    ["acompanamiento-proyectos-grado", "Acompañamiento a proyectos de grado", "Degree project guidance", "Orientación metodológica y técnica; el trabajo es del estudiante.", "Methodological and technical guidance; the work is the student's.", "mentoria-5h"],
    ["orientacion-metodologica-tesis", "Orientación metodológica para tesis", "Thesis methodology guidance", "Planteamiento, diseño metodológico y coherencia del documento.", "Problem framing, methodology design and document coherence.", "mentoria-5h"],
    ["asesoria-investigacion", "Asesoría en investigación", "Research advisory", "Diseño de instrumentos y análisis para investigaciones.", "Instrument design and analysis for research.", "mentoria-5h"],
    ["orientacion-analisis-datos", "Orientación para análisis de datos", "Data analysis guidance", "Acompañamiento para analizar e interpretar tus propios datos.", "Guidance to analyse and interpret your own data.", "mentoria-hora"],
    ["revision-tecnica-codigo", "Revisión técnica de código", "Technical code review", "Revisión de calidad, seguridad y buenas prácticas del código.", "Review of code quality, security and good practice.", "mentoria-hora"],
    ["preparacion-sustentaciones", "Preparación para sustentaciones", "Defence preparation", "Ensayos y retroalimentación para presentar con seguridad.", "Rehearsals and feedback to present with confidence.", "mentoria-5h"],
    ["tutorias-especializadas", "Tutorías especializadas", "Specialised tutoring", "Refuerzo puntual en temas técnicos o académicos.", "Targeted support on technical or academic topics.", "mentoria-hora"],
    ["acompanamiento-proyectos-tecnologicos", "Acompañamiento de proyectos tecnológicos", "Technology project guidance", "Mentoría para llevar un proyecto propio a un MVP.", "Mentoring to take your own project to an MVP.", "mentoria-5h"],
  ],
};

const L = (es: string, en: string): LocalizedString => ({ es, en });
const LL = (es: string[], en: string[]): LocalizedList => ({ es, en });

const THIRD_PARTY = LL(
  ["Hosting y dominio", "Licencias de software", "Consumo de APIs o tokens"],
  ["Hosting and domain", "Software licences", "API or token usage"]
);

const TEMPLATES: Record<BusinessUnitId, UnitTemplate> = {
  "ia-automatizacion": {
    problemSolved: L(
      "El equipo responde lo mismo una y otra vez, los clientes esperan y la información queda atrapada en chats y documentos.",
      "The team answers the same questions again and again, customers wait and information stays trapped in chats and documents."
    ),
    approach: L(
      "Partimos de un proceso concreto, elegimos el modelo y la herramienta adecuados, conectamos tus datos con permisos y medimos el resultado antes de ampliar.",
      "We start from one concrete process, choose the right model and tool, connect your data with permissions and measure the result before scaling."
    ),
    benefits: LL(
      ["Respuesta inmediata 24/7 en los canales elegidos", "Menos tareas manuales repetitivas", "Conocimiento de la empresa disponible para todo el equipo", "Escalamiento a una persona cuando hace falta"],
      ["Instant 24/7 answers on the chosen channels", "Fewer repetitive manual tasks", "Company knowledge available to the whole team", "Hand-off to a person when needed"]
    ),
    outcomes: LL(
      ["Un caso de uso de IA en producción y medido", "Tiempos de atención y procesamiento reducidos", "Base para ampliar a otros procesos"],
      ["One AI use case in production and measured", "Shorter service and processing times", "A base to extend to other processes"]
    ),
    idealClient: L("Negocios y organizaciones con alto volumen de consultas, documentos o tareas repetitivas.", "Businesses and organisations with a high volume of enquiries, documents or repetitive tasks."),
    useCases: LL(
      ["Atención y agendamiento por WhatsApp", "Asistente interno sobre manuales y políticas", "Clasificación automática de solicitudes y documentos"],
      ["Customer service and booking on WhatsApp", "An internal assistant over manuals and policies", "Automatic classification of requests and documents"]
    ),
    scope: L(
      "Incluye análisis del proceso, diseño del flujo conversacional o del modelo, integración con hasta dos sistemas, pruebas con usuarios y puesta en producción.",
      "Includes process analysis, design of the conversation flow or model, integration with up to two systems, user testing and go-live."
    ),
    deliverables: LL(
      ["Documento de diseño de la solución", "Agente, flujo o modelo en producción", "Panel de conversaciones o métricas", "Manual de operación y capacitación"],
      ["Solution design document", "Agent, flow or model in production", "Conversation or metrics panel", "Operating manual and training"]
    ),
    included: LL(
      ["Diseño de prompts y base de conocimiento", "Integración con WhatsApp, web o sistemas internos", "Pruebas y ajustes antes de salir", "30 días de soporte posterior"],
      ["Prompt and knowledge-base design", "Integration with WhatsApp, web or internal systems", "Testing and tuning before go-live", "30 days of post-launch support"]
    ),
    excluded: LL(
      ["Consumo de tokens del modelo de IA", "Tarifas de WhatsApp Business API", "Licencias de software de terceros", "Administración mensual del agente (plan aparte)"],
      ["AI model token usage", "WhatsApp Business API fees", "Third-party software licences", "Monthly agent administration (separate plan)"]
    ),
    costVariables: LL(
      ["Número de canales e integraciones", "Volumen y calidad de los documentos", "Complejidad de las reglas de negocio", "Idiomas y nivel de personalización"],
      ["Number of channels and integrations", "Volume and quality of the documents", "Complexity of the business rules", "Languages and level of customisation"]
    ),
    externalCosts: LL(
      ["Consumo de APIs y tokens del modelo de IA", "WhatsApp Business API (Meta o proveedor autorizado)", "Hosting, base de datos y almacenamiento"],
      ["AI model API and token usage", "WhatsApp Business API (Meta or an authorised provider)", "Hosting, database and storage"]
    ),
    faqs: [
      {
        question: L("¿La IA puede equivocarse?", "Can the AI get things wrong?"),
        answer: L(
          "Sí. Por eso limitamos sus respuestas a tus datos, definimos cuándo deriva a una persona y revisamos conversaciones periódicamente.",
          "Yes. That is why we limit its answers to your data, define when it hands off to a person and review conversations periodically."
        ),
      },
      {
        question: L("¿Mis datos se usan para entrenar modelos públicos?", "Is my data used to train public models?"),
        answer: L(
          "Configuramos proveedores y planes que no usan tus datos para entrenamiento y aplicamos permisos por rol.",
          "We configure providers and plans that do not use your data for training, and apply role-based permissions."
        ),
      },
    ],
    cta: L("Solicitar diagnóstico de IA", "Request an AI diagnosis"),
    crossSell: "desarrollo-software/integraciones-sistemas",
  },
  "desarrollo-software": {
    problemSolved: L(
      "La operación depende de hojas de cálculo, correos y herramientas sueltas que no escalan ni se integran.",
      "Operations depend on spreadsheets, email and loose tools that do not scale or integrate."
    ),
    approach: L(
      "Definimos el alcance con historias de usuario, diseñamos la arquitectura y entregamos por iteraciones con un entorno de pruebas visible para ti.",
      "We define the scope with user stories, design the architecture and deliver in iterations with a test environment you can see."
    ),
    benefits: LL(
      ["Software propio adaptado a tu proceso", "Datos centralizados y con permisos", "Código mantenible y documentado", "Base para crecer por módulos"],
      ["Your own software, shaped to your process", "Centralised data with permissions", "Maintainable, documented code", "A base to grow module by module"]
    ),
    outcomes: LL(
      ["Plataforma en producción con usuarios reales", "Procesos manuales reemplazados", "Indicadores disponibles en tiempo real"],
      ["A platform in production with real users", "Manual processes replaced", "Indicators available in real time"]
    ),
    idealClient: L("Empresas, instituciones y profesionales que necesitan un canal o sistema propio.", "Companies, institutions and professionals who need their own channel or system."),
    useCases: LL(
      ["Sitio corporativo con captación de leads", "CRM o ERP a la medida del proceso", "Plataforma SaaS para vender un servicio"],
      ["A corporate website that captures leads", "A CRM or ERP shaped to the process", "A SaaS platform to sell a service"]
    ),
    scope: L(
      "Incluye levantamiento de requisitos, diseño UX/UI, desarrollo front-end y back-end, pruebas, despliegue y capacitación de uso.",
      "Includes requirements gathering, UX/UI design, front-end and back-end development, testing, deployment and user training."
    ),
    deliverables: LL(
      ["Aplicación o sitio en producción", "Código fuente en tu repositorio", "Documentación técnica y de usuario", "Acceso a panel de administración"],
      ["Application or site in production", "Source code in your repository", "Technical and user documentation", "Access to the admin panel"]
    ),
    included: LL(
      ["Diseño responsive para móvil y escritorio", "SEO técnico base y accesibilidad", "Pruebas antes de cada entrega", "30 días de garantía sobre lo entregado"],
      ["Responsive design for mobile and desktop", "Baseline technical SEO and accessibility", "Testing before every delivery", "30-day warranty on what is delivered"]
    ),
    excluded: LL(
      ["Hosting, dominio y certificados de pago", "Producción de contenidos y fotografías", "Funcionalidades fuera del alcance aprobado", "Mantenimiento mensual (plan aparte)"],
      ["Paid hosting, domain and certificates", "Content and photo production", "Features outside the approved scope", "Monthly maintenance (separate plan)"]
    ),
    costVariables: LL(
      ["Número de módulos, roles y pantallas", "Integraciones con otros sistemas", "Pasarela de pagos y facturación", "Volumen de datos y usuarios"],
      ["Number of modules, roles and screens", "Integrations with other systems", "Payment gateway and invoicing", "Data and user volume"]
    ),
    externalCosts: LL(
      ["Hosting, dominio y base de datos", "Pasarela de pagos (comisiones)", "Licencias o APIs de terceros"],
      ["Hosting, domain and database", "Payment gateway (fees)", "Third-party licences or APIs"]
    ),
    faqs: [
      {
        question: L("¿El código queda a mi nombre?", "Do I own the code?"),
        answer: L(
          "Sí. El código se entrega en tu repositorio y las cuentas de servicios quedan a nombre de tu organización.",
          "Yes. The code is delivered to your repository and service accounts are set up under your organisation's name."
        ),
      },
      {
        question: L("¿Puedo ampliar el sistema después?", "Can I extend the system later?"),
        answer: L(
          "Sí. La arquitectura es modular para sumar funcionalidades por fases sin rehacer lo construido.",
          "Yes. The architecture is modular so features can be added in phases without rebuilding."
        ),
      },
    ],
    cta: L("Cotizar mi proyecto de software", "Quote my software project"),
    crossSell: "presencia-digital-crecimiento/seo-tecnico",
  },
  "analitica-datos-bi": {
    problemSolved: L(
      "Los datos están dispersos, los informes se arman a mano y las decisiones se toman sin cifras confiables.",
      "Data is scattered, reports are built by hand and decisions are made without reliable figures."
    ),
    approach: L(
      "Definimos primero las preguntas del negocio y los KPI, luego integramos y limpiamos las fuentes y construimos tableros que se actualizan solos.",
      "We first define the business questions and KPIs, then integrate and clean the sources and build dashboards that refresh themselves."
    ),
    benefits: LL(
      ["Una sola versión de las cifras", "Informes que se actualizan solos", "Indicadores con meta y responsable", "Decisiones basadas en evidencia"],
      ["One version of the numbers", "Reports that refresh themselves", "Indicators with target and owner", "Evidence-based decisions"]
    ),
    outcomes: LL(
      ["Tablero en uso por la dirección", "Horas de elaboración de informes recuperadas", "Calidad de datos medida y mejorada"],
      ["A dashboard used by leadership", "Hours of report-building recovered", "Data quality measured and improved"]
    ),
    idealClient: L("Organizaciones con datos en varias fuentes que necesitan indicadores para decidir.", "Organisations with data in several sources that need indicators to decide."),
    useCases: LL(
      ["Tablero de ventas y cartera", "Indicadores de operación por sede", "Pronóstico de demanda o deserción"],
      ["A sales and receivables dashboard", "Operating indicators by site", "Demand or churn forecasting"]
    ),
    scope: L(
      "Incluye definición de KPI, conexión de fuentes, modelamiento, tablero publicado con permisos y capacitación de lectura.",
      "Includes KPI definition, source connection, modelling, a published dashboard with permissions and training on reading it."
    ),
    deliverables: LL(
      ["Ficha técnica de indicadores", "Modelo de datos documentado", "Tablero publicado y programado", "Sesión de capacitación"],
      ["Indicator specification sheet", "Documented data model", "Published, scheduled dashboard", "Training session"]
    ),
    included: LL(
      ["Conexión a las fuentes acordadas", "Actualización programada", "Permisos por rol", "Ajustes tras la primera semana de uso"],
      ["Connection to the agreed sources", "Scheduled refresh", "Role-based permissions", "Adjustments after the first week of use"]
    ),
    excluded: LL(
      ["Licencias de Power BI o Tableau", "Corrección de datos en los sistemas de origen", "Fuentes no acordadas en el alcance", "Soporte mensual (plan aparte)"],
      ["Power BI or Tableau licences", "Fixing data in the source systems", "Sources not agreed in scope", "Monthly support (separate plan)"]
    ),
    costVariables: LL(
      ["Número y tipo de fuentes de datos", "Calidad inicial de los datos", "Cantidad de tableros e indicadores", "Frecuencia de actualización"],
      ["Number and type of data sources", "Initial data quality", "Number of dashboards and indicators", "Refresh frequency"]
    ),
    externalCosts: LL(
      ["Licencias de Power BI Pro o Tableau", "Base de datos o almacenamiento en la nube", "Conectores de terceros"],
      ["Power BI Pro or Tableau licences", "Cloud database or storage", "Third-party connectors"]
    ),
    faqs: [
      {
        question: L("¿Necesito licencias de Power BI?", "Do I need Power BI licences?"),
        answer: L(
          "Para compartir tableros dentro de la organización normalmente sí (Power BI Pro); te indicamos la opción más económica para tu caso.",
          "To share dashboards inside the organisation you usually do (Power BI Pro); we point you to the cheapest option for your case."
        ),
      },
      {
        question: L("¿Qué pasa si mis datos están desordenados?", "What if my data is messy?"),
        answer: L(
          "Lo medimos en el diagnóstico y lo incluimos como limpieza y reglas de calidad; es parte normal del proyecto.",
          "We measure it in the diagnosis and include it as cleaning and quality rules; it is a normal part of the project."
        ),
      },
    ],
    cta: L("Solicitar diagnóstico de datos", "Request a data diagnosis"),
    crossSell: "ia-automatizacion/modelos-predictivos",
  },
  ciberseguridad: {
    problemSolved: L(
      "Accesos compartidos, copias de seguridad sin probar y ningún plan si ocurre un incidente.",
      "Shared access, untested backups and no plan if an incident happens."
    ),
    approach: L(
      "Evaluamos con referencia a NIST CSF e ISO/IEC 27001, priorizamos por riesgo y costo, implementamos controles prácticos y dejamos capacidad instalada.",
      "We assess against NIST CSF and ISO/IEC 27001 as reference, prioritise by risk and cost, implement practical controls and leave in-house capability."
    ),
    benefits: LL(
      ["Riesgos conocidos y priorizados", "Accesos y contraseñas bajo control", "Copias de seguridad que sí se restauran", "Equipo preparado ante incidentes"],
      ["Known, prioritised risks", "Access and passwords under control", "Backups that actually restore", "A team ready for incidents"]
    ),
    outcomes: LL(
      ["Matriz de riesgos y plan de mejora", "Controles críticos implementados", "Personal capacitado en buenas prácticas"],
      ["A risk matrix and improvement plan", "Critical controls in place", "Staff trained in good practice"]
    ),
    idealClient: L("PYMEs, instituciones y entidades que manejan información sensible sin un área de seguridad dedicada.", "SMEs, institutions and entities that handle sensitive information without a dedicated security team."),
    useCases: LL(
      ["Diagnóstico de postura de seguridad", "Plan de respaldo y recuperación", "Política de accesos y contraseñas"],
      ["A security posture assessment", "A backup and recovery plan", "An access and password policy"]
    ),
    scope: L(
      "Incluye entrevistas, revisión de configuraciones y controles, matriz de riesgos, recomendaciones priorizadas y acompañamiento en controles críticos.",
      "Includes interviews, configuration and control review, a risk matrix, prioritised recommendations and support on critical controls."
    ),
    deliverables: LL(
      ["Informe de diagnóstico", "Matriz de riesgos", "Plan de mejora priorizado", "Políticas o procedimientos acordados"],
      ["Assessment report", "Risk matrix", "Prioritised improvement plan", "Agreed policies or procedures"]
    ),
    included: LL(
      ["Revisión pasiva de configuraciones", "Sesión de presentación de hallazgos", "Acompañamiento en controles críticos", "Material de concienciación básico"],
      ["Passive configuration review", "A findings presentation session", "Support on critical controls", "Basic awareness material"]
    ),
    excluded: LL(
      ["Pruebas de penetración certificadas", "Auditorías regulatorias o de certificación ISO", "Licencias de herramientas de seguridad", "Monitoreo 24/7 de un SOC"],
      ["Certified penetration testing", "Regulatory or ISO certification audits", "Security tool licences", "24/7 SOC monitoring"]
    ),
    costVariables: LL(
      ["Número de sedes, equipos y sistemas", "Sensibilidad de la información", "Controles a implementar", "Disponibilidad del equipo interno"],
      ["Number of sites, devices and systems", "Sensitivity of the information", "Controls to implement", "Availability of the internal team"]
    ),
    externalCosts: LL(
      ["Licencias de antivirus, gestor de contraseñas o respaldo", "Almacenamiento para copias de seguridad", "Aliados para pruebas ofensivas o auditoría"],
      ["Antivirus, password-manager or backup licences", "Storage for backups", "Partners for offensive testing or audits"]
    ),
    faqs: [
      {
        question: L("¿Hacen pruebas de penetración?", "Do you run penetration tests?"),
        answer: L(
          "Nuestro alcance es consultivo y de revisión pasiva. Si necesitas pruebas ofensivas certificadas, las articulamos con aliados especializados.",
          "Our scope is advisory and passive review. If you need certified offensive testing, we arrange it with specialised partners."
        ),
      },
      {
        question: L("¿Esto me certifica en ISO 27001?", "Does this certify me for ISO 27001?"),
        answer: L(
          "No. Usamos ISO/IEC 27001 como referencia; la certificación la otorga un organismo acreditado.",
          "No. We use ISO/IEC 27001 as a reference; certification is granted by an accredited body."
        ),
      },
    ],
    cta: L("Solicitar diagnóstico de seguridad", "Request a security assessment"),
    crossSell: "cloud-infraestructura-iot/respaldos",
  },
  "cloud-infraestructura-iot": {
    problemSolved: L(
      "Despliegues manuales, servidores sin monitoreo y contacto físico con clientes que no deja rastro digital.",
      "Manual deployments, unmonitored servers and in-person customer contact that leaves no digital trace."
    ),
    approach: L(
      "Diseñamos la arquitectura por costo y confiabilidad, automatizamos despliegues y conectamos el mundo físico (NFC, QR, IoT) con tus sistemas.",
      "We design the architecture for cost and reliability, automate deployments and connect the physical world (NFC, QR, IoT) to your systems."
    ),
    benefits: LL(
      ["Despliegues repetibles y sin sorpresas", "Costos de nube controlados", "Respaldos y monitoreo activos", "Cada contacto físico registrado"],
      ["Repeatable, surprise-free deployments", "Controlled cloud costs", "Active backups and monitoring", "Every physical contact recorded"]
    ),
    outcomes: LL(
      ["Infraestructura documentada y monitoreada", "Tiempo de despliegue reducido", "Puntos físicos conectados al CRM"],
      ["Documented, monitored infrastructure", "Shorter deployment time", "Physical touchpoints connected to the CRM"]
    ),
    idealClient: L("Empresas que despliegan software propio o quieren conectar puntos de venta y eventos con lo digital.", "Companies that deploy their own software or want to connect points of sale and events with digital."),
    useCases: LL(
      ["Migración de un servidor local a la nube", "Pipeline CI/CD para una aplicación web", "Tarjetas y stands NFC conectados a WhatsApp y reseñas"],
      ["Moving an on-premise server to the cloud", "A CI/CD pipeline for a web app", "NFC cards and stands linked to WhatsApp and reviews"]
    ),
    scope: L(
      "Incluye diagnóstico del entorno, diseño de arquitectura, configuración, automatización, pruebas y documentación; en NFC, diseño, programación y vinculación de los dispositivos.",
      "Includes an environment assessment, architecture design, configuration, automation, testing and documentation; for NFC, design, programming and linking of the devices."
    ),
    deliverables: LL(
      ["Diagrama de arquitectura", "Entornos configurados", "Pipeline o scripts de despliegue", "Dispositivos NFC programados (si aplica)"],
      ["Architecture diagram", "Configured environments", "Deployment pipeline or scripts", "Programmed NFC devices (if applicable)"]
    ),
    included: LL(
      ["Configuración de seguridad base", "Monitoreo y alertas iniciales", "Documentación de operación", "Pruebas de restauración"],
      ["Baseline security configuration", "Initial monitoring and alerts", "Operating documentation", "Restore tests"]
    ),
    excluded: LL(
      ["Costos del proveedor cloud", "Dispositivos físicos, impresión y envío", "Hardware de red o servidores", "Administración mensual (plan aparte)"],
      ["Cloud provider costs", "Physical devices, printing and shipping", "Network hardware or servers", "Monthly administration (separate plan)"]
    ),
    costVariables: LL(
      ["Número de aplicaciones y entornos", "Volumen de datos a migrar", "Cantidad y material de dispositivos NFC", "Nivel de disponibilidad requerido"],
      ["Number of applications and environments", "Volume of data to migrate", "Quantity and material of NFC devices", "Required availability level"]
    ),
    externalCosts: LL(
      ["Facturación de AWS, Azure u otro proveedor", "Dominios y certificados", "Tarjetas, pines o stands NFC (material, impresión y envío)"],
      ["AWS, Azure or other provider billing", "Domains and certificates", "NFC cards, pins or stands (material, printing and shipping)"]
    ),
    faqs: [
      {
        question: L("¿Cuánto cuesta la nube al mes?", "How much will the cloud cost per month?"),
        answer: L(
          "Depende del uso; en el diseño estimamos el costo mensual del proveedor y lo optimizamos antes de desplegar.",
          "It depends on usage; during design we estimate the provider's monthly cost and optimise it before deploying."
        ),
      },
      {
        question: L("¿Las tarjetas NFC funcionan con cualquier teléfono?", "Do NFC cards work with any phone?"),
        answer: L(
          "Con la mayoría de teléfonos actuales; para los que no leen NFC, cada tarjeta lleva también un código QR.",
          "With most current phones; for those that cannot read NFC, every card also carries a QR code."
        ),
      },
    ],
    cta: L("Cotizar infraestructura o NFC", "Quote infrastructure or NFC"),
    crossSell: "ciberseguridad/estrategia-copias-seguridad",
  },
  "presencia-digital-crecimiento": {
    problemSolved: L(
      "El negocio no aparece en Google y las visitas se van sin escribir, agendar ni comprar.",
      "The business does not show up on Google and visitors leave without writing, booking or buying."
    ),
    approach: L(
      "Auditamos lo técnico y el contenido, configuramos la medición y mejoramos por prioridad; el posicionamiento continuo se contrata aparte del desarrollo.",
      "We audit the technical side and the content, set up measurement and improve by priority; ongoing ranking work is contracted separately from development."
    ),
    benefits: LL(
      ["Más visibilidad en búsquedas y mapas", "Medición clara de visitas y conversiones", "Sitio más rápido y accesible", "Canales comerciales conectados"],
      ["More visibility in searches and maps", "Clear measurement of visits and conversions", "A faster, more accessible site", "Connected sales channels"]
    ),
    outcomes: LL(
      ["Auditoría con plan priorizado", "Medición configurada y validada", "Mejoras técnicas implementadas"],
      ["An audit with a prioritised plan", "Measurement set up and validated", "Technical improvements in place"]
    ),
    idealClient: L("Negocios locales, profesionales y empresas que dependen de ser encontrados en línea.", "Local businesses, professionals and companies that depend on being found online."),
    useCases: LL(
      ["SEO local para una clínica o comercio", "Medición de conversiones de una landing", "Optimización del perfil de Google Business"],
      ["Local SEO for a clinic or shop", "Conversion tracking for a landing page", "Optimising the Google Business profile"]
    ),
    scope: L(
      "Incluye auditoría técnica y de contenidos, configuración de analítica, implementación de mejoras priorizadas e informe de resultados.",
      "Includes a technical and content audit, analytics setup, implementation of prioritised improvements and a results report."
    ),
    deliverables: LL(
      ["Informe de auditoría", "Plan de mejoras priorizado", "Medición configurada", "Informe de resultados"],
      ["Audit report", "Prioritised improvement plan", "Measurement setup", "Results report"]
    ),
    included: LL(
      ["Revisión de velocidad e indexación", "Datos estructurados básicos", "Configuración de eventos y conversiones", "Sesión de entrega de resultados"],
      ["Speed and indexing review", "Basic structured data", "Event and conversion setup", "A results hand-over session"]
    ),
    excluded: LL(
      ["Inversión en pauta publicitaria", "Producción continua de contenidos", "Garantía de posiciones en Google", "Servicio mensual (plan aparte)"],
      ["Ad spend", "Ongoing content production", "Guaranteed positions on Google", "Monthly service (separate plan)"]
    ),
    costVariables: LL(
      ["Tamaño del sitio y número de páginas", "Competencia del sector", "Número de ubicaciones", "Herramientas de medición requeridas"],
      ["Site size and number of pages", "Competition in the sector", "Number of locations", "Required measurement tools"]
    ),
    externalCosts: LL(
      ["Herramientas SEO de pago (si se requieren)", "Inversión en anuncios", "Hosting o mejoras de servidor"],
      ["Paid SEO tools (if needed)", "Ad spend", "Hosting or server upgrades"]
    ),
    faqs: [
      {
        question: L("¿Garantizan el primer lugar en Google?", "Do you guarantee first place on Google?"),
        answer: L(
          "No. Nadie puede garantizarlo; trabajamos los factores que dependen de ti y medimos la evolución.",
          "No. Nobody can guarantee it; we work on the factors you control and measure progress."
        ),
      },
      {
        question: L("¿En cuánto tiempo se ven resultados?", "How soon will I see results?"),
        answer: L(
          "Las mejoras técnicas se notan en semanas; el posicionamiento orgánico suele tomar meses.",
          "Technical improvements show within weeks; organic ranking usually takes months."
        ),
      },
    ],
    cta: L("Solicitar auditoría digital", "Request a digital audit"),
    crossSell: "desarrollo-software/landing-pages",
  },
  "consultoria-empresarial": {
    problemSolved: L(
      "La operación depende del dueño: procesos sin documentar, decisiones sin indicadores y equipos sin rumbo claro.",
      "The business depends on its owner: undocumented processes, decisions without indicators and teams without a clear course."
    ),
    approach: L(
      "Diagnosticamos con entrevistas y datos, priorizamos con la dirección y acompañamos la implementación con indicadores medibles.",
      "We diagnose with interviews and data, prioritise with leadership and support implementation with measurable indicators."
    ),
    benefits: LL(
      ["Procesos documentados y medibles", "Prioridades claras para la dirección", "Equipos con roles definidos", "Base ordenada para digitalizar"],
      ["Documented, measurable processes", "Clear priorities for leadership", "Teams with defined roles", "An orderly base for digitalisation"]
    ),
    outcomes: LL(
      ["Diagnóstico con hallazgos priorizados", "Plan con metas e indicadores", "Procesos clave rediseñados"],
      ["A diagnosis with prioritised findings", "A plan with targets and indicators", "Key processes redesigned"]
    ),
    idealClient: L("PYMEs, empresas familiares e instituciones que quieren crecer con orden.", "SMEs, family businesses and institutions that want to grow with order."),
    useCases: LL(
      ["Plan estratégico a tres años", "Modelamiento BPM de un proceso crítico", "Hoja de ruta de transformación digital"],
      ["A three-year strategic plan", "BPM modelling of a critical process", "A digital transformation roadmap"]
    ),
    scope: L(
      "Incluye levantamiento de información, talleres con el equipo, análisis, documento de recomendaciones y acompañamiento inicial.",
      "Includes information gathering, team workshops, analysis, a recommendations document and initial support."
    ),
    deliverables: LL(
      ["Informe de diagnóstico", "Mapa o modelo de procesos", "Plan de acción con indicadores", "Sesión de presentación a la dirección"],
      ["Diagnosis report", "Process map or model", "Action plan with indicators", "A presentation session for leadership"]
    ),
    included: LL(
      ["Entrevistas y talleres con el equipo", "Revisión de documentos existentes", "Plantillas e instrumentos de seguimiento", "Una sesión de seguimiento"],
      ["Interviews and workshops with the team", "Review of existing documents", "Templates and follow-up tools", "One follow-up session"]
    ),
    excluded: LL(
      ["Implementación de software", "Asesoría legal, contable o tributaria", "Desplazamientos fuera de la ciudad", "Acompañamiento mensual (plan aparte)"],
      ["Software implementation", "Legal, accounting or tax advice", "Travel outside the city", "Monthly support (separate plan)"]
    ),
    costVariables: LL(
      ["Tamaño de la organización y número de áreas", "Cantidad de procesos a intervenir", "Profundidad del diagnóstico", "Duración del acompañamiento"],
      ["Organisation size and number of areas", "Number of processes involved", "Depth of the diagnosis", "Length of the support"]
    ),
    externalCosts: LL(
      ["Desplazamientos y viáticos (si aplican)", "Licencias de herramientas de modelamiento", "Logística de talleres presenciales"],
      ["Travel and expenses (if applicable)", "Modelling tool licences", "Logistics for in-person workshops"]
    ),
    faqs: [
      {
        question: L("¿Trabajan con empresas pequeñas?", "Do you work with small companies?"),
        answer: L(
          "Sí. Ajustamos el alcance al tamaño y al momento de la organización.",
          "Yes. We scale the scope to the size and stage of the organisation."
        ),
      },
      {
        question: L("¿Incluye asesoría legal o tributaria?", "Does it include legal or tax advice?"),
        answer: L(
          "No. Cuando se requiere, recomendamos involucrar a un profesional de esa área.",
          "No. When it is needed, we recommend involving a professional in that field."
        ),
      },
    ],
    cta: L("Solicitar diagnóstico empresarial", "Request a business diagnosis"),
    crossSell: "analitica-datos-bi/tableros-ejecutivos",
  },
  "formulacion-gestion-proyectos": {
    problemSolved: L(
      "Ideas valiosas sin problema bien definido, indicadores ni presupuesto que resistan una evaluación técnica.",
      "Valuable ideas without a well-defined problem, indicators or a budget that can survive a technical evaluation."
    ),
    approach: L(
      "Separamos formulación, evaluación, ejecución y seguimiento; aplicamos MGA, marco lógico o la guía de la convocatoria, con rigor y transparencia sobre la aprobación externa.",
      "We separate formulation, evaluation, execution and monitoring; we apply MGA, the logical framework or the call's guide, with rigour and transparency about external approval."
    ),
    benefits: LL(
      ["Proyecto coherente de punta a punta", "Indicadores medibles y verificables", "Presupuesto y cronograma realistas", "Seguimiento ordenado en la ejecución"],
      ["A coherent project end to end", "Measurable, verifiable indicators", "Realistic budget and schedule", "Orderly monitoring during execution"]
    ),
    outcomes: LL(
      ["Proyecto formulado y documentado", "Matriz de marco lógico e indicadores", "Plan de seguimiento listo para ejecutar"],
      ["A formulated, documented project", "A logical framework matrix and indicators", "A monitoring plan ready to run"]
    ),
    idealClient: L("Alcaldías, entidades públicas, universidades y organizaciones que buscan financiación o dirigen proyectos.", "Municipalities, public entities, universities and organisations seeking funding or running projects."),
    useCases: LL(
      ["Proyecto de inversión pública en MGA Web", "Proyecto CTeI para una convocatoria", "Dirección y seguimiento de un proyecto en ejecución"],
      ["A public investment project in MGA Web", "An STI project for a funding call", "Direction and monitoring of a running project"]
    ),
    scope: L(
      "Incluye identificación del problema, árboles, análisis de actores, alternativas, marco lógico, indicadores, presupuesto, cronograma y documento final.",
      "Includes problem identification, trees, stakeholder analysis, alternatives, logical framework, indicators, budget, schedule and the final document."
    ),
    deliverables: LL(
      ["Documento técnico del proyecto", "Árboles de problemas y objetivos", "Matriz de marco lógico", "Presupuesto y cronograma"],
      ["Project technical document", "Problem and objective trees", "Logical framework matrix", "Budget and schedule"]
    ),
    included: LL(
      ["Talleres con el equipo formulador", "Revisión de la guía o términos de referencia", "Ajustes según observaciones de forma", "Capacitación en la metodología"],
      ["Workshops with the formulating team", "Review of the guide or terms of reference", "Changes for formal observations", "Training in the methodology"]
    ),
    excluded: LL(
      ["Garantía de aprobación o financiación", "Estudios de diseño de ingeniería de detalle", "Trámites ante entidades", "Desplazamientos fuera de la ciudad"],
      ["Guaranteed approval or funding", "Detailed engineering design studies", "Filings with public bodies", "Travel outside the city"]
    ),
    costVariables: LL(
      ["Tipo y monto del proyecto", "Requisitos de la convocatoria", "Estudios previos disponibles", "Número de componentes"],
      ["Project type and amount", "Call requirements", "Available prior studies", "Number of components"]
    ),
    externalCosts: LL(
      ["Estudios técnicos especializados", "Desplazamientos y viáticos", "Certificaciones o pólizas exigidas"],
      ["Specialised technical studies", "Travel and expenses", "Required certificates or insurance"]
    ),
    faqs: [
      {
        question: L("¿Garantizan que el proyecto sea aprobado?", "Do you guarantee the project will be approved?"),
        answer: L(
          "No. La aprobación depende de la entidad evaluadora; garantizamos rigor metodológico y coherencia del documento.",
          "No. Approval depends on the evaluating body; we guarantee methodological rigour and a coherent document."
        ),
      },
      {
        question: L("¿Tienen experiencia con la MGA?", "Do you have MGA experience?"),
        answer: L(
          "Sí. El fundador ha asesorado formulación con MGA para entidades territoriales y acompañado planes de desarrollo.",
          "Yes. The founder has advised MGA formulation for local governments and supported development plans."
        ),
      },
    ],
    cta: L("Solicitar acompañamiento de proyecto", "Request project support"),
    crossSell: "consultoria-empresarial/planeacion-estrategica",
  },
  "formacion-mentorias-academia": {
    problemSolved: L(
      "Equipos que no adoptan las herramientas y estudiantes o profesionales que se estancan sin guía técnica.",
      "Teams that do not adopt the tools and students or professionals who stall without technical guidance."
    ),
    approach: L(
      "Diagnosticamos el nivel, diseñamos una ruta práctica y acompañamos con ejercicios reales, siempre respetando la autoría e integridad académica.",
      "We assess the level, design a practical path and support with real exercises, always respecting authorship and academic integrity."
    ),
    benefits: LL(
      ["Aprendizaje aplicado a casos reales", "Ruta ajustada al nivel de cada persona", "Retroalimentación técnica directa", "Autonomía para continuar"],
      ["Learning applied to real cases", "A path matched to each person's level", "Direct technical feedback", "Autonomy to keep going"]
    ),
    outcomes: LL(
      ["Habilidades nuevas aplicadas en el trabajo", "Proyecto o portafolio fortalecido", "Plan de estudio para continuar"],
      ["New skills applied at work", "A stronger project or portfolio", "A study plan to continue"]
    ),
    idealClient: L("Equipos de empresa, profesionales, estudiantes de pregrado y posgrado e instituciones educativas.", "Company teams, professionals, undergraduate and postgraduate students and educational institutions."),
    useCases: LL(
      ["Taller de IA aplicada para un equipo comercial", "Mentoría en Power BI para analistas", "Orientación metodológica de un proyecto de grado"],
      ["An applied AI workshop for a sales team", "Power BI mentoring for analysts", "Methodological guidance on a degree project"]
    ),
    scope: L(
      "Incluye diagnóstico de nivel, plan de sesiones, materiales, ejercicios prácticos y retroalimentación; el trabajo académico lo realiza el estudiante.",
      "Includes a level assessment, a session plan, materials, practical exercises and feedback; academic work is done by the student."
    ),
    deliverables: LL(
      ["Plan de formación o mentoría", "Materiales y ejercicios", "Grabaciones o notas de sesión (si aplica)", "Retroalimentación escrita"],
      ["Training or mentoring plan", "Materials and exercises", "Session recordings or notes (if applicable)", "Written feedback"]
    ),
    included: LL(
      ["Sesiones en vivo en línea", "Material de apoyo", "Resolución de dudas entre sesiones", "Certificado de asistencia (programas)"],
      ["Live online sessions", "Supporting material", "Questions answered between sessions", "Attendance certificate (programmes)"]
    ),
    excluded: LL(
      ["Redacción de trabajos académicos por el estudiante", "Licencias de software", "Sesiones presenciales fuera de la ciudad", "Certificaciones de terceros"],
      ["Writing academic work for the student", "Software licences", "In-person sessions outside the city", "Third-party certifications"]
    ),
    costVariables: LL(
      ["Número de horas o sesiones", "Número de participantes", "Nivel y especialización del tema", "Modalidad virtual o presencial"],
      ["Number of hours or sessions", "Number of participants", "Level and specialisation of the topic", "Online or in-person format"]
    ),
    externalCosts: LL(
      ["Licencias de herramientas (Power BI, IDE de pago)", "Plataformas de formación", "Desplazamientos (presencial)"],
      ["Tool licences (Power BI, paid IDEs)", "Learning platforms", "Travel (in person)"]
    ),
    faqs: [
      {
        question: L("¿Me hacen la tesis o el trabajo de grado?", "Will you write my thesis or degree project?"),
        answer: L(
          "No. Orientamos la metodología, revisamos y te preparamos para sustentar; el trabajo es tuyo.",
          "No. We guide the methodology, review and prepare you to defend; the work is yours."
        ),
      },
      {
        question: L("¿Tienen experiencia formando personas?", "Do you have teaching experience?"),
        answer: L(
          "Sí. El fundador ha sido mentor y docente en programas como Talento TECH y la Universidad de Antioquia, con más de 500 personas formadas.",
          "Yes. The founder has mentored and taught in programmes such as Talento TECH and the University of Antioquia, with 500+ people trained."
        ),
      },
    ],
    cta: L("Agendar mentoría o taller", "Book mentoring or a workshop"),
    crossSell: "ia-automatizacion/capacitacion-adopcion-ia",
  },
};

const PAYMENT_TERMS = L(
  "Proyectos: 50 % al aprobar la propuesta y 50 % contra entrega (o por hitos en proyectos largos). Horas y mentorías: pago anticipado. Planes mensuales: pago mes anticipado.",
  "Projects: 50% on approving the proposal and 50% on delivery (or by milestones on long projects). Hours and mentoring: paid in advance. Monthly plans: paid a month in advance."
);

function resolvePrice(ref: string | null): { cop: number; unit: PricingUnit; modality: ContractModality } {
  if (!ref) return { cop: 0, unit: "Cotización personalizada", modality: "Proyecto" };
  if (ref.startsWith("plan:")) {
    const plan = recurringPlans.find((p) => p.id === ref.slice(5));
    if (!plan) throw new Error(`Unknown plan ${ref}`);
    return { cop: plan.fromCop, unit: "Por mes", modality: "Recurrente" };
  }
  const line = tariffById(ref);
  if (!line) throw new Error(`Unknown tariff ${ref}`);
  const modality: ContractModality = line.unit === "Por hora" ? "Horas" : line.unit === "Por mes" ? "Recurrente" : line.unit === "Por unidad" ? "Producto" : "Proyecto";
  return { cop: line.fromCop, unit: line.unit, modality };
}

function durationFor(cop: number, unit: PricingUnit): LocalizedString {
  if (unit === "Por hora") return L("Sesiones de 60 minutos, a tu ritmo", "60-minute sessions, at your pace");
  if (unit === "Por mes") return L("Servicio mensual continuo", "Ongoing monthly service");
  if (unit === "Por unidad") return L("5 a 10 días hábiles de producción", "5 to 10 business days of production");
  if (unit === "Cotización personalizada") return L("Se define en el diagnóstico", "Set during the diagnosis");
  if (cop < 1000000) return L("1 a 2 semanas", "1 to 2 weeks");
  if (cop < 3000000) return L("2 a 4 semanas", "2 to 4 weeks");
  if (cop < 6000000) return L("4 a 8 semanas", "4 to 8 weeks");
  return L("8 a 16 semanas, por fases", "8 to 16 weeks, in phases");
}

const COMMON_FAQ = {
  question: L("¿El precio incluye costos de terceros?", "Does the price include third-party costs?"),
  answer: L(
    "No. Hosting, licencias, consumo de APIs, dispositivos y otros costos de terceros se facturan aparte y te los informamos antes de empezar.",
    "No. Hosting, licences, API usage, devices and other third-party costs are billed separately and we tell you about them before starting."
  ),
};

function buildSheets(): ServiceSheet[] {
  const all: ServiceSheet[] = [];
  for (const unit of units) {
    const seeds = SEEDS[unit.id];
    const t = TEMPLATES[unit.id];
    seeds.forEach(([slug, nameEs, nameEn, shortEs, shortEn, ref], index) => {
      const price = resolvePrice(ref);
      const neighbours = [seeds[(index + 1) % seeds.length][0], seeds[(index + 2) % seeds.length][0]].map((s) => `${unit.id}/${s}`);
      all.push({
        id: `${unit.id}/${slug}`,
        slug,
        unitId: unit.id,
        name: L(nameEs, nameEn),
        shortDescription: L(shortEs, shortEn),
        fullDescription: L(`${shortEs} ${t.approach.es}`, `${shortEn} ${t.approach.en}`),
        problemSolved: t.problemSolved,
        solutionApproach: t.approach,
        benefits: t.benefits,
        expectedOutcomes: t.outcomes,
        idealClient: t.idealClient,
        useCases: t.useCases,
        scope: t.scope,
        deliverables: t.deliverables,
        included: t.included,
        excluded: t.excluded,
        startingPriceCop: price.cop,
        pricingUnit: price.unit,
        tariffId: ref,
        contractModality: price.modality,
        estimatedDuration: durationFor(price.cop, price.unit),
        costVariables: t.costVariables,
        externalCosts: LL([...new Set([...t.externalCosts.es, ...THIRD_PARTY.es.slice(0, 1)])], [...new Set([...t.externalCosts.en, ...THIRD_PARTY.en.slice(0, 1)])]),
        paymentTerms: PAYMENT_TERMS,
        requiresDiscovery: price.unit === "Cotización personalizada" || price.cop >= 4000000,
        faqs: [...t.faqs, COMMON_FAQ],
        complementaryServiceIds: [...neighbours, t.crossSell],
        ctaLabel: t.cta,
      });
    });
  }
  return all;
}

export const services: ServiceSheet[] = buildSheets();

export const servicesByUnit = (unitId: BusinessUnitId): ServiceSheet[] => services.filter((s) => s.unitId === unitId);

export const serviceById = (id: string): ServiceSheet | undefined => services.find((s) => s.id === id);

export const getService = (unitId: string, slug: string): ServiceSheet | undefined => services.find((s) => s.unitId === unitId && s.slug === slug);
