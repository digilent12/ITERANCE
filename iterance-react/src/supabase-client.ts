import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';


const url = import.meta.env.SUPA_URL;
const apiKey = import.meta.env.SUPA_API;

export const supabase = createClient(url, apiKey);