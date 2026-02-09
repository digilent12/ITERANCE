import { createClient } from '@supabase/supabase-js';


const url = import.meta.env.VITE_SUPA_URL;
const apiKey = import.meta.env.VITE_SUPA_API;

export const supabase = createClient(url, apiKey);

