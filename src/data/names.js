// Names for the player's family. Only the player's house is named: every other house is shown by
// its realm. HISTORY: the six playable families of 1100 are checked in docs/HISTORY.md §1; a
// person that section leaves unresolved (Castile's queen, Rum's child) is not named from memory
// but drawn. Names drawn for children born in play come from the lists below, by culture; they
// are period names, not real people. The house names (HOUSES) are from memory, unchecked.

/** The ruling house's name, for the dynasty page. */
export const HOUSES = {
  byz: 'Komnenos', castile: 'Jiménez', sicily: 'Hauteville', rum: 'Seljuk', jerusalem: 'Boulogne', hungary: 'Árpád',
};

/** The families of 1100 as they were: ruler, spouse, children in the order of era1100.js. A null
 *  is a name not remembered with confidence: it is drawn like a child born in play. */
export const FAMILIES = {
  byz: { ruler: 'Alexios', spouse: 'Irene', kids: ['Anna', 'Maria', 'John', 'Andronikos', 'Isaac', 'Theodora'] },
  castile: { ruler: 'Alfonso', spouse: null, kids: ['Urraca', 'Sancho'] },
  sicily: { ruler: 'Roger', spouse: 'Adelaide', kids: ['Simon', 'Roger'] },
  rum: { ruler: 'Kilij Arslan', spouse: null, kids: [null] },
  jerusalem: { ruler: 'Baldwin', spouse: 'Arda', kids: [] },
  hungary: { ruler: 'Coloman', spouse: 'Felicia', kids: [] },
};

const LATIN = {
  m: ['Robert', 'William', 'Hugh', 'Baldwin', 'Raymond', 'Tancred', 'Bohemond', 'Geoffrey', 'Richard', 'Simon', 'Walter', 'Godfrey', 'Henry', 'Stephen', 'Drogo', 'Humphrey'],
  f: ['Adelaide', 'Matilda', 'Constance', 'Emma', 'Sibylla', 'Agnes', 'Cecilia', 'Ida', 'Alice', 'Mabel', 'Judith', 'Bertha', 'Ermengarde', 'Melisende'],
};
export const NAMES = {
  frankish: LATIN,
  occitan: LATIN,
  italian: LATIN,
  iberian: {
    m: ['Alfonso', 'Sancho', 'Fernando', 'García', 'Ramiro', 'Pedro', 'Rodrigo', 'Bermudo', 'Ordoño', 'Diego', 'Gonzalo', 'Nuño'],
    f: ['Urraca', 'Elvira', 'Sancha', 'Teresa', 'Jimena', 'Mayor', 'Estefanía', 'Berenguela', 'Toda', 'Constanza'],
  },
  greek: {
    m: ['John', 'Manuel', 'Isaac', 'Andronikos', 'Alexios', 'Michael', 'Constantine', 'Nikephoros', 'Theodore', 'Basil', 'Adrian', 'Leo'],
    f: ['Anna', 'Maria', 'Irene', 'Eudokia', 'Theodora', 'Zoe', 'Helena', 'Euphrosyne', 'Theophano', 'Kataphlore'],
  },
  turkic: {
    m: ['Mas‘ud', 'Shahanshah', 'Arab', 'Tughrul', 'Kilij Arslan', 'Malik', 'Sulayman', 'Qutalmish', 'Kaykhusraw', 'Rukn al-Din', 'Alp', 'Danishmend'],
    f: ['Saljuqa', 'Ayşe', 'Terken', 'Gevher', 'Fatima', 'Khatun', 'Seljuka', 'Zubayda'],
  },
  magyar: {
    m: ['Stephen', 'Ladislaus', 'Béla', 'Géza', 'Álmos', 'Andrew', 'Coloman', 'Emeric', 'Solomon', 'Ladislas'],
    f: ['Sophia', 'Adelaide', 'Euphrosyne', 'Helena', 'Judith', 'Piroska', 'Margaret', 'Felicia'],
  },
  arab: {
    m: ['Ahmad', 'Muhammad', 'Ali', 'Hasan', 'Yusuf', 'Ibrahim', 'Umar', 'Abbas', 'Mahmud', 'Rashid'],
    f: ['Fatima', 'Zaynab', 'Khadija', 'Aisha', 'Maryam', 'Sitt', 'Rabi‘a', 'Asma'],
  },
};
/** The list for a culture, falling back by faith family where a culture has none of its own. */
export const namesFor = (culture, faith) => NAMES[culture] || (faith === 'sunni' || faith === 'shia' ? NAMES.arab : faith === 'orthodox' ? NAMES.greek : LATIN);

/** What each realm of 1100 is called on the screen. A realm born in play (a revolt, a release)
 *  is called after the province it began in. */
export const REALM_NAMES = {
  byz: 'Byzantium', castile: 'León and Castile', sicily: 'Sicily', rum: 'Rum', jerusalem: 'Jerusalem', hungary: 'Hungary',
  aragon: 'Aragon', hud: 'the Hudids', barcelona: 'Barcelona', almoravid: 'the Almoravids', hammadid: 'the Hammadids',
  valencia: 'Valencia', homs: 'Homs', sardinia: 'Sardinia', capua: 'Capua', provence: 'Provence', zirid: 'the Zirids',
  fatimid: 'the Fatimids', ammar: 'the Banu Ammar', damascus: 'Damascus', aleppo: 'Aleppo', antioch: 'Antioch',
  edessa: 'Edessa', seljuk: 'the Great Seljuks', georgia: 'Georgia', danishmend: 'the Danishmends', melitene: 'Melitene',
  cilicia: 'Cilicia', serbia: 'Serbia', croatia: 'Croatia', venice: 'Venice', genoa: 'Genoa', pisa: 'Pisa',
  hre: 'the Empire', tuscany: 'Tuscany', papacy: 'the Papacy', apulia: 'Apulia', france: 'France', normandy: 'Normandy',
  brittany: 'Brittany', flanders: 'Flanders', champagne: 'Champagne', burgundy: 'Burgundy', aquitaine: 'Aquitaine',
  toulouse: 'Toulouse', england: 'England', wales: 'Wales', scotland: 'Scotland', bohemia: 'Bohemia', poland: 'Poland',
  pomerania: 'Pomerania', kiev: 'Kiev', chernigov: 'Chernigov', pereyaslavl: 'Pereyaslavl', polotsk: 'Polotsk',
  galicia: 'Galicia', cumans: 'the Cumans', denmark: 'Denmark', norway: 'Norway', sweden: 'Sweden',
  // The second map (2026-12-05).
  munster: 'Munster', leinster: 'Leinster', connacht: 'Connacht', ailech: 'Ailech', moray: 'Moray', finns: 'the Finns',
  karelians: 'the Karelians', ests: 'the Ests', livs: 'the Livs', curonians: 'the Curonians', lithuanians: 'the Lithuanians',
  prussians: 'the Prussians', murom: 'Murom', volga_bulgars: 'Volga Bulgaria', don_cumans: 'the Don Cumans', alans: 'the Alans',
  derbent: 'Derbent', shirvan: 'Shirvan', ahlat: 'the Shah-Armens', bavandids: 'the Bavandids', hejaz: 'the Hejaz',
  uyunids: 'the Uyunids', saltukids: 'the Saltukids', mengujekids: 'the Mengujekids', munqidh: 'the Banu Munqidh',
  khurasanids: 'the Banu Khurasan', jami: 'the Banu Jami', zawila: 'Zawila', mallorca: 'Mallorca', anjou: 'Anjou', blois: 'Blois',
  auvergne: 'Auvergne', gwynedd: 'Gwynedd', holland: 'Holland', savoy: 'Savoy', duklja: 'Duklja',
  mordvins: 'the Mordvins', bashkirs: 'the Bashkirs', chud: 'the Chud', permians: 'the Permians', sami: 'the Sami',
};
