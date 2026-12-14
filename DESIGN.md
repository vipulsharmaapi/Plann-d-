---
name: 'Plann’d'
description: 'Warm, clear discovery of small social plans in Jaipur.'
colors:
  ink: '#381f29'
  wine: '#542133'
  paper: '#fffcf8'
  berry: '#a0324c'
  rose: '#f9e7e5'
  white: '#ffffff'
  surface: '#fbf5f1'
  line: '#eaded9'
  muted: '#705c60'
  berry-hover: '#82243c'
  rose-hover: '#f8f0f4'
  focus: '#b86085'
  field-line: '#d7cad1'
  search-line: '#d6cbd1'
  date-line: '#d9ced4'
  secondary-line: '#cebcc5'
  switch-surface: '#f7f2f5'
  venue: '#695761'
  header-blush: '#fcece2'
  header-line: '#f1e1d8'
typography:
  display:
    fontFamily: 'Bricolage Grotesque Variable, sans-serif'
    fontSize: '40px'
    fontWeight: 700
    lineHeight: 1.16
    letterSpacing: '-0.025em'
  display-mobile:
    fontFamily: 'Bricolage Grotesque Variable, sans-serif'
    fontSize: '30px'
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: '-0.025em'
  headline:
    fontFamily: 'Bricolage Grotesque Variable, sans-serif'
    fontSize: '30px'
    fontWeight: 700
    lineHeight: 1.18
    letterSpacing: '-0.025em'
  title:
    fontFamily: 'Bricolage Grotesque Variable, sans-serif'
    fontSize: '21px'
    fontWeight: 650
    lineHeight: 1.2
    letterSpacing: '-0.025em'
  title-mobile:
    fontFamily: 'Bricolage Grotesque Variable, sans-serif'
    fontSize: '19px'
    fontWeight: 650
    lineHeight: 1.15
    letterSpacing: '-0.025em'
  explore-display:
    fontFamily: 'Bricolage Grotesque Variable, sans-serif'
    fontSize: 'clamp(42px, 4.25vw, 68px)'
    fontWeight: 760
    lineHeight: 1.04
    letterSpacing: '-0.04em'
  card-title:
    fontFamily: 'Bricolage Grotesque Variable, sans-serif'
    fontSize: '23px'
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: '-0.02em'
  card-title-mobile:
    fontFamily: 'Bricolage Grotesque Variable, sans-serif'
    fontSize: '19px'
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: '-0.02em'
  detail-title:
    fontFamily: 'Bricolage Grotesque Variable, sans-serif'
    fontSize: 'clamp(30px, 3.2vw, 44px)'
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: '-0.035em'
  detail-title-mobile:
    fontFamily: 'Bricolage Grotesque Variable, sans-serif'
    fontSize: '30px'
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: '-0.035em'
  body:
    fontFamily: 'Instrument Sans Variable, sans-serif'
    fontSize: '16px'
    fontWeight: 400
    lineHeight: 1.5
  description:
    fontFamily: 'Instrument Sans Variable, sans-serif'
    fontSize: '16px'
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: 'Instrument Sans Variable, sans-serif'
    fontSize: '14px'
    fontWeight: 600
  button:
    fontFamily: 'Instrument Sans Variable, sans-serif'
    fontSize: '16px'
    fontWeight: 600
  mode-label:
    fontFamily: 'Instrument Sans Variable, sans-serif'
    fontSize: '16px'
    fontWeight: 500
  venue-title:
    fontFamily: 'Bricolage Grotesque Variable, sans-serif'
    fontSize: '20px'
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: '-0.025em'
  avatar-label:
    fontFamily: 'Instrument Sans Variable, sans-serif'
    fontSize: '14px'
    fontWeight: 600
  wordmark:
    fontFamily: 'Bricolage Grotesque Variable, sans-serif'
    fontSize: '36px'
    fontWeight: 800
    letterSpacing: '-0.04em'
rounded:
  tag: '6px'
  switch-option: '7px'
  field: '8px'
  button: '9px'
  control: '10px'
  row: '12px'
  photo: '13px'
  map: '14px'
  card: '16px'
  dialog: '18px'
  circle: '50%'
spacing:
  inset-4: '4px'
  gap-8: '8px'
  gap-12: '12px'
  inset-16: '16px'
  inset-20: '20px'
  gap-24: '24px'
  inset-28: '28px'
  gap-36: '36px'
  gutter-32: '32px'
  gutter-48: '48px'
components:
  button-primary:
    backgroundColor: '{colors.berry}'
    textColor: '{colors.white}'
    typography: '{typography.button}'
    rounded: '{rounded.button}'
    padding: '12px 20px'
  button-primary-hover:
    backgroundColor: '{colors.berry-hover}'
    textColor: '{colors.white}'
  button-secondary:
    textColor: '{colors.berry}'
    typography: '{typography.button}'
    rounded: '{rounded.button}'
    padding: '12px 20px'
  button-post:
    backgroundColor: '{colors.berry}'
    textColor: '{colors.white}'
    typography: '{typography.mode-label}'
    rounded: '{rounded.row}'
    padding: '0 18px'
  search-field:
    backgroundColor: '{colors.white}'
    textColor: '{colors.ink}'
    rounded: '{rounded.card}'
    padding: '7px 7px 7px 19px'
    height: '62px'
  form-field:
    backgroundColor: '{colors.white}'
    textColor: '{colors.ink}'
    rounded: '{rounded.field}'
    padding: '10px 12px'
    width: '100%'
  plan-filter:
    backgroundColor: '{colors.white}'
    textColor: '{colors.ink}'
    rounded: '{rounded.row}'
    padding: '0 30px 0 14px'
    height: '44px'
  discovery-primary:
    backgroundColor: '{colors.berry}'
    textColor: '{colors.white}'
    typography: '{typography.mode-label}'
    rounded: '11px'
    padding: '10px 19px'
    height: '48px'
  venue-search-field:
    backgroundColor: '{colors.white}'
    textColor: '{colors.ink}'
    rounded: '{rounded.field}'
    padding: '10px 12px'
    height: '48px'
  venue-row-selected:
    backgroundColor: '{colors.rose}'
    textColor: '{colors.ink}'
    rounded: '{rounded.row}'
    padding: '16px'
  avatar:
    backgroundColor: '{colors.rose}'
    textColor: '{colors.berry}'
    typography: '{typography.avatar-label}'
    rounded: '{rounded.circle}'
  plan-card:
    textColor: '{colors.ink}'
    rounded: '{rounded.card}'
    backgroundColor: '{colors.white}'
  plan-card-photo:
    backgroundColor: '{colors.surface}'
    rounded: '{rounded.card}'
  plan-detail-photo:
    backgroundColor: '{colors.surface}'
    rounded: '{rounded.card}'
  navigation-active:
    textColor: '{colors.berry}'
  plan-row:
    textColor: '{colors.ink}'
    rounded: '{rounded.row}'
    padding: '16px 12px'
    width: '100%'
  plan-row-selected:
    backgroundColor: '{colors.rose}'
    textColor: '{colors.ink}'
    rounded: '{rounded.row}'
    padding: '16px 12px'
    width: '100%'
  map-pin:
    backgroundColor: '{colors.white}'
    textColor: '{colors.berry}'
    rounded: '{rounded.circle}'
    width: '44px'
    height: '44px'
  map-pin-selected:
    backgroundColor: '{colors.berry}'
    textColor: '{colors.white}'
    rounded: '{rounded.circle}'
    width: '44px'
    height: '44px'
---

# Design System: Plann’d

## Overview

**Creative North Star: "A Jaipur Courtyard"**

Plann’d puts Jaipur plans with open spots first. A broad illustration of Hawa Mahal and the hillside, a subtle Sanganeri print and a warm paper background frame the search. Real venue photos, named hosts and clear times help people choose a plan.

The website builds on the approved v.02 handoff. Keep the two typefaces, Jaipur artwork and established account, hosting and request flows. Product behavior and data boundaries live in `PRODUCT.md`.

**Key Characteristics:**

- Warm paper navigation, wine headings, rose selection and berry actions.
- Expressive Bricolage headings paired with clear Instrument Sans UI text.
- The approved Jaipur panorama, attributed venue photography and restrained Lucide outline icons.
- Flat photographic cards and rows, tonal selection and elevation for floating controls.
- Search above the feed, quiet venue shortcuts and one clear action on each plan detail page.

The original [Plann’d v.02 design](https://www.figma.com/design/xnIljT9gfTgCZzFcuesGl8/Plann-d?node-id=141-2308) is documented in `../plannd-redesign/releases/v.02/HANDOFF.md`, `frame-index.json`, the exports and `.impeccable/review/v02/`. For the website refresh, use `.impeccable/surfaces/explore.md`, `src/discovery.css`, `src/components/plan-detail.css` and `src/components/venues-refresh.css` alongside the shared styles in `src/index.css`. Earlier handoffs cover unchanged surfaces. Frontmatter defines reusable primitives and `.impeccable/design.json` contains extensions and isolated previews.

## Colors

Deep foregrounds, berry actions and soft rose support surfaces make the interface warm without coloring the whole page. Frontmatter values are normative; the existing `brand`, `gray` and `slate` CSS theme scales supply compatible operational states.

### Primary

- **Courtyard Berry** (`berry`) highlights actions, active navigation, card times and selected map markers.
- **Deep Berry** (`berry-hover`): enabled primary-action hover.
- **Rose Focus** (`focus`): visible keyboard focus.

### Secondary

- **Soft Rose** (`rose`): selected map-list plan rows, venue rows and quiet supporting states.
- **Rose Mist** (`rose-hover`): plan-row hover.
- **Jaipur Blush** (`header-blush`) sits behind the panorama and remains visible while the artwork loads.

### Neutral

- **Aubergine Ink** (`ink`): primary text and toast background.
- **Paper** (`paper`) covers the page and navigation. **Wine** (`wine`) defines discovery headings. **White** (`white`) separates cards, fields and raised controls from the page.
- **Rose Paper** (`surface`): disclosure panels, filters and quiet support surfaces.
- **Mauve Grey** (`muted`) and **Venue Grey** (`venue`): secondary explanations and venue facts.
- **Rose Divider** (`line`): list, field and disclosure separators.
- **Blush Divider** (`header-line`) separates the header from the page.
- **Control Strokes** (`field-line`, `search-line`, `date-line`, `secondary-line`): the distinct field, search, date and secondary-action borders.
- **Switch Paper** (`switch-surface`): the retained venue List/Map track.

Image and map colors are content, not new UI palette tokens. Destructive operations and failures retain their semantic error treatment; do not use berry alone to imply success or acceptance.

**The Selection Rule.** Use soft rose for selected list items, berry for active controls, and an explicit focus outline for keyboard focus. These are separate states.

## Typography

**Display Font:** Bricolage Grotesque Variable, with sans-serif fallback.
**Body Font:** Instrument Sans Variable, with sans-serif fallback.

Both are loaded from local Fontsource dependencies. Bricolage carries the informal heading and wordmark character; Instrument Sans carries facts, descriptions and controls. Keep the explicit family choice even if a generic design detector recommends another face.

### Hierarchy

- **Display.** The plan-home headline uses `explore-display` and scales from 29px to 38px on phones. The venue heading scales from 30px to 44px.
- **Headlines.** Upcoming plans scales from 26px to 34px on desktop. The public plan title uses `detail-title`, dropping to 26px on short phones.
- **Title:** cards use `card-title` and `card-title-mobile`, with explicit weight 700. `venue-title` remains the venue-row heading; `title` and `title-mobile` remain for the retained map-list and My plans rows.
- **Body:** the page uses `body`; dedicated plan descriptions use 16px with a 1.45 line height. `description` remains the retained prose style outside that override. Metadata uses 12–16px according to role.
- **Labels.** Use 16px text in search and expanded filter fields. Compact Activity and Date selectors use 14px. Desktop navigation uses 15px and bottom navigation uses 12px.
- **Buttons.** The dedicated join action uses 16px at weight 650. The card action uses weight 600.
- **Wordmark.** The phone header uses 29px, reducing to 26px at 375px and below.

**The Two-Voice Rule.** Use Bricolage for headings and the wordmark; use Instrument Sans for actions, facts, labels and prose.

## Layout

Discovery, navigation and account content share a 1296px maximum width. Horizontal margins scale with viewport width, settling at 20px on phones and 16px at 375px and below. The header is 76px tall on desktop and 64px on phones.

The Jaipur panorama sits to the right of the invitation and plan search. A subtle Sanganeri print fades behind the copy. On phones the artwork runs below the search field, with room for text to wrap. Search submits to the current result heading and respects reduced motion.

Plans with available spots precede full plans. Within each group, order by start time or by distance when location is available. The feed shows three columns above 1100px, two from 701px through 1100px and compact rows on phones. Cards have 24px gaps on desktop and 14px on phones. Expanded filters form three columns on desktop and one on phones.

Public plan details use two columns within 1160px. The image stays visible while the details scroll. At 850px and below, the photo and facts stack in a single column up to 660px wide. The primary action stays in the document flow. Back to plans restores the previous query, position and focus. Keep content clear of fixed bottom navigation.

At 900px and above, venue discovery uses a 604:704 list and sticky detail split with a 24px to 48px gap. On smaller screens, selected venue details replace the list and search tools until Back to venues restores them.

Normal sheets use a 38rem maximum width and 90dvh maximum height; at 640px they meet the bottom edge and may reach 94dvh. Posting uses a 660px desktop maximum and 28px inset; its venue picker expands the same Sheet to 790px. Both become full-height, square-cornered surfaces at 700px and below, with 24px/20px padding and safe-area clearance. Picker actions remain sticky within that surface. Paired post fields stack below 380px. Auth and profile sheets likewise become full height on phone, with desktop maximum widths of 520px and 800px respectively.

The venue search form shows two labelled fields and a submit button. On phones, the query fills the first row and the neighbourhood shares a row with Search venues. Activity shortcuts scroll horizontally on smaller screens.

## Elevation & Depth

White space, thin dividers and tonal selection provide most hierarchy. Ordinary plan cards, retained rows and the main detail remain flat. Elevation identifies floating controls, map markers/previews, profile menus, modal sheets and temporary feedback. Exact shadows, backdrop values and motion are in the sidecar.

**The Floating Surface Rule.** Add elevation when a control or temporary surface sits above content; keep ordinary plan cards, rows and content panels flat.

State feedback is brief: button colors transition over 150ms and marker scale over 180ms when reduced motion is not requested. The global reduced-motion rule reduces animation and transition durations. Do not infer the unused prototype dialog entrance animation as a requirement for the production Sheet component.

## Shapes

Use the established shape tokens for controls and rows. Plan cards and large photos have 16px outer corners. Small phone photos use 11px corners. Avatars, initials and plan pins stay circular.

Phone plan-detail photography stays inset and rounded; retained mobile map imagery may reach the viewport edge. Production sheets use `dialog` corners, while full-screen posting/picker, auth and profile sheets remove them. Preserve these responsive exceptions. Lucide SVG icons supply the interface’s outline language; do not replace them with typographic glyphs.

## Components

### Buttons

Primary actions use berry and fill their container for joining. The desktop header has a filled Post a plan button. Supporting actions have a minimum 44px target. The hero submit uses a 48px target, reducing to 44px on phones.

Enabled primary hover darkens the fill. Disabled primary actions use 0.45 opacity; prevent duplicate writes while busy. Pending join requests are presented as explanatory text plus Withdraw request, not as an accepted place. Cancelled and ended plans show Cancelled or Ended in the host/availability area instead of advertising open spots. Group Share and Save beside Back to plans, with accessible icon buttons on narrow phones. Pending uses a soft-rose Request sent status, the host-confirmation explanation, a full-width View my plans action and the retained Withdraw request control.

Keyboard focus uses a 3px Rose Focus outline with 3px offset. Search uses a 2px berry focus outline with a 3px offset. Icon-only actions require accessible labels and visible focus.

### Chips and filters

Keep Activity, Date and Filters together when the feed contains plans. Only show Map/List with matching results. An unmatched search offers Clear filters and Find a venue, passing the query and area into venue discovery. An empty live feed offers Post a plan. Loading and failed requests have distinct states.

### Cards and plan rows

Cards show the IST time range, title, venue, available spots and host. View plan extends across the card while keeping photo credits clickable. Desktop photos use a 2.08 aspect ratio above the facts. On phones the photo takes 28% of the row beside the facts. The footer pairs the host with View plan.

Plan details show the title, host, availability, date, IST time range, Google Maps link, host note and one main action. The photo uses a 6:5 crop on desktop and 2:1 on smaller screens, with a shorter crop on short phones. Keep Google Maps and author credits visible. Use the shared venue lookup, with a stored place ID or a single exact normalized-name match near the host coordinates. Keep missing photos labelled. Do not persist provider images.

The established whole-row plan buttons remain in map mode and My plans, using Soft Rose selection, Rose Mist hover and illustrative activity artwork where already implemented. Those images are not evidence of a named venue. Keep the approved panorama in its decorative header role and real persisted host photographs or the shared fallback chain in identity roles.

### Inputs and fields

Search plans, activities or areas in the white hero field. Users can clear the query or submit to focus the results. Keep labels visible in forms. The join introduction is optional, limited to 500 characters and private to the host. Show errors and recovery near the affected action.

### Navigation

Desktop navigation uses an underline and berry text for the active page. Phone navigation has four actions, including Post a plan. The header retains the wordmark, Jaipur location and account state. The website offers Get app in the header and Download Android app in the footer, both pointing to `/android/`. Hide both in the Android app. A Venues shortcut appears beside populated plan results. Places to meet follows the feed, with an Explore venues link and illustrative shortcuts for cafés, badminton courts and board game cafés.

### Jaipur map and plan preview

Google Maps displays host-stored coordinates through the existing loader and project key. Circular category pins invert white/berry and scale to 1.15 when selected. The preview repeats the same plan artwork, title, time and available places, and opens details. Keep Google attribution visible. Loading uses a plain status; failure hides the vendor canvas and presents one recovery message with Retry map, while List remains available. The map label describes meeting places from hosts; it does not claim independent location verification. The optional meeting-pin map in posting uses the same Google provider and an inline retry state.

### Posting dialog

The supplied form hierarchy stays intact: heading and short introduction, plan title, activity/open spots, venue, neighbourhood/date, start/end times, description, then the full-width berry action. The Bricolage heading is 28px on desktop and 26px on phone, with a 1.14 line height; Instrument Sans carries labels, fields and helper text. Fields are white, finely outlined and gently rounded, with 45px minimum height and 11px/12px padding. Phone fields use 16px text. Form rows are separated by 18px on desktop and 16px on phone.

Google venue suggestions appear directly beneath the venue field, with names, addresses, attribution and loading/error recovery. A selected meeting place receives a quiet confirmation and a Check meeting pin control. The IST preview sits directly below the time pair. More details begins closed and keeps optional production fields accessible without disturbing the supplied form’s main sequence. Its disclosure uses normal label text and a muted Optional qualifier. Save progress and errors remain beside the action. Explore Jaipur venues opens a picker inside the same native Sheet, keeping the mounted form and every draft value. Rows show tentative selection; Use this venue enables only after selection and commits only venue-associated fields. Cancel, close and browser Back return to the original draft. The selected summary exposes Change venue. The shared Sheet supplies focus, Escape dismissal and scroll locking; posting uses its own visible header close control.

### Venue list and detail

Venue rows pair attributed provider photos or a building fallback with returned ratings, addresses and upcoming plan counts. Selected desktop rows have a rose fill. Square thumbnails scale from 90px to 118px on desktop and shrink to 72px on narrow phones. Users can sort results, open matching plans or choose Make a plan here. Map and list share place IDs. Omit unavailable provider facts and skip markers for missing coordinates.

### Shared avatars

Use the shared Avatar for header, profile, plan rows, host/member and message surfaces. Persisted photo URLs resolve through the canonical profile cache before saved fallback choices, current-name initials or the generic Lucide user icon. Images are circular and cover their frame. Visible sizes are 42px in the desktop header, 34px in its phone override, 88px in profile and 28px in plan rows; the header control remains 44px. Keep the previous persisted photo during upload or removal failure. Saved fallback emoji are user identity content, not the interface icon vocabulary.

### Account and sign-in states

Signed-out My plans and Inbox use a left-aligned invitation on a blush panel with the Jaipur panorama, Sign in and Keep exploring. Do not insert signed-in tabs or empty-content messaging into that group. Stable unresolved-session, signed-in loading, empty, failure/retry and populated states remain distinct. Sign-in retains the existing Email code and Password methods, associated inline errors, visible busy/resend feedback and the initiating destination or post draft. No sample code length or countdown from Figma becomes a product rule.

### Sheets and feedback

Production overlays use the shared native Sheet: accessible dialog naming, a Lucide close control, Escape dismissal, a tab loop, background scroll lock and focus restoration. Public plan detail is outside the Sheet and uses Back to plans; protected join review still uses the Sheet. The join review contains actual plan context, optional introduction and a database-backed submit action. Toast/status feedback and request errors reflect real outcomes; loading and failure must not resemble successful submission.

## Do's and Don'ts

### Do:

- **Do** preserve the rose/aubergine palette and the Bricolage/Instrument Sans pairing.
- **Do** keep host, time, Jaipur meeting place and availability easy to scan together.
- **Do** keep local artwork illustrative, use attributed provider photos for specific venues and label missing photos.
- **Do** give phone layouts their own composition and clearance for fixed controls.
- **Do** distinguish selection, hover, focus, saving, pending requests and accepted membership.
- **Do** preserve Google attribution beside the maps, venue results and photos it describes.
- **Do** preserve the posting hierarchy and More details, and keep tentative picker selection separate from the confirmed draft.
- **Do** use the shared avatar and preserve the distinction between guest, loading, empty and failed account states.

### Don't:

- **Don't** add resting shadows to every row or flatten the distinction between content and floating controls.
- **Don't** replace readable facts, action labels or Lucide icons with decorative glyphs.
- **Don't** stretch desktop plan cards into a narrow phone viewport or stack an independent venue-picker modal over the post sheet.
- **Don't** use illustrative artwork or generated portraits as evidence of a real venue or user.
- **Don't** present a saved bookmark or pending request as a reserved or accepted place.
- **Don't** refill empty production discovery with fictional plans or carry prototype-only success claims into real flows.
