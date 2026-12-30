# My Games design notes

## Priorities

Help people pick a game, alone or together. Keep **Dashboard** in the top bar and **My Games** in the welcome banner, tab and share title. Use **Games Dashboard** for the existing installed app. The note from Chris is a short introduction. Its Glow Words link opens that game's details.

## Visual language

Daylight is the default. White cards, dark blue-green type and teal buttons keep the game's own art prominent. Evening uses a dark ocean background and mint buttons. Switching themes changes the arcade illustration as well as the controls. The theme and favorite game IDs are local browser preferences under the `games-dashboard.` prefix. Neither setting depends on an account.

Use the tokens at the top of [styles.css](styles.css) for surfaces, text, control colors, radii and spacing. Bricolage Grotesque sets the headings and DM Sans sets body text. Both are bundled locally, with licenses in [FONT-LICENSE.txt](assets/FONT-LICENSE.txt) and [DM-SANS-LICENSE.txt](assets/DM-SANS-LICENSE.txt). The sign-off uses the device's handwriting-style font.

The day and evening arcade banners are original illustrations made for this collection with the built-in image generation tool. Their WebP files are packaged separately. The dashboard controller is drawn in [controller.svg](assets/controller.svg). The app icons use the same design with extra room for device masks. Individual game covers combine artwork from the game projects with purpose-made vector illustrations.

## Library

Keep [catalog.json](catalog.json) as the source for titles, order, descriptions, summaries, modes, joining options and destinations. The card uses the summary. Details uses the full description and includes the source repository. Use the optional `cover` field for the background image and an `art-<game id>` template for additional layers. A game without artwork falls back to its icon.

The Play link's pseudo-element also covers the artwork. Keep that link free of transforms and filters, including on hover and press, so the hit area stays anchored to the card. Keep the favorite control above it. Launch links open at the top level and retain the dashboard fragment.

- Wide views use three columns, then two at 1010 px.
- At 590 px and below, compact cards keep modes and the Play and information controls in view. The complete description remains accessible.
- Short landscape windows place the note beside a compact list. Enlarged text can wrap the header and reflow the cards.
- Filters combine the selected group, text and play mode. Empty favorites and an empty search have separate reset messages. Dialogs support Escape and keyboard focus. Reduced motion removes hover movement.

## Release checks

1. Keep the manifest ID, scope and start URL stable. Bump `VERSION` in [sw.js](sw.js) and the matching `dashboard-shell` meta tag in [index.html](index.html) together. Add fixed artwork, CSS and font files to the shell cache. Catalog icons and covers are cached automatically.
2. Check a fresh browser and an existing install. Exercise **Later**, **Update now**, offline reload, installed-app detection and both palettes. Incomplete releases should leave the old cache usable.
3. Check the header, developer note, all games, details, sharing and filters at desktop, 390 × 844, 320 × 568 and 568 × 320. Try mouse and touch on both the covers and the Play buttons. Review contrast, keyboard focus, enlarged text and empty results.
4. Verify the live dashboard, the branded share address and a launch into a game. Each game manages its own install and offline scope.
