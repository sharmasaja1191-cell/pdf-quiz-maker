-- Chapter-wise learning materials for Bihar Board Class 10.
-- Applied to Supabase project zwcisohmsihqdbwbxime on 2026-12-25.

create table if not exists public.chapter_materials (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references auth.users(id) on delete cascade,
  board text not null default 'Bihar Board',
  class_level smallint not null default 10,
  medium text not null check (medium in ('urdu','non_urdu')),
  subject text not null,
  chapter text not null,
  material_type text not null check (material_type in ('pdf_notes','short_qa','long_qa','objective_questions')),
  title text not null,
  content jsonb not null default '{}'::jsonb,
  file_path text unique,
  file_name text,
  file_size_bytes bigint not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chapter_materials_class10_chk check (class_level = 10),
  constraint chapter_materials_file_size_chk check (file_size_bytes >= 0),
  constraint chapter_materials_required_text_chk check (
    length(trim(board)) > 0 and length(trim(subject)) > 0 and length(trim(chapter)) > 0 and length(trim(title)) > 0
  ),
  constraint chapter_materials_pdf_path_chk check (
    (material_type = 'pdf_notes' and file_path is not null)
    or (material_type <> 'pdf_notes' and file_path is null)
  )
);

create index if not exists chapter_materials_catalog_idx
  on public.chapter_materials (medium, subject, chapter, material_type, created_at desc);
create index if not exists chapter_materials_teacher_idx
  on public.chapter_materials (teacher_id, medium, subject, chapter, created_at desc);

alter table public.chapter_materials enable row level security;

drop policy if exists "Published chapter materials and teacher-owned materials are readable"
  on public.chapter_materials;
create policy "Published chapter materials and teacher-owned materials are readable"
  on public.chapter_materials for select to anon, authenticated
  using (is_published = true or teacher_id = (select auth.uid()));

drop policy if exists "Teachers create their own chapter materials"
  on public.chapter_materials;
create policy "Teachers create their own chapter materials"
  on public.chapter_materials for insert to authenticated
  with check (teacher_id = (select auth.uid()));

drop policy if exists "Teachers update their own chapter materials"
  on public.chapter_materials;
create policy "Teachers update their own chapter materials"
  on public.chapter_materials for update to authenticated
  using (teacher_id = (select auth.uid()))
  with check (teacher_id = (select auth.uid()));

drop policy if exists "Teachers delete their own chapter materials"
  on public.chapter_materials;
create policy "Teachers delete their own chapter materials"
  on public.chapter_materials for delete to authenticated
  using (teacher_id = (select auth.uid()));

grant select on public.chapter_materials to authenticated;
revoke select on public.chapter_materials from anon;
grant select (
  id, board, class_level, medium, subject, chapter, material_type,
  title, content, file_path, file_name, file_size_bytes, is_published, created_at
) on public.chapter_materials to anon;
grant insert, update, delete on public.chapter_materials to authenticated;

drop policy if exists "Students read published chapter PDFs" on storage.objects;
create policy "Students read published chapter PDFs"
  on storage.objects for select to anon, authenticated
  using (
    bucket_id = 'quiz-pdfs'
    and exists (
      select 1 from public.chapter_materials cm
      where cm.file_path = storage.objects.name
        and cm.material_type = 'pdf_notes'
        and cm.is_published = true
    )
  );
