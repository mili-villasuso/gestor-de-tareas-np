# Gestor de Tareas NP

Gestor de tareas de infraestructura, máquinas y herramientas de **Neumáticos Pons**.
Tablero por estado, panel con indicadores y análisis interactivo, historial importado del Excel, fotos por tarea y bitácora.

Es una web estática (HTML + JS, sin compilación): se publica tal cual en Vercel.

## Archivos

| Archivo | Para qué sirve |
|---|---|
| `index.html` | La aplicación completa |
| `config.js` | Datos de conexión a Supabase (la base de datos compartida) |
| `historial.json` | Las 458 tareas del Excel original (solo lectura) |
| `logo.png`, `favicon.svg` | Logo e ícono de la pestaña |
| `supabase.sql` | Script para crear la base de datos |

## 1. Subir a GitHub

1. Entrá a https://github.com/new y creá un repositorio, por ejemplo `gestor-tareas-np` (puede ser privado).
2. En la página del repositorio vacío, tocá **"uploading an existing file"**.
3. Arrastrá **todos los archivos de esta carpeta** (no la carpeta, su contenido) y tocá **Commit changes**.

## 2. Publicar en Vercel

1. Entrá a https://vercel.com/new e iniciá sesión con GitHub.
2. Elegí el repositorio `gestor-tareas-np` → **Import**.
3. En *Framework Preset* dejá **Other**. No hace falta *Build Command* ni *Output Directory*.
4. Tocá **Deploy**. En un minuto vas a tener un link del tipo `gestor-tareas-np.vercel.app`.

Cada vez que cambies un archivo en GitHub, Vercel publica la nueva versión solo.

## 3. Conectar la base de datos compartida (Supabase, gratis)

Sin este paso la web funciona en **modo local**: cada persona ve solo las tareas que cargó en su propio navegador.
Para que todo el equipo comparta las tareas y las fotos en tiempo real:

1. Creá una cuenta y un proyecto en https://supabase.com (plan gratuito).
2. En el proyecto: **SQL Editor → New query**, pegá el contenido de `supabase.sql` y tocá **Run**.
3. Andá a **Project Settings → API** y copiá:
   - **Project URL**
   - **anon public key**
4. Abrí `config.js` en GitHub (ícono del lápiz), completá:

   ```js
   window.NP_CONFIG = {
     supabaseUrl: "https://xxxxxxxx.supabase.co",
     supabaseKey: "eyJhbGciOi...",
     bucket: "fotos"
   };
   ```

5. **Commit changes**. Vercel vuelve a publicar solo y el indicador de la barra lateral pasa a **"En vivo"**.

> **Importante:** con esta configuración, cualquiera que tenga el link puede ver y cargar tareas.
> No compartas el link fuera de la empresa. Si más adelante quieren usuario y contraseña, se puede agregar el login de Supabase.

## Atajos

- **Ctrl K** (o ⌘ K en Mac): buscador rápido de tareas, proveedores y personas.
- Arrastrá las tarjetas del tablero entre columnas para cambiar su estado.
- En el análisis, tocá un mes, una sucursal o un área para filtrar todos los gráficos.

## Notas sobre los datos

- El historial viene del Excel *Gestión de Tareas Infraestructura y Máquinas* (mayo 2024 a mayo 2025).
- Un monto del Excel ($1.300.000.000, "hidrolavadora", 14/02/2025) se tomó como error de tipeo y se cargó como $1.300.000.
- Para las tareas del historial, el "tiempo para resolver" se calcula con la *fecha estimada de entrega* del Excel, porque no tenía fecha real de cierre. Para las tareas nuevas se usa la fecha real en que se marcan como **Listo**.
