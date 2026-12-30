# My Games

[Play My Games](https://games.chrisawad.com/)

Games Dashboard is the home for browser games by [Chris Awad](https://github.com/chrisawad). Choose a game below to play it on its own site. To keep a game on your home screen, open it and use its install action or your browser’s install menu.

| Game | How to play | Players |
| --- | --- | --- |
| <img src="icons/strada-gt.png" width="48" height="48" alt=""> [Strada GT](https://stradagt.chrisawad.com/) | Drift through five 3D circuits and hit NOS on the straights. Tilt your phone to steer or cast the race to your TV in split screen. Race head-to-head in public matches or start a private race for up to six drivers. | Solo vs AI · Time trial · Online PvP · Invite link, Five-character room code, QR code, Public matchmaking |
| <img src="icons/little-sparks.svg" width="48" height="48" alt=""> [Little Sparks](https://littlesparks.chrisawad.com/) | Take turns with Name It, Read It, Make the Number, and Add It Up. A grown-up gives hints and reveals answers. Share one phone or invite up to seven other devices. | One-phone co-op · Private room co-op · Invite link, Six-character room code, QR code |
| <img src="icons/doodle-dash.png" width="48" height="48" alt=""> [Doodle Dash](https://doodledash.chrisawad.com/) | Draw a secret word while your friends guess. Pass one phone around or play online with up to eight players. Show the drawing on your TV with Chromecast. | Local PvP · Online PvP · Invite link, Five-character room code, QR code, Public matchmaking |
| <img src="icons/arrow-cube.png" width="48" height="48" alt=""> [Arrow Cube](https://cube.chrisawad.com/) | Rotate a 3D cube to find a clear exit for each arrow. Clear every face to unlock a larger puzzle. | Solo puzzle |
| <img src="icons/bus-jam.png" width="48" height="48" alt=""> [Bus Jam](https://buses.chrisawad.com/) | Send buses out of a crowded depot in the direction of their roof arrows. Match buses to waiting passengers by color before the stops fill up. | Solo puzzle |
| <img src="icons/glow-trail.png" width="48" height="48" alt=""> [Glow Trail](https://glowtrail.chrisawad.com/) | Draw one continuous path through the numbered dots in order. Move up, down, left, or right and visit every cell exactly once. | Solo puzzle |
| <img src="icons/twilight.png" width="48" height="48" alt=""> [Twilight](https://twilight.chrisawad.com/) | Balance three suns and three moons in each row and column. Follow the clues and avoid three matching symbols in a row. | Solo puzzle |
| <img src="icons/queens.png" width="48" height="48" alt=""> [Queens](https://queens.chrisawad.com/) | Place seven queens so each row, column, and colored region has exactly one. No two queens may touch, even diagonally. | Solo puzzle |
| <img src="icons/glow-words.png" width="48" height="48" alt=""> [Glow Words](https://words.chrisawad.com/) | Trace hidden words in a glowing letter garden. Choose a reading level, grid size, and word count, then play at your own pace or against the clock. | Solo word search |
| <img src="icons/tic-tac-toe.png" width="48" height="48" alt=""> [Tic Tac Toe](https://tictactoe.chrisawad.com/) | Line up three marks before your opponent. Challenge T-3PO on three difficulty levels, pass one screen between two players, or invite a friend for a match. | Solo vs AI · Local PvP · Online PvP · Invite link, Room code, QR code |
| <img src="icons/boxes.png" width="48" height="48" alt=""> [Boxes](https://boxes.chrisawad.com/) | Connect neighboring dots to claim boxes. Closing the fourth side earns another turn. Capture more boxes than your opponent to win. | Solo vs AI · Local PvP · Online PvP · Invite link, Six-character room code, QR code, Public matchmaking |

The [game catalog](catalog.json) includes each game’s play URL, source repository, description, play modes, and launcher artwork. Each icon in [icons](icons) comes from the corresponding game.

## Using the dashboard

The **My Games** library opens in Daylight. Choose the sun or moon to change themes, and use the heart on a game to keep it in Favorites. These settings stay in this browser. Search by name, description, or play mode. Open Details for full descriptions, joining options, and source links.

The installed app is still named **Games Dashboard**. It keeps its original identity, start URL, and service worker scope under `/Games-Dashboard/`. After a successful first visit, the library and its artwork are available offline. Each game launches at its own address and manages its own installation. Opening a game for the first time can require a connection.

## Maintaining the library

This is a static GitHub Pages site. There is no build step. Keep the catalog order, game summaries, full descriptions, original modes, and the table above in sync. The service worker adds the catalog's icons and optional covers to its list of fixed assets. On each release, update the version in [sw.js](sw.js) and the matching dashboard-shell tag in [index.html](index.html). Check [the design notes](DESIGN.md) for the responsive layout, artwork and release tests.
