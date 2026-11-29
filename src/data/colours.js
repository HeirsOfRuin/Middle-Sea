// Each realm's colour on the map: its ruling house's colour. The author (2026-11-29): "The
// colour of your house should be relative to the colour of the royal house colour. So
// Byzantium is the usual imperial purple, etc."
//
// JUDGEMENT, not sourced: most coats of arms are younger than 1100 (heraldry spreads after
// c. 1130), so a colour here is the convention a modern reader knows the house by (Byzantine
// purple, Capetian blue, Árpád red, the Empire's gold, Seljuk turquoise, Fatimid green), its
// later arms where it had them, or a shade of its kin's. Houses of one blood share a hue:
// the Rurikids are russet, the Seljuk princes teal, the Hauteville lands carmine. Neighbours
// are kept apart enough to read at a glance. docs/HISTORY.md §3 records this.

export const HOUSE_COLOURS = {
  // The six playable houses.
  byz: '#6a2c70',        // Komnenoi: imperial purple
  castile: '#b0302c',    // León and Castile: gules (the castle on red, later)
  sicily: '#9e1f4a',     // Hauteville: carmine
  rum: '#2f8f83',        // Seljuks of Rum: turquoise
  jerusalem: '#c9a227',  // Jerusalem: gold (the gold crosses)
  hungary: '#a8322e',    // Árpád: red and silver bars

  // Iberia and the Maghreb.
  aragon: '#d6a12b',     // the gold and red pales
  barcelona: '#d9812b',  // the counts of Barcelona: orange-gold
  valencia: '#7e6aa0',   // Jimena's Valencia: violet
  hud: '#8f7a4a',        // the Banu Hud: olive-brown
  almoravid: '#6f5a3a',  // Almoravids: dark umber
  hammadid: '#a7865a',   // Hammadids: tan
  zirid: '#bf9a62',      // Zirids: sand

  // Egypt and the Levant.
  fatimid: '#3f8a4f',    // Fatimids: green
  ammar: '#a56d43',      // the Banu Ammar of Tripoli: copper
  damascus: '#4f9e95',   // Duqaq of Damascus: Seljuk teal, light
  aleppo: '#3b7d8c',     // Ridwan of Aleppo: Seljuk teal, blue
  homs: '#6aaa9e',       // Janah ad-Dawla of Homs: Seljuk teal, pale
  antioch: '#c0486a',    // Bohemond's Antioch: Hauteville carmine, light
  edessa: '#5f7fb8',     // Baldwin of Edessa: blue
  cilicia: '#c97a2a',    // the Rubenids: Armenian orange
  melitene: '#8a7652',   // Gabriel of Melitene: brown
  danishmend: '#5e8a4f', // the Danishmends: green
  seljuk: '#1f5f6e',     // the Great Seljuks: deep teal
  georgia: '#8b2f52',    // the Bagrationi: wine

  // Italy and the Adriatic.
  venice: '#7d1d2f',     // Venice: crimson
  genoa: '#9fb3c2',      // Genoa: silver-blue (the red cross on white)
  pisa: '#b84a3a',       // Pisa: red
  tuscany: '#5f7f4a',    // Matilda of Tuscany: green
  papacy: '#e0c86a',     // the Papacy: papal gold
  capua: '#8a5f8f',      // the princes of Capua: mauve
  apulia: '#c4567a',     // Roger Borsa of Apulia: Hauteville carmine, rose
  sardinia: '#9a8a62',   // the judges of Sardinia: khaki
  croatia: '#c25a4f',    // Croatia: the red chequers
  serbia: '#8f3a3a',     // Serbia: dark red

  // France and the west.
  france: '#2e4a9e',     // the Capetians: blue
  burgundy: '#4f66b0',   // Capetian Burgundy: blue, lighter
  normandy: '#c0503a',   // Normandy: gules
  england: '#a52a2a',    // the Anglo-Norman kings: gules, darker
  brittany: '#7d7a70',   // Brittany: ermine grey
  flanders: '#e0b83a',   // Flanders: gold
  champagne: '#5a78b0',  // Champagne: azure
  aquitaine: '#b8662f',  // Aquitaine: tawny
  toulouse: '#cf4a2e',   // Toulouse: red and gold
  provence: '#d9a441',   // Provence: gold
  wales: '#3f7a4a',      // Wales: green
  scotland: '#c8a03a',   // Scotland: or (the red lion on gold)

  // The Empire and the north.
  hre: '#d4ad35',        // the Empire: gold (the black eagle on gold)
  bohemia: '#8f4f9e',    // the Přemyslids: violet
  poland: '#d98a86',     // the Piasts: rose (the white eagle on red), apart from Hungary's red
  pomerania: '#6e8a8a',  // Pomerania: slate
  denmark: '#b0283a',    // Denmark: red
  norway: '#7a3b2e',     // Norway: oxblood
  sweden: '#2f5fa0',     // Sweden: blue

  // The Rus and the steppe.
  kiev: '#a0522d',       // the Rurikids: russet
  chernigov: '#b86b3c',  // the Sviatoslavichi: russet, lighter
  pereyaslavl: '#8a4a2a',// Monomakh's line: russet, darker
  polotsk: '#9a6a4a',    // the Iziaslavichi of Polotsk: brown
  galicia: '#c58a5a',    // the Rostislavichi: russet, pale
  cumans: '#a69a6a',     // the Cumans: steppe ochre
};
