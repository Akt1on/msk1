-- =============================================
-- МСК АСФАЛЬТ — Supabase Schema
-- Вставьте этот SQL в Supabase → SQL Editor → Run
-- =============================================

-- 1. Таблица услуг
create table if not exists services (
  id uuid primary key default gen_random_uuid(),
  sort_order integer not null default 0,
  icon text not null default 'Wrench',
  title text not null,
  desc text not null default '',
  price text not null default '0',
  unit text not null default 'м²',
  created_at timestamptz default now()
);

-- 2. Таблица портфолио
create table if not exists portfolio (
  id uuid primary key default gen_random_uuid(),
  sort_order integer not null default 0,
  img text not null default '',
  title text not null,
  area text not null default '',
  time text not null default '',
  type text not null default '',
  created_at timestamptz default now()
);

-- 3. Таблица контактов (одна строка)
create table if not exists contacts (
  id integer primary key default 1,
  phone text not null default '+7 (495) 123-45-67',
  email text not null default 'info@mskasfalt.ru',
  address text not null default 'г. Москва и Московская область',
  work_hours text not null default '8:00 – 21:00',
  work_days text not null default 'Пн–Сб'
);

-- 4. RLS — включаем Row Level Security
alter table services enable row level security;
alter table portfolio enable row level security;
alter table contacts enable row level security;

-- 5. Политики: публичное чтение (сайт читает без авторизации)
create policy "public read services"
  on services for select using (true);

create policy "public read portfolio"
  on portfolio for select using (true);

create policy "public read contacts"
  on contacts for select using (true);

-- 6. Политики: запись только для авторизованных (admin через service_role или anon с паролем)
-- Для простоты — разрешаем запись anon (защита только паролем в UI)
create policy "anon write services"
  on services for all using (true) with check (true);

create policy "anon write portfolio"
  on portfolio for all using (true) with check (true);

create policy "anon write contacts"
  on contacts for all using (true) with check (true);

-- 7. Начальные данные — услуги
insert into services (sort_order, icon, title, desc, price, unit) values
  (1,  'Construction', 'Асфальтирование территорий',  'Дворы, складские и промышленные зоны.',          '1450',     'м²'),
  (2,  'Hammer',       'Асфальтирование дорог',        'Магистрали, проезды, подъездные пути.',           '1600',     'м²'),
  (3,  'Mountain',     'Укладка асфальтовой крошки',   'Бюджетное и быстрое решение.',                   '650',      'м²'),
  (4,  'Wrench',       'Ямочный ремонт',               'Локальный ремонт повреждений покрытия.',          '3200',     'м²'),
  (5,  'Trees',        'Благоустройство территорий',   'Комплексное благоустройство под ключ.',          'от 500',   'м²'),
  (6,  'Square',       'Укладка брусчатки',            'Тротуары, площадки, входные группы.',            '2400',     'м²'),
  (7,  'SquareDashed', 'Установка бордюров',           'Дорожный и садовый бордюрный камень.',           '850',      'п.м.'),
  (8,  'Mountain',     'Земляные работы',              'Планировка, выемка, отсыпка грунта.',            '450',      'м²'),
  (9,  'ParkingSquare','Парковки под ключ',            'От проекта до разметки и сдачи.',                'от 1450',  'м²'),
  (10, 'Droplets',     'Дренажные системы',            'Отвод воды, ливневая канализация.',              'от 2800',  'п.м.'),
  (11, 'Trees',        'Озеленение',                   'Газон, кустарники, деревья, цветники.',          'от 300',   'м²'),
  (12, 'PaintBucket',  'Разметка парковок',            'Дорожная краска и пластик высокой стойкости.',   '180',      'п.м.')
on conflict do nothing;

-- 8. Начальные данные — портфолио
insert into portfolio (sort_order, img, title, area, time, type) values
  (1, '/assets/work-1.jpg', 'Парковка ТЦ',         '4 200 м²', '9 дней',  'Асфальт + разметка'),
  (2, '/assets/work-2.jpg', 'Двор ЖК',             '1 800 м²', '12 дней', 'Брусчатка + бордюр'),
  (3, '/assets/work-3.jpg', 'Подъездная дорога',   '3 500 м²', '7 дней',  'Дорожный асфальт')
on conflict do nothing;

-- 9. Начальные данные — контакты
insert into contacts (id, phone, email, address, work_hours, work_days) values
  (1, '+7 (495) 123-45-67', 'info@mskasfalt.ru', 'г. Москва и Московская область', '8:00 – 21:00', 'Пн–Сб')
on conflict (id) do nothing;

-- =============================================
-- 10. Supabase Storage — бакет для фотографий
-- =============================================
-- Запустите в SQL Editor после создания таблиц:

insert into storage.buckets (id, name, public)
values ('site-media', 'site-media', true)
on conflict (id) do nothing;

-- Политика: публичное чтение
create policy "Public read site-media"
  on storage.objects for select
  using (bucket_id = 'site-media');

-- Политика: загрузка только через anon (защита через UI-пароль)
create policy "Anon upload site-media"
  on storage.objects for insert
  with check (bucket_id = 'site-media');

create policy "Anon update site-media"
  on storage.objects for update
  using (bucket_id = 'site-media');
