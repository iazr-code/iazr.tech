import type { LocalizedString } from "@/lib/types/iazr";

/**
 * The hero city: five typical Colombian MiPymes, each transformed by three
 * IA-ZR solutions. A solution points at a real service sheet (its price comes
 * from there, never from here) and names the 3D effect that shows it. Pure
 * data with no catalogue imports: the 3D scene reads it directly, while names,
 * prices and links reach the page through cityView() in views.ts.
 */

export type CityBusinessId = "tienda" | "restaurante" | "clinica" | "taller" | "oficina";

export const CITY_BUSINESS_IDS: readonly CityBusinessId[] = ["tienda", "restaurante", "clinica", "taller", "oficina"];

/** How a solution shows in 3D (components/world/scenes/city/effects.tsx). */
export type SolutionEffect = "screen" | "pin" | "bars" | "rings" | "bubbles" | "shield" | "pulses" | "growth";

export type EffectVariant = "web" | "calendar" | "class" | "board" | "map" | "stars" | "qr" | "sensors" | "cloud" | "flow";

export type CitySolution = {
  id: string;
  label: LocalizedString;
  /** ServiceSheet id (`unit/slug`) in servicesCatalog. */
  serviceId: string;
  effect: SolutionEffect;
  variant?: EffectVariant;
};

export type CityBusiness = {
  id: CityBusinessId;
  name: LocalizedString;
  /** The business with its article, for the WhatsApp brief ("una tienda", "a shop"). */
  as: LocalizedString;
  solutions: [CitySolution, CitySolution, CitySolution];
};

const L = (es: string, en: string): LocalizedString => ({ es, en });

export const cityBusinesses: CityBusiness[] = [
  {
    id: "tienda",
    name: L("Tienda", "Shop"),
    as: L("una tienda", "a shop"),
    solutions: [
      { id: "web", label: L("Página web", "Website"), serviceId: "desarrollo-software/landing-pages", effect: "screen", variant: "web" },
      { id: "maps", label: L("En Google Maps", "On Google Maps"), serviceId: "presencia-digital-crecimiento/google-business-profile", effect: "pin", variant: "map" },
      { id: "ventas", label: L("Ventas e inventario en un tablero", "Sales and stock on one dashboard"), serviceId: "analitica-datos-bi/tableros-operativos", effect: "bars" },
    ],
  },
  {
    id: "restaurante",
    name: L("Restaurante", "Restaurant"),
    as: L("un restaurante", "a restaurant"),
    solutions: [
      { id: "qr", label: L("Menú QR en las mesas", "QR menu on every table"), serviceId: "cloud-infraestructura-iot/qr-dinamicos", effect: "rings", variant: "qr" },
      { id: "whatsapp", label: L("Pedidos por WhatsApp con IA", "WhatsApp orders with AI"), serviceId: "ia-automatizacion/agentes-ia-whatsapp", effect: "bubbles" },
      { id: "resenas", label: L("Reseñas y SEO local", "Reviews and local SEO"), serviceId: "presencia-digital-crecimiento/seo-local", effect: "pin", variant: "stars" },
    ],
  },
  {
    id: "clinica",
    name: L("Clínica", "Clinic"),
    as: L("una clínica", "a clinic"),
    solutions: [
      { id: "citas", label: L("Citas con chatbot", "Appointments by chatbot"), serviceId: "ia-automatizacion/chatbots-inteligentes", effect: "screen", variant: "calendar" },
      { id: "datos", label: L("Datos de pacientes protegidos", "Patient data protected"), serviceId: "ciberseguridad/seguridad-informacion", effect: "shield" },
      { id: "respaldos", label: L("Respaldos en la nube", "Cloud backups"), serviceId: "cloud-infraestructura-iot/respaldos", effect: "pulses", variant: "cloud" },
    ],
  },
  {
    id: "taller",
    name: L("Taller", "Workshop"),
    as: L("un taller", "a workshop"),
    solutions: [
      { id: "sensores", label: L("Sensores en las máquinas", "Sensors on the machines"), serviceId: "cloud-infraestructura-iot/iot-empresas", effect: "rings", variant: "sensors" },
      { id: "produccion", label: L("Tablero de producción", "Production dashboard"), serviceId: "analitica-datos-bi/power-bi", effect: "bars" },
      { id: "financiacion", label: L("Proyecto para financiación", "A project ready for funding"), serviceId: "formulacion-gestion-proyectos/formulacion-proyectos", effect: "growth" },
    ],
  },
  {
    id: "oficina",
    name: L("Oficina", "Office"),
    as: L("una oficina", "an office"),
    solutions: [
      { id: "procesos", label: L("Procesos automatizados con IA", "Processes automated with AI"), serviceId: "ia-automatizacion/automatizacion-procesos-ia", effect: "pulses", variant: "flow" },
      { id: "equipo", label: L("Equipo capacitado", "A trained team"), serviceId: "formacion-mentorias-academia/capacitacion-herramientas-digitales", effect: "screen", variant: "class" },
      { id: "diagnostico", label: L("Diagnóstico empresarial", "Business assessment"), serviceId: "consultoria-empresarial/diagnostico-empresarial", effect: "screen", variant: "board" },
    ],
  },
];
