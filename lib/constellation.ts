import type { BusinessUnitId, LocalizedString } from "@/lib/types/iazr";

/**
 * The service map on /servicios: the IA-ZR core, the nine units evenly
 * placed on a ring around it, and every service as a satellite on its unit's
 * arc (two staggered rows). Positions are computed once on the server, in
 * the units of a fixed viewBox, and handed to the client as plain numbers.
 * Objectives ("Vender más"…) light up the units and services that serve them.
 */

export const MAP = { width: 720, height: 600 } as const;
export const CENTER = { x: MAP.width / 2, y: MAP.height / 2 } as const;
/** Units sit on this ellipse. */
export const UNIT_RING = { rx: 205, ry: 170 } as const;
/** Satellites alternate between two rows outside the units. */
export const SATELLITE_ROWS = [
  { rx: 272, ry: 226 },
  { rx: 312, ry: 260 },
] as const;
/** A unit's satellites spread this many degrees either side of its angle. */
export const SPREAD = 16;
/** Labels sit inward from the node, toward the core. */
const LABEL_OFFSET = { x: 62, y: 54 } as const;

export type Point = { x: number; y: number };
export type UnitPlacement = Point & { angle: number; label: Point; satellites: Point[] };

const round = (n: number) => Math.round(n * 10) / 10;
const rad = (deg: number) => (deg * Math.PI) / 180;
const onEllipse = (deg: number, r: { rx: number; ry: number }): Point => ({
  x: round(CENTER.x + r.rx * Math.cos(rad(deg))),
  y: round(CENTER.y + r.ry * Math.sin(rad(deg))),
});

/** Places one node per entry of `counts` (its number of services), the first at the top. */
export function placeUnits(counts: number[]): UnitPlacement[] {
  const step = 360 / counts.length;
  return counts.map((n, i) => {
    const angle = -90 + i * step;
    const node = onEllipse(angle, UNIT_RING);
    const label = {
      x: round(node.x - Math.cos(rad(angle)) * LABEL_OFFSET.x),
      y: round(node.y - Math.sin(rad(angle)) * LABEL_OFFSET.y),
    };
    const perRow = [Math.ceil(n / 2), Math.floor(n / 2)];
    const satellites = Array.from({ length: n }, (_, j) => {
      const row = j % 2;
      const k = Math.floor(j / 2);
      const a = angle - SPREAD + (2 * SPREAD * (k + 0.5)) / perRow[row];
      return onEllipse(a, SATELLITE_ROWS[row]);
    });
    return { ...node, angle, label, satellites };
  });
}

export type Objective = { id: string; label: LocalizedString; services: string[] };

const L = (es: string, en: string): LocalizedString => ({ es, en });

export const OBJECTIVES: Objective[] = [
  {
    id: "vender",
    label: L("Vender más", "Sell more"),
    services: [
      "ia-automatizacion/agentes-ia-whatsapp",
      "ia-automatizacion/agentes-de-ventas",
      "desarrollo-software/landing-pages",
      "desarrollo-software/tiendas-virtuales",
      "presencia-digital-crecimiento/google-business-profile",
      "presencia-digital-crecimiento/seo-local",
      "presencia-digital-crecimiento/optimizacion-conversiones",
    ],
  },
  {
    id: "tiempo",
    label: L("Ahorrar tiempo", "Save time"),
    services: [
      "ia-automatizacion/automatizacion-procesos-ia",
      "ia-automatizacion/atencion-automatizada-cliente",
      "ia-automatizacion/procesamiento-inteligente-documentos",
      "desarrollo-software/sistemas-reservas",
      "desarrollo-software/integraciones-sistemas",
      "analitica-datos-bi/automatizacion-informes",
      "consultoria-empresarial/optimizacion-procesos",
    ],
  },
  {
    id: "datos",
    label: L("Decidir con datos", "Decide with data"),
    services: [
      "analitica-datos-bi/tableros-operativos",
      "analitica-datos-bi/tableros-ejecutivos",
      "analitica-datos-bi/power-bi",
      "analitica-datos-bi/diseno-indicadores-kpi",
      "ia-automatizacion/modelos-predictivos",
      "consultoria-empresarial/gestion-indicadores",
    ],
  },
  {
    id: "proteger",
    label: L("Proteger mi información", "Protect my data"),
    services: [
      "ciberseguridad/diagnostico-inicial-seguridad",
      "ciberseguridad/gestion-contrasenas-accesos",
      "ciberseguridad/proteccion-datos",
      "ciberseguridad/estrategia-copias-seguridad",
      "ciberseguridad/concienciacion-personal",
      "cloud-infraestructura-iot/respaldos",
    ],
  },
  {
    id: "financiar",
    label: L("Conseguir financiación", "Get funding"),
    services: [
      "formulacion-gestion-proyectos/formulacion-proyectos",
      "formulacion-gestion-proyectos/metodologia-mga",
      "formulacion-gestion-proyectos/marco-logico",
      "formulacion-gestion-proyectos/proyectos-ctei",
      "consultoria-empresarial/planes-de-negocio",
      "consultoria-empresarial/modelos-de-negocio",
    ],
  },
  {
    id: "formar",
    label: L("Formar a mi equipo", "Train my team"),
    services: [
      "formacion-mentorias-academia/formacion-de-equipos",
      "formacion-mentorias-academia/capacitacion-empresarial",
      "formacion-mentorias-academia/capacitacion-herramientas-digitales",
      "formacion-mentorias-academia/talleres-especializados",
      "ia-automatizacion/capacitacion-adopcion-ia",
      "analitica-datos-bi/capacitacion-analitica",
    ],
  },
];

/** The units an objective lights up: those of its services, in first-seen order. */
export const objectiveUnits = (o: Objective): BusinessUnitId[] => [...new Set(o.services.map((id) => id.split("/")[0] as BusinessUnitId))];
