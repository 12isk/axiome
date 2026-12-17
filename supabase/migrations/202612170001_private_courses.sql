create table public.private_course_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  can_process boolean not null default false
);

create table public.private_course_imports (
  id uuid primary key default gen_random_uuid(),
  uploader_id uuid references auth.users(id) on delete set null,
  filename text not null check (char_length(filename) between 1 and 200),
  extension text not null check (extension in ('pdf', 'docx', 'md', 'ipynb', 'py', 'zip')),
  sha256 text not null unique check (sha256 ~ '^[0-9a-f]{64}$'),
  byte_size integer not null check (byte_size between 1 and 6000000),
  object_path text generated always as (id::text || '/source.' || extension) stored,
  state text not null default 'uploading'
    check (state in ('uploading', 'queued', 'processing', 'published', 'failed')),
  error_message text,
  tries integer not null default 0,
  lease_id uuid,
  lease_until timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index private_course_import_queue
  on public.private_course_imports (state, updated_at)
  where state in ('queued', 'processing');

create table public.private_course_lessons (
  id uuid primary key references public.private_course_imports(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  content jsonb not null check (jsonb_typeof(content) = 'object'),
  published_at timestamptz not null default now()
);

create table public.private_course_sources (
  import_id uuid primary key references public.private_course_imports(id) on delete cascade,
  parts jsonb not null check (jsonb_typeof(parts) = 'array' and octet_length(parts::text) <= 480000)
);

alter table public.private_course_members enable row level security;
alter table public.private_course_imports enable row level security;
alter table public.private_course_lessons enable row level security;
alter table public.private_course_sources enable row level security;
revoke all on public.private_course_members, public.private_course_imports,
  public.private_course_lessons, public.private_course_sources
  from anon, authenticated;
grant select on public.private_course_imports, public.private_course_lessons to authenticated;
grant select, insert, update on public.private_course_members to service_role;
grant select, insert, update on public.private_course_imports, public.private_course_lessons,
  public.private_course_sources to service_role;

create function public.is_private_course_member()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.private_course_members where user_id = auth.uid());
$$;
revoke all on function public.is_private_course_member() from public, anon, authenticated;
grant execute on function public.is_private_course_member() to authenticated;

create policy private_course_imports_read on public.private_course_imports
  for select to authenticated using ((select public.is_private_course_member()));
create policy private_course_lessons_read on public.private_course_lessons
  for select to authenticated using ((select public.is_private_course_member()));

insert into storage.buckets (id, name, public, file_size_limit)
values ('axiome-course-sources', 'axiome-course-sources', false, 6000000);

create policy private_course_source_read on storage.objects for select to authenticated
  using (
    bucket_id = 'axiome-course-sources'
    and (select public.is_private_course_member())
    and exists (select 1 from public.private_course_imports i where i.object_path = name)
  );
create policy private_course_source_insert on storage.objects for insert to authenticated
  with check (
    bucket_id = 'axiome-course-sources'
    and (select public.is_private_course_member())
    and exists (
      select 1 from public.private_course_imports i where i.object_path = name and i.state = 'uploading'
    )
  );

create function public.reserve_private_course_import(
  file_name text, file_extension text, file_size integer, file_sha256 text
)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare entry public.private_course_imports;
begin
  if not public.is_private_course_member() then
    raise exception 'Accès réservé à AXIOME.' using errcode = '42501';
  end if;
  insert into public.private_course_imports (uploader_id, filename, extension, byte_size, sha256)
  values (auth.uid(), file_name, file_extension, file_size, file_sha256)
  on conflict (sha256) do nothing returning * into entry;
  if entry.id is null then
    select * into strict entry from public.private_course_imports where sha256 = file_sha256;
  end if;
  return jsonb_build_object('id', entry.id, 'state', entry.state, 'path', entry.object_path);
end;
$$;

create function public.queue_private_course_import(import_id uuid)
returns text language plpgsql security definer set search_path = ''
as $$
declare entry public.private_course_imports;
begin
  if not public.is_private_course_member() then
    raise exception 'Accès réservé à AXIOME.' using errcode = '42501';
  end if;
  select * into strict entry from public.private_course_imports where id = import_id for update;
  if entry.state not in ('uploading', 'failed') then
    return entry.state;
  end if;
  if not exists (select 1 from public.private_course_sources s where s.import_id = entry.id) then
    raise exception 'Le support doit être préparé avant le traitement.';
  end if;
  update public.private_course_imports
    set state = 'queued', tries = 0, error_message = null, updated_at = now()
    where id = import_id;
  return 'queued';
end;
$$;

revoke all on function public.reserve_private_course_import(text, text, integer, text),
  public.queue_private_course_import(uuid) from public, anon, authenticated;
grant execute on function public.reserve_private_course_import(text, text, integer, text),
  public.queue_private_course_import(uuid) to authenticated;

create function public.stage_private_course_import(import_id uuid, source_parts jsonb)
returns boolean language plpgsql security invoker set search_path = ''
as $$
begin
  perform 1 from public.private_course_imports where id = import_id and state = 'uploading' for update;
  if not found then return false; end if;
  if jsonb_typeof(source_parts) is distinct from 'array' then
    raise exception 'Le texte du support est absent.';
  end if;
  if jsonb_array_length(source_parts) not between 1 and 120 then
    raise exception 'Le nombre de parties du support est hors limites.';
  end if;
  insert into public.private_course_sources values (import_id, source_parts);
  update public.private_course_imports set state = 'queued', updated_at = now() where id = import_id;
  return true;
end;
$$;

create function public.claim_private_course_import()
returns table (id uuid, filename text, lease_id uuid, parts jsonb)
language plpgsql security invoker set search_path = ''
as $$
begin
  update public.private_course_imports
    set state = 'failed', error_message = 'Le traitement a dépassé le temps disponible.',
        lease_id = null, lease_until = null, updated_at = now()
    where state = 'processing' and lease_until < now() and tries >= 3;
  return query
    with next_import as (
      select i.id from public.private_course_imports i
        where i.state = 'queued' or (i.state = 'processing' and i.lease_until < now() and i.tries < 3)
        order by i.updated_at limit 1 for update skip locked
    ), claimed as (
      update public.private_course_imports i
        set state = 'processing', tries = i.tries + 1, lease_id = gen_random_uuid(),
            lease_until = now() + interval '25 minutes', updated_at = now()
        from next_import where i.id = next_import.id
        returning i.id, i.filename, i.lease_id
    )
    select c.id, c.filename, c.lease_id, s.parts from claimed c
      join public.private_course_sources s on s.import_id = c.id;
end;
$$;

create function public.check_private_course_lesson(title text, draft jsonb, sources jsonb)
returns text language plpgsql immutable security invoker set search_path = ''
as $$
declare
  item jsonb;
  question jsonb;
  quote text;
  a numeric;
  b numeric;
  answer numeric;
  stated numeric;
  correct_index integer;
begin
  if coalesce(char_length(btrim(title)), 0) not between 3 and 160
     or octet_length(draft::text) > 90000
     or jsonb_typeof(draft->'sections') is distinct from 'array'
     or jsonb_typeof(draft->'questions') is distinct from 'array' then
    return 'Le titre, les sections ou les exercices sont absents ou dépassent les limites.';
  end if;
  if jsonb_array_length(draft->'sections') not between 1 and 12
     or jsonb_array_length(draft->'questions') not between 1 and 12
     or jsonb_typeof(draft->'intro') is distinct from 'string'
     or char_length(btrim(draft->>'intro')) not between 12 and 900 then
    return 'L’introduction, les sections ou les exercices sont incomplets.';
  end if;

  for item in
    select value from jsonb_array_elements(draft->'sections')
    union all select value from jsonb_array_elements(draft->'questions')
  loop
    quote := item->>'quote';
    if coalesce(char_length(quote), 0) not between 12 and 500
       or not exists (
         select 1 from jsonb_array_elements(sources) s
           where s->>'id' = item->>'source' and position(quote in s->>'text') > 0
       ) then
      return 'Au moins une citation exacte ne correspond pas au support.';
    end if;
  end loop;

  for item in select value from jsonb_array_elements(draft->'sections') loop
    if jsonb_typeof(item->'heading') is distinct from 'string'
       or jsonb_typeof(item->'body') is distinct from 'string'
       or char_length(btrim(item->>'heading')) not between 3 and 160
       or char_length(btrim(item->>'body')) not between 25 and 5000 then
      return 'Une section est incomplète.';
    end if;
  end loop;

  for question in select value from jsonb_array_elements(draft->'questions') loop
    if jsonb_typeof(question->'prompt') is distinct from 'string'
       or char_length(btrim(question->>'prompt')) not between 12 and 500 then
      return 'Une consigne est incomplète.';
    end if;
    case question->>'type'
      when 'numeric' then
        if jsonb_typeof(question->'a') is distinct from 'number'
           or jsonb_typeof(question->'b') is distinct from 'number'
           or jsonb_typeof(question->'answer') is distinct from 'number' then
          return 'Les nombres d’un exercice ne sont pas valides.';
        end if;
        a := (question->>'a')::numeric;
        b := (question->>'b')::numeric;
        stated := (question->>'answer')::numeric;
        if greatest(abs(a), abs(b), abs(stated)) > 1e12 then return 'Un nombre dépasse les limites.'; end if;
        answer := case question->>'operation'
          when '+' then a + b when '-' then a - b when '*' then a * b when '/' then a / nullif(b, 0)
        end;
        if answer is null or abs(answer - stated) > greatest(0.00000001, abs(answer) / 1000000) then
          return 'Une réponse numérique ne correspond pas au calcul indiqué.';
        end if;
      when 'choice' then
        if jsonb_typeof(question->'choices') is distinct from 'array'
           or coalesce(question->>'correct', '') !~ '^[0-4]$' then
          return 'Les choix d’un exercice sont incomplets.';
        end if;
        correct_index := (question->>'correct')::integer;
        if jsonb_array_length(question->'choices') not between 2 and 5
           or correct_index >= jsonb_array_length(question->'choices')
           or exists (
             select 1 from jsonb_array_elements(question->'choices') v
               where jsonb_typeof(v) <> 'string' or char_length(btrim(v #>> '{}')) not between 1 and 120
           ) or (
             select count(distinct lower(btrim(value))) from jsonb_array_elements_text(question->'choices')
           ) <> jsonb_array_length(question->'choices')
           or position((question->'choices'->>correct_index) in (question->>'quote')) = 0 then
          return 'La bonne réponse du questionnaire doit figurer exactement dans la citation.';
        end if;
      else return 'Le type d’exercice est inconnu.';
    end case;
  end loop;
  return null;
end;
$$;

create function public.complete_private_course_import(
  import_id uuid, job_lease uuid, lesson_title text, lesson_content jsonb, failure text
)
returns text language plpgsql security invoker set search_path = ''
as $$
declare
  issue text := nullif(btrim(failure), '');
  sources jsonb;
begin
  perform 1 from public.private_course_imports
    where id = import_id and state = 'processing' and lease_id = job_lease and lease_until > now() for update;
  if not found then return 'expired'; end if;
  if issue is null then
    select s.parts into strict sources from public.private_course_sources s where s.import_id = complete_private_course_import.import_id;
    issue := public.check_private_course_lesson(lesson_title, lesson_content, sources);
  end if;
  if issue is null then
    insert into public.private_course_lessons (id, title, content)
      values (import_id, btrim(lesson_title), lesson_content);
  end if;
  update public.private_course_imports
    set state = case when issue is null then 'published' else 'failed' end,
        error_message = left(issue, 350), lease_id = null, lease_until = null, updated_at = now()
    where id = import_id;
  return case when issue is null then 'published' else 'failed' end;
end;
$$;

revoke all on function public.stage_private_course_import(uuid, jsonb),
  public.claim_private_course_import(), public.check_private_course_lesson(text, jsonb, jsonb),
  public.complete_private_course_import(uuid, uuid, text, jsonb, text) from public, anon, authenticated;
grant execute on function public.stage_private_course_import(uuid, jsonb),
  public.claim_private_course_import(), public.check_private_course_lesson(text, jsonb, jsonb),
  public.complete_private_course_import(uuid, uuid, text, jsonb, text) to service_role;

create function public.can_process_private_courses()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.private_course_members where user_id = auth.uid() and can_process
  );
$$;

create function public.process_private_course_job(
  action text, import_id uuid default null, job_lease uuid default null,
  lesson_title text default null, lesson_content jsonb default null, failure text default null
)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare result jsonb;
begin
  if not public.can_process_private_courses() then
    raise exception 'Le traitement est réservé au compte responsable.' using errcode = '42501';
  end if;
  if action = 'claim' then
    select to_jsonb(job) into result from public.claim_private_course_import() job;
    return result;
  elsif action = 'complete' then
    return to_jsonb(public.complete_private_course_import(import_id, job_lease, lesson_title, lesson_content, failure));
  end if;
  raise exception 'Action de traitement inconnue.';
end;
$$;

revoke all on function public.can_process_private_courses(),
  public.process_private_course_job(text, uuid, uuid, text, jsonb, text) from public, anon, authenticated;
grant execute on function public.can_process_private_courses(),
  public.process_private_course_job(text, uuid, uuid, text, jsonb, text) to authenticated;
