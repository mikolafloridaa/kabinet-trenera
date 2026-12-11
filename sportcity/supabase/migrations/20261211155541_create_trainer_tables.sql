-- Таблиці кабінету тренера за docs/DATA_MODEL.md.
-- Службові id і посилання на батьківський запис на екран не виводяться.
-- Входу немає: доступ відкритий для anon (навчальний MVP).

-- 1. Тренер
create table public.trainers (
  id   bigint generated always as identity primary key,
  name text not null check (btrim(name) <> '')
);

-- 2. Клієнт
create table public.clients (
  id         bigint generated always as identity primary key,
  trainer_id bigint not null references public.trainers(id) on delete cascade,
  num        integer not null unique check (num > 0),
  name       text not null check (btrim(name) <> ''),
  goal       text not null check (goal in ('lose', 'gain', 'keep'))
);

-- 3. Запис ваги тіла (одна на клієнта на дату)
create table public.weight_entries (
  id        bigint generated always as identity primary key,
  client_id bigint not null references public.clients(id) on delete cascade,
  date      date not null,
  kg        numeric(5,1) not null check (kg > 0),
  unique (client_id, date)
);

-- 4. Запис об’єму (порожнє можна, нуль ні)
create table public.measure_entries (
  id        bigint generated always as identity primary key,
  client_id bigint not null references public.clients(id) on delete cascade,
  date      date not null,
  arm       numeric(5,1) check (arm > 0),
  leg       numeric(5,1) check (leg > 0),
  waist     numeric(5,1) check (waist > 0),
  shoulders numeric(5,1) check (shoulders > 0),
  chest     numeric(5,1) check (chest > 0)
);

-- 5. Тренування
create table public.sessions (
  id        bigint generated always as identity primary key,
  client_id bigint not null references public.clients(id) on delete cascade,
  date      date not null
);

-- 6. Група м’язів
create table public.session_groups (
  id           bigint generated always as identity primary key,
  session_id   bigint not null references public.sessions(id) on delete cascade,
  muscle_group text not null
    check (muscle_group in ('руки', 'спина', 'груди', 'ноги', 'плечі', 'прес'))
);

-- 7. Блок м’яза
create table public.muscle_blocks (
  id       bigint generated always as identity primary key,
  group_id bigint not null references public.session_groups(id) on delete cascade,
  muscle   text not null check (btrim(muscle) <> '')
);

-- 8. Вправа (місця 1–10 без повторів = не більше 10 у блоці)
create table public.exercises (
  id       bigint generated always as identity primary key,
  block_id bigint not null references public.muscle_blocks(id) on delete cascade,
  name     text not null check (btrim(name) <> ''),
  sets     integer not null check (sets > 0),
  reps     integer not null check (reps > 0),
  position integer not null check (position between 1 and 10),
  unique (block_id, position)
);

-- Індекси на посилання
create index on public.clients (trainer_id);
create index on public.measure_entries (client_id);
create index on public.sessions (client_id);
create index on public.session_groups (session_id);
create index on public.muscle_blocks (group_id);
-- weight_entries і exercises вже мають індекс через unique

-- Доступ: відкритий для anon (рішення для навчального MVP)
do $$
declare t text;
begin
  foreach t in array array[
    'trainers','clients','weight_entries','measure_entries',
    'sessions','session_groups','muscle_blocks','exercises'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to anon', t);
    execute format('create policy "anon all %s" on public.%I for all to anon using (true) with check (true)', t, t);
  end loop;
end $$;
