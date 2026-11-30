// The authored lines that open a matter at court. Each has an id; none is shown twice in a run
// (s.spent.matters), and a matter whose deck is dry is shown with its facts alone.
// {place} is the province, {realm} the other realm, {order} the military order.
// Plain and concrete: what is in front of the ruler, not what the ruler feels. Every line but
// the orders' serves a realm of any faith.

export const LINES = {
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
    ['offer3', 'A letter from {realm}: a daughter of the house, and an alliance with her.'],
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
  call: [
    ['call1', 'Preachers on the roads speak of nothing but the holy war.'],
    ['call2', 'A letter goes round the courts of the faith, copied many times, asking who will march.'],
    ['call3', 'Pilgrims home from the East tell of shrines in the wrong hands.'],
    ['call4', 'The great men of the faith are counting their friends, and asking whether you are one.'],
    ['call5', 'In the market square a preacher is taking the names of men who will go.'],
  ],
};
