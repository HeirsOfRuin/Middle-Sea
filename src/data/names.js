// Names for the player's family. Only the player's house is named: every other house is shown by
// its realm. HISTORY: the six playable families of 1100 are checked in docs/HISTORY.md §1; a
// person that section leaves unresolved (Castile's queen, Rum's child) is not named from memory
// but drawn. Names drawn for children born in play come from the lists below, by culture; they
// are period names, not real people. The house names (HOUSES) are from memory, unchecked.

/** The ruling house's name, for the dynasty page. */
export const HOUSES = {
  byz: 'Komnenos', castile: 'Jiménez', sicily: 'Hauteville', rum: 'Seljuk', jerusalem: 'Boulogne', hungary: 'Árpád',
  england: 'Normandy', fatimid: 'Fatimid',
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
  england: { ruler: 'Henry', spouse: 'Matilda', kids: [] },
  fatimid: { ruler: 'al-Musta‘li', spouse: null, kids: ['al-Amir'] },
};

import { EARLY_NAMES } from './names-early.js';
const LATIN = {
  m: ['Robert', 'William', 'Hugh', 'Baldwin', 'Raymond', 'Tancred', 'Bohemond', 'Geoffrey', 'Richard', 'Simon', 'Walter', 'Godfrey', 'Henry', 'Stephen', 'Drogo', 'Humphrey'],
  f: ['Adelaide', 'Matilda', 'Constance', 'Emma', 'Sibylla', 'Agnes', 'Cecilia', 'Ida', 'Alice', 'Mabel', 'Judith', 'Bertha', 'Ermengarde', 'Melisende'],
};
export const NAMES = {
  ...EARLY_NAMES,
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
  // Every other culture on the map has its own list (the author, 2026-12-07, after a Norse house
  // drew Bohemond and Godfrey: "Norway had default names that did not fit"). From memory, as names
  // borne in or near the twelfth century; unchecked (docs/HISTORY.md §3). Where a people's women's
  // names are scarcely recorded (the Cumans, the Finns), the list is short.
  norse: {
    m: ['Magnus', 'Olaf', 'Harald', 'Sigurd', 'Eystein', 'Haakon', 'Inge', 'Sverre', 'Erling', 'Knut', 'Eirik', 'Ragnvald', 'Ivar', 'Thorir', 'Orm', 'Sigtrygg'],
    f: ['Ingrid', 'Ragnhild', 'Kristin', 'Sigrid', 'Astrid', 'Thora', 'Gyda', 'Ingeborg', 'Margrethe', 'Estrid', 'Helga', 'Gunnhild'],
  },
  english: {
    m: ['Henry', 'William', 'Richard', 'Stephen', 'Edgar', 'Edmund', 'Harold', 'Godwin', 'Ralph', 'Walter', 'Osbert', 'Aethelwold'],
    f: ['Matilda', 'Edith', 'Maud', 'Adeliza', 'Eleanor', 'Alice', 'Godgifu', 'Emma', 'Isabel', 'Cecily'],
  },
  german: {
    m: ['Henry', 'Conrad', 'Frederick', 'Lothair', 'Otto', 'Welf', 'Albert', 'Berthold', 'Leopold', 'Hermann', 'Ludwig', 'Dietrich'],
    f: ['Agnes', 'Gertrude', 'Richenza', 'Judith', 'Hedwig', 'Mathilde', 'Irmgard', 'Kunigunde', 'Adelheid', 'Sophia'],
  },
  breton: {
    m: ['Alan', 'Conan', 'Hoël', 'Eudon', 'Riwallon', 'Judicael', 'Guihomar', 'Budic', 'Geoffrey', 'Main'],
    f: ['Ermengarde', 'Hawise', 'Constance', 'Berthe', 'Agnes', 'Mathilde', 'Aliénor'],
  },
  celtic: {
    m: ['Muirchertach', 'Toirdelbach', 'Domnall', 'Diarmait', 'Áed', 'Brian', 'Conchobar', 'Ruaidrí', 'Máel Coluim', 'Gruffudd', 'Owain', 'Cadwgan', 'Alexander', 'David'],
    f: ['Gormlaith', 'Derbforgaill', 'Mór', 'Sadb', 'Nest', 'Gwenllian', 'Bethóc', 'Órlaith', 'Dub Coblaig'],
  },
  west_slav: {
    m: ['Bolesław', 'Władysław', 'Mieszko', 'Kazimierz', 'Zbigniew', 'Vratislav', 'Soběslav', 'Bořivoj', 'Vladislav', 'Wartislaw', 'Racibor'],
    f: ['Judith', 'Salomea', 'Agnieszka', 'Dobroniega', 'Rycheza', 'Świętosława', 'Gertruda', 'Ludmila'],
  },
  south_slav: {
    m: ['Vukan', 'Uroš', 'Stefan', 'Desa', 'Zavida', 'Tihomir', 'Zvonimir', 'Petar', 'Dmitar', 'Radoslav', 'Bodin', 'Vladimir'],
    f: ['Jelena', 'Ana', 'Marija', 'Ljubica', 'Vladislava', 'Desislava', 'Jakvinta'],
  },
  rus: {
    m: ['Vladimir', 'Mstislav', 'Yaroslav', 'Svyatopolk', 'Vsevolod', 'Oleg', 'Izyaslav', 'Rostislav', 'Yuri', 'Andrei', 'Davyd', 'Igor'],
    f: ['Olga', 'Anna', 'Eupraxia', 'Maria', 'Agafia', 'Yevfrosinia', 'Predslava', 'Sbyslava', 'Dobrodeia'],
  },
  finnic: {
    m: ['Kaupo', 'Lembitu', 'Meelis', 'Ako', 'Unnepewe', 'Tabelin', 'Asso', 'Kyriel'],
    // The weakest list: few Finnic women's names of the age are recorded, and these are later
    // Finnish word-names standing in until a source is found.
    f: ['Ilma', 'Lempi', 'Hellä', 'Vieno'],
  },
  baltic: {
    m: ['Mindaugas', 'Ringaudas', 'Dausprungas', 'Živinbudas', 'Traidenis', 'Vytenis', 'Skomantas', 'Herkus', 'Glande', 'Lamekin', 'Visvaldis'],
    f: ['Morta', 'Aldona', 'Rimgailė', 'Gaila', 'Jaunute'],
  },
  alan: {
    m: ['Durgulel', 'Khudan', 'Soslan', 'Rosmik', 'Aldar', 'Bakatar', 'Saros'],
    f: ['Borena', 'Burdukhan', 'Maria', 'Irene', 'Alda'],
  },
  armenian: {
    m: ['Toros', 'Levon', 'Ruben', 'Constantine', 'Gagik', 'Ashot', 'Smbat', 'Vasak', 'Grigor', 'Oshin', 'Hetum', 'Gogh Vasil'],
    f: ['Arda', 'Zabel', 'Rita', 'Mariam', 'Anna', 'Shushan', 'Tagui'],
  },
  georgian: {
    m: ['David', 'Giorgi', 'Demetre', 'Bagrat', 'Vakhtang', 'Ivane', 'Zakaria', 'Abulasan', 'Liparit'],
    f: ['Tamar', 'Rusudan', 'Kata', 'Gurandukht', 'Borena', 'Mariam', 'Elene'],
  },
  persian: {
    m: ['Mahmud', 'Bahram', 'Khusraw', 'Ardashir', 'Rustam', 'Hormoz', 'Mas‘ud', 'Shahriyar', 'Kayqubad', 'Nasir', 'Farrukhzad'],
    f: ['Shirin', 'Gawhar', 'Banu', 'Turan', 'Mahin', 'Gulnar', 'Roshanak'],
  },
  andalusi: {
    m: ['Muhammad', 'Abd Allah', 'Yusuf', 'Ahmad', 'Sulayman', 'Hisham', 'Abd al-Rahman', 'Abd al-Malik', 'Hakam', 'Ibrahim', 'Mundhir'],
    f: ['Wallada', 'I‘timad', 'Zaynab', 'Hafsa', 'Butayna', 'Subh', 'Aisha', 'Maryam'],
  },
  berber: {
    m: ['Yusuf', 'Ali', 'Tashfin', 'Ibrahim', 'Yahya', 'Abu Bakr', 'Sir', 'Mazdali', 'Tamim', 'Badis', 'Ziri', 'Hammad', 'Buluggin'],
    f: ['Zaynab', 'Hawwa', 'Fannu', 'Tamima', 'Aisha', 'Qamar'],
  },
  egyptian: {
    m: ['Badr', 'Ahmad', 'Ali', 'Hasan', 'Mansur', 'Ma‘add', 'Nizar', 'Tamim', 'Ridwan', 'Bahram', 'Tala’i'],
    f: ['Sitt al-Mulk', 'Rasad', 'Fatima', 'Zaynab', 'Khadija', 'Durzan'],
  },
  cuman: {
    m: ['Boniak', 'Sharukan', 'Kotyan', 'Konchak', 'Tugorkhan', 'Itlar', 'Kitan', 'Aepa', 'Bachman', 'Altunopa'],
    f: ['Terken', 'Altun', 'Kutlu', 'Aybike'],
  },
};
/** The list for a culture, falling back by faith family where a culture has none of its own. */
export const namesFor = (culture, faith) => NAMES[culture] || (faith === 'sunni' || faith === 'shia' ? NAMES.arab : faith === 'orthodox' ? NAMES.greek : LATIN);

/** What each realm of 1100 is called on the screen. A realm born in play (a revolt, a release)
 *  is called after the province it began in. */
/** The names a pope elected in play takes (papacy.js): papal names in use in these centuries.
 *  A list of names, not of men: no pope here is a real one. */
export const PAPAL = ['Paschal', 'Gelasius', 'Callixtus', 'Honorius', 'Innocent', 'Celestine', 'Lucius', 'Eugene', 'Anastasius',
  'Adrian', 'Alexander', 'Urban', 'Gregory', 'Clement', 'Boniface', 'Benedict', 'John', 'Nicholas', 'Martin', 'Leo'];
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
