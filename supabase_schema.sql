-- ==========================================
-- SCRIPT DE CONFIGURAÇÃO DO SUPABASE
-- ==========================================
-- Este script cria todas as tabelas necessárias para o aplicativo de viagens do casal (Ramon & Sarah) funcionar 100%.
-- Cole esse código diretamente no painel "SQL Editor" do seu painel do Supabase.

-- Habilitar extensão de UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. TABELA: users
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. TABELA: couples
CREATE TABLE IF NOT EXISTS public.couples (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    partner1_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    partner2_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    established_date DATE DEFAULT '2023-01-01',
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. TABELA: trips
CREATE TABLE IF NOT EXISTS public.trips (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    couple_id UUID REFERENCES public.couples(id) ON DELETE CASCADE NOT NULL,
    destination TEXT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status TEXT DEFAULT 'planejada' CHECK (status IN ('planejada', 'concluida')),
    
    -- TRILHA SONORA (SENSORIAL/SPOTIFY)
    theme_song_title TEXT,
    theme_song_artist TEXT,
    theme_song_spotify_id TEXT,
    
    -- CÁPSULA DO TEMPO CRIPTOGRAFADA
    time_capsule_partner1_note TEXT,
    time_capsule_partner2_note TEXT,

    -- ALERTA FINANCEIRO DE PASSAGENS / CARTÕES DE CRÉDITO
    credit_card_closing_day INTEGER DEFAULT 10 CHECK (credit_card_closing_day BETWEEN 1 AND 31),
    emergency_fund_limit NUMERIC(10, 2) DEFAULT 2000.00,

    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. TABELA: itineraries
CREATE TABLE IF NOT EXISTS public.itineraries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id UUID REFERENCES public.trips(id) ON DELETE CASCADE NOT NULL,
    day_number INTEGER NOT NULL,
    activity_time TIME,
    title TEXT NOT NULL,
    description TEXT,
    location_name TEXT,
    estimated_cost NUMERIC(10, 2) DEFAULT 0.00,
    
    -- ALERTAS FINANCEIROS E LOGÍSTICOS ADICIONADOS
    is_paid BOOLEAN DEFAULT false,
    cancellation_deadline TIMESTAMPTZ,
    reminder_lead_time_minutes INTEGER DEFAULT 45,
    
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. TABELA: memories
CREATE TABLE IF NOT EXISTS public.memories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    itinerary_id UUID REFERENCES public.itineraries(id) ON DELETE CASCADE NOT NULL,
    image_url TEXT NOT NULL, -- Suporta URLs normais ou imagens em Base64
    caption TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==========================================
-- ÍNDICES PARA ALTA PERFORMANCE
-- ==========================================
CREATE INDEX IF NOT EXISTS idx_couples_partners ON public.couples(partner1_id, partner2_id);
CREATE INDEX IF NOT EXISTS idx_trips_couple ON public.trips(couple_id);
CREATE INDEX IF NOT EXISTS idx_itineraries_trip ON public.itineraries(trip_id);
CREATE INDEX IF NOT EXISTS idx_memories_itinerary ON public.memories(itinerary_id);

-- ==========================================
-- CONFIGURAÇÃO DE SEGURANÇA (RLS - Row Level Security)
-- ==========================================
-- Como o aplicativo utiliza a chave pública de acesso anônimo (anon key) do Supabase para simplificar,
-- vamos habilitar RLS nas tabelas mas criar políticas totalmente permissivas (SELECT, INSERT, UPDATE, DELETE) para acesso anônimo.
-- Em produção, você pode restringir estas regras conforme a autenticação de usuários do Supabase.

-- Ativar RLS nas tabelas
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.couples ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.itineraries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memories ENABLE ROW LEVEL SECURITY;

-- Criar políticas permissivas gerais (Permitir tudo para simular o comportamento de desenvolvimento local rápido)
DROP POLICY IF EXISTS "Permitir tudo para usuários públicos - users" ON public.users;
DROP POLICY IF EXISTS "Permitir tudo para usuários públicos - couples" ON public.couples;
DROP POLICY IF EXISTS "Permitir tudo para usuários públicos - trips" ON public.trips;
DROP POLICY IF EXISTS "Permitir tudo para usuários públicos - itineraries" ON public.itineraries;
DROP POLICY IF EXISTS "Permitir tudo para usuários públicos - memories" ON public.memories;

CREATE POLICY "Permitir tudo para usuários públicos - users" ON public.users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Permitir tudo para usuários públicos - couples" ON public.couples FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Permitir tudo para usuários públicos - trips" ON public.trips FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Permitir tudo para usuários públicos - itineraries" ON public.itineraries FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Permitir tudo para usuários públicos - memories" ON public.memories FOR ALL USING (true) WITH CHECK (true);
