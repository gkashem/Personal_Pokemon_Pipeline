# Personal_Pokemon_Pipeline

A personal dashboard of every Pokémon team I've built: who I used, how often,
which types, generations and moves, and how my teams overlap.

**Live dashboard:** https://gkashem.github.io/Personal_Pokemon_Pipeline/pokemon_ui.html

**Make your own:** https://gkashem.github.io/Personal_Pokemon_Pipeline/make.html
(anyone can drop in their own Excel file and get this dashboard for their
Pokémon; see [Make your own](#make-your-own))

**How it works, step by step:** https://gkashem.github.io/Personal_Pokemon_Pipeline/dashboard_explainer.html
(an interactive guide that follows one spreadsheet row, Gengar, through the
script, the template and every tab; see [The explainer](#the-explainer))

---

## Update the dashboard

1. Edit `Pokemon.xlsx`.
2. In the project folder, run:

   ```bash
   python pokemon_pipeline.py
   git add pokemon_ui.html manifest.json sw.js icons make.html lookup.js Pokemon_template.xlsx pokemon_pipeline.py pokemon_ui_template.html README.md dashboard_explainer.html
   git commit -m "Update made"
   git push
   ```

   The first line rebuilds the dashboard from the spreadsheet. The git lines
   publish it; the live page updates a minute or two after the push.

First time only: `pip install openpyxl`

---

## Install it as an app

The dashboard can be installed on a phone as an app called **Poké Tracker**,
with a Poké Ball icon. It opens full screen and works without internet. It's
free: it's the same web page, installed from the browser.

- **iPhone:** open the live dashboard in Safari, tap Share, then **Add to Home
  Screen**.
- **Android:** open it in Chrome, tap the ⋮ menu, then **Install app** (or
  **Add to Home screen**).

**Offline:** the app keeps a copy of the page on the phone, and saves each
sprite the first time it's shown. Anything you've already seen works offline;
a sprite you haven't seen yet needs internet once. Up to 1,500 sprites are
kept (`SPRITE_CACHE_MAX` in `pokemon_pipeline.py`).

**Updates:** after you push a new version, the app shows it the next time you
open it with internet. There's nothing to tap.

The script writes the app files next to the page on every run:

| File | What it is |
|---|---|
| `manifest.json` | The app's name, icon and colours |
| `sw.js` | The service worker: saves the page and sprites so the app works offline |
| `icons/` | The Poké Ball icons. Drawn once; delete the folder to redraw them |

To change the app's name, colours or icon, edit `APP_SHORT_NAME`, `APP_NAME`,
`APP_BACKGROUND`, `APP_ACCENT` or `draw_icon()` near the end of
`pokemon_pipeline.py`. The service worker only runs from a web address, so
opening `pokemon_ui.html` straight from your computer works as before.

---

## Make your own

`make.html` lets anyone build this dashboard for their own Pokémon, for free.
My page, `pokemon_ui.html`, always shows my data.

1. The visitor downloads `Pokemon_template.xlsx`: a blank Teams sheet, plus my
   Preference and Moves sheets, which they can change.
2. They fill in the Teams sheet and drop the file on `make.html`.
3. Their browser reads it with SheetJS and builds the dashboard with
   `pipeline.js`, a JavaScript copy of the pipeline's data steps. Every tab
   works, the Scene included.

| What happens | When |
|---|---|
| The file stays in their browser and opens again on their next visit | Always. Nothing is sent to a server, and I can't see it |
| The upload stops with a message | No Teams sheet, or a Teams column missing |
| A warning, then the dashboard | A Pokémon name with no sprite match, or a move not on the Moves sheet |
| My sheet is used instead | No Preference or no Moves sheet |

The visitor's tabs show only what their teams use: Types and Generations
leave out rows with 0 uses (my Preference sheet lists every type and
generation), and the Moves tab leaves out moves on the Moves sheet with 0
uses, counts included. My page keeps everything.

"Change file" picks another file; "Remove my data" (click twice) deletes the
saved one. The site's bare address (`index.html`) opens my dashboard, which
has a "Make your own" link in the header.

| File | What it is | Written by |
|---|---|---|
| `make.html` | The upload page: the template with no data built in | The pipeline |
| `lookup.js` | PokeAPI's Pokémon list, the Mystery Dungeon index, the override tables, and my Preference and Moves rows | The pipeline |
| `Pokemon_template.xlsx` | The visitor's download | The pipeline |
| `pipeline.js` | The JavaScript copy of the data steps | By hand |
| `upload.js` | The upload screen: reading, saving and removing the file | By hand |
| `xlsx.mini.min.js` | SheetJS 0.20.3, the Excel reader (Apache-2.0) | Copied once |
| `index.html` | Sends the bare address to my dashboard | By hand |
| `fill_teams.gif` | The "Fill it in" picture: three Pokémon typed into the Teams sheet | Kept as it is (the script that drew it has been removed) |

**Keeping the two pipelines the same:** after changing how the data is worked
out in `pokemon_pipeline.py`, make the same change in `pipeline.js`. To check,
serve the folder (`python -m http.server`), open `make.html` and run
`await PokePipeline.checkParity()` in the browser console. It builds my
`Pokemon.xlsx` in the browser and compares the result with the data in
`pokemon_ui.html`; it should say `PASS`.

---

## How it works

```
Pokemon.xlsx  ──►  pokemon_pipeline.py  ──►  pokemon_ui.html
                         ▲                   manifest.json, sw.js, icons/
          pokemon_ui_template.html
```

The script reads the spreadsheet, works out every count and ranking, and puts
the result into the template to make `pokemon_ui.html`. It never changes the
spreadsheet.

| File | What it is | Edit it? |
|---|---|---|
| `Pokemon.xlsx` | My teams, preferences and moves | Yes, this is the data |
| `pokemon_pipeline.py` | Reads the spreadsheet and builds the page | Only to change how the data is worked out |
| `pokemon_ui_template.html` | The page's layout, styles and behaviour | Only to change how the page looks or works |
| `pokemon_ui.html` | The finished dashboard | No, it's rebuilt on every run |
| `manifest.json`, `sw.js`, `icons/` | The app files (see [Install it as an app](#install-it-as-an-app)) | No, written by the script |
| `make.html`, `lookup.js`, `Pokemon_template.xlsx` | The public upload page (see [Make your own](#make-your-own)) | No, written by the script |
| `pipeline.js`, `upload.js`, `xlsx.mini.min.js`, `index.html` | The upload page's code, the Excel reader and the site's front door | Only to change the upload page |
| `dashboard_explainer.html` | An interactive guide to how everything works (see [The explainer](#the-explainer)) | Only when the dashboard changes |
| `pokeapi_pokemon.csv`, `pokeapi_pokemon_species.csv` | PokeAPI's list of Pokémon, used to find sprites | No, downloaded once and kept |
| `pmd_sprites.json` | Which Pokémon have Mystery Dungeon sprites (Scene tab) | No, downloaded once and kept |

The downloaded files don't need to be in the repo. To stop git listing them,
add a `.gitignore` file containing:

```
pokeapi_*.csv
pmd_sprites.json
```

Delete them to download fresh copies on the next run: the `pokeapi_*.csv`
files after a new game adds Pokémon, `pmd_sprites.json` to pick up new
Mystery Dungeon sprites.

### The explainer

`dashboard_explainer.html` is a separate, interactive page that explains the
whole project in plain English. It follows one spreadsheet row (Gengar, MVP on
Yellow Legacy) from start to finish:

- **Part 1, the whole dashboard:** the files, an eight-step animation from the
  spreadsheet to the browser, how the files connect, the phone app, a tour of
  every tab, and how the order of Pokémon is set.
- **Part 2, the Python script:** each function in the order it runs, with its
  real code and what Gengar looks like at that point.
- **Part 3, the HTML template:** what HTML, CSS and JavaScript each do, a map
  of the template file, and step-through walks of the code for common actions.

It's a single file with no sprites, so it opens from your computer as well as
from the live link. The script doesn't touch it: its numbers (counts and line
numbers) are as of the date at the bottom of the page, so update it when the
dashboard changes in a big way.

---

## The spreadsheet

Row 1 of each sheet holds the headers.

### Teams: one row per Pokémon

| Region | Team | Pokemon | Type | Type | Move ×4 | Generation | Rating |
|---|---|---|---|---|---|---|---|

- Put the **latest team first**. The dashboard's default order follows the
  sheet.
- A team is a run of rows with the same Region and Team.
- Rating is `MVP`, `HM` (honourable mention) or blank.
- Columns are found by their header name, so their order doesn't matter.
- `Violet (2)` counts as the same game as `Violet` for Games Played.

### Preference: my tie-breaker order for each type and generation

| Specialise | Ace | 2 | 3 | … | 10 |
|---|---|---|---|---|---|

- One row per type (`Bug`, `Dark`, …) and per generation (`Gen1`, `Gen2`, …).
- The dashboard never shows these rows as lineups. The whole row only breaks
  ties whenever Pokémon are level in a ranking.

### Moves: every move used on the Teams sheet

| Move | Type | Split |
|---|---|---|

Split is `Physical`, `Special` or `Status`. A move missing from this sheet is
listed when the script runs, and shows without a type colour on the page.

---

## Using the dashboard

The page opens in phone view. Switch to desktop view with the button at the
top right.

### Tabs

| Tab | What it shows |
|---|---|
| **Scene** | A team of six roaming a pixel-art scene (see [Scene tab](#scene-tab)). It's the first tab, and the dashboard opens on it |
| **Teams** | Every team and its Pokémon, with types, moves and ratings |
| **Types** | Per type: how many different Pokémon I used (Mons) and how many times (Used), as a Lineup or a Chart (see below) |
| **Generations** | The same as Types, per generation. The Generation filter also has **No Gen 1** |
| **Moves** | Every move as a List (open a row to see who used it) or a Chart by type and split (see below) |
| **Mons** | Pokémon I used more than once, ranked (on `make.html`, every Pokémon when none is used twice) |
| **Overlap** | How teams link through the Pokémon they share |
| **Grid** | Type × generation, showing the Pokémon I've used in each |

### Header buttons

- **Make your own:** opens `make.html` (see [Make your own](#make-your-own)).
- **Sprite style:** Pixel Art (default), Idle Animation, Official Static.
- **Type badge:** how type badges look on the Types, Moves and Grid tabs.
  Teams and Mons draw their own type icons, so it doesn't change them.

  | Style | Looks like |
  |---|---|
  | Fade (default) | Type colour fading out behind the icon and name |
  | Soft Tint | Faint type-coloured fill with a coloured name |
  | Two-Part Tag | Solid icon block joined to a dark tinted name block |

- **Phone / desktop view.** The page opens in desktop view on a wide screen
  (900px or more) with a mouse or trackpad, and in phone view everywhere else.
  Switching with this button is remembered on that device for later visits.
  In desktop view this button stays in the top-right
  corner, even on a narrow screen such as an upright phone, so you can always
  switch back.

### Teams tab

**Card view:** pick one with the switch at the top left. Your pick is
remembered separately for phone and desktop view. Hover a button for the full
name.

| Button | View | Looks like |
|---|---|---|
| Card 1 | Trading Card (default) | A trading card outlined in the two type colours, with a light body, the sprite in a window and the four moves |
| Card 2 | Trading Card Dark | The same card with a black body |
| Full | Full Art | A black poster with a glow in the two type colours behind the sprite, the name outlined up the side, and a glass panel with types and moves |
| Flip | Flip Card | Big sprite on a black front with a diagonal band in the two type colours; tap (or press Enter) to turn it over and see the moves. It turns sideways on desktop and top-to-bottom on phone |
| Dex 1 | Pokédex | A Game Boy-style Pokédex with its shell split between the two type colours, and everything on the green screen |
| Dex 2 | Classic Pokédex | A black-and-white Gen 1 Pokédex entry |

- Ratings show as a crown (MVP) or medal (HM). Full Art also spells out MVP or
  HM on a corner ribbon.
- On desktop a team's six cards sit in a row; on phone they're a list.
- Card 1, Card 2 and Full tilt gently towards the mouse.

**Dex 1 buttons:** the d-pad and A / B on a Dex 1 card press down and light an
LED (d-pad yellow, A green, B red). Tap, click or touch only; keyboard keys do
nothing.

| Button | Tap | Hold |
|---|---|---|
| A | The sprite hops | It squats lower the longer you hold (up to 1 second), then jumps higher when you let go |
| B | The sprite gives a little shake | It trembles harder and harder (up to 1 second), then shakes hard when you let go |
| ◀ ▶ (phone only) | Previous / next Pokémon on that team | — |
| ▲ ▼ (phone only) | Previous / next team | — |

On phone, Dex 1 shows one card per team at a time, with dots for which one.
◀ ▶ and ▲ ▼ wrap round at the ends. With search or filters on, ◀ ▶ step
through the matching Pokémon only, and every team goes back to its first
match when the filters change. On phone the buttons are also bigger, to be
easy to tap.

**Sort:**

| Option | Order |
|---|---|
| Chronological (Latest-Oldest) | The Teams sheet's order (default) |
| Chronological (Oldest-Latest) | The Teams sheet's order reversed |
| Alphabetical (A-Z) / (Z-A) | By team name |
| Region | Kanto, Johto, Hoenn, Sinnoh, Unova, Kalos, Alola, Galar, Paldea, then any other region A-Z |
| Rating (Most-Least) / (Least-Most) | By the team's total points (see [Rankings](#rankings)) |

Teams that tie stay in latest-first order.

### Types and Generations tabs

Pick a view with the switch at the top left. Lineup is the default, and your
pick is remembered separately for phone and desktop view.

| View | What it shows |
|---|---|
| Lineup | A card per type or generation: its Mons and Used counts, the Ace (large) and the next 5 Pokémon, with names |
| Chart | A barbell per type or generation: the hollow dot is Mons, the solid dot is Used, each labelled (e.g. "19 Mons", "26 Used", or "14 Mons = Used" when they match) |

- The Ace + 5 always come from what I actually used (most points first).
- On Generations, the card and chart colours follow the Ace's two types.
- The Type, Generation, Region and Rating filters recount everything from the
  matching uses.

### Mons tab

Pick a view with the switch at the top left. Leader board is the default, and
your pick is remembered separately for phone and desktop view.

| View | What it shows |
|---|---|
| Leader board | The top 6 as larger cards, then everyone else in a ranked list |
| Tier | A band per Used count (3×, 2×, …) of sprite tiles. Tap a tile to see its teams; tap it again to close |

Each team shows as its crown (MVP) or medal (HM), the team name and its
region. Filters count only matching uses: with Region set to Kanto, a
Pokémon's count, rank and teams are its Kanto uses, and one left with a single
use drops out.

### Moves tab

Pick a view with the switch at the top left. List is the default, and your
pick is remembered separately for phone and desktop view.

| View | What it shows |
|---|---|
| List | Every move with its type, split and Count Used. Click a column heading to sort (again to reverse); Count Used high-low is the default. Tap a row to open it and see which Pokémon used the move, and on how many teams (×2); tap it again to close it |
| Chart | A barbell per type and split. The dots are labelled "12 Moves" (different moves) and "45 Uses" (times used), or "3 Moves = Uses" when they match. In split view the dots are the split icons: hollow = Moves, filled = Uses. On phone, split view shows just the numbers |

- **Expand all / Collapse all** (List only) opens or closes every row shown.
- **Show Merged Totals / Show Split View** (Chart only) shows one barbell per
  type, or one per type and split.
- Search and the Type, Split and Moves Count filters narrow both views. Sort
  orders the chart.
- On phone, the Split column shows just the split icon so the table fits.

### Overlap tab

Each dot is a team, in Teams-sheet order. An arc joins two teams that used the
same Pokémon. Pick a team (dropdown, or tap its dot) to highlight its arcs and
list its shared Pokémon below.

### Search and filters

- Teams and Mons search by Pokémon, team, region, generation (`gen 3`), type
  or move. Several words narrow it down, e.g. `kanto fire`.
- On phone, filters open in a sheet from the bottom. On desktop, they open
  from the Filters button, and active filters show as chips you can click to
  remove.
- Tapping a Moves barbell opens the List, filtered to that barbell's type and
  split (just the type in merged view, or when you tap the Type badge). Search
  and Moves Count stay as they are, and the filters stay on if you go back to
  Chart; Clear Filters resets them.

### Rankings

**Points per use:** MVP = 3, HM = 1.5, no rating = 0.5.

| Where | Ranked by | Ties go to |
|---|---|---|
| Types / Generations Lineup | Most points | Preference row, then more uses, then first on the Teams sheet |
| Teams, Rating sort | The team's total points | Latest team first |
| Mons tab | Most uses, then most points (MVP 3, HM 1.5, unrated 0.5 per use), then the best average Preference position across the Pokémon's type and generation rows | First on the Teams sheet |
| Grid | The same as the Mons tab: most uses, then most points, then the best average Preference position | First on the Teams sheet |

**Average Preference position (Mons and Grid tabs):** the Pokémon's position on each of
its type rows and its generation row (1 = Ace), averaged. A row it isn't on
counts as 11th. Example: Venusaur is 1st on Grass, 2nd on Poison and 7th on
Gen1, so its average is 3.33; Gengar is 1st on Ghost, Poison and Gen1, so its
average is 1 and it ranks higher.

### Motion

- **Header stats** count up from 0 when the page loads and when you switch
  between phone and desktop view.
- **Charts grow in**, row by row, when you open a tab showing a chart
  (Types, Generations or Moves in Chart view, Overlap), switch to Chart,
  switch phone / desktop view, change a chart's type, view or sort, or press
  Clear Filters.
- **Teams and Mons** open with a Poké Ball pop-in: each Pokémon bursts out of
  a ball that wobbles and opens, and on Mons "Used 3×" counts up. It plays
  when you open the tab, switch phone / desktop view or the Mons view, or
  change the sprite style. Only what's on screen animates.
- **Filter, sort and search changes** slide cards (including the Lineup
  cards), rows and chips into their new places.
- **"Reduce motion"** in your device settings turns all motion off.
- Timings are in the `----- motion -----` block near the top of section 5 of
  the script in `pokemon_ui_template.html`. Motion uses
  [GSAP](https://gsap.com) and its Flip plugin, built into the template so it
  works offline.

### Type icons

Most come from the community set
[duiker101/pokemon-type-svg-icons](https://github.com/duiker101/pokemon-type-svg-icons);
Normal and Fighting were drawn for this dashboard in the Scarlet/Violet style.
All 18 are built into the template, so they work offline.

---

## Sprites

Sprites come from PokeAPI's sprite collection; Idle Animation comes from
Pokémon Showdown.

In Pixel Art, Pokémon without a Black/White animated sprite (Gen 6 onwards and
alternate forms) use their still front sprite, which moves in a way that suits
its type. Flying types hover and floating Ghost types drift; everyone else goes
by their first type, and Ghost types that walk (`IDLE_GROUND_GHOSTS`, such as
Annihilape, Ceruledge and Mimikyu) go by their other type:

| Family | Types | Motion |
|---|---|---|
| Hover | any Flying | loops in a slow oval with a wing-beat, and swoops now and then |
| Drift | any floating Ghost | drifts side to side, fades, and shrinks away and back |
| Orbit | Psychic | lifts into a slow orbit and pulses |
| Buzz | Bug | wing hum, darts in a zigzag |
| Sway | Grass | sways from the feet and hops forward |
| Ripple | Water | a wave rolls through it |
| Ooze | Poison | jelly wobble |
| Heavy | Rock, Ground, Steel | leans and stomps |
| Bounce | Normal | double hop |
| Flutter | Fairy | lifts, sways and twirls |
| Crackle | Electric | bounces on its toes, with jolts of charge |
| Shuffle | Fighting | boxer's shuffle, and jabs |
| Flicker | Fire | flame-like breathing, and flares up |
| Shiver | Ice | one breath, holds still, then shivers |
| Proud | Dragon | deep breaths, and rears up |
| Prowl | Dark | glances about, and crouches to pounce |

The families are `IDLE_FAMILIES` in the template, with `IDLE_OVERRIDE` for the
few the type rule gets wrong (Hawlucha, Decidueye, Frosmoth, Golisopod, and
Houndstone, a pure Ghost that walks, which prowls).
`--idle-speed` (1.3) speeds them all up; each sprite also gets its own speed
(±12%) and start point, so neighbours never move in step. A Pokémon with no
known types keeps the old bob (`--bob-time`, 1.6s) and hop (`--hop-time`, 4.2s).
All of it is off for anyone who has "reduce motion" turned on.

In the Full and Flip card views, Pixel Art sprites show at 1.5× their own size
(`--pixel-card-scale` in the template) and Idle Animation sprites at their own
size; both are shrunk to fit their box if needed.

Names in the sheet are matched to PokeAPI automatically, for example:

| In the sheet | Matched to |
|---|---|
| `Urshifu-RapidStrike` | urshifu-rapid-strike |
| `Tauros-Paldea-Aqua` | tauros-paldea-aqua-breed |
| `Darmanitan-Galar` | darmanitan-galar-standard |
| `Mimikyu` | mimikyu-disguised |

If a name can't be matched, the script prints `No sprite match for: …`. Add
the name to `NAME_OVERRIDES` near the top of `pokemon_pipeline.py`:

```python
NAME_OVERRIDES = {"Name As In Sheet": "pokeapi-identifier"}
```

---

## Scene tab

Pick a team and a scene, and watch the team hang out there. The dashboard opens
on this tab (it stays on Teams if there are no teams). Each time the tab opens
it shows a random team in a random scene; changing one keeps the other.

**Teams to pick from**
- **Top 6:** the six highest-ranked Pokémon on the Mons tab
- **Teams:** every team on the Teams sheet
- **Types** and **Generations:** the Ace + 5 for each, from whichever list
  those tabs are showing

**Scenes**

| Scene | What's there |
|---|---|
| Forest | A mossy, open glade in deep old-growth woods: tall mossy trunks with roots ring the clearing, the canopy opens over the middle and wide shafts of sun fall through it, with dappled light, ferns, a fallen log, a hollow stump, motes and falling leaves |
| Beach | Rolling waves, a palm tree with coconuts, towel, bucket, shells and starfish, plus a beach ball |
| Hills | A big sun behind layered hills, a windmill, a fence line, birds flying home and swaying grass |
| Camp | A deep hollow in tall, dark pine woods at night: a small moon high on the left, two rows of pines with moonlit edges, a thin mist drifting over the grass, fireflies, a pine standing in the clearing (more on wide screens), giant pines framing both sides, and a campfire that never goes out, with its stone ring and woodpile |
| Snow | A frozen lake at night under smooth, softly blended teal curtains of northern lights: dark mountains run down to the snowfield, the big lake in the bottom left mirrors the lights, stars twinkle, frosted pines (snow on their tips) drop clumps of snow, a dark brown rail fence runs along the back right, a snowman in a red scarf and black hat stands on the right bank, and snow falls over it all, plus the little snowmen the Pokémon build |
| Cave | A crystal cave that fades slowly between cool blue and a mossy mint-mushroom cave, with glowing cracks in the roof, a few stalactites, clumps of glowing mushrooms and a dripping pool |
| Volcano | A night eruption: lava bombs from the crater and three vents, two lava pools and clusters of basalt columns. Every 12 to 18 seconds the cone erupts: the scene shakes, lava bombs arc down and land glowing, lava runs down the cone and everyone hops |
| Pond | A woodland pond in a thunderstorm: dark clouds, heavy slanted rain and lightning flickering in the clouds, a wooden shelter whose gutter pours rainwater, two lit lamp posts, and puddles and rain rings (no mushrooms) |
| Arena | An evening dojo: dusk through high paper windows, a raised tatami ring, a crowd in silhouette on two balconies, camera flashes, paper lanterns, banners, a brazier, a big drum, a weapon rack, wooden board stands and a clump of bamboo |
| Graveyard | A churchyard on a foggy full-moon night: a dirt path winds in through the gate past a weeping willow, an old well and two bare trees, between gravestones and lanterns; a ruined chapel stands on the hill behind, fog rolls between the stones and two will-o'-wisps wander |
| Pit | A stormy old battlefield on a summit above a sea of clouds: broken columns round a deep pit (its far wall drops in rock ledges and cracks into a black void, with mist part way down, faint blue sparks rising, a dim glow pulsing far below and pebbles now and then falling off the rim), an island dais on a causeway, a dragon pillar and two blue flames in iron braziers, more blue fires (braziers by both stairways, torches on four columns, two stone fire pits and a beacon on each spire), under four carved rock spires (a ruined watchtower, a stairway, a dragon head and claw marks), with a half-buried dragon skull, spears, shields, a war standard, mist and wind |
| Swamp | One big island in a murky olive bog under a dark sky: cypress trees with hanging moss in the channels, a hut on stilts with a canoe tied to a post, lanterns, crates and a barrel, two fallen logs, and drifting mist |
| Shrine | A forest clearing in golden autumn, carpeted in fallen leaves, at the roots of a giant roped tree: stepping stones to a small stone shrine, a water basin, prayer plaques, paper charms, a great golden maple, stone lanterns, a bell, and shafts of light |
| Quarry | A quarry in a golden dust storm: an old timber-framed mine tunnel, boarded up with planks, with scaffolding on the cut rock face, a tall derrick swinging a cut block, a stone saw, an iron brazier, a lantern hanging over the tunnel, a pale stone slab and a dusty cut block, crates and timber, a spoil heap, three boulders, and dust and grit blowing across |

**How the Pokémon behave**
- Each picks its next move at random: walk, stand, nap (with floating z's) or
  another action its sprite has. Now and then two face each other. Tap a
  Pokémon to make it react.
- They walk around things (log, palm, pines, snowman, lake, pond, campfire,
  crystals, pool, rope, flag, fence, basalt columns, vents), never
  through them. They keep their distance from each other and mostly avoid
  walking through each other's paths.
- At the Camp they often sit round the campfire.
- **Footprints:** in the Snow and on the Beach sand, every Pokémon leaves a
  trail of prints that fades after about 12 seconds (none in the water or
  while flying). Ice types' prints in the snow glitter blue.
- In the Snow, every 15 to 20 seconds one Pokémon pushes a snowball across
  the field. It grows as it rolls and leaves a track, then becomes a small
  snowman (no scarf or hat) where it stops. Two stand at most; when a third is built the
  oldest melts away.
- **Beach activity:** every 20 to 30 seconds two Pokémon on the sand bat a beach ball back and forth six times, each playing its
  attack animation, then one misses and the ball bounces away.
- **Cave activity:** crystal mining is the Normal and Dragon type activity (it takes its turn
  with the other type activities): a Normal or Dragon type taps at a crystal cluster. Chips fly, it flares and the other crystals flare after it in a
  ripple, dust falls from the roof, and two glowing shards drop to the floor
  and glimmer for 20 seconds (eight at most).
- **Fire types breathe fire in the Volcano:** every 8 to 12 seconds one
  breathes a long, smooth flamethrower across the ground, leaving scorch marks
  that glow, then cool and fade. Every 20 to 30 seconds two face off and breathe at each
  other; where the jets meet they flare into a burst of sparks, then both hop
  back.
- **Volcano type activities:** a Ground type stomps three times, sending shock
  rings across the ground and cracking it a little more at each stomp (thin
  cracks that glow, cool and fade after a few seconds), then every vent blasts lava into the air and
  everyone hops. A Water type calls a small rain cloud (soft and dark, like
  the Pit's storm cloud) high over the edge of a
  lava pool and a short shower pours onto it: it hisses into
  steam and a ragged, lopsided crust of black rock forms, which slowly heats up and melts away
  over about 20 seconds. A Rock type stomps: a glowing crack runs out and a
  red-hot basalt pillar bursts up out of the ground, then at once cracks along
  its glowing seams and blows apart into red-hot chunks that tumble down round
  the hole, cool to black and fade after about 15 seconds. A Steel type dips
  into the edge of a lava pool and glows orange, then white-hot, turns and
  hammers a rock five times in showers of sparks, then cools back to grey. An
  Electric type charges up and fires a bolt into the ash plume over the crater,
  which thickens and fills with forked lightning; each strike flashes the sky
  purple. A Psychic type makes the cone erupt and catches three lava bombs in
  pink rings, holds them in the air, then sets them down round it, where they
  cool to rock and fade. A Fighting type squares up to the crater and punches
  three lava bombs out of the air as they come down at it, the third the
  biggest burst, spattering the ground. A Ghost type stands by the big lava
  pool, which turns blue; six blue wisps rise out of it, circle the Ghost type,
  then drift up and fade. A Poison type stands by a vent and its fumes turn
  green; a green cloud creeps off along the ground, and anyone it reaches
  flinches and coughs. An Ice type freezes a patch of ground, which hisses
  into steam and melts in seconds, and it gets a sweat drop. A Grass type
  grows a sprout from a crack in the rock; it buds pink, then wilts,
  smoulders and burns away. A Dragon type roars at the sky where it stands (the view
  shakes a little) and a meteor shower answers: violet, blue and white
  streaks and a few fireballs pour across the whole night sky for about six
  seconds, going down behind the ridge and the cone, and the sky and the ash
  plume glow violet. Everyone else who is idle stops where it is and turns to
  watch until the shower is over.
- **Hills:** every 12 to 18 seconds a Flying type beats its wings and a gust
  rolls across: the long grass bends flat, petals whirl up and the windmill
  spins fast for a few seconds.
- **Pond:** every 10 to 15 seconds a Normal type takes a run-up and jumps into
  a puddle: a crown of droplets, rings, splash marks that soak away, and
  anyone close jumps back.
- These activities are run by each scene's `tick()`, using the
  `----- activity kit -----` block of the template's script. A Pokémon busy
  with one can't be tapped or pulled away.
- **Ice types** skate on the Snow's frozen lake (no one else goes on it):
  they speed up, then coast to a stop, leaving skate marks, and now and then
  spin on the spot.
- In the Arena, every few seconds two of them rush into the ring and spar:
  they take turns playing their attack animation while the other plays its
  hurt one. Each blow lands with an impact ring, sparks and dust; every third
  is a big one, with a burst, a flash and a shake. Then the winner cheers in
  a shower of sparkles while the whole crowd roars, and both step back out
  and the next pair goes in. Only the two fighting may stand in the ring; the
  rest wait at ringside, facing it. On each blow a scattered handful of the
  crowd throw their arms up and cameras flash. If a fighter hasn't reached
  the ring after 12 seconds, the bout is called off and both go back out. A
  fighter that can't find a way out yet stays in the bout and keeps trying.
  The bouts are run by the scene's `tick()` in the template's scenery list.
- Naps: the chance is set per scene (`sleep:` in the template's scenery list,
  never more than 15%). Snorlax naps at that chance for 5 to 9 seconds. Any
  other Pokémon naps at a quarter of it, for 2.5 to 4.5 seconds, and only
  while no other one (Snorlax aside) is asleep. Nobody naps while swimming.
- **No one stands on top of another.** Where a Pokémon wanders to, stops to
  meet another, or is sent for an activity is checked against the part of the
  screen each other one's sprite covers (where it stands, or where it's
  walking to); one left standing over another steps aside to the nearest free
  spot. Passing in front of one while walking is fine.
- **Sharper sprites.** The scene canvas has two real pixels for each of its
  own (400 x 180 drawn at 800 x 360), so scaled sprites keep even pixels and
  soft shapes come out finer; sprites are placed to the half pixel.
- **Flying types** sometimes fly across the sky to land somewhere else.
- **Water types** can wade into the sea at the Beach and swim in the pond in
  the Pond. Pokémon that can't walk on land, like Gyarados, stay in the water
  at the Beach (or the sky); they're
  listed in `SEA_ONLY` in the template's Scene section.
- **Fire types** can swim in the lava pools in the Volcano; everyone else
  keeps off the pools and the cooled crust round them. **Ice, Bug and
  Grass types** keep well away from the pools, unless they're also Fire types. Everyone else keeps to open ground. The rules are in the `----- volcano kit -----`
  block of the template's script.
- **Everyone gets a turn.** In every scene each Pokémon keeps a count of the
  activities it has done there (naps don't count). When an activity comes
  up, it goes to whoever has had the fewest goes among those it suits (ties
  at random), so each of the six with an activity in a scene gets a turn
  before anyone has a second. Each Pokémon also counts its goes per type, so
  one with two types takes turns at both types' activities (a Grass/Poison
  type alternates between Grass and Poison). If an activity can't start (no
  way there from where it stands), the go passes to the next in line.
- **Type activities take turns, in every scene.** One runs at a time, in
  shuffled rounds: every activity the team can do plays once before any plays
  again (each round in a new order), the same one never plays twice in a row, and there are 1 to 3
  seconds between one ending and the next starting, so one is almost always
  happening. The Pokémon that did the
  last one sits the next go out while anyone else can do something: if the
  rest of the round is only its to do, the scene waits up to 4 seconds for
  another Pokémon who is busy for a moment (hopping, chatting, napping), then
  lets it go again; nothing from the next round starts until this round is
  done. (Only if the rest of a round can't start for 30 seconds does a fresh
  round begin.) Every activity is a type activity (the Camp's
  firewood and the Pond's leaf umbrella included) except the Camp's shooting
  star, a scene activity: the runner (`runActs`, `playTurn`) also runs scene
  activities that anyone can do on their own clock (`sceneActs`). The older scenes' activities are in the `type
  activities` block of the template's script (`TACT`), wired in by
  `addTypeActs`.
  So it's always clear who is doing a type activity, in every scene, the
  Pokémon gets a flash in its type's colour (a glow, a ring on the ground and
  a burst of sparkles) the moment it starts: once it has stopped walking to
  its spot, or straight away if it starts where it stands (`actorFlash`, run
  by `runActs`).
  - **Forest:** a Grass type plants a sapling that grows into a small tree
    (two at most), or grows a swing of leafy vines down from the low branch on
    the right: it hops up onto the leafy seat and swings to and fro, shaking
    leaves loose at each end of the swing, then hops off and the vines draw
    back up. A Fighting type kicks one of the big trunks: the tree
    shakes hard (most at the top), leaves and a berry rain down, and a dead
    branch breaks off high up, falls and snaps in three pieces on the ground,
    which lie there for 5 seconds and then fade; a Dark type hops into the
    hollow stump with only its red eyes peeking out of the hollow while the
    others search, then leaps out beside one of them.
    A Bug type shoots a thread of silk up to the low branch of a back trunk,
    hauls itself up and wraps itself in a cocoon that sways on the thread;
    the cocoon twitches, wriggles hard, then splits with a flash and it drops
    out onto the moss and shines while the two halves fall away. Or it climbs
    one of the two trunks with a low branch, walks out along the branch,
    shoots a thread across to the other branch and walks over on it, weaving a
    web bridge behind it, then climbs down the other trunk; a gust billows the
    bridge, tears one end free, flaps it like a streamer, and then blows it
    away. A Normal type climbs a trunk into the canopy, peeks out of
    a leaf clump and looks round, then drops down in a shower of leaves; a
    Psychic type floats up while leaves and pebbles circle it. A Fairy type
    blows on a dandelion clock that grows up out of the moss beside it: the
    seeds drift away and each one turns into a tiny pastel star that twinkles
    up into the canopy. Or two strands of pinkish-white fairy dust drift down
    from the low branch on the left with a seat of pink petals: it flies up,
    swings through the sun shaft scattering pink petals at each end of the
    swing, then hops off and the strands fall away as twinkling dust (these
    two replaced the old toadstool ring). A Poison type bumps a fern, which
    shakes out a purple puff of spores that makes the others sneeze and back
    off; a Ghost type calls blue wisps out of the hollow stump to circle it and
    visit the others; a Water type sprays the canopy so drops patter down and
    everyone hops (the Water type hops a little longer than the rest). There
    are no red mushrooms in the Forest.
  - **Beach:** a Normal type draws a heart, star or spiral in the sand; an
    Ice type carves an ice sculpture that melts away. A Psychic type glows
    pink and the tide pulls back, leaving wet sand with glinting shells; two
    friends walk out to look before the tide rolls back in. A Dragon type
    roars, the sea draws back and one huge wave crashes far up the sand:
    everyone near the water runs back (a wave that is cut short crashes all
    the same), the bucket is carried along and the
    sand stays dark and wet for a while. A Ground type digs a dry moat and
    builds a sandcastle (one at most). A Rock type sets stones in a ring at the
    water's edge and a wave fills it into a rock pool (one at most). Each
    sinks back into the sand after 30 seconds, unless the big wave washes it
    away first. A Fighting type kicks
    the palm; it shakes and its three coconuts drop, lie on the sand a while,
    fade, and grow back. A Steel type sweeps the sand like a metal detector,
    beeping faster as it closes in, then digs up a glinting gold coin. A Grass
    type sunbathes on the towel: the sun shines down on it, sparkles rise and
    little flowers pop up round the towel. A Fairy type twirls at the
    waterline and the foam turns pastel while the sea glitters. A Poison type
    pours poison into the sea at the waterline: a sickly green spreads out
    across the water until the whole sea is toxic and bubbly, bubbles swelling
    and popping with green fumes drifting up, then it washes clean. A Dark type
    buries itself with only its red eyes showing, then bursts out when a
    friend walks up; the friend runs off and the others hop.
  - **Hills:** a Normal type flies a kite; when a gust rolls across (a
    Flying type's, or a breeze that comes along if there's none) the kite
    shoots up high; at the end the string snaps and the kite blows away,
    tumbling off over the hills. An Electric type touches the end of the fence and a spark
    races along the wires to the far end, each post flashing as it passes. An
    Ice type breathes cold air at the sky: ice crystals glitter and a pale
    halo forms round the sun, with a bright spot on each side. A Ground type
    digs down, a mound runs along under the long grass (parting the blades)
    and it pops up somewhere else. A Psychic type lifts the setting sun back
    up over the hills: the sky brightens towards day, then the sun slowly
    sinks again. A Ghost type makes everyone's shadow stretch long across the
    grass. A Fire type breathes into a paper lantern, which glows, lifts off
    and floats away towards the sun. A Grass type sends a green ripple through
    the grass and a row of sunflowers shoots up along the back of the field;
    they turn to face the sun, then fold and sink back. A Poison type puffs
    purple smog into the sky: the sunset turns violet, the sun magenta, and a
    lilac haze with popping bubbles settles on the grass, then it clears. A
    Dragon type roars (the view shakes) and the clouds form a horned cloud
    dragon that sweeps across the sky and breaks up. A Dark type brings the
    night early: darkness sweeps in from the left with stars and a thin moon
    over the lone tree, everyone's eyes shine, then the sunset returns. A
    Steel type catches the sun in a glint and a beam sweeps across the hills,
    flashing on the tree, windmill and fence posts. Fairy types have no
    Hills activity.
    Apart from the eyes in the Dark type's night and friends hopping, no
    activity affects other Pokémon.
  - **Camp:** a Normal type fetches a stick from the edge of the woods and
    tosses it on the fire, which flares up with a fountain of sparks; a small
    woodpile builds up beside it. The fire never goes out. Bug types always
    glow; on its go the Camp's own fireflies gather and swirl round one of
    them, then fly into the campfire, which turns their yellow-green and rises
    up tall; it fades back to orange as the fireflies fly back to their places.
    A Fire type breathes into the campfire and it roars up tall with a
    fountain of sparks; the view shakes and anyone close jumps back. A Ghost
    type floats behind the fire and tells a story on its own: the fire sinks
    low and turns blue, wisps drift up, then the Ghost lunges with a purple
    flash and the fire flares orange again. The others carry on as normal. A
    Every 18 to 26 seconds (a scene activity, anyone can see it) a shooting
    star falls over the trees; everyone turns to watch, then they all hop one
    after another, each with a sparkle. A Water type calls a small rain cloud (soft and dark, like the Pit's) high over the campfire and a short shower pours into it: it hisses and goes right
    out for a moment (its light with it), steam rolls out into the mist, then the fire flickers back and builds up again. A Grass type
    touches the clearing pine: glowing moss creeps up it, pinecones swell and
    drop and the fireflies circle it, then it all fades. An Ice type breathes
    a cold wind across the clearing: frost glitters on the grass, ice
    sparkles drift in the mist, a few flakes fall and the fire shrinks, then
    it thaws. A Fighting type splits a log on a stump beside the woodpile with
    one chop (woodchips, a small shake); the halves land on the pile and fade
    later. A Ground type stomps by the fire: a shock ring runs out, the stone
    ring shudders, ash puffs up and embers bounce out. A Flying type circles
    the fire, twisting the smoke into a tall spiral with sparks whirling round
    it while the fire leans and the pine sways. A Dark type vanishes into the
    shadow of the pines: the firelight and fireflies dim and red eyes blink
    open among the trees, then it pops back out in a purple puff. While it's
    gone the others stop where they are, turn towards the trees and tremble,
    a sweat drop over each head (not anyone asleep or busy). A Fairy type
    catches fireflies in pastel bubbles that float up over the pines like
    lanterns and pop into twinkles. A Dragon type rears up and roars at the
    sky (a small shake) and a meteor shower answers: dozens of violet, blue and
    white meteors, a few bright fireballs among them, pour over the pines for
    about six seconds, fading out in the sky above the pines while the sky glows
    faintly violet; the others turn to watch and hop one after another, each
    with a sparkle.
  - **Cave:** every type but Flying, Grass and Dark has an
    activity (Normal and Dragon types both mine crystals), and they take turns (one at a time). None of them moves or
    startles the other Pokémon.
    - **Dragon / Normal:** taps at a crystal (see Cave activity above). Steel
      types only do the Echo.
    - **Electric:** charges a crystal and a bolt leaps from crystal to
      crystal: the cave flashes, the roof cracks flicker and the crystals
      crackle.
    - **Poison:** stomps up clouds of glowing spores and the mushrooms puff
      out spores of their own.
    - **Ground (Tremor):** stomps three times. The view shakes, the two big
      stalactites wobble, dust rains from the roof cracks and pebbles tumble
      down the walls. A crack runs across the floor from its feet, and
      crystal shards jut up along it, then sink back.
    - **Water (Pool Dive):** hops into the pool. Ripples spread wide, the
      shimmer grows and droplets arc up in the crystal light (no rainbow). It
      surfaces and hops back out, dripping.
    - **Fire (Forge):** breathes fire onto a crystal. It glows white-hot,
      then pulses red, heat shimmers above it, the mushrooms nearby shrink
      back and lean away, and the cave turns warm until it cools.
    - **Ice (Frost):** breathes cold at the pool. Ice creeps across the
      water and the drips freeze in mid-fall and hang still, then the ice
      cracks and shatters and the frozen drips fall.
    - **Psychic (Resonate):** meditates and floats a little. Every crystal
      lifts off the floor and circles in place, rings of light pulse out and
      the mushrooms sway in time, then all settles back with a chime flash.
    - **Fighting (Boulder Smash):** punches the back wall until a chunk
      breaks loose, kicks it into the air, leaps after it and smashes it
      apart. Crystal grit rains down and sparkles on the floor, then the
      wall settles.
    - **Fairy (Glow Dance):** twirls in front of a clump of mushrooms. They
      light up one by one, left to right, like fairy lights, sparkles spiral
      up, the cave turns soft pastel and the glowing motes gather round it.
    - **Steel (Echo):** clangs against a crystal. Rings of sound ripple out,
      bounce off the walls and the roof and come back, the other crystals
      ring in turn as the sound reaches them, and dust shakes down.
    - **Ghost (Shadow Pool):** sinks into its own shadow beside the pool.
      Darkness spreads across the water, the cave's light dims, red eyes
      open in the dark corners and its own eyes peer up from the pool, then
      it rises back out and the light returns.
    - **Bug (Web Bridge):** spins silk between two crystals into a hanging
      web. Glints run along the threads, small glowing insects fly in and
      settle on it, then it dissolves into falling sparkles.
    - **Rock (Geode):** stomps once and a round stone rises out of the
      floor. It headbutts the stone, which cracks and falls open into two
      halves lined with glowing crystals; light spills up the walls, then
      the halves crumble to sand.
  - **Snow:** an Ice type glides out onto the lake and breathes frost over it:
    a ring of frost sweeps across the ice and everyone near hops, then it
    skates figure-eights for a few seconds, leaving white trails. A Fire type
    walks up to a snowman the Pokémon built and breathes fire on it; it melts
    into a steaming puddle that soaks away. A Psychic type pulls on the
    northern lights: they brighten, turn pink and violet (in the lake too) and
    swirl down towards it. A Fairy type catches a drifting snowflake and
    blows it up into the sky, where it grows into a giant lacy one that glows
    in pastel colours and turns slowly; then it shatters into dozens of small
    snowflakes that drift down over the scene, and friends nearby hop. A Fighting type kicks a pine; it shakes hard and
    a clump of snow drops off it into a pile at its foot, beside the friend
    standing on its other side, who jumps. The pile stays for 5 seconds, then
    melts away. A Ghost type drifts into the snowman in the red scarf, whose eyes
    glow purple while it wobbles and looks about, then slips back out. A Dark
    type walks to the lakeshore and parts the northern lights: rings of shadow
    roll up from it into the sky and push the curtains apart (they bunch up
    bright at the edges). Behind them hangs a big red moon, mirrored in the
    lake, and the snow takes a red tinge; up to two Pokémon nearby stop and
    stare at it. Then the curtains close and the moon is gone. A Dragon type roars: the
    view shakes and a blizzard blows for a few seconds (slanting, streaking
    snow, white gusts); the others carry on as normal. A Poison type
    breathes a purple mist that freezes into floating violet crystals, which
    fall and shatter. A Ground, Rock or Steel type stomps three times at the lakeshore: the
    view shakes, cracks shoot across the ice, any Ice type skating there spins,
    and the cracks frost over.
  - **Pond:** a Grass type raises a big leaf (its own type activity) and a
    friend (any type, the nearest with a clear way round the pond) runs to
    shelter under it: the leaf widens over them both and rain pours off its
    edge. With nobody free, and now and then anyway, it shelters alone. An Electric type calls down lightning: the scene flashes and
    shakes, the water lights up, the lamps flicker then burn brighter and
    everyone jumps. An Ice type deep-freezes the pond: from the bank it
    breathes frost and the whole pond freezes over from it in a sheet of pale
    ice; anyone in the water is stuck where it is, cased in ice, while the
    rain turns to snow. Then cracks run across the ice, it thaws and they're
    free again. A Ground type rolls in a mud bath and comes out spotted; mud
    spatters the ground and anyone close. A Fire type stands in the shelter
    and glows warm: the rain blowing in round the shelter turns to steam
    (nobody else is involved). A Flying type flies a loop up into the storm
    and the rain whirls round after it; as it lands a gust blows the rain flat
    to one side and ruffles the pond. A Bug type calls fireflies out from under
    the shelter roof to swarm a lamp; a lightning flash scatters them, then
    they drift back. A Poison type drips into a puddle, which turns violet and
    bubbles until the rain washes it clear (nobody freezes it or rolls in it
    meanwhile). A Psychic type holds the rain still in a dome over itself: the
    caught drops hang and glow, then all fall at once. A Rock type stamps and a
    line of stepping stones rises across the pond (more on wide screens); it
    hops over them to the far bank and walks off at once, and the stones sink
    behind it. A Steel type draws a lightning strike down onto itself: it
    glows white-hot, sparks run over it and across the wet ground to a puddle,
    and the rain hisses off it. A Ghost type looks into the pond from the far
    bank; its reflection moves out of step, waves, then drifts off across the
    water and fades. A Dark type snuffs the nearer lamp and puts out the far
    one with a shadow ball; in the dark only eyes glow (its own red), until a
    lightning flash lights the lamps again. A Fighting type punches a shelter
    post three times from under the eaves; the roof drops all its water on it
    alone, and it shakes itself dry and drips for a while.
  - **Arena:** the board stands are permanent scenery at fixed positions.
    A Fighting type chops through one of the board stands. Broken boards stay
    broken, two stands at most: when a third is broken, the first one is
    mended. A Normal type beats the big drum five
    times: shockwaves cross the floor, the crowd bounces and the lanterns
    swing, and on the last beat the hall shakes and the crowd roars. A Fire
    type breathes fire into the brazier (there is one, on the right): its
    flames burst up three times as tall, then burn higher for 25 seconds. A
    Dragon type does the same with dragonfire: the brazier bursts up and
    burns high and blue, the same blue as the Pit's flames, for 3 seconds,
    then fade back to orange (a Fire type's flame turns them orange sooner). A Ghost type stands at the ringside and
    calls the brazier's flames out as six of the Shrine's blue-white wisps:
    they spin twice round the stage, then drift home and the brazier lights
    again. A Water type calls a small rain cloud (soft and dark, like the
    other scenes') over the brazier; the shower puts the fire out in a hiss of
    steam that rolls up and spreads over the crowd, then the brazier lights
    again at once with a burst and the crowd cheers. A Psychic type walks to the weapon rack on the far left and
    glows pink: the rack's own four sticks rise out of it, float over and
    circle round it, then drift back and settle into their places (the rack
    stands empty while they're away).
    Only the bouts use the ring: every other Arena activity happens on the
    nearest free floor spot beside it. An Electric type sends a bolt up to
    the nearest lantern; the current runs along the roof beam, every lantern
    flares and the windows flicker, then they pop in a white flash and drip
    sparks. A clump of three thin, dark green bamboo stalks stands left of
    the ring (the brazier is on the right); wider screens get up to three
    more. A Grass type cuts one stalk with razor leaves: it is cut through
    twice, the pieces topple and the stump stays for 15 seconds, then the
    stalk shoots up again. An Ice type builds an ice trophy beside itself with frost; it
    glints, stands for 4 seconds, then melts. A Steel type waits until a
    friend is free: the friend stands at the weapon rack and throws the four
    sticks at it, each clangs off in sparks, then it poses and the sticks go
    back. A Poison type vanishes in a smoke bomb (nearby friends cough) and
    appears with a pose on the far side of the hall, while they look round.
    A Bug type climbs a silk thread up to the roof beam, hangs and spins
    while the cameras flash, then drops with a thump. A Fairy type turns
    eight window panes into paper cranes that loop round the hall (the crowd
    reaches for them) before flying back into their frames. A Dark type leaps
    up, cuts down the nearest banner and struts off behind the ring wearing
    it as a cape (a free friend chases it), then flings it back onto its hook.
- **The newer scenes** (Graveyard, Pit, Swamp, Shrine, Quarry) are
  drawn in canvas pixels on a 400 × 180 plan. Their art and activities are in
  the `newer scenes` blocks of the template's script (`ART`, `ACT`, `planScene`).
- **Wide screens.** At phone width (400 canvas px) every scene looks as it was
  designed. On a wider screen the scene spreads out, up to 720 canvas px:
  ground shapes stretch (the Swamp's pool and island, the Pit's pit, the
  Pond's pond, the Volcano's big lava pool, paths, fences), and props
  keep their size but move apart (`sp(x)` in canvas px, `spU(x)` in units;
  `K` is the stretch). On the Snow the lake stays in the bottom-left corner and widens a little, the pines and the snowman move apart, the fence at the back right grows longer, and the widest screens gain three more pines and two more mountains. On the Shrine the hokora stays in the middle while its
  two lanterns move apart and the big maple moves out to the side; on the Pit
  two hazier spires stand in the gap between the four. More props appear as
  the width passes 470, 520, 580, 640 and 700 (`spreadPts` and `roomFor`). Past
  720 the background simply carries on to the edges (`SPREAD_MAX`). Activities,
  blocked spots and water follow the spread positions. The props of the newer
  scenes are getters, worked out again each time they are read, so
  `planScene` keeps them as getters. The older scenes' side landmarks
  (`toSide`) also stop moving out at 720.
- **Graveyard:** Ghost types hover, trailing blue wisps. Every few seconds one
  fades out, floats straight through the gravestones and fades back in
  somewhere else: the fog swirls where it vanishes and where it comes back, a
  trail of ghostly light runs between, the wisps gather round it and anyone
  close by jumps. A Dark type creeps up to a lantern: it goes out, darkness
  pools round it (the fog there turns black) until only its red eyes show, the
  other lanterns flicker and the wisps flee. When it leaves, the lantern flares
  back up. The type activities take turns (one at a time). A Psychic type
  walks to a gravestone, glows pink and lifts the stone itself out of the
  ground (leaving a bare patch), rotating it slowly, then sets it back with a
  thud. A Fire type walks to a bare tree and breathes
  fire: the branches catch blue-purple fire and wisps flee. A Fairy type
  twirls and sends pink sparkles up to the moon: the moon rises higher in
  the sky, shafts of moonlight shine down over the churchyard for about six
  seconds and fade, then the moon glides back down. An Ice type walks to the
  nearest bare tree and breathes ice into it: leaves of ice grow along its
  branches and glint, then shatter into ice dust that drifts off and fades.
  A Water type walks to the well: the water rises just above the rim, then
  overflows and spreads out wide over the ground, then sinks back and soaks
  away. A Bug type weaves a web from one lantern post to another, like the
  Cave's crystal web; the will-o'-wisps fly to it and run along it as light
  green flames, then a gust blows the web away and they turn blue again.
  A Grass type stands by the weeping willow: its fronds turn green, lengthen
  and swing out like a curtain, pushing the fog back from a wide clearing
  where fresh grass comes up; then the fronds settle and the fog rolls back
  in. An
  Electric type touches the leftmost lantern post: a bolt leaps from post to
  post, left to right, each lantern flaring as it's hit, then on to the
  ruined chapel on the hill, whose windows flash as the view shakes. A Poison type stomps near a
  grave and green fog seeps up, the wisps change colour. A Fighting type
  strikes a gravestone three times (cracks, dust), then kicks its top clean
  off onto the grass. Broken stones stay broken, two at most: when a third
  breaks, the first one mends in a puff of dust. No activity affects other Pokémon. On wide screens the stones,
  lanterns, trees, willow and well spread out, with more of them (and a
  third wisp) on the widest.
- **Arena:** on wide screens the ring widens, and the windows, lanterns and
  crowd fill the width; the braziers, drum, weapon rack, sliding doors,
  banners and board stands spread out, with two more banners and two more
  board stands on the widest.
- **Cave:** the cave holds each of its two shades (cool blue, then a mossy
  mint-mushroom cave) for 3 seconds and fades between them over 1.5 seconds;
  each shade has its own still plan (`caveBlue`, `caveMint`) and the
  crystals, mushrooms and lights mix their colours. On wide screens the
  crystals, mushroom clumps, stalactites and roof cracks spread out and the
  pool widens; the widest get one more crystal and crack (no extra mushroom
  clump in the centre front).
- **Pit** (called Peak before; its key is still `peak`): a Dragon type always climbs the bridge onto the island dais and roars.
  The ground shakes hard twice and the others hop twice, six shockwaves ring
  out, the sky darkens and violet lightning forks across it, violet-blue
  dragon energy blasts up out of the pit in a spiralling column with sparks
  thrown over the summit, pebbles fall, the clouds below are pushed back,
  every blue fire (braziers, column torches, fire pits and spire beacons)
  bursts up to four times its height and burns violet for a few seconds, the
  runes on the dais and the carved dragon's eye flare, a glow rises out of the
  pit with a rush of blue sparks, and stones fall in.
  The type activities take turns (one at a time). Most of them (all but the
  Fire braziers, the Electric storm, the Steel arms rally, the Bug web path and the Rock stepping stones) are done about 3 times in 4 from the
  dais in the middle of the pit (one on the front rim walks round the rim
  and up a stairway to get there, then walks back off), otherwise from the
  rim. A Flying type flies straight onto the dais instead of walking, and
  flies off it afterwards. On the dais every Pokémon faces forward, like the
  Dragon. Nobody wanders onto the dais or the causeway, and anyone left
  standing there walks off, except that a Flying type flying across the sky
  sometimes lands on the dais (when nobody is on it and no activity needs it),
  stays a few seconds and flies off again. For the Bug fireflies, a Bug type crosses half the time by
  weaving a strand of web from the nearest rim to the dais. It crosses back
  the same way afterwards, and the web drops into the pit. Every effect that
  comes up out of the pit rises from the bottom of it all round the dais and
  passes in front of the dais, the dragon pillar and anyone on them, but stays
  inside the pit: the front rim cuts it off, and anyone standing on the front
  rim stays in front of it.
  A Normal type roars an echo boom into the pit: five rings of sound burst up
  out of it one after another, widening as they climb, dust blows off the rim
  with each one and every flame flares up a warm cream. A Fighting type
  charges a focus blast: it punches the ground, streams of orange fighting
  energy rise from the bottom of the pit all round the dais and merge
  above the middle (over the heads of anyone on the dais, in front of the
  dragon pillar) into a great orb that crackles and pulses while every flame leans
  in towards it; then the orb bursts with a shockwave across the summit (the
  ground shakes, the others hop) and the flames are thrown outward and flare
  up orange-red. A Flying type calls a hurricane: wind ribbons spin up off the
  pit floor into a funnel whose base fills the pit almost to the rim and
  which widens as it climbs into the sky, with feathers and grit whirling in
  it and dust blown round the rim; every flame is dragged in towards it and
  stretches tall and pale blue; then the cyclone bursts outward with a gust
  ring across the summit (a hard shake, the others hop), the flames are
  thrown outward and feathers drift down over everyone. A Poison type makes green sludge fill the pit, then
  five green toxic geysers erupt from it one after another round the dais,
  raining drops over the summit, and every flame turns toxic green. A Ground
  type calls up earth power: glowing cracks split the pit walls from the rim
  down and run out across the floor round the dais, then molten earth blasts
  out of the cracks one after another (wall jets spray up and out over the
  rim, floor jets shoot straight up, rocks thrown with each, the ground jolts
  each time), and at last every crack erupts at once (a hard shake, the
  others hop); the flames flare ember red. A Ghost type raises a
  spirit vortex: a towering column of pale spirits spirals up out of the pit
  round the dais and spins away into the sky, and the flames stretch up after
  them, burning ghost green. A Steel type fires up a molten forge: glowing molten
  steel wells up and fills the pit round the dais and the flames glow orange;
  then a ring of steel blades thrusts up out of the pool in two clanging
  waves (the ground shakes, the others hop), only in the gap between the dais
  and the rim and leaning outward, with sparks fountaining and the flames
  flaring silver; the steel cools to grey, the blades sink and the pool drains. Steel's other activity rallies the
  arms (never from the dais): the
  nearest spears and shields lift, fly to it and land upright in a ring
  with a clang. They stay there until another Steel type moves
  them again (or the scene changes), and after 30 seconds clatter back to
  where they lay. A Fire type breathes into a brazier and its blue fire burns
  orange; a spark leaps over the dragon pillar (or across the stairway) to
  light its partner, and about six seconds later both flicker back to blue.
  An Electric type makes a thunder geyser: the pit fills with crackling
  yellow plasma, bolt after bolt of lightning shoots up out of it, and a last
  surge leaps from the rim to every flame at once, which bursts up electric
  yellow. Electric's other activity calls the storm (never from the dais):
  the sky darkens, lightning strikes each spire beacon and then the orb on
  the dragon pillar, the last flash lights the pit far deeper than usual and
  the ground shakes. An Ice type calls an aurora: shimmering curtains of
  green-teal light ripple up out of the pit round the dais and climb high
  into the night sky, glittering with frost motes, and every flame burns
  aurora green and stretches up towards them. A Rock type calls up
  ancient power: the pit floor cracks with amber light and glowing boulders
  lift off the bottom of the pit all round the dais and climb slowly round
  it while the flames lean in; then they all shoot up out of sight and come
  down a moment later as blazing meteors all over the summit, one after
  another, each a crash of dust and shards and a shake, the last the hardest
  (the others hop); every flame burns amber and flares with each impact. Another Rock type activity: from the front rim beside the causeway
  it stamps and a path of five stone pillars rises out of the pit one by one;
  only the Rock type hops across them to the back rim (or the other way) and
  is free to wander off at once, while the stones sink back into the dark
  behind it. A Dark type turns the pit into a strong dark whirlpool: nine
  thick purple spiral arms spin fast in towards a black middle, dust, grit
  and blue sparks from all over the summit spiral down into it, the summit
  goes much darker, the ground rumbles, every flame leans in towards the pit
  and burns pitch black; then it lets go with a double pulse of air (a hard
  shake, the others hop) and the flames turn blue again. A Grass type calls
  lots of thin vines (leaves, no flowers) from the bottom of the pit up the
  walls and over the rim; while they are still out a spore geyser bursts up
  out of the pit (a shake, the others hop): glowing green spores fountain up
  and shower over the summit, small glowing sprouts spring up where they
  land and every flame burns leaf green; then the vines sink back. A
  Fairy type casts a dazzling gleam: light fills the pit from the bottom up
  and pink crystals push up out of its walls all the way round the rim. With
  a flash (the ground shakes and the others hop), a beam of light shoots from
  the pit to every flame on the summit at once, and each one flares up and
  burns magenta-white. A second flash follows, then the crystals sink, the
  light drains away and the flames turn blue again. A Water type calls the
  rain: a big dark cloud gathers over the pit and heavy rain pours down into
  it, the pit fills with water from the bottom up (drops ringing its
  surface), then the water spins hard into a whirlpool (seven foaming arms
  round a dark eye, the ground rumbling) before it sinks back down the pit
  and is gone. A Bug type
  weaves a web path across the pit beside the causeway from whichever rim it
  stands on, walks over it to the other rim and is free to wander off at once
  (like every crosser), while the web drops into the pit behind it. Another Bug type activity: a huge swarm of glowing
  green fireflies wells up from the floor of the pit, filling it with green light, and rises out of it; meanwhile every
  blue flame on the summit turns the same glowing green, then they fade back to blue. A
  Psychic type raises a psychic helix: the pit floor glows magenta, three
  ribbons of psychic light coil up out of the bottom of the pit round the
  dais into the sky and glowing rune rings climb up inside them one after
  another, while the flames burn pink and lean in; it spins faster and
  brighter, then every ring flashes and flies outward at once in a pink
  shockwave across the summit (a hard shake, the others hop).
- **Swamp:** Water and Poison types swim in the channels and Ghost types
  hover over them. A Water type swims a stretch of the loop round the island: rings
  spread behind it, the lily pads bob and the canoe rocks as it passes. A Poison type oozes a pool of purple sludge onto the
  bank (no pot). It bubbles, big purple bubbles swell and pop on it, its
  fumes gather into a green haze that drifts off over the water, nearby
  reeds wilt, and it seeps away after 22 seconds, three at most. It never
  does this while it is swimming. Everyone
  walks round it. The activities take turns (one at a time), and only the
  Ice deep freeze affects another Pokémon; one on the far or front bank
  crosses to the island over a fallen log first.
  - **Normal (swamp song):** sings out over the swamp: sound rings roll out,
    notes float up, rings start up all over the water, the lanterns pulse with
    the beat and fireflies rise out of the reeds and drift round.
  - **Fire (bonfire):** piles sticks on the island and breathes them alight: a
    bonfire roars up with sparks and smoke, the ground and mist glow orange,
    then it dies down to glowing embers.
  - **Grass (cattail rush):** a wave of reeds and cattails shoots up out of the
    left water; the cattail heads burst into fluff that drifts off, then the
    reeds sink back.
  - **Electric:** marsh gas chain. From the island's left edge it watches
    swamp gas bubble up: seven pale pockets of gas swell over the water in a
    curve round the back channel. It sparks the nearest one and the spark jumps
    from pocket to pocket; each pops in a burst of blue flame with a ring on the
    water while the lanterns flare. The last, biggest one goes off with a bang
    (a shake), small blue flames flicker on the water and smoke drifts off.
  - **Psychic (star mirror):** the water goes still and becomes a mirror of a
    starry sky, with a pink rune ring glowing over the front channel; then the
    murk comes back.
  - **Ghost (phantom canoe and haunted hut):** the lanterns gutter out; a
    ghostly canoe with a hunched shadow and a green lantern glides along the
    front channel (on the water all the way) and dissolves, while the hut
    window flickers green with shadows crossing it, eyes peer from the doorway
    and wisps seep from the roof. Then the lights come back.
  - **Dark:** the water turns pitch black, spreading out from it until the
    whole swamp is ink-black; shadowy tendrils curl up out of it and the
    lanterns dim, then the black draws back.
  - **Steel (magnet salvage):** magnetic waves ripple over the right water and
    a rusty anchor, a chain and a kettle rise dripping out of the mud, hang
    turning in the air, then drop back with splashes.
  - **Ice:** freezes a strip of the back channel into a bridge and walks
    over it, one way only: from the island to the far bank, or back if it's
    already on the far bank. Once across it's free to wander off while the
    ice cracks into floes that melt. Or a deep freeze: it breathes frost and
    the whole swamp freezes over from it in a sheet of pale ice; anyone in the
    water is stuck where it is, cased in ice, while snow drifts down, until
    the ice cracks and thaws and frees them.
  - **Bug:** weaves a web bridge across the back channel (to the right of
    the Ice one) and crosses it one way, like the Ice type, and is free to
    wander off at once; behind it the web comes apart and its strands scatter
    away on the water.
  - **Rock:** drops three stepping stones into the back channel with
    splashes and hops across, one way only (island to far bank, or the
    other way if it's on the far bank), then wanders off; the stones sink
    later.
  - **Fairy (lily lights and fairy bubbles):** a ring of light runs out over
    the water and the lily pads light up in pastel colours one after another,
    while iridescent bubbles well up out of the water, bob up a little and pop
    in sparkles; all of it only on the water.
  - **Fighting:** chops a dead branch off the big cypress in three strikes,
    carries it to the barrel by the hut and leans it there; it fades later.
  - **Flying:** flies low along the front channel; the mist parts, the water
    ripples in its wake, then it lands on the island.
  - The pokéball fishing line is gone. There is no Ground activity here.
- **Shrine:** every type but Fire, Grass, Poison and Bug has an activity, and
  they take turns (one at a time). The leaves they use are the clearing's own
  golds (no red ones).
  - **Psychic:** pebbles lift, circle it and settle in a ring. Leaves swirl
    round it, the basin's water lifts in a spiral and the prayer plaques sway.
  - **Steel:** swings into the bell: it rings in waves, a gust of leaves
    blows out from it, the charms and plaques flutter, the maple sways, the
    lanterns flare and everyone hops.
  - **Fairy:** a pink ring of light spreads over the ground round it; the
    fallen leaves inside it light up pink one by one, lift off and float up
    through the shafts of light like little lanterns, and fade among the
    treetops, while the stone lanterns glow pink. (It replaces the old
    blooms and rainbow.)
  - **Ghost:** stands before the roped tree: the clearing dims, the lanterns
    flicker blue, three wisps float out of it and circle the tree while the
    prayer plaques rattle and everyone jumps, then the wisps sink into the
    shrine.
  - **Water:** ladles water at the basin and it brims over: a shiny stream
    runs down to the front with leaves floating on it, and two friends come
    to drink.
  - **Flying:** flies up into a maple and shakes it: the leaves pour down and
    stay on the ground a while, up to three others run under it and each gets
    a leaf on its head.
  - **Ice:** spreads frost across the leaf carpet from where it stands: the
    basin freezes over, everyone's breath puffs white, someone slips, and
    then it all thaws.
  - **Dark:** brings on dusk: the light shafts fade, the clearing turns deep
    orange, then violet, the lanterns and the shrine glow, fireflies come out
    and the others fall asleep until the light comes back.
  - **Normal:** sweeps the fallen leaves beside it into a heap, then takes a
    run and jumps right into it; the leaves burst out and flutter down and it
    climbs back out. The flattened heap stays about 15 s, then fades.
  - **Electric:** shoots a spark up at the sacred rope on the great tree; the
    current runs along it, the white paper streamers crackle and glow, then
    bolts jump down into the two stone lanterns, which blaze yellow-white for
    a while.
  - **Fighting:** leaves drift down round it and it strikes each one out of
    the air, splitting it in two; then a last stamping blow sends a ring
    through the ground (the view shakes) that throws up the leaves round it.
  - **Ground:** stamps three times; each stamp sends a ripple through the
    ground and the fallen leaves jump up as it passes (the view shakes, more
    on the third). The other Pokémon take no notice.
  - **Rock:** lifts flat stones out of the ground one by one and stacks them
    into a cairn beside it; the top one wobbles until it settles and a leaf
    drifts down onto it. The cairn stands about 15 s (nobody walks through
    it), then fades.
  - **Dragon:** a whirl of fallen leaves gathers at the roots of the great
    tree and becomes a long golden dragon, which coils up round the trunk
    (behind it and in front), circles the top and roars (the view shakes),
    then bursts back into leaves that rain down.
  - Only the Steel, Ghost, Water, Flying, Ice and Dark activities
    involve the other Pokémon.
- **Quarry:** every type but Dark has an activity, and they take turns
  (one at a time). None of them shows any text.
  - **Ground:** digs down and a bulge races under the floor, leaving a
    ridge, until it bursts up somewhere else, throwing up a cloud of dust
    where it dives in and where it comes out.
  - **Fire:** lights the brazier by the timber stack. Sparks swirl up into
    the storm and the ground round it glows orange, then the fire burns
    down to embers. Nobody else joins in.
  - **Water:** calls a small rain cloud (soft and dark, like the Pit's) high over the spoil heap and a short
    shower pours down onto it. The dust round the heap settles, the
    grit thins out, and the heap and the ground go dark and wet, then dry
    out.
  - **Electric:** touches the stone saw, which screams into life in a fan
    of sparks and cuts its block in half. The halves drop off either side
    and everyone nearby hops.
  - **Grass:** the scaffolding creaks in the wind. Vines climb the poles and
    wrap the planks (no flowers) and it stops creaking. The vines stay for
    20 seconds, then shrink away.
  - **Ice:** freezes a crack in the rock face. The ice spreads, then a slab
    breaks off and crashes down in a burst of dust and frost. The screen
    shakes and everyone flinches.
  - **Fighting:** karate-chops a cut block into four pieces and tosses each
    onto a stack, which gets wobblier and topples over. Nobody else joins in.
  - **Poison:** drips acid on one of the two pale stone slabs (always
    there, in place of stacks of cut stone). It fizzes in green smoke and
    leaves a rough smiley face etched there, and two friends come to look.
    The face stays for 60 seconds; only one slab is etched at a time, so
    etching the other one wears the first face away.
  - **Flying:** flaps hard and the dust storm parts. The haze and grit
    clear, sunbeams shine down and everyone hops, then the dust blows back.
  - **Psychic:** takes over the derrick with its mind. The hook lifts a
    boulder, carries it across in a pink glow and sets it down somewhere new.
  - **Bug:** squeezes between the planks into the old tunnel. Glowing eyes
    blink in the gaps, then it pops out holding up a shiny gem.
  - **Rock:** walks up to one of the three round boulders and head-butts it
    twice. The first blow lights teal cracks in it; the second splits it in
    two on teal crystal, with cold light and glittering motes drifting up
    into the storm, and anyone nearby hops. It stays open for 35 seconds,
    then the halves slide shut. At most two are open at once: splitting a
    third shuts the one split first. If a Dragon or Psychic type wants an
    open boulder, it slides shut first.
  - **Ghost:** the planks across the tunnel rattle, cold blue light leaks
    through the gaps and the lantern swings wildly. Everyone nearby backs
    away, then it all goes still.
  - **Dragon:** sets its shoulder against a boulder and heaves. It rolls
    across the floor, carving a groove, and stops with a thud.
  - **Steel:** braces against the ore cart and shoves it up the rails. The
    cart bangs into the boarded tunnel (the screen shakes), and ore rattles
    down from the arch into it. Then it rolls back down, heaped and
    glinting, and the Pokémon stops it with a clang of sparks. The cart
    stays heaped for 60 seconds.
  - **Fairy and Normal:** polishes one of the two dusty cut blocks (always
    there, in place of stacks of cut stone) until it sparkles. It glints in
    the sun for 60 seconds until a gust dusts it over again; only one block
    is polished at a time, so polishing the other one dusts the first.
  - Dark types have no Quarry activity.
  - A boulder the derrick or a Dragon moves stays where it was put for 40
    seconds, then slides back home.

**How it's drawn**
- Everything is drawn in code on a small 400 × 180 canvas that's scaled up, so
  the scenery is pixel art and needs no image files.
- The scenery stays still; only its details move (clouds, grass, waves, snow,
  sparks and so on).
- Shading, outlines and ground texture are in the `----- pixel polish -----`
  block of the template's script; skies and clouds are in the
  `----- skies -----` block.
- The scene fits the screen, so the tab never scrolls.
- Mystery Dungeon sprites aren't drawn to scale with each other, so each one
  is scaled by its Pokémon's real height (from PokeAPI's Pokémon list, which
  the pipeline passes on as `height` in decimetres): towards 31 px at 1.2 m,
  growing a little slower than the height (15 px at 0.4 m, 43 px at 2 m, at
  most 66 px), between 0.6x and 1.8x of the sprite's own size (`sizeK`). A
  long, wide sprite (Revavroom, Onix) is held to 1.35x that height across, so
  it isn't drawn bulkier than a tall Pokémon of the same height. So Tyranitar
  (2 m) stands about 43 px tall and Pikachu (0.4 m) about 16 px. Anything placed
  from its height (head, mouth, carried things, sinking in water) follows.
- It only moves while the tab is showing, and stays still with "reduce
  motion" on.

**Sprites:** Pokémon Mystery Dungeon style, from the community
[PMDCollab SpriteCollab](https://github.com/PMDCollab/SpriteCollab) project
(CC BY-NC 4.0: non-commercial use, with the credit shown under the scene). The
page loads them from SpriteCollab, so a team needs internet the first time it's
shown in the Scene; the installed app keeps them after that.

Pokémon without a Mystery Dungeon sprite use their Pixel Art sprite at half
size. The script lists them when it runs (`No Mystery Dungeon sprite: …`). To
pick one by hand, add its SpriteCollab folder to `PMD_OVERRIDES` near the top
of `pokemon_pipeline.py`:

```python
PMD_OVERRIDES = {"Name As In Sheet": "0025/0014"}
```

---

## Troubleshooting

| Message or problem | What to do |
|---|---|
| `No module named openpyxl` | Run `pip install openpyxl` |
| `'Teams' sheet has no '…' column` | Check the header names in row 1 of the Teams sheet |
| `Moves missing from the Moves sheet` | Add those moves to the Moves sheet |
| `No sprite match for` | Add the name to `NAME_OVERRIDES` (see [Sprites](#sprites)) |
| `No Mystery Dungeon sprite` | Nothing needed; the Scene uses Pixel Art for them |
| A Pokémon now has a Mystery Dungeon sprite but the Scene still uses Pixel Art | Delete `pmd_sprites.json` and run the script again |
| `nothing added to commit` | Nothing changed since the last push |
| `LF will be replaced by CRLF` | A harmless Windows line-ending note |
| On Mac, `python` or `pip` not found | Use `python3` and `pip3` |
| The installed app still shows an old version | Open it once with internet, close it fully and open it again |