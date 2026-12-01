// The tutorial's guide (DESIGN §12: Sicily, "with the first ten winters guided"). One card a
// year (shown in its winter) for the first ten, each teaching one thing and pointing to where it lives. Shown only in
// a game begun as the tutorial; the player can put it away for the rest of the game.

export const GUIDE = [
  { title: 'Your realm', tab: 'map', text: 'Sicily and Calabria are yours, in your house\'s carmine. Tap any province to see it and act there. Every turn, half a year, you can do anything: answer the people waiting at court, build, raise troops, marry, make war. Then end the turn. A matter can wait a turn; then the answer marked is taken.' },
  { title: 'The grip', tab: 'court', text: 'The crown at the top is your authority against the load your land puts on it. Land far away, of another faith or newly taken weighs most. Over-reach, and provinces break away, worst of all when a ruler dies. Tap the crown for its working.' },
  { title: 'Building and walls', tab: 'map', text: 'Tap Palermo. Building raises a province\'s wealth, and with it your income; walls make a siege of it slow. Gold is paid in order, and what cannot be paid is not done: the Court shows what will be left.' },
  { title: 'The council', tab: 'court', text: 'Four seats, each holding a person with a skill and a loyalty. Each gives a bonus and works on a task of their own judgement. Give an order and it stands until its goal is met, then they go back to judgement. Seat able men, and watch their loyalty: a disloyal councillor can betray you.' },
  { title: 'War', tab: 'war', text: 'Declare war from the map, on a neighbour\'s province. Each turn, choose a battle plan. Winter slows a siege and costs a marching army men: a pitched battle beats a siege or a raid; holding strong ground beats a pitched battle. Choose who leads: your ruler fights better, but may fall.' },
  { title: 'Your army', tab: 'war', text: 'Your levy comes from your land and refills by itself. Men-at-arms are bought and paid for: choose them for the battles you mean to fight, and mind what beats them. Their upkeep rises in war.' },
  { title: 'Trade', tab: 'trade', text: 'Routes run between the great hubs. Hold a hub, or sway one with a trading post or a marriage, and you take a share of its routes\' gold. Stake ventures on a route for a year; war along it cuts it.' },
  { title: 'Your family', tab: 'family', text: 'Your house must outlive its ruler. The Family tab shows your heir and what a succession would cost you now. Marry for alliances and children; a grown heir seated on the council learns the seat\'s skill.' },
  { title: 'Holy war', tab: 'court', text: 'When zeal runs high, a holy war is called. The call comes to your court as a choice: send half your army, a tenth, fight your own frontier, or refuse at a cost to your authority. The military orders seek patrons.' },
  { title: 'Your aims', tab: 'menu', text: 'The Menu shows your three aims for the century. Each met adds to your Legacy. You win if your house is still standing in 1200, has grown (Legacy 1.1 or more) and stands in the top quarter of the great houses.' },
];
