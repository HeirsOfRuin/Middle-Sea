// The authored lines that open a matter at court. Each has an id; none is shown twice in a run
// (s.spent.matters), and a matter whose deck is dry is shown with its facts alone.
// {place} is the province, {realm} the other realm, {order} the military order.
// Plain and concrete: what is in front of the ruler, not what the ruler feels. Every line but
// the orders' serves a realm of any faith; the see and the relic are drawn for Christian realms
// only (matters.js), Latin and Orthodox both, so no line of theirs names Rome. Read against these
// rules on 2026-12-18, after the round-29 gate: eight lines made faith-neutral, ids kept.

export const LINES = {
  // A thread's third beat (matters.js): the person and the year come from the facts.
  restore: [
    ['restore1', 'The exile rode through the gate of {place} behind your banners, and has not stopped smiling since.'],
    ['restore2', 'The lords of {realm} have sent to ask whether they are to kneel to you or to the man at your court.'],
  ],
  landask: [
    ['landask1', 'The young man you paid to stay quiet is quiet no longer: he has come to court with a list of manors.'],
    ['landask2', 'He has a wife now, and sons, and asks what they are to inherit.'],
  ],
  rome: [
    ['rome1', 'Your banners fly over the Lateran. The pope waits in his palace to learn what you will make of him.'],
    ['rome2', 'Rome is yours. The cardinals have come to your tent, and every court in Christendom waits on the news.'],
  ],
  romeback: [
    ['romeback1', 'A legate comes from the pope in exile: he asks for his city, and for your soul.'],
    ['romeback2', 'Your bishops will not say Mass while you hold Rome. The pope asks for it again.'],
  ],
  bishop: [
    ['bishop1', 'The preachers of {place} have chosen a bishop of their own and ask you to give him a staff.'],
    ['bishop2', 'The sect of {place} has built a church with its own money, and wants it consecrated.'],
  ],
  inheritance: [
    ['inheritance1', 'The old ruler\'s chests are sealed, his letters unanswered, and everyone at court is waiting to see what you open first.'],
    ['inheritance2', 'The clerks have laid out what the last reign left unfinished, in a pile that is not small.'],
    ['inheritance3', 'The mourning is over; the petitioners who waited on the old ruler are waiting on you.'],
  ],
  // Sicily's moments (moments.js). Lines say what is in front of the ruler; what happened is
  // behind a tap (ui/text.js PAST).
  heirless: [
    ['heirless1', 'The duke of {place} is buried, and no son of his is old enough to hold a sword.'],
    ['heirless2', 'Envoys from the barons of {place} wait in the hall; each of them speaks for himself.'],
  ],
  antipope: [
    ['antipope1', 'Two men in Rome each call himself pope. One of them sends word that he would crown you.'],
    ['antipope2', 'A cardinal of the other pope has landed with a bull, its seal still bright.'],
  ],
  popetaken: [
    ['popetaken1', 'The pope who marched against you sits in your camp, his cardinals beside him.'],
    ['popetaken2', 'Your son has brought the pope in under guard; he asks to be treated as his office requires.'],
  ],
  africa: [
    ['africa1', 'The coast towns of {realm} pay their garrisons late, and your captains know the harbours.'],
    ['africa2', 'Grain ships from {realm} have stopped coming; their emir is short of men and money.'],
  ],
  greece: [
    ['greece1', 'The crusaders are on the road east, and the emperor has sent his fleet to watch them.'],
    ['greece2', 'Your admiral reports the Greek coasts bare of ships and Thebes full of silk looms.'],
  ],
  benevento: [
    ['benevento1', 'A legate has come from {realm} with a draft of terms and a short temper.'],
    ['benevento2', 'The pope will not name you in his letters, and your bishops do not know whom to obey.'],
  ],
  admiral: [
    ['admiral1', 'The barons say the realm is ruled by one man, and that man is not you.'],
    ['admiral2', 'Swords were drawn in the palace corridor last night; the barons say they were for him.'],
  ],
  africarise: [
    ['africarise1', 'The towns of the African coast have shut their gates on your garrisons.'],
    ['africarise2', 'An army of {realm} is camped before your walls in Africa.'],
  ],
  lastheir: [
    ['lastheir1', 'Your daughter is your heir, and the barons are counting their swords.'],
    ['lastheir2', 'The barons ask whom they will kneel to after you; your kinsman does not answer for them.'],
  ],
  // Byzantium, Jerusalem, and France of 1347 (stories.js).
  devol: [
    ['devol1', 'The lord of Antioch signs himself prince, and leaves out by whose leave.'],
    ['devol2', 'Your envoy to Antioch was given a good dinner and no answer.'],
  ],
  privilege: [
    ['privilege1', 'The Venetian envoy has brought the old charter, and a new copy with room for your name.'],
    ['privilege2', 'Your customs men have reckoned what the Venetians do not pay. It took them three days.'],
  ],
  hosts: [
    ['hosts1', 'An army is camped along the land walls, and it has eaten the suburbs.'],
    ['hosts2', 'The crusaders ask for a market, a guide and boats, and for the gates to be opened while they wait.'],
  ],
  arrest: [
    ['arrest1', 'The Venetian quarter has burned down the Genoese one, and declines to discuss it.'],
    ['arrest2', 'There are more Venetians in the City than soldiers, and they have the better houses.'],
  ],
  frontier: [
    ['frontier1', 'The shepherds of {realm} winter a little further west each year.'],
    ['frontier2', 'Smoke again from the valleys on the frontier with {realm}; the farmers have come in with what they could carry.'],
  ],
  asen: [
    ['asen1', 'Two brothers have ridden down from the mountains to ask for an estate, and to complain of the tax on their herds.'],
    ['asen2', 'The tax collectors came back from the Haemus without the sheep, and on foot.'],
  ],
  adelaide: [
    ['adelaide1', 'The widow of Sicily has sent word that she would come with ships, grain and coin.'],
    ['adelaide2', 'The patriarch asks after your marriage. The treasurer asks after hers.'],
  ],
  templars: [
    ['templars1', 'Nine knights have sworn to live like monks and guard the pilgrim roads. They ask for somewhere to sleep.'],
    ['templars2', 'Pilgrims were found dead on the Jaffa road again; a knight from Champagne says he can stop it.'],
  ],
  fleet: [
    ['fleet1', 'The doge himself is in harbour with his fleet, and would like to know what {place} is worth to you.'],
    ['fleet2', 'From the hills you can see {place}. From the hills is as close as you come without ships.'],
  ],
  unur: [
    ['unur1', 'The lord of {realm} writes that you have a common enemy, and encloses a list of his orchards.'],
    ['unur2', 'New knights from the west cannot see why {realm} should be spared. The old ones can.'],
  ],
  egypt: [
    ['egypt1', 'Two viziers of {realm} have written to you this month, each about the other.'],
    ['egypt2', 'The army of {realm} is watching its own palace, and the road along the coast is open.'],
  ],
  springs: [
    ['springs1', 'An army of {realm} has crossed the Jordan. It has water, and between you and it there is none.'],
    ['springs2', 'The council sat past midnight. Half would march at dawn, and half have seen that road in July.'],
  ],
  estates: [
    ['estates1', 'The Estates will vote the money. They have also written down who may touch it.'],
    ['estates2', 'The merchants of Paris have come to court in hoods of one colour.'],
  ],
  apanage: [
    ['apanage1', 'The young duke of Burgundy is dead without a child, and three cousins have already ordered new seals.'],
    ['apanage2', 'The keys of Dijon are on your table, and every prince at court has found a reason to walk past it.'],
  ],
  madness: [
    ['madness1', 'Out riding in the heat, you drew your sword on your own pages. You do not remember it.'],
    ['madness2', 'They tell you that yesterday you did not know your own name, and were very sure of it.'],
  ],
  murder: [
    ['murder1', 'Your kinsman was cut down in the street after supper. His torchbearers saw the livery.'],
    ['murder2', 'At the funeral {realm} held a corner of the pall. By the week\'s end they had left the city, riding hard.'],
  ],
  maid: [
    ['maid1', 'A farmer\'s daughter from Lorraine is at the gate in a man\'s clothes. She says she has been sent, and not by whom you would think.'],
    ['maid2', 'She picked you out of a crowded hall in borrowed clothes. The captains are not amused; the men at the gate are cheering.'],
  ],
  ordinance: [
    ['ordinance1', 'The soldiers nobody pays are living on the country. The country has written to say so.'],
    ['ordinance2', 'Your clerks have worked out what it would cost to pay an army all year, and have gone to lie down.'],
  ],
  // The Pestilence (1347). The ports, the court, the labourers, the penitents.
  ports: [
    ['ports1', 'A galley from the east lies off {place} with half its oars shipped and no one on deck.'],
    ['ports2', 'The harbour master of {place} has stopped going down to the quay.'],
    ['ports3', 'Bales of silk wait on the mole at {place}; the men who unloaded them have not come back to work.'],
    ['ports4', 'The fishermen of {place} have hauled their boats up the beach and will not say why.'],
    ['ports5', 'A merchant offers twice the usual toll to land his cargo at {place}, and pays it in advance.'],
    ['ports6', 'The bells of {place} have been ringing for the dead since the morning tide.'],
  ],
  court: [
    ['court1', 'Two of the household are dead in {place} since the last market day, one of them the cook.'],
    ['court2', 'The physicians have burned juniper in every room of the palace at {place}, and the smoke hangs in the hall.'],
    ['court3', 'Carts with the dead go out of {place} at night by the lower gate.'],
    ['court4', 'The chancellor has had the summer palace aired and the horses shod.'],
    ['court5', 'Petitioners still queue in the yard at {place}; the guards stand further off from them than they did.'],
    ['court6', 'The clergy of {place} pray for the court now with the doors shut and the street empty.'],
  ],
  wages: [
    ['wages1', 'Half the fields around {place} stand unreaped, and the men who are left have put down their sickles.'],
    ['wages2', 'A ploughman from {place} has walked to the next lordship, where they pay him in coin.'],
    ['wages3', 'The reeve of {place} brings a list of tenancies with no one left to hold them.'],
    ['wages4', 'The masons at {place} have struck their tools and will not lift them for the old rate.'],
    ['wages5', 'In {place} the widows are taking on their husbands’ holdings, and their husbands’ dues.'],
    ['wages6', 'The mill at {place} grinds three days a week now; the miller asks for a share of the flour.'],
  ],
  penitents: [
    ['penitents1', 'A column of barefoot men comes down the road from {place}, chanting, and carrying nothing to sell.'],
    ['penitents2', 'The penitents in {place} have taken the market square and keep it from dawn to dark.'],
    ['penitents3', 'A preacher in {place} says the plague is the reckoning for the lords’ sins, and names some.'],
    ['penitents4', 'The guilds of {place} walk barefoot behind their banners, praying aloud in the street.'],
    ['penitents5', 'The roads out of {place} are full of pilgrims who do not say where they are going.'],
    ['penitents6', 'The town council of {place} asks what it should do with the crowds sleeping in its burial ground.'],
  ],
  debt: [
    ['debt1', 'The steward lays the accounts on the table and does not sit down.'],
    ['debt2', 'The garrison at the gate has not been paid since the autumn, and has begun to say so.'],
    ['debt3', 'A cloth merchant has followed the chamberlain into the hall with a bundle of tallies.'],
    ['debt4', 'The mint is striking coin from the last of the silver plate.'],
    ['debt5', 'The kitchens are buying on credit, and the cooks know it.'],
  ],
  unrest: [
    ['unrest1', 'Men from {place} stand in the yard with a list of grievances longer than the petition roll.'],
    ['unrest2', 'The tax-gatherer in {place} came back with half of what he was sent for and a broken nose.'],
    ['unrest3', 'In {place} they are saying the old lord kept a lighter hand.'],
    ['unrest4', 'The governor writes from {place}: the people are slow to pay and quick to gather.'],
    ['unrest5', 'Someone has nailed a list of your officials’ names to the town gate in {place}.'],
    ['unrest6', 'The castellan of {place} asks, carefully, how many men he may expect if it comes to that.'],
  ],
  threat: [
    ['threat1', 'Scouts report {realm} gathering men and wagons along the border.'],
    ['threat2', 'An envoy of {realm} arrives with gifts and leaves with a careful count of your walls.'],
    ['threat3', 'The fords on the border have been repaired from the far side.'],
    ['threat4', 'Merchants out of {realm} say the roads there are full of horses and empty of trade.'],
    ['threat5', 'Your border lords write, all on the same day, about {realm}.'],
  ],
  vassal: [
    ['vassal1', 'The lord of {realm} sends his son to court, and a long list of what he is owed.'],
    ['vassal2', '{realm} has been slow with its tribute and quick with its excuses.'],
    ['vassal3', 'Word comes that {realm} has been receiving envoys you did not send.'],
    ['vassal4', 'The envoy of {realm} kneels a little less low than last year.'],
    ['vassal5', '{realm} asks for a castle on the border and the right to keep it.'],
  ],
  offer: [
    ['offer1', 'An embassy from {realm} brings a portrait, a pedigree and an offer.'],
    ['offer2', '{realm} proposes a match, and has already sent the envoy who would see it done.'],
    ['offer3', 'A letter from {realm}: a match within the house, and an alliance with it.'],
    ['offer4', 'The court of {realm} has let it be known that a marriage would be welcome.'],
    ['offer5', 'Two envoys of {realm} have been in the city a week, admiring everything.'],
  ],
  merchants: [
    ['merchants1', 'The merchants of {place} offer a sum for the right to govern their own quarter.'],
    ['merchants2', 'A guild in {place} asks for a charter, and has brought the parchment already written.'],
    ['merchants3', 'Ships are waiting off {place}; their masters ask what the toll will be this year.'],
    ['merchants4', 'Italian factors in {place} want a warehouse, a church and a court of their own.'],
    ['merchants5', 'The money-changers of {place} offer a loan against next year’s tolls.'],
  ],
  order: [
    ['order1', 'A knight of {order} waits in the hall, in a plain mantle, with a ledger of the East.'],
    ['order2', '{order} asks for a house in your realm, and the men to fill it.'],
    ['order3', 'A brother of {order} reads out the names of the patrons who have given this year.'],
    ['order4', 'The master of {order} writes from Jerusalem, briefly, about money.'],
  ],
  raid: [
    ['raid1', 'A frontier lord asks leave to ride into {realm} before the snow closes the passes.'],
    ['raid2', 'Your border garrison has seen cattle on the far side of the river and asks what to do about them.'],
    ['raid3', 'The men of the march say {realm} raided them last spring, and they would like to answer.'],
    ['raid4', 'A captain offers to bring back the harvest of {realm}, less his share.'],
    ['raid5', 'The young men of the border want horses, and {realm} has them.'],
  ],
  clergy: [
    ['clergy1', 'The great men of religion in your realm ask for a grant of land, and promise prayers for it.'],
    ['clergy2', 'The treasurer points out that the richest estates in the realm pay you nothing.'],
    ['clergy3', 'A holy man has come down from the hills to tell the court what it is doing wrong.'],
    ['clergy4', 'The new endowment in the capital wants a roof, and has asked who will give it one.'],
    ['clergy5', 'Two religious houses dispute a mill, and both have appealed to you.'],
    ['clergy6', 'A preacher in the capital has started naming the court\u2019s sins, with dates.'],
  ],
  rumours: [
    ['rumours1', 'A servant swears the {place} has been seen at night with a foreign envoy.'],
    ['rumours2', 'The accounts kept by your {place} do not add up, and nobody will say why.'],
    ['rumours3', 'Your {place} has been talking, in company, about who would make a better ruler.'],
    ['rumours4', 'Letters in a hand very like your {place}\u2019s were found on a courier bound abroad.'],
  ],
  // The deeper court (2026-12-02).
  see: [
    ['see1', 'The bishop is buried, and three candidates for his chair are already in the city.'],
    ['see2', 'The canons have sent a name, the neighbouring bishops support another, and your chancellor has a third.'],
    ['see3', 'A cathedral chapter writes to ask whom you would like them to elect, so that they may elect him.'],
    ['see4', 'The vacant see has rich lands, and several families have remembered how devout they are.'],
  ],
  famine: [
    ['famine1', 'The reeve of {place} brings a sheaf of blackened wheat and lays it on the table.'],
    ['famine2', 'In {place} the seed corn is being eaten, and the granaries are open to the rats.'],
    ['famine3', 'Carts from {place} come to the capital empty, and the drivers ask for bread.'],
    ['famine4', 'The rains came in harvest week in {place}, and did not stop.'],
    ['famine5', 'Bread in {place} costs three times what it did at midsummer.'],
  ],
  pilgrims: [
    ['pilgrims1', 'A company of pilgrims has camped outside the walls, and more are on the road behind them.'],
    ['pilgrims2', 'The innkeepers on the pilgrim road ask whether this year they may charge what they like.'],
    ['pilgrims3', 'Pilgrims were robbed at the ford last month; their abbot has written to say so, at length.'],
    ['pilgrims4', 'Barefoot travellers with staffs are asking the way to the shrines.'],
  ],
  relic: [
    ['relic1', 'A merchant from the East unwraps a silver box and says what is inside it.'],
    ['relic2', 'A monk offers a fragment of the True Cross, with a letter from a patriarch to vouch for it.'],
    ['relic3', 'The bones of a saint are for sale; the abbey that holds them needs a new roof.'],
    ['relic4', 'A knight home from the East has brought a relic, and debts, and would part with the first to settle the second.'],
  ],
  heresy: [
    ['heresy1', 'A preacher in {place} says the holy men are thieves and their rites are empty.'],
    ['heresy2', 'In {place} they have stopped paying the tithe, and a wandering teacher tells them they are right.'],
    ['heresy3', 'The keeper of the great shrine in {place} writes that it stands empty on holy days and full on others.'],
    ['heresy4', 'Men in {place} are meeting at night to read a book their teachers have not seen.'],
  ],
  sect: [
    ['sect1', 'The preacher of {place} has followers in three towns now, and a treasurer.'],
    ['sect2', 'In {place} the new teaching has its own priests, and they are well liked.'],
    ['sect3', 'Your officers in {place} report that half the town will no longer swear the old oaths.'],
  ],
  refugee: [
    ['refugee1', 'A cousin of the house of {realm} arrives at the gate with six men and no baggage.'],
    ['refugee2', 'A prince of {realm}, fallen out with his kin, asks for a roof and a seat at your table.'],
    ['refugee3', 'An exile from {realm} kneels in the hall; his pursuers have written ahead of him.'],
    ['refugee4', 'A young lord of {realm} has crossed the border at night, and his family wants him back.'],
  ],
  claimant: [
    ['claimant1', 'The exile from {realm} has grown a beard and a following, and asks for an army.'],
    ['claimant2', 'Your guest from {realm} has letters from lords at home who would rise for him.'],
    ['claimant3', 'The prince of {realm} you sheltered says his time has come, and yours with it.'],
  ],
  loan: [
    ['loan1', 'A banker’s factor has come up from the coast with a ledger and a smile.'],
    ['loan2', 'The money-changers offer gold now, against your tolls for six years.'],
    ['loan3', 'A merchant house that has never lent to a prince before would like to start with you.'],
    ['loan4', 'The steward reports that the bankers have heard the treasury is low, and are ready to help.'],
  ],
  creditors: [
    ['creditors1', 'The bankers write, politely, that they would like their money sooner.'],
    ['creditors2', 'The factor is back, without the smile, and with a lawyer.'],
    ['creditors3', 'Your lenders have stopped lending to anyone who trades with your court.'],
  ],
  feud: [
    ['feud1', 'The lord of {realm} and his neighbour have burned each other’s mills, and both want justice.'],
    ['feud2', 'A boundary stone has been moved in the night, and two of your lords have each sworn the other moved it.'],
    ['feud3', 'Men of {place} and their neighbours fought at the fair; two are dead, and both sides ask for your judgement.'],
    ['feud4', 'A quarrel over a marriage portion has become a quarrel over a castle.'],
  ],
  feast: [
    ['feast1', 'The marshal proposes games at midsummer, with prizes, and every house of note invited.'],
    ['feast2', 'The court has not feasted since the old ruler died, and the old ruler’s friends have noticed.'],
    ['feast3', 'Envoys from three courts will be in the city at Easter; the steward asks whether to feed them well.'],
    ['feast4', 'The young men of the court want a contest of arms, and their fathers want to watch.'],
  ],
  bastard: [
    ['bastard1', 'A young man in a borrowed coat says his mother knew the ruler well, twenty years ago.'],
    ['bastard2', 'A widow from the country has come to court with a son, a ring, and a story.'],
    ['bastard3', 'The garrison of a border castle salutes its captain as the ruler’s son, and he does not stop them.'],
  ],
  pretender: [
    ['pretender1', 'The man who claimed your blood has raised a banner in {place}.'],
    ['pretender2', 'In {place} they are calling the pretender by a name that is yours.'],
    ['pretender3', 'The pretender holds a castle in {place}, and the country around it feeds his men.'],
  ],
  fire: [
    ['fire1', 'Half the lower town of {place} burned in the night; the citadel stands, the market does not.'],
    ['fire2', 'A fire in the wool sheds of {place} spread to the quays before it was stopped.'],
    ['fire3', 'The smoke from {place} could be seen from the next valley; the townsmen are counting what is left.'],
  ],
  scholars: [
    ['scholars1', 'Two masters and their students are looking for a city that will let them teach.'],
    ['scholars2', 'A translator with a cart of books asks for a room, a lamp and a stipend.'],
    ['scholars3', 'An astronomer offers to dedicate his tables to you, in return for his keep.'],
    ['scholars4', 'Scholars driven out of a rival’s city ask whether yours is more patient.'],
  ],
  call: [
    ['call1', 'Preachers on the roads speak of nothing but the holy war.'],
    ['call2', 'A letter goes round the courts of the faith, copied many times, asking who will march.'],
    ['call3', 'Pilgrims home from the East tell of shrines in the wrong hands.'],
    ['call4', 'The great men of the faith are counting their friends, and asking whether you are one.'],
    ['call5', 'In the market square a preacher is taking the names of men who will go.'],
  ],
};
