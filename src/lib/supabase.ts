import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_SUPABASE_URL) ? import.meta.env.VITE_SUPABASE_URL : 'https://hxjremssjjcdrhvqzzgm.supabase.co';
const supabaseAnonKey = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_SUPABASE_ANON_KEY) ? import.meta.env.VITE_SUPABASE_ANON_KEY : 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh4anJlbXNzampjZHJodnF6emdtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg4ODgxMzgsImV4cCI6MjA5NDQ2NDEzOH0.v-o4UUQPJRj5mw8yOhU_xqZgy60W2SwQN8XkGfMNveo';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
