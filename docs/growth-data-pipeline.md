# Search and app discovery updates

The existing Vercel cron (`0 11 * * *` UTC, `/api/cron/rebuild`) invokes the existing deploy hook once daily. No new scheduled task, DB credentials, writes, or query fanout is needed.

Each neighborhood page now renders a new factual rent-answer paragraph using the same existing rolling 30-day rent query as its statistics table. That query includes a PostgreSQL snapshot timestamp; the rendered page labels the New York calendar day and states the observation window. A median is described only for a positive asking price and a minimum of 10 observations per unit type. If the database is unavailable, no numerical snippet is manufactured. The static metadata targets apartment-rental search intent without equating asking rents with live inventory. The monthly public CSV workflow remains the source of historical research; older articles are labeled as historical snapshots and link to the live forecaster/neighborhood pages instead of silently inventing refreshed historical numbers.

All original canonical URLs remain. Sitemap blog last-modified dates use `updatedAt` where present. Run `bun test tests/neighborhood-seo.test.ts` and `bun run build` to validate the generated copy; smoke-test a representative neighborhood after each deployment. Existing GSC monitoring should compare actual page CTR and GA4 app_store_click (placement) after at least a matched completed window, not infer downloads from clicks.

New/expanded GA4 placements: move_date_planner, neighborhood_stats, neighborhood_quiz, blog_footer, neighborhood_footer, and existing forecaster placement on homepage as well as tool page. CTA events carry only fixed placement; no search criteria or move dates.

App Store destinations are centralized in `src/lib/app-store-links.ts`; populate only verified Apple-issued campaign links when available. No provider token is guessed or generated; current product-page behavior is preserved.
