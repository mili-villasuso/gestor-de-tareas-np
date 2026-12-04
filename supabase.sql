-- Gestor de Tareas NP · base de datos en Supabase
-- Pegá todo este archivo en Supabase → SQL Editor → New query → Run.

-- 1. Tabla de tareas (cada tarea se guarda como un documento JSON)
create table if not exists public.tareas (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create or replace function public.tareas_touch() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists tareas_touch on public.tareas;
create trigger tareas_touch before update on public.tareas for each row execute function public.tareas_touch();

-- 2. Permisos: cualquiera con el link de la web puede ver y cargar tareas.
--    (Si más adelante quieren login por usuario, se cambia acá.)
alter table public.tareas enable row level security;
drop policy if exists "tareas lectura" on public.tareas;
drop policy if exists "tareas escritura" on public.tareas;
create policy "tareas lectura" on public.tareas for select to anon, authenticated using (true);
create policy "tareas escritura" on public.tareas for all to anon, authenticated using (true) with check (true);

-- 3. Tiempo real: que todos vean los cambios al instante
alter publication supabase_realtime add table public.tareas;

-- 4. Fotos: bucket público "fotos"
insert into storage.buckets (id, name, public) values ('fotos', 'fotos', true)
on conflict (id) do nothing;
drop policy if exists "fotos lectura" on storage.objects;
drop policy if exists "fotos subida" on storage.objects;
drop policy if exists "fotos borrado" on storage.objects;
create policy "fotos lectura" on storage.objects for select to anon, authenticated using (bucket_id = 'fotos');
create policy "fotos subida" on storage.objects for insert to anon, authenticated with check (bucket_id = 'fotos');
create policy "fotos borrado" on storage.objects for delete to anon, authenticated using (bucket_id = 'fotos');
