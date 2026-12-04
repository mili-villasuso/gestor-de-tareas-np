// Gestor de Tareas NP · interpreta con Claude lo que se dictó por audio.
// Necesita la variable de entorno ANTHROPIC_API_KEY en Vercel (Settings → Environment Variables).
// Opcional: ANTHROPIC_MODEL para elegir otro modelo.

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const lista = (v, max) => (Array.isArray(v) ? v.slice(0, max).map(x => String(x).slice(0, 60)) : []);

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' });
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return res.status(501).json({ error: 'falta configurar la IA en Vercel' });

  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  b = b || {};
  const texto = String(b.texto || '').slice(0, 2000).trim();
  if (!texto) return res.status(400).json({ error: 'No llegó texto para interpretar' });

  const areas = lista(b.areas, 10), sucursales = lista(b.sucursales, 12), equipo = lista(b.equipo, 30);
  const hoy = /^\d{4}-\d{2}-\d{2}$/.test(b.hoy) ? b.hoy : new Date().toISOString().slice(0, 10);
  const dia = DIAS.includes(b.dia) ? b.dia : DIAS[new Date(hoy + 'T12:00:00').getDay()];

  const system =
    `Sos el asistente que carga tareas de mantenimiento de Neumáticos Pons (gomerías y talleres en Córdoba, Argentina). Hoy es ${dia} ${hoy}.
Recibís lo que una persona dijo por audio. Puede tener errores del dictado, palabras repetidas o cortadas: interpretá qué quiso decir y registrá la tarea con la herramienta crear_tarea.
Reglas:
- titulo: corto (máx. 60 caracteres), empieza con un verbo en infinitivo (Reparar, Cambiar, Comprar, Pintar, Revisar, Instalar, Reponer…), sin sucursal, fecha ni persona.
- descripcion: 1 a 3 oraciones claras en español rioplatense con el detalle útil (qué pasa, dónde, qué se necesita). Corregí repeticiones y errores. No inventes datos.
- area: Máquinas = equipos del taller (elevadores, compresores, balanceadoras, alineadoras, desarmadoras, hidrolavadoras, gatos). Herramientas = herramientas de mano y su compra. Infraestructura = edificio, electricidad, luces, pintura, plomería, techos, puertas, portones, carteles, limpieza, matafuegos. Si no encaja, Otro.
- sucursales: solo las mencionadas. "Colón" sin letra = NP Colón A y NP Colón B. "Todas" = CWS, NP Colón A, NP Colón B y NP Recta. Si no se menciona ninguna, lista vacía.
- prioridad: Alta si es urgente, peligroso o frena el trabajo; Baja si no hay apuro; si no, Media.
- solicita (quién la pide) y responsable (quién la hace): solo nombres exactos de esta lista: ${JSON.stringify(equipo)}. Reconocé nombres de pila o apodos. Cadena vacía si no se dice.
- fechaEntrega: fecha límite AAAA-MM-DD calculada desde hoy, o cadena vacía.
- monto: pesos argentinos ("80 mil" = 80000), 0 si no se dice.
- proveedor: nombre si se menciona, si no cadena vacía.`;

  const tool = {
    name: 'crear_tarea',
    description: 'Registra la tarea interpretada a partir del audio.',
    input_schema: {
      type: 'object',
      properties: {
        titulo: { type: 'string' },
        descripcion: { type: 'string' },
        area: areas.length ? { type: 'string', enum: areas } : { type: 'string' },
        sucursales: { type: 'array', items: sucursales.length ? { type: 'string', enum: sucursales } : { type: 'string' } },
        prioridad: { type: 'string', enum: ['Alta', 'Media', 'Baja'] },
        solicita: { type: 'string' },
        responsable: { type: 'string' },
        fechaEntrega: { type: 'string' },
        monto: { type: 'number' },
        proveedor: { type: 'string' }
      },
      required: ['titulo', 'descripcion', 'area', 'sucursales', 'prioridad']
    }
  };

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5',
        max_tokens: 800,
        system,
        tools: [tool],
        tool_choice: { type: 'tool', name: 'crear_tarea' },
        messages: [{ role: 'user', content: texto }]
      })
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return res.status(502).json({ error: (j.error && j.error.message) || 'la IA respondió con un error' });
    const out = (j.content || []).find(c => c.type === 'tool_use');
    if (!out) return res.status(502).json({ error: 'la IA no devolvió la tarea' });
    return res.status(200).json(out.input);
  } catch (e) {
    return res.status(502).json({ error: 'no se pudo contactar a la IA' });
  }
};
