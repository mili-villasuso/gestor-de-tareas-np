/* Configuración de Gestor de Tareas NP.
   Para que todo el equipo comparta las mismas tareas, creá un proyecto gratis en https://supabase.com,
   corré el archivo supabase.sql y pegá acá la URL del proyecto y la "anon public key"
   (Supabase → Project Settings → API). Si lo dejás vacío, la web funciona en "modo local":
   las tareas se guardan solo en el navegador de cada persona. */
window.NP_CONFIG = {
  supabaseUrl: "",
  supabaseKey: "",
  bucket: "fotos"
};
