# Explore and plan details

The website builds on Plann’d v.02 Figma page 141:730 and its numbered handoff. The original frames are 141:732, 141:856, 143:1258, 143:1472 and their pending states. The current discovery layouts are in `src/discovery.css`, `src/components/plan-detail.css` and `src/components/venues-refresh.css`.

## Direction contract

- Put plans with open spots first. Keep the host, venue, time in IST and availability easy to scan before requesting a place.
- Use Bricolage Grotesque and Instrument Sans, berry #a0324c, ink #381f29, wine #542133 and warm paper #fffcf8. Pair the Jaipur panorama with a subtle Sanganeri print.
- Keep search in the illustrated header. Explore plans focuses the results heading and respects reduced motion. Show Activity, Date and Filters with a populated feed. Offer Map only for matching plans. Keep Venues beside populated results and Places to meet below the feed.
- Distinguish a quiet day from a failed request or an unmatched search. Offer Post a plan for an empty live feed and carry unmatched queries into venue search. Use the café, badminton and board game photos as category shortcuts.
- Show three cards across wide screens, two on tablets and compact rows on phones. Details pair the photo and facts on desktop and stack them at 850px and below. Keep Share and Save near Back to plans. Preserve the prior query and scroll position.
- Keep one main join action. Protected actions retain their destination. Show pending requests only after server confirmation.
- Link the website header and footer to `/android/`. Omit both download links inside the Android app.
