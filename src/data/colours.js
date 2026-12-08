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
  zirid: '#dcc394',      // Zirids: sand; lightened apart from its neighbours

  // Egypt and the Levant.
  fatimid: '#3f8a4f',    // Fatimids: green
  ammar: '#a56d43',      // the Banu Ammar of Tripoli: copper
  damascus: '#4f9e95',   // Duqaq of Damascus: Seljuk teal, light
  aleppo: '#3b7d8c',     // Ridwan of Aleppo: Seljuk teal, blue
  homs: '#9ccbc1',       // Janah ad-Dawla of Homs: Seljuk teal, pale; lightened apart from its neighbours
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
  croatia: '#dc8c80',    // Croatia: the red chequers; lightened apart from its neighbours
  serbia: '#8f3a3a',     // Serbia: dark red

  // France and the west.
  france: '#2e4a9e',     // the Capetians: blue
  burgundy: '#8fa0d0',   // Capetian Burgundy: blue, lighter; lightened apart from its neighbours
  normandy: '#d4785a',   // Normandy: gules; lightened apart from its neighbours
  england: '#a52a2a',    // the Anglo-Norman kings: gules, darker
  brittany: '#7d7a70',   // Brittany: ermine grey
  flanders: '#ecd68e',   // Flanders: gold; lightened apart from its neighbours
  champagne: '#5a78b0',  // Champagne: azure
  aquitaine: '#b8662f',  // Aquitaine: tawny
  toulouse: '#cf4a2e',   // Toulouse: red and gold
  provence: '#e0a070',   // Provence: gold; lightened apart from its neighbours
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
  chernigov: '#cf9260',  // the Sviatoslavichi: russet, lighter; lightened apart from its neighbours
  pereyaslavl: '#6a3520',// Monomakh's line: russet, darker; lightened apart from its neighbours
  polotsk: '#9a6a4a',    // the Iziaslavichi of Polotsk: brown
  galicia: '#c58a5a',    // the Rostislavichi: russet, pale
  cumans: '#a69a6a',     // the Cumans: steppe ochre

  // Every other realm of 1100: no house colour a reader would know, so a muted tint chosen
  // by tools (greedy, most-neighboured first) to sit as far as it can from every neighbour
  // and their neighbours. Checked 2026-12-08: no two neighbouring realms of the 320 pairs
  // closer than ΔE 15 (CIE76), the generated ones at least 26 from any neighbour.
  munqidh: '#c2a3ba',       // the Banu Munqidh: generated against its neighbours (min ΔE 33)
  auvergne: '#7aae7a',      // Auvergne: generated against its neighbours (min ΔE 41)
  blois: '#8d5370',         // Blois: generated against its neighbours (min ΔE 33)
  mengujekids: '#ae7aae',   // the Mengujekids: generated against its neighbours (min ΔE 29)
  saltukids: '#c2baa3',     // the Saltukids: generated against its neighbours (min ΔE 27)
  ahlat: '#7aae87',         // the Shah-Armens: generated against its neighbours (min ΔE 26)
  ailech: '#53538d',        // Ailech: generated against its neighbours (min ΔE 62)
  anjou: '#a3c2c2',         // Anjou: generated against its neighbours (min ΔE 28)
  gwynedd: '#c2a3c2',       // Gwynedd: generated against its neighbours (min ΔE 39)
  munster: '#b3c2a3',       // Munster: generated against its neighbours (min ΔE 36)
  leinster: '#8d5353',      // Leinster: generated against its neighbours (min ΔE 33)
  livs: '#ae7aae',          // the Livs: generated against its neighbours (min ΔE 43)
  mallorca: '#538d7f',      // Mallorca: generated against its neighbours (min ΔE 36)
  savoy: '#8d6253',         // Savoy: generated against its neighbours (min ΔE 29)
  connacht: '#537f8d',      // Connacht: generated against its neighbours (min ΔE 34)
  curonians: '#538d53',     // the Curonians: generated against its neighbours (min ΔE 44)
  holland: '#8d7f53',       // Holland: generated against its neighbours (min ΔE 28)
  khurasanids: '#53708d',   // the Banu Khurasan: generated against its neighbours (min ΔE 35)
  prussians: '#c2c2a3',     // the Prussians: generated against its neighbours (min ΔE 30)
  volga_bulgars: '#7a7aae', // Volga Bulgaria: generated against its neighbours (min ΔE 65)
  derbent: '#ae7a7a',       // Derbent: generated against its neighbours (min ΔE 37)
  duklja: '#7a87ae',        // Duklja: generated against its neighbours (min ΔE 31)
  ests: '#537f8d',          // the Ests: generated against its neighbours (min ΔE 42)
  lithuanians: '#a3abc2',   // the Lithuanians: generated against its neighbours (min ΔE 29)
  alans: '#8d8d53',         // the Alans: generated against its neighbours (min ΔE 33)
  don_cumans: '#7aaeae',    // the Don Cumans: generated against its neighbours (min ΔE 35)
  finns: '#ae7a7a',         // the Finns: generated against its neighbours (min ΔE 35)
  moray: '#8d7f53',         // Moray: generated against its neighbours (min ΔE 34)
  mordvins: '#538d53',      // the Mordvins: generated against its neighbours (min ΔE 38)
  murom: '#c2a3a3',         // Murom: generated against its neighbours (min ΔE 35)
  chud: '#a3c2b3',          // the Chud: generated against its neighbours (min ΔE 34)
  hejaz: '#7a7aae',         // the Hejaz: generated against its neighbours (min ΔE 35)
  jami: '#8d5353',          // the Banu Jami: generated against its neighbours (min ΔE 38)
  permians: '#8d5362',      // the Permians: generated against its neighbours (min ΔE 34)
  sami: '#a3c2c2',          // the Sami: generated against its neighbours (min ΔE 46)
  shirvan: '#a3a3c2',       // Shirvan: generated against its neighbours (min ΔE 30)
  bashkirs: '#8d7f53',      // the Bashkirs: generated against its neighbours (min ΔE 38)
  bavandids: '#7aaeae',     // the Bavandids: generated against its neighbours (min ΔE 30)
  karelians: '#a3a3c2',     // the Karelians: generated against its neighbours (min ΔE 29)
  uyunids: '#62538d',       // the Uyunids: generated against its neighbours (min ΔE 29)
  zawila: '#8d538d',        // Zawila: generated against its neighbours (min ΔE 42)
};
