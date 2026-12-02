/** Cabeceras de los 14 departamentos de El Salvador, de occidente a oriente. */
export type Zona = "Occidental" | "Central" | "Paracentral" | "Oriental";

export interface Cabecera {
  slug: string;
  ciudad: string;
  departamento: string;
  zona: Zona;
  lat: number;
  lon: number;
}

export const CABECERAS: Cabecera[] = [
  { slug: "ahuachapan", ciudad: "Ahuachapán", departamento: "Ahuachapán", zona: "Occidental", lat: 13.9214, lon: -89.845 },
  { slug: "santa-ana", ciudad: "Santa Ana", departamento: "Santa Ana", zona: "Occidental", lat: 13.9942, lon: -89.5597 },
  { slug: "sonsonate", ciudad: "Sonsonate", departamento: "Sonsonate", zona: "Occidental", lat: 13.7189, lon: -89.7242 },
  { slug: "chalatenango", ciudad: "Chalatenango", departamento: "Chalatenango", zona: "Central", lat: 14.0333, lon: -88.9333 },
  { slug: "santa-tecla", ciudad: "Santa Tecla", departamento: "La Libertad", zona: "Central", lat: 13.6769, lon: -89.2797 },
  { slug: "san-salvador", ciudad: "San Salvador", departamento: "San Salvador", zona: "Central", lat: 13.6894, lon: -89.1872 },
  { slug: "cojutepeque", ciudad: "Cojutepeque", departamento: "Cuscatlán", zona: "Paracentral", lat: 13.7167, lon: -88.9333 },
  { slug: "zacatecoluca", ciudad: "Zacatecoluca", departamento: "La Paz", zona: "Paracentral", lat: 13.5, lon: -88.8667 },
  { slug: "sensuntepeque", ciudad: "Sensuntepeque", departamento: "Cabañas", zona: "Paracentral", lat: 13.8667, lon: -88.6333 },
  { slug: "san-vicente", ciudad: "San Vicente", departamento: "San Vicente", zona: "Paracentral", lat: 13.6411, lon: -88.7847 },
  { slug: "usulutan", ciudad: "Usulután", departamento: "Usulután", zona: "Oriental", lat: 13.35, lon: -88.45 },
  { slug: "san-miguel", ciudad: "San Miguel", departamento: "San Miguel", zona: "Oriental", lat: 13.4833, lon: -88.1833 },
  { slug: "san-francisco-gotera", ciudad: "San Francisco Gotera", departamento: "Morazán", zona: "Oriental", lat: 13.695, lon: -88.1036 },
  { slug: "la-union", ciudad: "La Unión", departamento: "La Unión", zona: "Oriental", lat: 13.3369, lon: -87.8439 },
];

export const ZONAS: Zona[] = ["Occidental", "Central", "Paracentral", "Oriental"];

export function getCabecera(slug: string): Cabecera | undefined {
  return CABECERAS.find((c) => c.slug === slug);
}
