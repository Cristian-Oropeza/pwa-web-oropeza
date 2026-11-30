/**
 * Claves SEGOB de entidades federativas, tal cual aparecen en las posiciones
 * 12-13 de una CURP mexicana. "NE" se usa para personas nacidas en el extranjero.
 * Fuente: Renapo / SEGOB.
 */

export interface EstadoMx {
  clave: string;
  nombre: string;
}

export const ESTADOS_MX: EstadoMx[] = [
  { clave: "AS", nombre: "Aguascalientes" },
  { clave: "BC", nombre: "Baja California" },
  { clave: "BS", nombre: "Baja California Sur" },
  { clave: "CC", nombre: "Campeche" },
  { clave: "CL", nombre: "Coahuila" },
  { clave: "CM", nombre: "Colima" },
  { clave: "CS", nombre: "Chiapas" },
  { clave: "CH", nombre: "Chihuahua" },
  { clave: "DF", nombre: "Ciudad de Mexico" },
  { clave: "DG", nombre: "Durango" },
  { clave: "GT", nombre: "Guanajuato" },
  { clave: "GR", nombre: "Guerrero" },
  { clave: "HG", nombre: "Hidalgo" },
  { clave: "JC", nombre: "Jalisco" },
  { clave: "MC", nombre: "Mexico (Estado)" },
  { clave: "MN", nombre: "Michoacan" },
  { clave: "MS", nombre: "Morelos" },
  { clave: "NT", nombre: "Nayarit" },
  { clave: "NL", nombre: "Nuevo Leon" },
  { clave: "OC", nombre: "Oaxaca" },
  { clave: "PL", nombre: "Puebla" },
  { clave: "QT", nombre: "Queretaro" },
  { clave: "QR", nombre: "Quintana Roo" },
  { clave: "SP", nombre: "San Luis Potosi" },
  { clave: "SL", nombre: "Sinaloa" },
  { clave: "SR", nombre: "Sonora" },
  { clave: "TC", nombre: "Tabasco" },
  { clave: "TS", nombre: "Tamaulipas" },
  { clave: "TL", nombre: "Tlaxcala" },
  { clave: "VZ", nombre: "Veracruz" },
  { clave: "YN", nombre: "Yucatan" },
  { clave: "ZS", nombre: "Zacatecas" },
  { clave: "NE", nombre: "Nacido en el extranjero" },
];

export const CLAVES_ESTADOS_MX = new Set(ESTADOS_MX.map((e) => e.clave));
