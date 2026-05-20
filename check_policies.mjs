import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const env = fs.readFileSync('.env.local', 'utf-8');
const urlMatch = env.match(/NEXT_PUBLIC_SUPABASE_URL=(.*)/);
const keyMatch = env.match(/NEXT_PUBLIC_SUPABASE_ANON_KEY=(.*)/);

const supabase = createClient(urlMatch[1].trim(), keyMatch[1].trim());

async function check() {
  const res = await fetch(`${urlMatch[1].trim()}/rest/v1/rpc/check_policies`, {
    headers: { apikey: keyMatch[1].trim() }
  });
  console.log("Status:", res.status);
}
check();
