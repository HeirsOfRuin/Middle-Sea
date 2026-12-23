// The first era's world: the map of 1100, its realms, rulers and holy places.
// Tuned numbers are in tuning.js.
//
// HISTORY: who held what in 1100 and the six playable rulers' ages and families were
// checked on 2026-11-28 against tertiary sources; docs/HISTORY.md lists each claim, its
// source and how far it is checked. Rulers' abilities, every province's wealth and walls,
// and the faith and tongue of each province's people are still judgement, not sourced.
// Every number in D is TUNED, NOT SOURCED.
//
// Provinces carry the location of their main town (lat, lon). Land links are worked
// out from distance (D.linkKm), and the sea lanes that distance misses are listed in
// SEA. The model refuses a map that is not connected.

/** The era: its first winter's year and its length in half-years (FRAME-seam step 4). */
export const ERA = { id: 'era1100', start: 1100, turns: 200, name: 'The Crusades' };

// [id, lat, lon, holder in 1100, faith, culture, wealth (1-6), walls (0-4), flags]
export const PROVINCES = [
  // Iberia and the Maghreb
  ['coimbra', 40.2, -8.4, 'castile', 'latin', 'iberian', 2, 1],
  ['leon', 42.6, -5.6, 'castile', 'latin', 'iberian', 2, 1],
  ['burgos', 42.3, -3.7, 'castile', 'latin', 'iberian', 2, 1],
  ['toledo', 39.9, -4.0, 'castile', 'latin', 'iberian', 3, 2],
  ['pamplona', 42.8, -1.6, 'aragon', 'latin', 'iberian', 1, 1],
  ['huesca', 42.1, -0.4, 'aragon', 'latin', 'iberian', 1, 1],
  ['zaragoza', 41.6, -0.9, 'hud', 'sunni', 'andalusi', 3, 2],
  ['barcelona', 41.4, 2.2, 'barcelona', 'latin', 'occitan', 2, 2],
  ['valencia', 39.5, -0.4, 'valencia', 'sunni', 'andalusi', 2, 2],
  ['cordoba', 37.9, -4.8, 'almoravid', 'sunni', 'andalusi', 3, 2],
  ['seville', 37.4, -6.0, 'almoravid', 'sunni', 'andalusi', 3, 2],
  ['granada', 37.2, -3.6, 'almoravid', 'sunni', 'andalusi', 2, 2],
  ['fez', 34.0, -5.0, 'almoravid', 'sunni', 'berber', 2, 1],
  ['marrakesh', 31.6, -8.0, 'almoravid', 'sunni', 'berber', 2, 2],
  ['tlemcen', 34.9, -1.3, 'almoravid', 'sunni', 'berber', 1, 1],
  ['algiers', 36.7, 3.1, 'hammadid', 'sunni', 'berber', 1, 1],
  ['bejaia', 36.75, 5.1, 'hammadid', 'sunni', 'berber', 2, 2],
  ['constantine', 36.4, 6.6, 'hammadid', 'sunni', 'berber', 1, 1],
  ['mahdia', 35.5, 11.0, 'zirid', 'sunni', 'arab', 2, 2],
  ['tripolitania', 32.9, 13.2, 'zirid', 'sunni', 'berber', 1, 1],
  ['barqa', 32.1, 20.1, 'fatimid', 'sunni', 'arab', 1, 1],
  // Egypt and the Levant
  ['alexandria', 31.2, 29.9, 'fatimid', 'sunni', 'egyptian', 4, 2, 'hub'],
  ['cairo', 30.0, 31.2, 'fatimid', 'sunni', 'egyptian', 5, 3, 'holy'],
  ['qus', 26.0, 32.7, 'fatimid', 'sunni', 'egyptian', 2, 1],
  ['ascalon', 31.7, 34.6, 'fatimid', 'sunni', 'arab', 2, 2],
  ['jerusalem', 31.8, 35.2, 'jerusalem', 'orthodox', 'arab', 3, 2, 'holy'],
  ['jaffa', 32.1, 34.8, 'jerusalem', 'sunni', 'arab', 1, 1],
  ['acre', 32.9, 35.1, 'fatimid', 'sunni', 'arab', 2, 2, 'hub'],
  ['tyre', 33.3, 35.2, 'fatimid', 'sunni', 'arab', 2, 3],
  ['tripoli', 34.4, 35.8, 'ammar', 'sunni', 'arab', 2, 3],
  ['damascus', 33.5, 36.3, 'damascus', 'sunni', 'arab', 3, 2],
  ['homs', 34.7, 36.7, 'homs', 'sunni', 'arab', 2, 1],
  ['aleppo', 36.2, 37.2, 'aleppo', 'sunni', 'arab', 3, 2, 'hub'],
  ['antioch', 36.2, 36.2, 'antioch', 'orthodox', 'greek', 3, 3],
  ['edessa', 37.2, 38.8, 'edessa', 'orthodox', 'armenian', 2, 2],
  // Mesopotamia, Persia, the Caucasus
  ['mosul', 36.3, 43.1, 'seljuk', 'sunni', 'arab', 3, 2],
  ['baghdad', 33.3, 44.4, 'seljuk', 'sunni', 'arab', 4, 2, 'hub', 'holy'],
  ['basra', 30.5, 47.8, 'seljuk', 'sunni', 'arab', 2, 1, 'hub'],
  ['isfahan', 32.7, 51.7, 'seljuk', 'sunni', 'persian', 4, 2],
  ['hamadan', 34.8, 48.5, 'seljuk', 'sunni', 'persian', 2, 1],
  ['rayy', 35.6, 51.4, 'seljuk', 'sunni', 'persian', 3, 1],
  ['tabriz', 38.1, 46.3, 'seljuk', 'sunni', 'persian', 2, 1],
  ['ani', 40.5, 43.6, 'seljuk', 'orthodox', 'armenian', 2, 2],
  ['tbilisi', 41.7, 44.8, 'seljuk', 'orthodox', 'georgian', 2, 2],
  ['kutaisi', 42.3, 42.7, 'georgia', 'orthodox', 'georgian', 2, 2],
  // Anatolia
  ['konya', 37.9, 32.5, 'rum', 'sunni', 'turkic', 2, 2],
  ['ancyra', 39.9, 32.9, 'rum', 'orthodox', 'greek', 2, 1],
  ['aksaray', 38.4, 34.0, 'rum', 'sunni', 'turkic', 2, 1],
  ['amorium', 39.0, 31.3, 'rum', 'orthodox', 'greek', 1, 1],
  ['caesarea', 38.7, 35.5, 'danishmend', 'sunni', 'turkic', 2, 1],
  ['sivas', 39.7, 37.0, 'danishmend', 'sunni', 'turkic', 2, 2],
  ['malatya', 38.4, 38.3, 'melitene', 'orthodox', 'armenian', 2, 2],
  ['cilicia', 37.0, 35.3, 'cilicia', 'orthodox', 'armenian', 2, 2],
  ['trebizond', 41.0, 39.7, 'byz', 'orthodox', 'greek', 2, 2],
  ['nicaea', 40.4, 29.7, 'byz', 'orthodox', 'greek', 3, 2],
  ['smyrna', 38.4, 27.1, 'byz', 'orthodox', 'greek', 2, 1],
  ['attaleia', 36.9, 30.7, 'byz', 'orthodox', 'greek', 2, 2],
  // The Balkans and the islands
  ['constantinople', 41.0, 29.0, 'byz', 'orthodox', 'greek', 6, 4, 'hub', 'holy'],
  ['thessalonica', 40.6, 22.9, 'byz', 'orthodox', 'greek', 3, 2],
  ['thebes', 38.3, 23.3, 'byz', 'orthodox', 'greek', 2, 1],
  ['dyrrachium', 41.3, 19.4, 'byz', 'orthodox', 'greek', 2, 3],
  ['crete', 35.3, 25.1, 'byz', 'orthodox', 'greek', 2, 1],
  ['cyprus', 35.1, 33.4, 'byz', 'orthodox', 'greek', 2, 1],
  ['sofia', 42.7, 23.3, 'byz', 'orthodox', 'south_slav', 2, 1],
  ['paristrion', 44.1, 27.3, 'byz', 'orthodox', 'south_slav', 1, 1],
  ['crimea', 44.6, 33.5, 'byz', 'orthodox', 'greek', 1, 1],
  ['raska', 43.1, 20.5, 'serbia', 'orthodox', 'south_slav', 1, 2],
  // Hungary and Croatia
  ['esztergom', 47.8, 18.7, 'hungary', 'latin', 'magyar', 3, 2],
  ['alfold', 47.0, 20.5, 'hungary', 'latin', 'magyar', 3, 1],
  ['transylvania', 46.8, 23.6, 'hungary', 'latin', 'magyar', 2, 1],
  ['slavonia', 45.8, 16.0, 'hungary', 'latin', 'south_slav', 1, 1],
  ['dalmatia', 43.5, 16.4, 'croatia', 'latin', 'south_slav', 2, 2],
  // Italy
  ['venice', 45.4, 12.3, 'venice', 'latin', 'italian', 4, 3, 'hub'],
  ['genoa', 44.4, 8.9, 'genoa', 'latin', 'italian', 3, 2, 'hub'],
  ['pisa', 43.7, 10.4, 'pisa', 'latin', 'italian', 3, 2],
  ['sardinia', 40.0, 9.0, 'sardinia', 'latin', 'italian', 1, 1],
  ['lombardy', 45.5, 9.2, 'hre', 'latin', 'italian', 3, 2],
  ['tuscany', 43.8, 11.3, 'tuscany', 'latin', 'italian', 3, 2],
  ['rome', 41.9, 12.5, 'papacy', 'latin', 'italian', 3, 2, 'holy'],
  ['naples', 40.9, 14.3, 'capua', 'latin', 'italian', 2, 2],
  ['apulia', 41.1, 16.9, 'apulia', 'latin', 'italian', 3, 2],
  ['calabria', 38.9, 16.6, 'sicily', 'orthodox', 'greek', 2, 1],
  ['palermo', 38.1, 13.4, 'sicily', 'sunni', 'arab', 4, 2, 'hub'],
  ['syracuse', 37.1, 15.3, 'sicily', 'orthodox', 'greek', 2, 2],
  // France
  ['paris', 48.9, 2.3, 'france', 'latin', 'frankish', 3, 2],
  ['orleans', 47.9, 1.9, 'france', 'latin', 'frankish', 2, 1],
  ['normandy', 49.4, 1.1, 'normandy', 'latin', 'frankish', 3, 2],
  ['brittany', 48.1, -1.7, 'brittany', 'latin', 'breton', 1, 1],
  ['flanders', 51.0, 3.2, 'flanders', 'latin', 'frankish', 3, 2, 'hub'],
  ['champagne', 48.3, 4.1, 'champagne', 'latin', 'frankish', 3, 1],
  ['burgundy', 47.3, 5.0, 'burgundy', 'latin', 'frankish', 2, 1],
  ['aquitaine', 45.5, 0.0, 'aquitaine', 'latin', 'occitan', 3, 2],
  ['toulouse', 43.6, 1.4, 'toulouse', 'latin', 'occitan', 3, 2],
  ['provence', 43.5, 5.4, 'provence', 'latin', 'occitan', 2, 1],
  // Britain
  ['london', 51.5, -0.1, 'england', 'latin', 'english', 3, 2],
  ['wessex', 51.1, -1.3, 'england', 'latin', 'english', 2, 2],
  ['york', 54.0, -1.1, 'england', 'latin', 'english', 2, 2],
  ['wales', 52.3, -3.7, 'wales', 'latin', 'celtic', 1, 1],
  ['scotland', 56.0, -3.5, 'scotland', 'latin', 'celtic', 1, 1],
  // The Empire, Bohemia, Poland
  ['lorraine', 50.8, 6.1, 'hre', 'latin', 'german', 2, 2],
  ['franconia', 50.0, 8.3, 'hre', 'latin', 'german', 3, 2],
  ['saxony', 52.3, 10.5, 'hre', 'latin', 'german', 2, 1],
  ['bavaria', 48.1, 11.6, 'hre', 'latin', 'german', 2, 1],
  ['swabia', 48.5, 9.0, 'hre', 'latin', 'german', 2, 1],
  ['austria', 48.2, 16.4, 'hre', 'latin', 'german', 1, 1],
  ['bohemia', 50.1, 14.4, 'bohemia', 'latin', 'west_slav', 2, 2],
  ['krakow', 50.1, 19.9, 'poland', 'latin', 'west_slav', 2, 1],
  ['greater_poland', 52.4, 16.9, 'poland', 'latin', 'west_slav', 2, 1],
  ['pomerania', 53.9, 14.5, 'pomerania', 'pagan', 'west_slav', 1, 1],
  // The Rus and the steppe
  ['kiev', 50.4, 30.5, 'kiev', 'orthodox', 'rus', 4, 2, 'hub'],
  ['volhynia', 50.8, 25.3, 'kiev', 'orthodox', 'rus', 2, 1],
  ['chernigov', 51.5, 31.3, 'chernigov', 'orthodox', 'rus', 2, 1],
  ['pereyaslavl', 50.1, 31.5, 'pereyaslavl', 'orthodox', 'rus', 2, 1],
  ['smolensk', 54.8, 32.0, 'pereyaslavl', 'orthodox', 'rus', 2, 1],
  ['suzdal', 56.4, 40.4, 'pereyaslavl', 'orthodox', 'rus', 2, 1],
  ['novgorod', 58.5, 31.3, 'pereyaslavl', 'orthodox', 'rus', 3, 1, 'hub'],
  ['polotsk', 55.5, 28.8, 'polotsk', 'orthodox', 'rus', 1, 1],
  ['galicia', 49.8, 24.0, 'galicia', 'orthodox', 'rus', 2, 1],
  ['cumania', 47.0, 35.0, 'cumans', 'pagan', 'cuman', 1, 0],
  // Scandinavia
  ['denmark', 55.6, 12.1, 'denmark', 'latin', 'norse', 2, 1],
  ['norway', 63.4, 10.4, 'norway', 'latin', 'norse', 1, 1],
  ['sweden', 59.9, 17.6, 'sweden', 'latin', 'norse', 1, 1],
  // The second map (2026-12-05, docs/FRAME-map2.md): the empty land given to the peoples who
  // held it, and the oversized provinces split. JUDGEMENT, from memory: docs/HISTORY.md §6.
  // Ireland and Scotland
  ['dublin', 53.35, -6.26, 'munster', 'latin', 'norse', 2, 1],
  ['munster', 52.66, -8.63, 'munster', 'latin', 'celtic', 1, 1],
  ['leinster', 52.59, -6.49, 'leinster', 'latin', 'celtic', 1, 0],
  ['connacht', 53.5, -8.85, 'connacht', 'latin', 'celtic', 1, 0],
  ['ailech', 55.0, -7.3, 'ailech', 'latin', 'celtic', 1, 0],
  ['moray', 57.48, -4.22, 'moray', 'latin', 'celtic', 1, 0],
  ['orkney', 59.0, -3.0, 'norway', 'latin', 'norse', 1, 0],
  // Scandinavia, Finland and the Baltic
  ['bergen', 60.4, 5.3, 'norway', 'latin', 'norse', 1, 1],
  ['viken', 59.9, 10.75, 'norway', 'latin', 'norse', 1, 1],
  ['halogaland', 65.5, 12.5, 'norway', 'latin', 'norse', 1, 0],
  ['gotaland', 58.4, 13.4, 'sweden', 'latin', 'norse', 1, 1],
  ['jutland', 56.2, 9.3, 'denmark', 'latin', 'norse', 2, 1],
  ['scania', 55.7, 13.2, 'denmark', 'latin', 'norse', 2, 1],
  ['finland', 60.45, 22.25, 'finns', 'pagan', 'finnic', 1, 0],
  ['karelia', 61.7, 30.7, 'karelians', 'pagan', 'finnic', 1, 0],
  ['estonia', 58.9, 25.0, 'ests', 'pagan', 'finnic', 1, 1],
  ['livonia', 57.0, 24.8, 'livs', 'pagan', 'finnic', 1, 0],
  ['courland', 56.9, 21.8, 'curonians', 'pagan', 'baltic', 1, 0],
  ['lithuania', 54.9, 24.0, 'lithuanians', 'pagan', 'baltic', 1, 0],
  ['prussia', 54.7, 20.5, 'prussians', 'pagan', 'baltic', 1, 0],
  // The Rus, the Volga and the steppe
  ['murom', 55.6, 42.0, 'murom', 'orthodox', 'rus', 1, 1],
  ['turov', 52.07, 27.74, 'kiev', 'orthodox', 'rus', 1, 1],
  ['pskov', 57.8, 28.3, 'pereyaslavl', 'orthodox', 'rus', 2, 2],
  ['volga_bulgaria', 54.98, 49.06, 'volga_bulgars', 'sunni', 'turkic', 3, 2],
  ['lukomorye', 46.6, 32.0, 'cumans', 'pagan', 'cuman', 1, 0],
  ['wallachia', 44.6, 26.0, 'cumans', 'pagan', 'cuman', 1, 0],
  ['don_steppe', 47.8, 40.0, 'don_cumans', 'pagan', 'cuman', 1, 0],
  ['mordvinia', 54.2, 45.2, 'mordvins', 'pagan', 'finnic', 1, 0],
  ['bashkiria', 54.0, 54.5, 'bashkirs', 'pagan', 'turkic', 1, 0],
  ['zavolochye', 61.5, 40.0, 'chud', 'pagan', 'finnic', 1, 0],
  ['perm', 60.5, 51.5, 'permians', 'pagan', 'finnic', 1, 0],
  ['sapmi', 65.5, 23.0, 'sami', 'pagan', 'finnic', 1, 0],
  ['norrland', 63.3, 17.5, 'sami', 'pagan', 'finnic', 1, 0],
  ['dvina', 63.8, 41.5, 'chud', 'pagan', 'finnic', 1, 0],
  ['pechora', 64.3, 52.5, 'permians', 'pagan', 'finnic', 1, 0],
  ['volga_steppe', 47.5, 45.5, 'don_cumans', 'pagan', 'cuman', 1, 0],
  // The Caucasus, Persia and Arabia
  ['alania', 43.3, 44.0, 'alans', 'orthodox', 'alan', 1, 1],
  ['derbent', 42.06, 48.3, 'derbent', 'sunni', 'arab', 2, 2],
  ['shirvan', 40.63, 48.64, 'shirvan', 'sunni', 'persian', 2, 1],
  ['ganja', 40.68, 46.36, 'seljuk', 'sunni', 'persian', 2, 1],
  ['ahlat', 38.75, 42.5, 'ahlat', 'orthodox', 'armenian', 2, 2],
  ['tabaristan', 36.5, 52.7, 'bavandids', 'shia', 'persian', 2, 1],
  ['fars', 29.6, 52.5, 'seljuk', 'sunni', 'persian', 3, 2],
  ['khuzestan', 31.3, 48.7, 'seljuk', 'sunni', 'persian', 2, 1],
  ['medina', 24.47, 39.61, 'hejaz', 'shia', 'arab', 1, 1],
  ['al_ahsa', 25.38, 49.59, 'uyunids', 'sunni', 'arab', 1, 1],
  // Anatolia and Syria
  ['erzurum', 39.9, 41.27, 'saltukids', 'orthodox', 'armenian', 1, 1],
  ['erzincan', 39.75, 39.49, 'mengujekids', 'orthodox', 'armenian', 1, 1],
  ['paphlagonia', 41.38, 33.78, 'danishmend', 'orthodox', 'greek', 1, 1],
  ['shaizar', 35.27, 36.57, 'munqidh', 'sunni', 'arab', 1, 2],
  // North Africa and Iberia
  ['tunis', 36.8, 10.2, 'khurasanids', 'sunni', 'arab', 2, 2],
  ['gabes', 33.9, 10.1, 'jami', 'sunni', 'arab', 1, 1],
  ['fezzan', 26.17, 14.5, 'zawila', 'sunni', 'berber', 1, 0],
  ['sus', 30.5, -8.9, 'almoravid', 'sunni', 'berber', 1, 0],
  ['sijilmasa', 31.3, -4.3, 'almoravid', 'sunni', 'berber', 2, 1],
  ['zab', 35.0, 5.6, 'hammadid', 'sunni', 'berber', 1, 1],
  ['compostela', 42.88, -8.54, 'castile', 'latin', 'iberian', 2, 1],
  ['lisbon', 38.72, -9.14, 'almoravid', 'sunni', 'andalusi', 2, 2],
  ['badajoz', 38.88, -6.97, 'almoravid', 'sunni', 'andalusi', 2, 1],
  ['murcia', 37.98, -1.13, 'almoravid', 'sunni', 'andalusi', 2, 1],
  ['mallorca', 39.57, 2.65, 'mallorca', 'sunni', 'andalusi', 2, 2],
  // France, Britain, the Empire and Italy
  ['anjou', 47.47, -0.55, 'anjou', 'latin', 'frankish', 2, 1],
  ['blois', 47.59, 1.33, 'blois', 'latin', 'frankish', 2, 1],
  ['poitou', 46.58, 0.34, 'aquitaine', 'latin', 'occitan', 2, 1],
  ['auvergne', 45.78, 3.08, 'auvergne', 'latin', 'occitan', 1, 1],
  ['mercia', 52.6, -1.9, 'england', 'latin', 'english', 2, 1],
  ['gwynedd', 53.2, -4.1, 'gwynedd', 'latin', 'celtic', 1, 1],
  ['holland', 52.1, 4.5, 'holland', 'latin', 'german', 1, 1],
  ['westphalia', 51.96, 7.63, 'hre', 'latin', 'german', 2, 1],
  ['thuringia', 50.98, 11.03, 'hre', 'latin', 'german', 2, 1],
  ['carinthia', 46.62, 14.3, 'hre', 'latin', 'german', 1, 1],
  ['savoy', 45.57, 5.92, 'savoy', 'latin', 'occitan', 1, 1],
  ['ancona', 43.62, 13.52, 'hre', 'latin', 'italian', 2, 1],
  ['corsica', 42.15, 9.0, 'pisa', 'latin', 'italian', 1, 0],
  // The Balkans
  ['duklja', 42.43, 19.26, 'duklja', 'latin', 'south_slav', 1, 1],
  ['adrianople', 41.68, 26.56, 'byz', 'orthodox', 'greek', 2, 2],
  ['peloponnese', 37.5, 22.4, 'byz', 'orthodox', 'greek', 2, 1],
];

// Sea lanes and long land roads the distance rule misses.
export const SEA = [
  ['tripolitania', 'barqa'], ['barqa', 'alexandria'], ['seville', 'marrakesh'], ['granada', 'fez'],
  ['norway', 'sweden'], ['denmark', 'sweden'], ['sweden', 'novgorod'], ['suzdal', 'smolensk'],
  ['rayy', 'tabriz'], ['isfahan', 'basra'], ['mahdia', 'palermo'], ['venice', 'dyrrachium'],
  ['venice', 'dalmatia'], ['crete', 'alexandria'], ['cyprus', 'acre'], ['london', 'flanders'],
  ['wessex', 'normandy'], ['genoa', 'barcelona'], ['denmark', 'pomerania'], ['crimea', 'trebizond'],
  ['crimea', 'constantinople'], ['qus', 'cairo'], ['palermo', 'calabria'],
  ['tlemcen', 'algiers'], ['constantine', 'mahdia'], ['baghdad', 'basra'], ['baghdad', 'hamadan'],
  ['sardinia', 'pisa'], ['sardinia', 'genoa'], ['cumania', 'pereyaslavl'], ['cumania', 'kiev'],
  ['constantinople', 'thessalonica'], ['constantinople', 'sofia'], ['scotland', 'york'],
  // The second map: the hajj roads, the caravan to Zawila, the Gulf coast, the Volga.
  ['medina', 'qus'], ['medina', 'damascus'], ['al_ahsa', 'basra'], ['fezzan', 'tripolitania'],
  ['volga_bulgaria', 'murom'], ['volga_steppe', 'volga_bulgaria'], ['volga_steppe', 'don_steppe'], ['volga_steppe', 'derbent'],
  ['orkney', 'bergen'],
  // The northern rivers and portages: Novgorod to the Dvina, the Kama to the Bulgars.
  ['zavolochye', 'novgorod'], ['zavolochye', 'suzdal'], ['perm', 'volga_bulgaria'], ['perm', 'pechora'], ['dvina', 'pechora'],
];

// Holy places: holding one of your own faith steadies the ruler (D.holyAuth a winter)
// and draws the armies of every faith that wants it.
export const HOLY = {
  jerusalem: ['latin', 'orthodox', 'sunni', 'shia'],
  rome: ['latin'],
  constantinople: ['orthodox'],
  baghdad: ['sunni'],
  cairo: ['shia'],
};

// Realms in 1100. faith/culture are the ruling house's. over = the realm it is bound to
// (a vassal or tributary). The six playable houses carry their ruler as remembered;
// every other ruler is drawn from the seed. [age, martial, stewardship, diplomacy],
// kids as [age, 'm'|'f'], kin = collateral heirs, auth = authority in 1100.
/** The custom of succession each realm holds in 1100 (docs/FRAME-envoys.md §4; sources in
 *  docs/HISTORY.md §8). part: partition among grown sons; sen: the eldest grown man of the house;
 *  des: the son the ruler names; eld: the eldest son. A realm not listed takes the rule below, by
 *  judgement: Turkic, Rus and pagan houses divide; other Muslim houses designate; the rest of
 *  Christendom goes to the eldest son. */
export const CUSTOMS = { castile: 'part', poland: 'part', norway: 'part', hungary: 'sen', bohemia: 'sen', byz: 'des', fatimid: 'des',
  almoravid: 'des', jerusalem: 'des', hre: 'des', france: 'eld', sicily: 'eld' };
export const customOf = (id, faith, culture) => CUSTOMS[id]
  || (faith === 'pagan' || culture === 'turkic' || culture === 'rus' || culture === 'cuman' ? 'part'
    : faith === 'sunni' || faith === 'shia' ? 'des' : 'eld');

/** How each house plays when a rival (the author, 2026-12-06: "every house has a range of 2-4
 *  playstyles, out of 6-8, that are historical or culturally twisted for them to choose, then
 *  they are randomly assigned"). [temperament, weight]; drawn at the start and again at every
 *  succession, tilted by the new ruler's abilities (realm.js drawTemper). JUDGEMENT, NOT
 *  SOURCED: a reading of each house's century, to be checked into docs/HISTORY.md before it
 *  is defended. A house not listed takes its culture's list below, then STYLE_DEFAULT. */
export const STYLES = {
  byz: [['strategic', 3], ['careful', 2], ['dynastic', 2], ['merchant', 1]],
  castile: [['wide', 3], ['strategic', 2], ['dynastic', 1]],
  sicily: [['strategic', 2], ['wide', 2], ['merchant', 1]],
  rum: [['wide', 3], ['strategic', 2], ['blob', 1]],
  jerusalem: [['wide', 2], ['strategic', 2], ['careful', 1]],
  hungary: [['wide', 2], ['dynastic', 2], ['strategic', 1]],
  almoravid: [['wide', 3], ['strategic', 2]],
  fatimid: [['merchant', 3], ['careful', 2], ['strategic', 1]],
  seljuk: [['wide', 3], ['strategic', 2], ['blob', 1]],
  danishmend: [['wide', 2], ['blob', 1]],
  venice: [['merchant', 4], ['careful', 1]],
  genoa: [['merchant', 4], ['careful', 1]],
  pisa: [['merchant', 3], ['careful', 1]],
  hre: [['dynastic', 3], ['wide', 1], ['strategic', 1]],
  papacy: [['careful', 3], ['tall', 1]],
  france: [['dynastic', 2], ['careful', 2], ['strategic', 1]],
  normandy: [['wide', 2], ['dynastic', 1]],
  england: [['wide', 2], ['strategic', 2], ['dynastic', 1]],
  flanders: [['merchant', 2], ['tall', 1]],
  champagne: [['merchant', 2], ['tall', 1]],
  kiev: [['dynastic', 2], ['wide', 1], ['merchant', 1]],
  georgia: [['wide', 2], ['strategic', 1], ['careful', 1]],
  poland: [['wide', 1], ['dynastic', 1], ['strategic', 1]],
};
export const STYLE_BY_CULTURE = {
  italian: [['merchant', 2], ['careful', 1]],
  turkic: [['wide', 2], ['strategic', 1], ['blob', 1]],
  cuman: [['wide', 2], ['blob', 1]],
  arab: [['careful', 1], ['merchant', 1], ['wide', 1]],
  berber: [['wide', 2], ['careful', 1]],
  andalusi: [['merchant', 1], ['careful', 1], ['tall', 1]],
  norse: [['wide', 2], ['dynastic', 1]],
  rus: [['dynastic', 1], ['wide', 1], ['careful', 1]],
  frankish: [['wide', 1], ['dynastic', 1], ['strategic', 1]],
  celtic: [['careful', 1], ['wide', 1]],
  finnic: [['careful', 2], ['wide', 1]],
  baltic: [['wide', 1], ['careful', 1]],
};
export const STYLE_DEFAULT = [['strategic', 1], ['dynastic', 1], ['careful', 1], ['wide', 1]];
export const stylesOf = (id, culture) => STYLES[id] || STYLE_BY_CULTURE[culture] || STYLE_DEFAULT;

export const REALMS = {
  byz: { faith: 'orthodox', culture: 'greek', capital: 'constantinople', auth: 60,
    ruler: [43, 7, 7, 8], spouse: 34, kids: [[17, 'f'], [15, 'f'], [13, 'm'], [9, 'm'], [7, 'm'], [4, 'f']], kin: 2 },
  castile: { faith: 'latin', culture: 'iberian', capital: 'toledo', auth: 62,
    ruler: [60, 7, 5, 6], spouse: 30, kids: [[20, 'f'], [7, 'm']], kin: 1 },
  sicily: { faith: 'latin', culture: 'frankish', capital: 'palermo', auth: 66,
    ruler: [69, 8, 7, 6], spouse: 25, kids: [[7, 'm'], [4, 'm']], kin: 2 },
  rum: { faith: 'sunni', culture: 'turkic', capital: 'konya', auth: 50,
    ruler: [21, 8, 5, 4], spouse: 18, kids: [[2, 'm']], kin: 1 },
  jerusalem: { faith: 'latin', culture: 'frankish', capital: 'jerusalem', auth: 45,
    ruler: [42, 8, 5, 5], spouse: 30, kids: [], kin: 1 },
  hungary: { faith: 'latin', culture: 'magyar', capital: 'esztergom', auth: 55,
    ruler: [30, 5, 7, 6], spouse: 22, kids: [], kin: 1 },

  aragon: { faith: 'latin', culture: 'iberian', capital: 'huesca' },
  hud: { faith: 'sunni', culture: 'andalusi', capital: 'zaragoza' },
  barcelona: { faith: 'latin', culture: 'occitan', capital: 'barcelona' },
  almoravid: { faith: 'sunni', culture: 'berber', capital: 'marrakesh', auth: 65 },
  hammadid: { faith: 'sunni', culture: 'berber', capital: 'bejaia' },
  valencia: { faith: 'latin', culture: 'iberian', capital: 'valencia' },
  homs: { faith: 'sunni', culture: 'turkic', capital: 'homs' },
  sardinia: { faith: 'latin', culture: 'italian', capital: 'sardinia' },
  capua: { faith: 'latin', culture: 'frankish', capital: 'naples' },
  provence: { faith: 'latin', culture: 'occitan', capital: 'provence' },
  zirid: { faith: 'sunni', culture: 'arab', capital: 'mahdia' },
  // Playable from 2026-12-08 (the author: "I want 2 more houses added to the main group").
  // al-Musta'li, b. Sept 1074 (25); the vizier al-Afdal ruled for him, and his abilities here are
  // that government's (JUDGEMENT). The son al-Amir, b. Dec 1096, caliph at five in 1101.
  fatimid: { faith: 'shia', culture: 'arab', capital: 'cairo', auth: 40,
    ruler: [25, 4, 6, 5], spouse: 22, kids: [[3, 'm']], kin: 1 },
  ammar: { faith: 'shia', culture: 'arab', capital: 'tripoli' },
  damascus: { faith: 'sunni', culture: 'turkic', capital: 'damascus' },
  aleppo: { faith: 'sunni', culture: 'turkic', capital: 'aleppo' },
  // Bohemond was taken by the Danishmend Gazi Gümüshtigin near Melitene in the summer of 1100 and
  // ransomed in May 1103 for 100,000 bezants (docs/HISTORY.md §12): he starts the era a prisoner.
  antioch: { faith: 'latin', culture: 'frankish', capital: 'antioch', held: 'danishmend' },
  edessa: { faith: 'latin', culture: 'frankish', capital: 'edessa' },
  seljuk: { faith: 'sunni', culture: 'turkic', capital: 'isfahan', auth: 35 },
  georgia: { faith: 'orthodox', culture: 'georgian', capital: 'kutaisi' },
  danishmend: { faith: 'sunni', culture: 'turkic', capital: 'sivas' },
  melitene: { faith: 'orthodox', culture: 'armenian', capital: 'malatya' },
  cilicia: { faith: 'orthodox', culture: 'armenian', capital: 'cilicia' },
  serbia: { faith: 'orthodox', culture: 'south_slav', capital: 'raska', over: 'byz' },
  croatia: { faith: 'latin', culture: 'south_slav', capital: 'dalmatia' },
  venice: { faith: 'latin', culture: 'italian', capital: 'venice' },
  genoa: { faith: 'latin', culture: 'italian', capital: 'genoa' },
  pisa: { faith: 'latin', culture: 'italian', capital: 'pisa' },
  hre: { faith: 'latin', culture: 'german', capital: 'franconia', auth: 35 },
  tuscany: { faith: 'latin', culture: 'italian', capital: 'tuscany', over: 'hre' },
  papacy: { faith: 'latin', culture: 'italian', capital: 'rome', pope: true },
  apulia: { faith: 'latin', culture: 'frankish', capital: 'apulia' },
  france: { faith: 'latin', culture: 'frankish', capital: 'paris', auth: 40 },
  normandy: { faith: 'latin', culture: 'frankish', capital: 'normandy', over: 'france' },
  brittany: { faith: 'latin', culture: 'breton', capital: 'brittany', over: 'france' },
  flanders: { faith: 'latin', culture: 'frankish', capital: 'flanders', over: 'france' },
  champagne: { faith: 'latin', culture: 'frankish', capital: 'champagne', over: 'france' },
  burgundy: { faith: 'latin', culture: 'frankish', capital: 'burgundy', over: 'france' },
  aquitaine: { faith: 'latin', culture: 'occitan', capital: 'aquitaine', over: 'france' },
  toulouse: { faith: 'latin', culture: 'occitan', capital: 'toulouse', over: 'france' },
  // Playable from 2026-12-08. Henry I, b. 1068/9, crowned 5 Aug 1100, married Matilda of
  // Scotland (b. c. 1080) on 11 Nov 1100; no children yet. His brother Robert holds Normandy.
  // Abilities JUDGEMENT ("the Lion of Justice": an administrator first).
  england: { faith: 'latin', culture: 'english', capital: 'london', auth: 55,
    ruler: [31, 6, 8, 7], spouse: 20, kids: [], kin: 1 },
  wales: { faith: 'latin', culture: 'celtic', capital: 'wales' },
  scotland: { faith: 'latin', culture: 'celtic', capital: 'scotland' },
  bohemia: { faith: 'latin', culture: 'west_slav', capital: 'bohemia', over: 'hre' },
  poland: { faith: 'latin', culture: 'west_slav', capital: 'greater_poland' },
  pomerania: { faith: 'pagan', culture: 'west_slav', capital: 'pomerania' },
  kiev: { faith: 'orthodox', culture: 'rus', capital: 'kiev' },
  chernigov: { faith: 'orthodox', culture: 'rus', capital: 'chernigov' },
  pereyaslavl: { faith: 'orthodox', culture: 'rus', capital: 'pereyaslavl' },
  polotsk: { faith: 'orthodox', culture: 'rus', capital: 'polotsk' },
  galicia: { faith: 'orthodox', culture: 'rus', capital: 'galicia' },
  cumans: { faith: 'pagan', culture: 'cuman', capital: 'cumania' },
  denmark: { faith: 'latin', culture: 'norse', capital: 'denmark' },
  norway: { faith: 'latin', culture: 'norse', capital: 'norway' },
  sweden: { faith: 'latin', culture: 'norse', capital: 'sweden' },
  // The second map (2026-12-05, docs/FRAME-map2.md). JUDGEMENT, from memory: docs/HISTORY.md §6.
  munster: { faith: 'latin', culture: 'celtic', capital: 'munster' },
  leinster: { faith: 'latin', culture: 'celtic', capital: 'leinster' },
  connacht: { faith: 'latin', culture: 'celtic', capital: 'connacht' },
  ailech: { faith: 'latin', culture: 'celtic', capital: 'ailech' },
  moray: { faith: 'latin', culture: 'celtic', capital: 'moray' },
  finns: { faith: 'pagan', culture: 'finnic', capital: 'finland' },
  karelians: { faith: 'pagan', culture: 'finnic', capital: 'karelia' },
  ests: { faith: 'pagan', culture: 'finnic', capital: 'estonia' },
  livs: { faith: 'pagan', culture: 'finnic', capital: 'livonia' },
  curonians: { faith: 'pagan', culture: 'baltic', capital: 'courland' },
  lithuanians: { faith: 'pagan', culture: 'baltic', capital: 'lithuania' },
  prussians: { faith: 'pagan', culture: 'baltic', capital: 'prussia' },
  murom: { faith: 'orthodox', culture: 'rus', capital: 'murom' },
  volga_bulgars: { faith: 'sunni', culture: 'turkic', capital: 'volga_bulgaria' },
  don_cumans: { faith: 'pagan', culture: 'cuman', capital: 'don_steppe' },
  alans: { faith: 'orthodox', culture: 'alan', capital: 'alania' },
  derbent: { faith: 'sunni', culture: 'arab', capital: 'derbent' },
  shirvan: { faith: 'sunni', culture: 'persian', capital: 'shirvan', over: 'seljuk' },
  ahlat: { faith: 'sunni', culture: 'turkic', capital: 'ahlat' },
  bavandids: { faith: 'shia', culture: 'persian', capital: 'tabaristan' },
  hejaz: { faith: 'shia', culture: 'arab', capital: 'medina' },
  uyunids: { faith: 'sunni', culture: 'arab', capital: 'al_ahsa' },
  saltukids: { faith: 'sunni', culture: 'turkic', capital: 'erzurum' },
  mengujekids: { faith: 'sunni', culture: 'turkic', capital: 'erzincan' },
  munqidh: { faith: 'sunni', culture: 'arab', capital: 'shaizar' },
  khurasanids: { faith: 'sunni', culture: 'arab', capital: 'tunis' },
  jami: { faith: 'sunni', culture: 'arab', capital: 'gabes' },
  zawila: { faith: 'sunni', culture: 'berber', capital: 'fezzan' },
  mallorca: { faith: 'sunni', culture: 'andalusi', capital: 'mallorca' },
  anjou: { faith: 'latin', culture: 'frankish', capital: 'anjou', over: 'france' },
  blois: { faith: 'latin', culture: 'frankish', capital: 'blois', over: 'france' },
  auvergne: { faith: 'latin', culture: 'occitan', capital: 'auvergne', over: 'france' },
  gwynedd: { faith: 'latin', culture: 'celtic', capital: 'gwynedd' },
  holland: { faith: 'latin', culture: 'german', capital: 'holland', over: 'hre' },
  savoy: { faith: 'latin', culture: 'occitan', capital: 'savoy', over: 'hre' },
  duklja: { faith: 'latin', culture: 'south_slav', capital: 'duklja' },
  mordvins: { faith: 'pagan', culture: 'finnic', capital: 'mordvinia' },
  bashkirs: { faith: 'pagan', culture: 'turkic', capital: 'bashkiria', over: 'volga_bulgars' },
  chud: { faith: 'pagan', culture: 'finnic', capital: 'zavolochye', over: 'pereyaslavl' },
  permians: { faith: 'pagan', culture: 'finnic', capital: 'perm' },
  sami: { faith: 'pagan', culture: 'finnic', capital: 'sapmi' },
};

export const PLAYABLE = ['byz', 'castile', 'sicily', 'rum', 'jerusalem', 'hungary', 'england', 'fatimid'];

// Faiths that marry each other's houses: the same in every era, now in faiths.js.
export { FAMILY } from './faiths.js';
