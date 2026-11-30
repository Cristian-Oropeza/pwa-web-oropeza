/**
 * Generadores de CURP y RFC para personas fisicas mexicanas.
 *
 * Implementa los algoritmos oficiales (RENAPO para CURP, SAT para RFC +
 * homoclave) con los defaults mas comunes:
 *   - Char 17 de CURP = '0' (sin homonimia registrada).
 *   - Homoclave RFC calculada con la tabla publica del DOF.
 *
 * Caveats conocidos:
 *   - Si el usuario tiene homonimia real su CURP oficial puede variar en el
 *     char 17 (y por tanto en el 18 verificador).
 *   - La homoclave del SAT a veces difiere por normalizaciones especiales de
 *     nombres compuestos; en esos casos editar manualmente.
 *   - No se filtran palabras altisonantes del 4to char de CURP: ocurre rara
 *     vez y el usuario puede corregir.
 */

// ===== Helpers de normalizacion =====================================================

const ACENTOS_MAP: Record<string, string> = {
  "A": "A", "a": "A",
  "Á": "A", "á": "A",
  "À": "A", "à": "A",
  "Â": "A", "â": "A",
  "Ä": "A", "ä": "A",
  "E": "E", "e": "E",
  "É": "E", "é": "E",
  "È": "E", "è": "E",
  "Ê": "E", "ê": "E",
  "Ë": "E", "ë": "E",
  "I": "I", "i": "I",
  "Í": "I", "í": "I",
  "Ì": "I", "ì": "I",
  "Î": "I", "î": "I",
  "Ï": "I", "ï": "I",
  "O": "O", "o": "O",
  "Ó": "O", "ó": "O",
  "Ò": "O", "ò": "O",
  "Ô": "O", "ô": "O",
  "Ö": "O", "ö": "O",
  "U": "U", "u": "U",
  "Ú": "U", "ú": "U",
  "Ù": "U", "ù": "U",
  "Û": "U", "û": "U",
  "Ü": "U", "ü": "U",
  "N": "N", "n": "N",
  "Ñ": "Ñ", "ñ": "Ñ",
};

/** Mayusculas, sin acentos, conserva la N tilde. */
function normalizar(s: string): string {
  if (!s) return "";
  let out = "";
  for (const ch of s) {
    out += ACENTOS_MAP[ch] ?? ch.toUpperCase();
  }
  return out.trim();
}

/** Quita particulas que no cuentan para CURP ni RFC. */
const PARTICULAS = new Set([
  "DE", "LA", "LAS", "MC", "VON", "DEL", "LOS", "Y", "MAC", "VAN", "MI"
]);

function quitarParticulas(apellido: string): string {
  return apellido
    .split(/\s+/)
    .filter((w) => w.length > 0 && !PARTICULAS.has(w))
    .join(" ");
}

/** Toma el primer nombre significativo. Si es MARIA o JOSE y hay mas, usa el siguiente. */
function primerNombreSignificativo(nombres: string): string {
  const parts = nombres.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  const primero = parts[0] ?? "";
  if ((primero === "MARIA" || primero === "JOSE" || primero === "MA" || primero === "MA.") && parts.length > 1) {
    return parts[1] ?? primero;
  }
  return primero;
}

const VOCALES = new Set(["A", "E", "I", "O", "U"]);
const CONSONANTES_SKIP = new Set(["A", "E", "I", "O", "U", "Ñ"]);

/**
 * Primera vocal despues de la primera letra. Si la primera letra ES vocal,
 * SEGOB exige una vocal interna distinta (OROPEZA -> OE, no OO). X si no hay.
 */
function primeraVocalInterna(palabra: string): string {
  const primera = palabra.charAt(0);
  const primeraEsVocal = VOCALES.has(primera);
  for (let i = 1; i < palabra.length; i++) {
    const ch = palabra[i] ?? "";
    if (!VOCALES.has(ch)) continue;
    if (primeraEsVocal && ch === primera) continue;
    return ch;
  }
  return "X";
}

/** Primera consonante despues de la primera letra (ignora N tilde). X si no hay. */
function primeraConsonanteInterna(palabra: string): string {
  for (let i = 1; i < palabra.length; i++) {
    const ch = palabra[i] ?? "";
    if (!CONSONANTES_SKIP.has(ch) && /[A-Z]/.test(ch)) return ch;
  }
  return "X";
}

/** Primera letra. Si es vocal se cambia por X (regla CURP) opcionalmente. */
function primeraLetra(palabra: string): string {
  return palabra.charAt(0) || "X";
}

interface DatosBase {
  nombres: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  fechaNacimientoISO: string; // yyyy-MM-dd
  sexo: "MASCULINO" | "FEMENINO" | "OTRO";
}

interface DatosCurp extends DatosBase {
  estadoClave: string; // 2 chars SEGOB
}

function formatFecha(iso: string): string {
  // iso = "YYYY-MM-DD"
  const [yyyy, mm, dd] = iso.split("-");
  return `${(yyyy ?? "").slice(2, 4)}${mm ?? ""}${dd ?? ""}`;
}

// ===== CURP ==========================================================================

const CURP_TABLA_VERIF = "0123456789ABCDEFGHIJKLMNÑOPQRSTUVWXYZ";

/** Calcula el digito verificador (char 18) para los 17 primeros chars. */
export function curpDigitoVerificador(base17: string): string {
  let suma = 0;
  for (let i = 0; i < 17; i++) {
    const c = base17.charAt(i);
    const idx = CURP_TABLA_VERIF.indexOf(c);
    if (idx < 0) return "0";
    suma += idx * (18 - i);
  }
  return String((10 - (suma % 10)) % 10);
}

/** Genera una CURP tentativa (char 17 = '0'). */
export function generarCurp(d: DatosCurp): string {
  const paterno = quitarParticulas(normalizar(d.apellidoPaterno));
  const materno = quitarParticulas(normalizar(d.apellidoMaterno)) || "X";
  const nombre = primerNombreSignificativo(quitarParticulas(normalizar(d.nombres)));

  const c1 = primeraLetra(paterno);
  const c2 = primeraVocalInterna(paterno);
  const c3 = primeraLetra(materno);
  const c4 = primeraLetra(nombre);

  const fecha = formatFecha(d.fechaNacimientoISO);
  const sx = d.sexo === "FEMENINO" ? "M" : d.sexo === "MASCULINO" ? "H" : "X";
  const estado = d.estadoClave.toUpperCase();

  const c14 = primeraConsonanteInterna(paterno);
  const c15 = primeraConsonanteInterna(materno);
  const c16 = primeraConsonanteInterna(nombre);

  // Posiciones 11-18: sexo + estado + 3 consonantes + homoclave + verificador
  // Nacidos a partir del 2000 usan letra en char 17; antes usan digito.
  // Dejamos '0' por defecto (sin homonimia).
  const anio = parseInt((d.fechaNacimientoISO ?? "").slice(0, 4), 10);
  const homo17 = anio >= 2000 ? "A" : "0";

  const base17 = c1 + c2 + c3 + c4 + fecha + sx + estado + c14 + c15 + c16 + homo17;
  return base17 + curpDigitoVerificador(base17);
}

/**
 * Recalcula los 2 ultimos chars (homoclave 17 + verificador 18) a partir de los
 * primeros 16. Util cuando el usuario edita manualmente el char 17.
 */
export function recalcularCurpVerificador(curp: string): string {
  if (curp.length < 17) return curp;
  const base17 = curp.slice(0, 17).toUpperCase();
  return base17 + curpDigitoVerificador(base17);
}

// ===== RFC ===========================================================================

/**
 * RFC base (10 chars): 4 letras + AAMMDD. Aplica misma logica de MARIA/JOSE
 * y particulas que CURP, pero con diferencia: si paterno es muy corto (1-2
 * chars) hay reglas especiales que aqui simplificamos.
 */
export function generarRfcBase(d: DatosBase): string {
  const paterno = quitarParticulas(normalizar(d.apellidoPaterno));
  const materno = quitarParticulas(normalizar(d.apellidoMaterno));
  const nombre = primerNombreSignificativo(quitarParticulas(normalizar(d.nombres)));

  let letras: string;
  if (!materno) {
    // Sin apellido materno: 1er char paterno + 1ra vocal interna paterno + 2 primeras del nombre
    letras = primeraLetra(paterno) + primeraVocalInterna(paterno)
      + (nombre.charAt(0) || "X") + (nombre.charAt(1) || "X");
  } else {
    letras = primeraLetra(paterno) + primeraVocalInterna(paterno)
      + primeraLetra(materno) + primeraLetra(nombre);
  }

  return letras + formatFecha(d.fechaNacimientoISO);
}

// --- Homoclave SAT (algoritmo del DOF) --------------------------------------
//
// Tabla de conversion de caracteres a pares de digitos.
// Fuente: Diario Oficial de la Federacion / implementaciones publicas.

const HOMO_TABLA_CHAR_A_NUM: Record<string, string> = {
  "0":"00","1":"01","2":"02","3":"03","4":"04","5":"05","6":"06","7":"07","8":"08","9":"09",
  "&":"10","A":"11","B":"12","C":"13","D":"14","E":"15","F":"16","G":"17","H":"18","I":"19",
  "J":"21","K":"22","L":"23","M":"24","N":"25","O":"26","P":"27","Q":"28","R":"29","S":"32",
  "T":"33","U":"34","V":"35","W":"36","X":"37","Y":"38","Z":"39","Ñ":"40"," ":"00"
};

const HOMO_TABLA_NUM_A_CHAR = "123456789ABCDEFGHIJKLMNPQRSTUVWXYZ"; // 34 chars

/** Convierte "APELLIDOS NOMBRES" en una cadena de digitos usando la tabla. */
function nombreANumerico(fullName: string): string {
  const prefijo = "0"; // regla del DOF: anteponer 0
  const src = prefijo + fullName;
  let out = "";
  for (const ch of src) {
    out += HOMO_TABLA_CHAR_A_NUM[ch] ?? "00";
  }
  return out;
}

function homoClavePrimeras2(fullName: string): string {
  const num = nombreANumerico(fullName);
  let suma = 0;
  for (let i = 0; i < num.length - 1; i++) {
    const par = parseInt(num.substring(i, i + 2), 10) || 0;
    const sig = parseInt(num.charAt(i + 1), 10) || 0;
    suma += par * sig;
  }
  const mod = suma % 1000;
  const cociente = Math.floor(mod / 34);
  const residuo = mod % 34;
  return (HOMO_TABLA_NUM_A_CHAR.charAt(cociente) || "X")
    + (HOMO_TABLA_NUM_A_CHAR.charAt(residuo) || "X");
}

const VERIF_TABLA: Record<string, number> = {
  "0":0,"1":1,"2":2,"3":3,"4":4,"5":5,"6":6,"7":7,"8":8,"9":9,
  "A":10,"B":11,"C":12,"D":13,"E":14,"F":15,"G":16,"H":17,"I":18,
  "J":19,"K":20,"L":21,"M":22,"N":23,"&":24,"O":25,"P":26,"Q":27,
  "R":28,"S":29,"T":30,"U":31,"V":32,"W":33,"X":34,"Y":35,"Z":36,
  " ":37,"Ñ":38
};

/** Digito verificador del RFC (char 13). */
function homoClaveVerificador(rfc12: string): string {
  // Para persona fisica: RFC de 13 chars = 12 (base + homo2) + verificador.
  // Sumar val[i] * (13 - i) para los 12 chars.
  let suma = 0;
  for (let i = 0; i < 12; i++) {
    const ch = rfc12.charAt(i);
    const v = VERIF_TABLA[ch] ?? 0;
    suma += v * (13 - i);
  }
  const mod = suma % 11;
  if (mod === 0) return "0";
  const verif = 11 - mod;
  return verif === 10 ? "A" : String(verif);
}

/** Genera el RFC completo (13 chars) con homoclave del SAT. */
export function generarRfc(d: DatosBase): string {
  const base = generarRfcBase(d);

  const paterno = quitarParticulas(normalizar(d.apellidoPaterno));
  const materno = quitarParticulas(normalizar(d.apellidoMaterno));
  const nombres = normalizar(d.nombres);
  // El nombre completo para la homoclave usa el nombre tal cual, con particulas.
  const fullName = `${paterno} ${materno} ${nombres}`.replace(/\s+/g, " ").trim();

  const homo2 = homoClavePrimeras2(fullName);
  const rfc12 = base + homo2;
  const verif = homoClaveVerificador(rfc12);
  return rfc12 + verif;
}
