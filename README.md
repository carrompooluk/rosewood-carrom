# Rosewood Carrom

A carrom game for the web browser. Play online, against the computer, or with friends on one PC.
It is made of plain files, so there is nothing to build or install.

**Test version.** Search engines are told to skip it until launch.

## Put it online with GitHub Pages

1. Open this repository on github.com and go to **Settings**, then **Pages**.
2. Under **Source**, choose **Deploy from a branch**.
3. Choose the **main** branch and the **/ (root)** folder, then press **Save**.
4. Wait a minute or two and refresh. The page shows your link: `https://YOUR-NAME.github.io/rosewood-carrom/`

Every later change to the files updates the site by itself.

## Test online play

1. Open the link and go to **Online**, then **Open a room**.
2. Send the invite link to a friend, or open it in a private window or on another computer.
3. Press **Start match** when they appear.

Two tabs in the same browser share one profile. Use a private window to be a second player.

## What is in it

- Carrom, Freestyle and Disc pool
- Ranked matches, and private rooms for 2 to 4 players with computers filling empty seats
- Rejoining after a lost connection, rematches, and set-phrase chat
- Rush, a 90 second score chase with chains, and a free monthly season track
- A 3D camera, striker trails, style-shot callouts and a live win chance
- Knockout cups, 24 trick shots, practice with undo and shot suggestions, and replays
- A stats page with shot maps, a player card, rating history, rivals, badges and match history
- Point-and-pull aiming in any direction, with optional aim help
- Chests for every win, daily rewards, and a weekly league against computer rivals
- Arenas, strikers, boards, pucks, daily rewards and weekly goals

## How online play works

Players' browsers connect directly to each other. The free public [PeerJS](https://peerjs.com) service only introduces them.
The player who takes a shot decides its result, and the others copy it.

That is good for testing with friends. It also means:

- progress, ratings and stats live in each player's own browser, so a determined cheat could change them
- there is no shared leaderboard, because nothing central stores results
- players' computers can see each other's internet address
- some strict office or school networks may block it

## Before the public launch

- [ ] Add a small server and accounts, so results are checked, progress follows the player, and leaderboards are possible
- [ ] Run your own connection service and put its address in `config.js`
- [ ] Add a privacy notice and terms
- [ ] Set your domain under **Settings > Pages > Custom domain**
- [ ] Tell testers to copy their backup code first (Profile page), because progress does not move to a new web address by itself
- [ ] Remove the `noindex` line in `index.html`

## For developers

| File | What it does |
| --- | --- |
| `engine.js` | Physics, rules, computer players |
| `main.js` | Matches, online rooms, drawing |
| `pages.js` | What each menu page shows |
| `aim.js` | Aim lines and aim help |
| `hud.js` | Player panels, match intro and report |
| `chests.js`, `weekly.js` | Chests; the weekly league |
| `progress.js`, `sound.js` | Levels, coins, cards and season; sounds |
| `net.js` | Connections and matchmaking |
| `proto.js` | Online messages and the checks on them |
| `stats.js`, `statsview.js` | Match records and the stats page |
| `store.js` | Saved progress and backup codes |
| `data.js`, `puzzles.js` | Strikers, boards, arenas, badges, trick shots |
| `art.js` | Boards, pucks, characters, backgrounds |
| `config.js` | Settings |

When you change any file, raise the version in `config.js` and in `index.html`, so browsers load the new files.
Run the tests with `npm test` (Node 20 or newer). Run the game locally with `npm start`.
The PeerJS library in `peerjs.min.js` is used under the MIT licence.
