import { z } from "zod";
import { PAIS_CP_LARGO, type PaisDomicilio } from "@/lib/catalogos";
import { CLAVES_ESTADOS_MX } from "@/lib/estados-mx";

/**
 * Validaciones del formulario de registro publico. Todas las reglas duplican
 * las del backend (Bean Validation + servicio) para dar feedback inmediato
 * en el stepper. La seguridad real vive en el backend; esto es UX.
 */

// CURP MX: 18 chars, regex de SEGOB + digito verificador.
const CURP_REGEX = /^[A-Z][AEIOUX][A-Z]{2}[0-9]{6}[HMX][A-Z]{5}[A-Z0-9][0-9]$/;
const CURP_TABLA = "0123456789ABCDEFGHIJKLMNÑOPQRSTUVWXYZ";

/** Replica el calculo de digito verificador de la SEGOB. */
function curpDigitoVerificadorOk(curp: string): boolean {
  const base = curp.slice(0, 17);
  let suma = 0;
  for (let i = 0; i < 17; i++) {
    const c = base.charAt(i);
    const idx = CURP_TABLA.indexOf(c);
    if (idx < 0) return false;
    suma += idx * (18 - i);
  }
  const dv = ((10 - (suma % 10)) % 10).toString();
  return dv === curp.charAt(17);
}

// RFC persona fisica: 13 chars (4 letras + 6 fecha + 3 homoclave).
const RFC_REGEX = /^[A-ZÑ&]{3,4}[0-9]{6}[A-Z0-9]{3}$/;

// Password fuerte: 8+, mayus, minus, numero, especial.
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,72}$/;

function edadMayorIgual(fechaIso: string, anios: number): boolean {
  const hoy = new Date();
  const nac = new Date(fechaIso + "T00:00:00");
  if (Number.isNaN(nac.getTime())) return false;
  const edad = hoy.getFullYear() - nac.getFullYear()
    - (hoy < new Date(hoy.getFullYear(), nac.getMonth(), nac.getDate()) ? 1 : 0);
  return edad >= anios;
}

const soloLetras = /^[A-Za-zÁÉÍÓÚÑáéíóúñ ]+$/;
const soloLetrasOpcional = /^[A-Za-zÁÉÍÓÚÑáéíóúñ ]*$/;

// --- Paso 1: datos personales --------------------------------------------
export const paso1Schema = z.object({
  nombre: z.string().trim().min(2, "Minimo 2 caracteres").max(50).regex(soloLetras, "Solo letras y espacios"),
  // Segundo nombre: opcional, pero si viene se valida igual que el primer nombre
  // (minimo 2 chars, max 50, solo letras + espacios). Si queda vacio pasa.
  segundoNombre: z.string().trim().max(50, "Maximo 50 caracteres")
    .refine((v) => v === "" || v.length >= 2, "Minimo 2 caracteres")
    .refine((v) => v === "" || soloLetras.test(v), "Solo letras y espacios")
    .optional().or(z.literal("")),
  apellidoPaterno: z.string().trim().min(2).max(50).regex(soloLetras, "Solo letras y espacios"),
  apellidoMaterno: z.string().trim().min(2).max(50).regex(soloLetras, "Solo letras y espacios"),
  fechaNacimiento: z.string().trim().min(1, "La fecha de nacimiento es obligatoria")
    .refine((v) => edadMayorIgual(v, 18), "Debes ser mayor de edad (18+)"),
  curp: z.string().trim().toUpperCase()
    .length(18, "La CURP debe tener 18 caracteres")
    .refine((v) => CURP_REGEX.test(v), "Formato de CURP invalido")
    .refine(curpDigitoVerificadorOk, "El digito verificador de la CURP no coincide"),
  rfc: z.string().trim().toUpperCase()
    .min(12, "RFC muy corto").max(13, "RFC muy largo")
    .refine((v) => RFC_REGEX.test(v), "Formato de RFC invalido"),
  sexo: z.enum(["MASCULINO", "FEMENINO", "OTRO"]),
  nacionalidad: z.enum(["MEXICANA", "COLOMBIANA", "ESPANOLA", "OTRA"]),
  estadoCivil: z.enum(["SOLTERO", "CASADO", "DIVORCIADO", "VIUDO", "UNION_LIBRE"]),
  /**
   * Clave SEGOB (AS, BC, DF, etc.). Solo frontend: la usamos para auto-generar
   * la CURP y no se manda al backend (la CURP ya la contiene en chars 12-13).
   */
  estadoNacimiento: z.string().trim().optional().or(z.literal(""))
    .refine((v) => !v || CLAVES_ESTADOS_MX.has(v), "Selecciona un estado valido"),
});

// --- Paso 2: contacto ----------------------------------------------------
export const paso2Schema = z.object({
  correo: z.string().trim().toLowerCase().min(1, "El correo es obligatorio").max(100)
    .email("Formato de correo invalido")
    .refine((v) => v.endsWith("@gmail.com"), "Por ahora solo aceptamos cuentas de gmail.com"),
  telefonoMovil: z.string().trim()
    .min(1, "El telefono es obligatorio")
    .refine((v) => /^\d+$/.test(v), "Solo se permiten numeros, sin espacios ni guiones")
    .refine((v) => v.length === 10, "El telefono debe tener exactamente 10 digitos"),
  telefonoAlterno: z.string().trim()
    .refine((v) => v === "" || /^\d+$/.test(v), "Solo se permiten numeros, sin espacios ni guiones")
    .refine((v) => v === "" || v.length === 10, "El telefono debe tener exactamente 10 digitos")
    .optional().or(z.literal("")),
});

// --- Paso 3: domicilio ---------------------------------------------------
export const paso3Schema = z.object({
  pais: z.enum(["MEXICO", "COLOMBIA", "ESPANA"]),
  codigoPostal: z.string().trim(),
  estado: z.string().trim().min(2, "Falta el estado").max(60),
  municipio: z.string().trim().min(2, "Falta el municipio").max(80),
  colonia: z.string().trim().min(2, "Selecciona una colonia").max(80),
  calle: z.string().trim().min(2, "Falta la calle").max(120)
    .regex(/^[A-Za-z0-9\u00c0-\u017f \.\,#\-]+$/,
      "Solo letras, numeros, espacios y los simbolos . , # -"),
  numeroExterior: z.string().trim().min(1, "Falta el numero exterior").max(10)
    .regex(/^\d{1,9}[A-Za-z]?$/,
      "Solo numeros (y opcionalmente una letra al final, p. ej. 123A)"),
  numeroInterior: z.string().trim().max(10)
    .refine((v) => v === "" || /^[A-Za-z0-9\-]{1,10}$/.test(v),
      "Solo letras, numeros y guion")
    .optional().or(z.literal("")),
}).superRefine((data, ctx) => {
  const largo = PAIS_CP_LARGO[data.pais as PaisDomicilio];
  const regex = new RegExp(`^\\d{${largo}}$`);
  if (!regex.test(data.codigoPostal)) {
    ctx.addIssue({
      code: "custom",
      path: ["codigoPostal"],
      message: `El codigo postal debe tener ${largo} digitos`,
    });
  }
});

// --- Paso 4: laboral -----------------------------------------------------
export const paso4Schema = z.object({
  ocupacion: z.enum([
    "ESTUDIANTE", "JUBILADO", "DESEMPLEADO", "OTRO",
    "ABOGADO", "ARQUITECTO", "CONTADOR", "DISENADOR",
    "MEDICO", "ENFERMERO", "PSICOLOGO", "DENTISTA",
    "INGENIERO", "DESARROLLADOR", "ADMINISTRADOR", "MAESTRO",
    "PROFESOR", "CHEF", "COMERCIANTE", "VETERINARIO",
    "PERIODISTA", "TECNICO", "ARTISTA"
  ]),
  empresa: z.string().trim().max(100, "Maximo 100 caracteres").optional().or(z.literal("")),
  rangoIngreso: z.enum(["MENOS_5K", "DE_5K_A_10K", "DE_10K_A_20K", "DE_20K_A_50K", "DE_50K_A_100K", "MAS_100K"]),
});

// --- Paso 5: credenciales ------------------------------------------------
export const paso5Schema = z.object({
  password: z.string()
    .min(8, "Minimo 8 caracteres")
    .max(72, "Maximo 72 caracteres")
    .regex(PASSWORD_REGEX, "Debe incluir mayuscula, minuscula, numero y simbolo"),
  passwordConfirmar: z.string().min(1, "Confirma la contrasenia"),
}).refine((d) => d.password === d.passwordConfirmar, {
  path: ["passwordConfirmar"],
  message: "Las contrasenias no coinciden",
});

// --- Union: todo el form -------------------------------------------------
export const registroSchema = paso1Schema
  .and(paso2Schema)
  .and(paso3Schema)
  .and(paso4Schema)
  .and(paso5Schema);

export type RegistroFormValues = z.infer<typeof registroSchema>;

/** Campos por paso para disparar validacion parcial en el stepper. */
export const CAMPOS_POR_PASO: ReadonlyArray<ReadonlyArray<keyof RegistroFormValues>> = [
  ["nombre", "segundoNombre", "apellidoPaterno", "apellidoMaterno", "fechaNacimiento", "curp", "rfc", "sexo", "nacionalidad", "estadoCivil", "estadoNacimiento"],
  ["correo", "telefonoMovil", "telefonoAlterno"],
  ["pais", "codigoPostal", "estado", "municipio", "colonia", "calle", "numeroExterior", "numeroInterior"],
  ["ocupacion", "empresa", "rangoIngreso"],
  ["password", "passwordConfirmar"],
];
