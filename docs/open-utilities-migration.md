# Open utility host consolidation

The public marketing and former open utility applications share the same Next.js repository and Vercel deployment. Separate root layouts keep the marketing navigation/CSS and full-screen, iframe-compatible map layout isolated.

| Legacy URL path | www.firstmovernyc.com equivalent |
| --- | --- |
| `/` (open host) | `/utility` (host-specific rewrite preserves the old index) |
| `/map` | `/map` (Open House Map) |
| `/realtime-map` | `/realtime-map` |
| `/privacy.html` | `/privacy.html` (policy content unchanged; removed unrelated injected browser scripts) |
| `POST /api/webhook/listing` | Same path, authentication required |
| `/logos/wide_transparent.svg` | Same path |

`/privacy` and `/open-house-map` are permanent aliases on the combined site. The existing marketing `/` and `/open` data hub are unchanged. The old project's unused local Express/Redis socket server and unused template assets are not production Vercel routes and are not carried over.

The map features require the existing public Mapbox token (ensure permitted origins), an **anon** Supabase client key and URL; the realtime map additionally requires the existing public Pusher key/cluster. The webhook requires its existing server-side Pusher app ID/secret and webhook secret. See `.env.example` for names; credentials must stay in Vercel environment settings. The POST route doesn't instantiate Pusher until a request has passed authentication and is a listing-insert event.

## Rollout

1. Deploy the combined project with the named environment variables configured. Verify both map routes with actual public map data, Pusher subscription connection, privacy text, and webhook denial without credentials.
2. Reassign the existing open custom domain from the old utility project to this project; keep the existing host and paths alive for embedded maps and webhook producers.
3. Verify open root, maps, assets, privacy and unauthenticated webhook denial, as well as www marketing routes.
4. Update the App Store Connect privacy-policy URL to https://www.firstmovernyc.com/privacy.html. Keep the legacy URL operational. Do not delete the old project until cutover passes and rollback is no longer needed.
