-- SQL Scripts para criar as tabelas necessárias no Supabase
-- Copie e cole este código no SQL Editor do seu projeto Supabase

-- Tabela de Usuários (Users)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de Casais (Couples)
CREATE TABLE IF NOT EXISTS public.couples (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner1_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  partner2_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  established_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de Viagens (Trips)
CREATE TABLE IF NOT EXISTS public.trips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id UUID REFERENCES public.couples(id) ON DELETE CASCADE,
  destination TEXT NOT NULL,
  start_date DATE,
  end_date DATE,
  
  -- TRILHA SONORA (SENSORIAL/SPOTIFY)
  theme_song_title TEXT,
  theme_song_artist TEXT,
  theme_song_spotify_id TEXT,
  
  -- CÁPSULA DO TEMPO CRIPTOGRAFADA
  time_capsule_partner1_note TEXT,
  time_capsule_partner2_note TEXT,

  -- ALERTA FINANCEIRO DE CARTÕES DE CRÉDITO E FUNDO DE EMERGÊNCIA
  credit_card_closing_day INTEGER DEFAULT 10 CHECK (credit_card_closing_day BETWEEN 1 AND 31),
  emergency_fund_limit NUMERIC(10, 2) DEFAULT 2000.00,

  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de Itinerários/Atividades (Itineraries)
CREATE TABLE IF NOT EXISTS public.itineraries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id UUID REFERENCES public.trips(id) ON DELETE CASCADE,
  day_number INTEGER NOT NULL,
  activity_time TIME,
  title TEXT NOT NULL,
  description TEXT,
  location_name TEXT,
  estimated_cost NUMERIC(10, 2) DEFAULT 0,
  
  -- ALERTAS FINANCEIROS E LOGÍSTICOS ADICIONADOS
  is_paid BOOLEAN DEFAULT false,
  cancellation_deadline TIMESTAMPTZ,
  reminder_lead_time_minutes INTEGER DEFAULT 45,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de Memórias (Memories)
CREATE TABLE IF NOT EXISTS public.memories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  itinerary_id UUID REFERENCES public.itineraries(id) ON DELETE CASCADE,
  couple_id UUID REFERENCES public.couples(id) ON DELETE CASCADE,
  type TEXT CHECK (type IN ('image', 'video')),
  url TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Policies de RLS (Row Level Security) - Para facilitar os testes, estamos desativando temporariamente ou permitindo tudo
-- IMPORTANTE: Para ambiente de produção, ajuste estas regras!
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.couples ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.itineraries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable all access for users" ON public.users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for couples" ON public.couples FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for trips" ON public.trips FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for itineraries" ON public.itineraries FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for memories" ON public.memories FOR ALL USING (true) WITH CHECK (true);
