/**
 * Catalogos cerrados espejo de los enums del backend. Los labels son para UI
 * (es MX); los valores viajan al backend tal cual se ven aqui.
 *
 * Mantener sincronizado con prueba/src/main/java/.../entity/enums/.
 */

export type Sexo = "MASCULINO" | "FEMENINO" | "OTRO";
export type EstadoCivil = "SOLTERO" | "CASADO" | "DIVORCIADO" | "VIUDO" | "UNION_LIBRE";
export type Nacionalidad = "MEXICANA" | "COLOMBIANA" | "ESPANOLA" | "OTRA";
export type Ocupacion =
  | "EMPLEADO" | "ESTUDIANTE" | "INDEPENDIENTE" | "EMPRESARIO"
  | "JUBILADO" | "HOGAR" | "DESEMPLEADO" | "OTRO";
export type RangoIngreso =
  | "MENOS_5K" | "DE_5K_A_10K" | "DE_10K_A_20K"
  | "DE_20K_A_50K" | "DE_50K_A_100K" | "MAS_100K";
export type PaisDomicilio = "MEXICO" | "COLOMBIA" | "ESPANA";
export type RolCliente = "CLIENTE" | "ADMIN";

export interface OpcionCatalogo<T extends string> {
  value: T;
  label: string;
}

export const SEXO_OPCIONES: OpcionCatalogo<Sexo>[] = [
  { value: "MASCULINO", label: "Masculino" },
  { value: "FEMENINO", label: "Femenino" },
  { value: "OTRO", label: "Otro" },
];

export const ESTADO_CIVIL_OPCIONES: OpcionCatalogo<EstadoCivil>[] = [
  { value: "SOLTERO", label: "Soltero(a)" },
  { value: "CASADO", label: "Casado(a)" },
  { value: "DIVORCIADO", label: "Divorciado(a)" },
  { value: "VIUDO", label: "Viudo(a)" },
  { value: "UNION_LIBRE", label: "Union libre" },
];

export const NACIONALIDAD_OPCIONES: OpcionCatalogo<Nacionalidad>[] = [
  { value: "MEXICANA", label: "Mexicana" },
  { value: "COLOMBIANA", label: "Colombiana" },
  { value: "ESPANOLA", label: "Espanola" },
  { value: "OTRA", label: "Otra" },
];

export const OCUPACION_OPCIONES: OpcionCatalogo<Ocupacion>[] = [
  { value: "EMPLEADO", label: "Empleado(a)" },
  { value: "ESTUDIANTE", label: "Estudiante" },
  { value: "INDEPENDIENTE", label: "Independiente / Freelance" },
  { value: "EMPRESARIO", label: "Empresario(a)" },
  { value: "JUBILADO", label: "Jubilado(a) / Pensionado(a)" },
  { value: "HOGAR", label: "Hogar" },
  { value: "DESEMPLEADO", label: "Desempleado(a)" },
  { value: "OTRO", label: "Otro" },
];

/** Tabulador de ingreso mensual en MXN. */
export const RANGO_INGRESO_OPCIONES: OpcionCatalogo<RangoIngreso>[] = [
  { value: "MENOS_5K", label: "Menos de $5,000" },
  { value: "DE_5K_A_10K", label: "$5,000 - $10,000" },
  { value: "DE_10K_A_20K", label: "$10,000 - $20,000" },
  { value: "DE_20K_A_50K", label: "$20,000 - $50,000" },
  { value: "DE_50K_A_100K", label: "$50,000 - $100,000" },
  { value: "MAS_100K", label: "Mas de $100,000" },
];

/** Paises con Postali CP auto-fill. CP: MX 5, ES 5, CO 6 digitos. */
export const PAIS_DOMICILIO_OPCIONES: OpcionCatalogo<PaisDomicilio>[] = [
  { value: "MEXICO", label: "Mexico" },
  { value: "COLOMBIA", label: "Colombia" },
  { value: "ESPANA", label: "Espana" },
];

/** Codigo ISO que usa Postali (/mx, /co, /es). */
export const PAIS_POSTALI_CODE: Record<PaisDomicilio, "mx" | "co" | "es"> = {
  MEXICO: "mx",
  COLOMBIA: "co",
  ESPANA: "es",
};

/** Largo exacto de CP por pais. */
export const PAIS_CP_LARGO: Record<PaisDomicilio, number> = {
  MEXICO: 5,
  ESPANA: 5,
  COLOMBIA: 6,
};
