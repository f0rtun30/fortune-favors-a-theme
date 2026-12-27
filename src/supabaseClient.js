import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://vqeurlbwblcilicdjjbz.supabase.co';
const supabaseKey = 'sb_publishable_BpFZl3cIN_hnChNomMZvEA_IgtcraqY';

export const supabase = createClient(supabaseUrl, supabaseKey);
