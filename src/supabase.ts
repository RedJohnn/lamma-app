import { createClient } from '@supabase/supabase-js';

const projectID = 'tsrqhyvciucadeekfkdw';
const supabaseUrl = 'https://' + projectID + '.supabase.co';
const supabaseKey = 'sb_publishable_ozn95t4NEjO7S56m-7OwqA_JXo7dUpp';
export const supabase = createClient(supabaseUrl, supabaseKey);
