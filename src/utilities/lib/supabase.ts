import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Browser-only client; no live database access during static prerender.
let client: SupabaseClient | undefined;
export function getUtilitySupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) throw new Error('Public map data is not configured');
  return client ??= createClient(url, anonKey, { auth: { persistSession: false } });
}

// Type definition for the open house data returned from the RPC function
export type OpenHouseData = {
  street: string;
  unit: string | null;
  area_name: string;
  zip_code: string;
  state: string;
  url: string;
  open_house_start_et: string;
  open_house_end_et: string;
  bathroom_count: number;
  total_bedrooms: number;
  price: string | number;  // Can be either string or number depending on how Postgres returns it
  available_at: string;
  lead_media_photo: string;
  // These properties will be added after geocoding
  latitude?: number;
  longitude?: number;
};

// Function to fetch upcoming open houses data from Supabase
export async function fetchUpcomingOpenHouses(): Promise<OpenHouseData[]> {
  try {
    // Using the RPC function now that it's fixed to return integer for price
    const { data, error } = await getUtilitySupabase().rpc('upcoming_open_houses');

    if (error) {
      // Error fetching open houses
      throw error;
    }

    if (!data || data.length === 0) {

      return [];
    }

    // Log the first item to debug
    if (data.length > 0) {

    }

    return data;
  } catch (_error) {
    // Error fetching open houses
    // Return empty array instead of throwing to avoid breaking the UI
    return [];
  }
}
