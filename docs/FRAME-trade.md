# Frame: trade with something to do (approved 2026-11-29)

Approved with its defaults (the author: "Yes to the open items. I want this to be an
in-depth game like crusader Kings or knights of honour").

The author, after the first playtest (2026-11-29): "Trade is hollow, building
is near the only thing you can do."

**Built (2026-11-30)**, `src/data/trade.js` and `src/engine/routes.js`, steps 1 to 3 of §4
except the embargo: goods for every province, nine routes between the twelve hubs, route gold
shared at the hubs by holding and sway (a charter doubling it), replacing the flat gold a hub and
a post paid; ventures (20, 40 or 60 gold on a route for a year, two at sea at most); charters
(50 gold, ten years, at a hub you already sway). The Trade tab shows every route, your share,
its goods and why it is cut; the map's trade view draws them. The embargo waits. Measured in
KILLGATE round 8.

Before it was built: it goes through
the gate, because trade is the road the author's rule leaves open to a realm
that does not fight ("sitting still loses unless the realm goes heavily into
trade and diplomacy").

## 1. What trade is now, and why it feels hollow

- **One verb:** open a trading post at a hub (60 gold) when you have a slot.
  A post pays 2 gold a half-year and sways the land around it.
- **Influence** is shared in proportion (squared shares, nothing under a tenth
  of the leader's) and counts toward Legacy.
- **Measured** (round 4, 200 seeds a house): merchant play wins 28.6% against
  strategic 27.6%. Trade works as a strategy. It is hollow as *play*: one
  choice every few years, then nothing to watch or do.

Most of what the playtest missed was also hidden. Posts, shares and rivals
were not on any screen; the Trade panel and the map's Trade mode (built
2026-11-29) show them now. That is half the answer. The other half is verbs.

## 2. Proposal: routes, goods, ventures and charters

1. **Goods.** Each province yields one good from a short list (grain, wine,
   salt, timber, iron, horses, wool, cloth, silk, spice). Data, not a new
   economy: a good sets what a hub's market is worth.
2. **Routes.** A dozen named routes between hubs, by sea lane or caravan road
   (Venice to Constantinople, Genoa to Alexandria, the Silk Road's end at
   Aleppo...). Each has a value from the goods along it. A route is drawn on
   the Trade map. A war between realms on a route cuts it; a holy war that
   takes the Levant opens one.
3. **Posts earn from their route,** not a flat 2 gold: your share of the
   route's value is your influence share at its hubs. Two rivals on one route
   split it in proportion, as influence is now.
4. **Ventures** (the new winter verb): stake gold on a route for one to three
   years. It comes back with profit, or less, by the route's state: war,
   piracy, a rival's charter. A choice with risk, every winter, in a few taps.
5. **Charters** (diplomacy's trade verb): a treaty with a hub's holder. You
   pay once; your sway there counts double while it lasts; it breaks if you go
   to war with them. Venice and Genoa sell them dear, and their rivals notice.
6. **Embargo** a rival: your posts and charters on its routes deny it its
   share; it costs relations with the hubs' holders.

## 3. What it must not do

- Trade must not become the best single road on most seeds of a house (the
  rule for every style). Measured as now: merchant against strategic, per
  house.
- A trading realm still has to defend itself: routes are cut by war, so a
  realm that only trades is at the mercy of its neighbours.
- No new resource bar. Goods set route values; the player never manages
  stock.

## 4. Order of building, if approved

1. Routes and goods as data; posts earn from routes. Measured.
2. Ventures. Measured: the choice must pay on some seeds and not on others.
3. Charters and embargo. Measured.

## 5. Questions for the author (the default if unanswered)

1. Routes, goods, ventures and charters, in that order? *(Default: yes.)*
2. Should a merchant republic (Venice, Genoa, Pisa) be playable once trade has
   verbs? *(Default: yes, after the routes are measured.)*
