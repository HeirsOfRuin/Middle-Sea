// The tutorial's guide (DESIGN §12: Sicily, "with the first ten winters guided"). One card a
// year (shown in its winter) for the first ten, each teaching one thing and pointing to where it lives. Shown only in
// a game begun as the tutorial; the player can put it away for the rest of the game.

export const GUIDE = [
  { title: 'Your realm', tab: 'map', text: 'Sicily and Calabria are yours, in your house\'s carmine. Tap a province to see it and act there. A turn is half a year: answer the court, build, raise troops, marry, make war, then end the turn. A matter left waiting a turn is settled by the answer marked.' },
  { title: 'The grip', tab: 'court', text: 'The crown in the top bar is your authority against the load your land puts on it. Distant land, land of another faith and land newly taken weigh most. Reach too far and provinces break away, worst of all when a ruler dies. Tap the crown for the reckoning.' },
  { title: 'Building and walls', tab: 'map', text: 'Tap Palermo. Building raises a province\'s wealth, and with it your income and your Legacy; its free slots take buildings that serve all century. Walls make a siege slow. Gold is spent in order, and what cannot be paid for is not done: the Court shows what will be left.' },
  { title: 'The council', tab: 'court', page: 'council', text: 'Four seats, each held by someone with a skill and a loyalty. Each seat gives a bonus and works at a task of its own choosing; an order you give stands until its goal is met. Seat the able, and watch their loyalty: a disloyal councillor can betray you.' },
  { title: 'War', tab: 'war', text: 'Declare war from the map, on a neighbour\'s province. Each turn, choose a plan: a pitched battle beats a siege or a raid, and holding strong ground beats a pitched battle. Choose who leads: your ruler fights better, but may fall. Winter slows a siege and wears down an army on the march.' },
  { title: 'Your army', tab: 'war', text: 'Your levy comes from your land and refills by itself. Men-at-arms are hired and paid: choose them for the battles you mean to fight, and mind what beats them. They cost more in war.' },
  { title: 'Trade', tab: 'court', page: 'trade', text: 'Routes run between the great hubs. Hold a hub, or sway one with a trading post or a marriage, and you take a share of its gold. Stake a venture on a route for a year; war along the route cuts it.' },
  { title: 'Your family', tab: 'family', text: 'Your house must outlive its ruler. The Family tab shows your heir and what a succession would cost you now. Marry for alliances and children; a grown heir seated on the council learns that seat\'s skill.' },
  { title: 'Holy war', tab: 'court', text: 'When zeal runs high, a holy war is called, and the call comes to your court: send half your army, a tenth, fight on your own frontier, or refuse at a cost to your authority. The military orders seek patrons.' },
  { title: 'Your aims', tab: 'menu', text: 'The menu (☰) shows your three aims for the century; each one met adds to your Legacy. You win if your house still stands in 1200, has grown (Legacy 1.1 or more) and ranks in the top quarter of the great houses.' },
];
