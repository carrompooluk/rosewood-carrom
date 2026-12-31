# Rosewood Carrom

An original carrom game for PC web browsers: ranked online matches, friends, world leaderboards, computer opponents, cups, trick shots, characters, strikers, chests and seasons.

## Two addresses

- **GitHub Pages** (`https://carrompooluk.github.io/rosewood-carrom/`) serves the game only. Online matches link players' browsers directly. There are no accounts or world leaderboards there.
- **Cloudflare** serves the game *and* its server. This is the full game: accounts, ranks, matchmaking, friends and leaderboards.

## Putting the server online

1. Make a free account at cloudflare.com.
2. In the dashboard choose **Workers & Pages**, then **Create application**, then **Import a repository**.
3. Connect GitHub, choose `rosewood-carrom`, keep the name `rosewood-carrom`, and press **Save and Deploy**.

Every later change to this repository goes live by itself. All settings are in `wrangler.jsonc`.

## How online play stays fair

Players only tell the server where they aimed and how hard. The server plays the shot itself (`room.js`), decides what happened, and tells everyone. Ranks use the Glicko-2 rating system (`rank.js`), change only after matches the server refereed, and the same two players can move each other's rank at most six times a day.

Coins, chests, strikers and levels are worked out in the player's browser and saved to their account. They never affect ranks, and every striker is equally strong online.

## What the server stores

Nickname, character, optional username and scrambled password (PBKDF2), match results, rank, friends and a copy of the player's progress. No email addresses. Internet addresses are used for a short time in memory to stop abuse and are not saved. Players can delete their account from the Profile page.

## Files

| File | What it does |
| --- | --- |
| `index.html`, `style.css` | The page and its look |
| `main.js` | The game itself |
| `engine.js`, `aim.js` | Physics, rules, computer players, aiming help |
| `room.js` | The referee for online matches |
| `server/` | The game server, the nickname filter, and a test that plays it like real players and cheats would |
| `online.js` | Talks to the server |
| `net.js`, `peerjs.min.js` | Direct links between browsers, used when there is no server |
| `social.js`, `pages.js`, `hud.js`, `statsview.js` | Menu pages, match panels and stats |
| `rank.js`, `avatar.js`, `chests.js`, `reveal.js`, `weekly.js`, `progress.js` | Ranks, characters, chests, weekly league, levels |
| `data.js`, `puzzles.js`, `config.js` | Things to win and buy, trick shots, settings |
| `shop.js`, `looks.js` | The shop, the strikers page and the character builder |
| `fancy.js`, `effects.js` | Artwork for the special items, and everything that moves: trails, pot effects, glows |

## Adding an item

Everything players can own is listed in `data.js`. Each item has a rarity (`r`, from 0 Common to 4 Mythic) and either a price in coins (`$`) or a goal to reach (`how`). Special artwork goes in `fancy.js` under the same name. `npm test` checks that every item can be drawn and can be bought or won.

## Changing the version

After changing any file, raise the version in `config.js`, `package.json` and everywhere in `index.html`. That makes browsers fetch the new files.

## Trying it on your own computer

With Node.js installed: `npm start`, then open the address it prints. `npm test` checks the rules and ranks. With the game running, `npm run test:server` checks the server.

## Before a public launch

- A privacy notice and terms of use, checked by someone qualified
- A way for players to report others, and someone to read the reports
- Remove the `noindex` line in `index.html` so search engines can find the game
- A trademark check on the final name
