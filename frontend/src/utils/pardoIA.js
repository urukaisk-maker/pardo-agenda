/* ============================================================================
   Pardo IA · asistente local por reglas
   Sin claves, sin red y sin coste: responde sobre colorimetría, capilar, cocina,
   organización, salón y viajes usando conocimiento fijo del proyecto.
   ========================================================================== */

function normalizar(texto) {
    return (texto || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}

const TEMAS = [
    {
        id: "rubio",
        claves: ["rubio", "platino", "decolor", "aclarar", "rubia", "dorado", "ceniza"],
        titulo: "Rubios y aclarados",
        pasos: [
            "Mide el nivel de partida (1 negro → 10 platino) antes de tocar nada.",
            "Decolora con oxidante de 20 volúmenes si hay menos de 3 niveles de diferencia; 30 volúmenes solo con cabello sano y con control visual cada 5 minutos.",
            "Nunca decolores sobre decoloración reciente: espera 3-4 semanas o trabaja mechas.",
            "Neutraliza el amarillo con matiz 9/16 o 10/16 en proporción 1:2 con oxidante de 6 volúmenes, 10-15 minutos.",
            "Cierra el poro con un baño de color ácido y proteína; evita champús con sulfatos la primera semana."
        ]
    },
    {
        id: "canas",
        claves: ["cana", "canas", "blanco", "cobertura", "gris", "grises", "resistente"],
        titulo: "Cobertura de canas",
        pasos: [
            "Usa una base de 1 a 2 tonos más oscura que el tono natural para que la cobertura aguante.",
            "Mezcla el 50 % de la fórmula con su tono natural y el otro 50 % con el tono de destino para un resultado más natural.",
            "Oxidante de 20 volúmenes cubre y respeta; 30 volúmenes solo si necesitas aclarar.",
            "Deja actuar 35-45 minutos completos: las canas necesitan tiempo, no más potencia.",
            "Aplica primero en la zona de más canas (sienes y coronilla)."
        ]
    },
    {
        id: "oxidante",
        claves: ["oxidante", "volumen", "volumenes", "revelador", "peroxido", "mezcla", "proporcion"],
        titulo: "Oxidantes y proporciones",
        pasos: [
            "10 volúmenes: depósito de color, tonos sobre tonos y baños de color.",
            "20 volúmenes: cobertura de canas y aclarados de 2 niveles.",
            "30 volúmenes: 3 niveles de aclarado, siempre sobre cabello sano.",
            "40 volúmenes: solo en técnicas muy controladas; daña mucho la fibra.",
            "Proporción habitual 1:1; para tonos pastel y matices 1:2; para alta lift 1:1,5."
        ]
    },
    {
        id: "danio",
        claves: ["dano", "danado", "poroso", "porosidad", "quebrado", "rotura", "frizz", "encrespado"],
        titulo: "Cabello dañado o poroso",
        pasos: [
            "Test de porosidad: un mechón en agua; si se hunde rápido, la fibra está muy abierta.",
            "Antes del color, rellena con un relleno proteico o ácido hialurónico; nunca decolores una fibra porosa.",
            "Baja un nivel de oxidante y alarga el tiempo en lugar de subir potencia.",
            "Rutina: champú sin sulfatos, mascarilla 2 veces por semana y aceite en puntas.",
            "Corta 1 cm cada 8 semanas: no hay tratamiento que arregle una punta abierta."
        ]
    },
    {
        id: "inci",
        claves: ["inci", "sulfato", "silicona", "parabeno", "ingrediente", "composicion", "producto"],
        titulo: "Leer un INCI",
        pasos: [
            "Los cinco primeros ingredientes son el 80 % de la fórmula: ahí está lo que importa.",
            "Sulfatos agresivos: Sodium Laureth Sulfate y Sodium Lauryl Sulfate. Alternativa suave: Cocamidopropyl Betaine, Sodium Cocoyl Isethionate.",
            "Siliconas que se acumulan: Dimethicone, Amodimethicone. Siliconas solubles: Cyclopentasiloxane.",
            "Alcoholes secantes: Alcohol Denat, Isopropyl Alcohol. Alcoholes grasos (no secan): Cetyl, Cetearyl, Stearyl.",
            "Conservantes habituales: Phenoxyethanol, Sodium Benzoate. Parabenos: Methylparaben, Propylparaben."
        ]
    },
    {
        id: "cocina",
        claves: ["cocina", "receta", "comer", "menu", "cena", "comida", "verdura", "rapido"],
        titulo: "Ideas de cocina",
        pasos: [
            "Regla del plato: mitad verduras, un cuarto proteína, un cuarto hidrato.",
            "Planifica 3 recetas base por semana y repite: se cocina mejor y se tira menos.",
            "Ten fondo de armario: legumbre cocida, huevos, tomate triturado, arroz y congelado de verdura.",
            "Cocina el domingo 40 minutos de base (arroz, pollo, verduras asadas) y monta comidas en 10 minutos.",
            "Añade a la lista de la compra solo lo que falte de la receta elegida."
        ]
    },
    {
        id: "organizacion",
        claves: ["organiz", "tiempo", "procrastin", "planificar", "agenda", "tarea", "productiv", "estudiar"],
        titulo: "Organización y foco",
        pasos: [
            "Elige 3 tareas por día, no 10. Una debe ser la importante.",
            "Pomodoro de 25 minutos + 5 de descanso; cada 4, descanso de 20.",
            "Bloquea en el calendario la tarea difícil a primera hora.",
            "Si algo lleva menos de 2 minutos, hazlo ya.",
            "Revisa la semana el domingo y mueve lo que no se hizo en vez de acumular."
        ]
    },
    {
        id: "salon",
        claves: ["caja", "tarifa", "precio", "stock", "pedido", "proveedor", "factur", "gasto"],
        titulo: "Caja y stock del salón",
        pasos: [
            "Apunta cada servicio el mismo día: la memoria engaña y el mes se descuadra.",
            "Precio = coste de producto + tiempo + margen. Revisa tarifas cada 6 meses.",
            "Stock mínimo por referencia: repón cuando quede menos de dos semanas de uso.",
            "Pide tintes en pedidos grandes y productos de baja rotación de uno en uno.",
            "Cierra caja con el total del día y guarda el CSV: sirve para la declaración."
        ]
    },
    {
        id: "viajes",
        claves: ["viaje", "viajar", "escapada", "ahorr", "vuelo", "hotel", "destino"],
        titulo: "Viajes y ahorro",
        pasos: [
            "Fija destino, fechas flexibles y presupuesto total antes de mirar vuelos.",
            "Reserva con 6-10 semanas de antelación: es cuando mejor precio hay.",
            "Separa el ahorro del gasto diario con una hucha aparte y aportaciones fijas.",
            "Calcula 30-40 € por día y persona además del alojamiento.",
            "Mira el transporte desde el aeropuerto antes de reservar hotel."
        ]
    },
    {
        id: "lookbook",
        claves: ["lookbook", "visagismo", "rostro", "corte", "flequillo", "estilo", "cara"],
        titulo: "Visagismo rápido",
        pasos: [
            "Rostro redondo: capas largas y flequillo lateral alargan el óvalo.",
            "Rostro cuadrado: ondas suaves y flequillo cortina suavizan la mandíbula.",
            "Rostro alargado: volumen lateral y flequillo recto acortan visualmente.",
            "Rostro ovalado: casi todo funciona; cuida la proporción del flequillo.",
            "Fotografía siempre antes y después con la misma luz: es tu mejor portfolio."
        ]
    }
];

const GENERICO = {
    id: "general",
    titulo: "No tengo una respuesta exacta para eso",
    pasos: [
        "Prueba con palabras como rubio, canas, oxidante, INCI, cocina, organización, caja o viajes.",
        "En el módulo que corresponda tienes calculadoras y fichas más precisas.",
        "Todo lo que digo sale de esta app: no se envía tu consulta a ningún servidor."
    ]
};

export function responder(consulta) {
    const texto = normalizar(consulta);
    if (!texto.trim()) return GENERICO;
    let mejor = null;
    let puntuacion = 0;
    TEMAS.forEach((tema) => {
        const aciertos = tema.claves.reduce((total, clave) => (texto.includes(clave) ? total + 1 : total), 0);
        if (aciertos > puntuacion) {
            puntuacion = aciertos;
            mejor = tema;
        }
    });
    return mejor || GENERICO;
}

export const SUGERENCIAS_IA = [
    { icon: "🎨", texto: "¿Cómo neutralizo un rubio amarillo?" },
    { icon: "🧪", texto: "Proporción de oxidante para cubrir canas" },
    { icon: "🧴", texto: "¿Qué significa este INCI?" },
    { icon: "🍳", texto: "Ideas de cena rápida" },
    { icon: "⏱️", texto: "Cómo dejo de procrastinar" },
    { icon: "✂️", texto: "Qué corte me favorece" },
    { icon: "💶", texto: "Cómo cierro la caja del salón" },
    { icon: "✈️", texto: "Cómo ahorro para un viaje" }
];

/* --------------------------------------------------------------- INCI simple */
const GRUPOS_INCI = [
    {
        id: "sulfatos",
        nombre: "Sulfatos",
        nota: "Limpian mucho y pueden resecar; mejor en cabellos con mucha grasa.",
        claves: ["sodium laureth sulfate", "sodium lauryl sulfate", "ammonium lauryl sulfate", "sodium myreth sulfate"]
    },
    {
        id: "tensioactivos",
        nombre: "Tensioactivos suaves",
        nota: "Buen perfil para lavados frecuentes y cabellos teñidos.",
        claves: ["cocamidopropyl betaine", "sodium cocoyl isethionate", "coco-glucoside", "decyl glucoside", "sodium cocoamphoacetate"]
    },
    {
        id: "siliconas",
        nombre: "Siliconas",
        nota: "Dan brillo y desenredan; las no solubles se acumulan si no se aclaran bien.",
        claves: ["dimethicone", "amodimethicone", "cyclopentasiloxane", "dimethiconol", "phenyl trimethicone"]
    },
    {
        id: "alcoholes",
        nombre: "Alcoholes secantes",
        nota: "Pueden resecar la fibra si van en las primeras posiciones.",
        claves: ["alcohol denat", "isopropyl alcohol", "sd alcohol"]
    },
    {
        id: "grasos",
        nombre: "Alcoholes grasos",
        nota: "Emolientes, no resecan: espesan y suavizan.",
        claves: ["cetyl alcohol", "cetearyl alcohol", "stearyl alcohol", "behenyl alcohol"]
    },
    {
        id: "proteinas",
        nombre: "Proteínas",
        nota: "Refuerzan la fibra dañada; en exceso pueden endurecer.",
        claves: ["hydrolyzed wheat protein", "hydrolyzed keratin", "hydrolyzed silk", "collagen", "amino acids"]
    },
    {
        id: "aceites",
        nombre: "Aceites y mantecas",
        nota: "Nutrición para medios y puntas.",
        claves: ["argania spinosa", "cocos nucifera", "shea butter", "butyrospermum parkii", "camellia", "jojoba"]
    },
    {
        id: "parabenos",
        nombre: "Parabenos",
        nota: "Conservantes eficaces; si prefieres evitarlos, hay alternativas.",
        claves: ["methylparaben", "propylparaben", "butylparaben", "ethylparaben"]
    }
];

export function analizarINCI(texto) {
    const limpio = normalizar(texto);
    if (!limpio.trim()) return [];
    return GRUPOS_INCI.map((grupo) => {
        const encontrados = grupo.claves.filter((clave) => limpio.includes(clave));
        return { ...grupo, encontrados };
    }).filter((grupo) => grupo.encontrados.length > 0);
}
