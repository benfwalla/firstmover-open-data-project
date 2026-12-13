import fs from 'node:fs';
import path from 'node:path';
import { rootCertificates } from 'node:tls';
import { pathToFileURL } from 'node:url';

export const columns = [
  'id', 'street', 'city', 'state', 'zip_code', 'latitude', 'longitude',
  'bin', 'bbl', 'year_built', 'floor_count', 'residential_unit_count',
  'building_type', 'amenities', 'doorman_types', 'parking_types',
  'shared_outdoor_spaces', 'storage_types', 'pets_cats_allowed',
  'pets_dogs_allowed', 'pets_max_dog_weight',
];

const publicNames = { id: 'building_id' };

function csvCell(value) {
  if (value == null) return '';
  let text = Array.isArray(value) ? JSON.stringify(value) : String(value);
  if (typeof value === 'string' && (/^[\s\uFEFF]*[=+\-@＝＋－＠]/u.test(text) || /^[\t\r\n]/.test(text))) {
    text = "'" + text;
  }
  return /[",\r\n]/.test(text) ? '"' + text.replaceAll('"', '""') + '"' : text;
}

export function buildBuildingsCsv(rows) {
  if (rows.length === 0) throw new Error('Refusing to replace the Buildings CSV with an empty export.');
  const header = columns.map((name) => publicNames[name] ?? name).join(',');
  return [header, ...rows.map((row) => columns.map((name) => csvCell(row[name])).join(','))].join('\n') + '\n';
}

async function main() {
  for (const key of ['SUPABASE_HOST', 'SUPABASE_USER', 'SUPABASE_PASSWORD']) {
    if (!process.env[key]) throw new Error('Missing database environment variable: ' + key);
  }
  const { Client } = await import('pg');
  const client = new Client({
    host: process.env.SUPABASE_HOST,
    port: Number(process.env.SUPABASE_PORT || 6543),
    database: process.env.SUPABASE_DB || 'postgres',
    user: process.env.SUPABASE_USER,
    password: process.env.SUPABASE_PASSWORD,
    ssl: {
      rejectUnauthorized: true,
      ca: [...rootCertificates, fs.readFileSync(new URL('./certs/supabase-prod-ca-2021.crt', import.meta.url), 'utf8')],
    },
    connectionTimeoutMillis: 15000,
    query_timeout: 60000,
  });
  await client.connect();
  let rows;
  try {
    ({ rows } = await client.query('SELECT ' + columns.join(', ') + ' FROM firstmover_exports.buildings ORDER BY id'));
  } finally {
    await client.end();
  }

  const csv = buildBuildingsCsv(rows);
  const dataPath = path.join('public', 'data', 'buildings.csv');
  const metadataPath = path.join('src', 'app', 'open-data', 'buildings-metadata.json');
  const metadata = { lastUpdated: new Date().toISOString(), rowCount: rows.length };
  fs.mkdirSync(path.dirname(dataPath), { recursive: true });
  fs.writeFileSync(dataPath, csv);
  fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2) + '\n');
  console.log('Prepared Buildings CSV with ' + rows.length + ' rows.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    const reason = error.code ? ' (' + error.code + ')' : '';
    console.error('Buildings export failed' + reason + ': ' + error.message);
    process.exitCode = 1;
  });
}
