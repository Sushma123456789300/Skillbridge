import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://unlqarjxklrrbplwqqjt.supabase.co";
const supabaseAnonKey = "sb_publishable_zsNING790QoWdfeFU0AcCg_ZA4oAHjb";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);