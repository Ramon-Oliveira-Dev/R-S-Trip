-- R&S Trip Database Architecture (PostgreSQL / Supabase)

-- 1. Users Table
-- Stores individual users
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Couples Table
-- Links two users together as a couple
CREATE TABLE couples (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    partner1_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    partner2_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    established_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(partner1_id, partner2_id)
);

-- 3. Trips Table
-- Stores general travel information
CREATE TABLE trips (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    couple_id UUID NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
    destination VARCHAR(255) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    budget_level VARCHAR(50), -- e.g., "economy", "luxury"
    couple_style VARCHAR(100), -- e.g., "adventurous", "relaxing", "cultural"
    cover_photo_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Itineraries Table
-- Activities for each day, typically populated by the AI
CREATE TABLE itineraries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
    day_number INT NOT NULL,
    activity_time TIME,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    location_name VARCHAR(255),
    estimated_cost DECIMAL(10, 2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Memories Table
-- Shared memory album attached to specific itinerary activities
CREATE TABLE memories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    itinerary_id UUID NOT NULL REFERENCES itineraries(id) ON DELETE CASCADE,
    uploaded_by UUID NOT NULL REFERENCES users(id) ON DELETE SET NULL,
    media_url TEXT NOT NULL, -- Path to storage (Supabase Storage bucket)
    media_type VARCHAR(50) NOT NULL, -- e.g., "image/jpeg", "video/mp4"
    notebook_entry TEXT, -- "Diário de bordo" annotations
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance on frequent queries
CREATE INDEX idx_trips_couple ON trips(couple_id);
CREATE INDEX idx_itineraries_trip ON itineraries(trip_id);
CREATE INDEX idx_memories_itinerary ON memories(itinerary_id);
