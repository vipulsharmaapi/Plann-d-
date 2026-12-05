import { readFile, writeFile, rm } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { loadEnv } from 'vite'

// Only public configuration belongs in a client build.
const env = loadEnv('production', process.cwd(), 'VITE_')
if (!env.VITE_SUPABASE_URL || !env.VITE_SUPABASE_ANON_KEY || !env.VITE_GOOGLE_MAPS_API_KEY) {
  throw new Error('Set the public Supabase and Google Maps VITE_ variables before packaging Android.')
}
execFileSync('npm', ['run', 'build'], { stdio: 'inherit' })
execFileSync('npx', ['--no-install', 'cap', 'sync', 'android'], { stdio: 'inherit' })
const dir = 'android/app/src/main/assets/public'
const index = dir + '/index.html'
// Keep the same mobile layout inside the phone's status bar and navigation insets.
await writeFile(index, (await readFile(index, 'utf8')).replace('viewport-fit=cover', 'viewport-fit=contain'))
// The download page, hosted Google entry and domain association are web-only.
await Promise.all([
  rm(dir + '/android', { recursive: true, force: true }),
  rm(dir + '/android-maps.html', { force: true }),
  rm(dir + '/.well-known', { recursive: true, force: true }),
])
