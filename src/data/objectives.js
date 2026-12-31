// Objectives for the playable houses of 1100 (docs/FRAME-objectives.md, approved 2026-11-29). The
// author: "they should be presented with a list of historically plausible objectives for their
// realm." Each house chooses three. JUDGEMENT: these are aims a ruler of 1100 plausibly held,
// written from memory of what each house went on to attempt. The `why` lines are shown to the
// player as "In history": every line with a
// date was checked on 2026-12-31 (docs/HISTORY.md §4); the few without one are judgement.
//
// Kinds (src/engine/objectives.js):
//   take   {pids, n}       hold at least n of these provinces at the end
//   keep   {pids}          hold all of these every half-year of the century
//   bind   {realms, n}     at least n of these realms bound to you at the end, or their capital yours
//   tie    {realms}        your house tied by marriage to one of these at the end
//   grow   {factor}        land held and bound at the end, at least factor x what you began with
//   wealth {plus}          the wealth of your provinces at the end, plus this over 1100's
//   posts  {n}             n trading posts abroad at the end
//   holy   {}              your house took part in a holy war that took its goal
//   patron {}              a patron of a military order at the end

export const HISTORIC = {
  byz: [
    { id: 'byz-antioch', kind: 'take', pids: ['antioch'], n: 1, text: 'Retake Antioch', why: 'Bohemond kept the city sworn to Alexios in 1097.' },
    { id: 'byz-coast', kind: 'keep', pids: ['nicaea', 'smyrna'], text: 'Hold Nicaea and the Aegean coast all century', why: 'Won back from the Turks in 1097.' },
    { id: 'byz-rum', kind: 'bind', realms: ['rum'], n: 1, text: 'Bring Rum to terms', why: 'The sultans at Konya were the empire\'s nearest enemy.' },
    { id: 'byz-plateau', kind: 'take', pids: ['amorium', 'ancyra', 'aksaray'], n: 2, text: 'Recover the Anatolian plateau', why: 'Lost after Manzikert, 1071.' },
    { id: 'byz-dyrr', kind: 'keep', pids: ['dyrrachium'], text: 'Hold Dyrrachium against the Normans', why: 'Besieged by Bohemond in 1107.' },
    { id: 'byz-cilicia', kind: 'take', pids: ['cilicia'], n: 1, text: 'Bring Cilicia back under the empire', why: 'Taken by John II in 1137.' },
    { id: 'byz-hungary', kind: 'tie', realms: ['hungary'], text: 'A marriage with the Árpáds', why: 'John II married Piroska of Hungary, c. 1105.' },
  ],
  sicily: [
    { id: 'sic-apulia', kind: 'bind', realms: ['apulia'], n: 1, text: 'Unite the Hauteville lands', why: 'Roger II took Apulia in 1127.' },
    { id: 'sic-crown', kind: 'bind', realms: ['apulia', 'capua'], n: 2, text: 'A crown: Apulia and Capua under Palermo', why: 'Roger II was crowned king in 1130.' },
    { id: 'sic-mahdia', kind: 'take', pids: ['mahdia'], n: 1, text: 'Take Mahdia', why: 'Taken in 1148.' },
    { id: 'sic-tripoli', kind: 'take', pids: ['tripolitania'], n: 1, text: 'Take Tripoli in Africa', why: 'Taken in 1146.' },
    { id: 'sic-calabria', kind: 'keep', pids: ['calabria', 'palermo', 'syracuse'], text: 'Lose nothing of Sicily and Calabria', why: 'The county Roger I left.' },
    { id: 'sic-trade', kind: 'posts', n: 2, text: 'Two trading posts across the sea', why: 'Palermo lived on the Mediterranean trade.' },
  ],
  castile: [
    { id: 'cas-toledo', kind: 'keep', pids: ['toledo'], text: 'Hold Toledo all century', why: 'Taken in 1085; the Almoravids besieged it in 1109, the year after Uclés.' },
    { id: 'cas-ebro', kind: 'take', pids: ['zaragoza', 'valencia'], n: 1, text: 'Take Zaragoza or Valencia', why: 'Valencia was lost to the Almoravids in 1102; Zaragoza fell to Aragon in 1118.' },
    { id: 'cas-aragon', kind: 'bind', realms: ['aragon'], n: 1, text: 'Bring Aragon under León', why: 'Alfonso VII was hailed emperor of Spain in 1135.' },
    { id: 'cas-south', kind: 'take', pids: ['cordoba', 'seville', 'granada'], n: 1, text: 'Carry the frontier to the Guadalquivir', why: 'Córdoba fell in 1236 and Seville in 1248.' },
    { id: 'cas-coimbra', kind: 'keep', pids: ['coimbra'], text: 'Keep Coimbra from breaking away', why: 'Portugal went its own way from 1139.' },
    { id: 'cas-holy', kind: 'holy', text: 'Win a holy war', why: 'The Lateran council of 1123 set the wars in Spain beside the crusade to the Holy Land.' },
  ],
  rum: [
    { id: 'rum-nicaea', kind: 'take', pids: ['nicaea'], n: 1, text: 'Retake Nicaea', why: 'The first Seljuk capital, lost in 1097.' },
    { id: 'rum-danish', kind: 'bind', realms: ['danishmend'], n: 1, text: 'Bring the Danishmends to heel', why: 'Their lands fell to Rum by 1178.' },
    { id: 'rum-konya', kind: 'keep', pids: ['konya'], text: 'Hold Konya all century', why: 'The new capital after 1097.' },
    { id: 'rum-malatya', kind: 'take', pids: ['malatya'], n: 1, text: 'Take Malatya', why: 'Taken in 1178.' },
    { id: 'rum-sea', kind: 'take', pids: ['attaleia', 'smyrna'], n: 1, text: 'Reach the sea', why: 'Antalya was taken in 1207.' },
    { id: 'rum-grow', kind: 'grow', factor: 2, text: 'Double the sultanate', why: 'Kilij Arslan II took in the Danishmend lands and beat the emperor at Myriokephalon in 1176.' },
  ],
  jerusalem: [
    { id: 'jer-port', kind: 'take', pids: ['acre', 'tyre'], n: 1, text: 'Take a port: Acre or Tyre', why: 'Acre fell in 1104, Tyre in 1124.' },
    { id: 'jer-ascalon', kind: 'take', pids: ['ascalon'], n: 1, text: 'Take Ascalon', why: 'The Fatimid fortress fell in 1153.' },
    { id: 'jer-keep', kind: 'keep', pids: ['jerusalem'], text: 'Hold Jerusalem all century', why: 'It was lost to Saladin in 1187.' },
    { id: 'jer-tripoli', kind: 'bind', realms: ['ammar'], n: 1, text: 'Bring Tripoli into the crusader states', why: 'The County of Tripoli was founded in 1109.' },
    { id: 'jer-damascus', kind: 'take', pids: ['damascus'], n: 1, text: 'Take Damascus', why: 'Besieged by the Second Crusade in 1148, and not taken.' },
    { id: 'jer-patron', kind: 'patron', text: 'Patron of a military order', why: 'The Templars were founded in Jerusalem, c. 1119.' },
  ],
  hungary: [
    { id: 'hun-dalmatia', kind: 'take', pids: ['dalmatia'], n: 1, text: 'Take Dalmatia', why: 'Coloman took Zadar, Split and Trogir in 1105.' },
    { id: 'hun-croatia', kind: 'bind', realms: ['croatia'], n: 1, text: 'The crown of Croatia', why: 'Coloman was crowned King of Croatia in 1102.' },
    { id: 'hun-transy', kind: 'keep', pids: ['transylvania'], text: 'Hold Transylvania all century', why: 'The eastern march against the steppe.' },
    { id: 'hun-serbia', kind: 'bind', realms: ['serbia'], n: 1, text: 'Bring Serbia into the Hungarian orbit', why: 'Contested with Byzantium through the century.' },
    { id: 'hun-galicia', kind: 'take', pids: ['galicia'], n: 1, text: 'Take Galicia', why: 'Béla III took Halych in 1188 and set his son Andrew over it.' },
    { id: 'hun-byz', kind: 'tie', realms: ['byz'], text: 'A marriage with the Komnenoi', why: 'Piroska married John II, c. 1105.' },
  ],
  england: [
    { id: 'eng-normandy', kind: 'take', pids: ['normandy'], n: 1, text: 'Take Normandy from your brother', why: 'Henry I beat Robert at Tinchebray in 1106 and held the duchy.' },
    { id: 'eng-keep', kind: 'keep', pids: ['london', 'york'], text: 'Hold London and York all century', why: 'The Scots marched on Yorkshire in 1138; London drove out Matilda in 1141.' },
    { id: 'eng-wales', kind: 'bind', realms: ['wales', 'gwynedd'], n: 1, text: 'Bring the Welsh princes to heel', why: 'Henry I led armies into Wales in 1114 and 1121.' },
    { id: 'eng-scots', kind: 'tie', realms: ['scotland'], text: 'A marriage with the Scottish kings', why: 'Henry I married Matilda, daughter of Malcolm III, in 1100.' },
    { id: 'eng-aquitaine', kind: 'bind', realms: ['aquitaine'], n: 1, text: 'The lands of Aquitaine', why: 'Henry II won them by marrying Eleanor in 1152.' },
    { id: 'eng-ireland', kind: 'take', pids: ['dublin', 'leinster'], n: 1, text: 'A foothold in Ireland', why: 'Strongbow landed in Leinster in 1170; Henry II followed in 1171.' },
  ],
  fatimid: [
    { id: 'fat-jerusalem', kind: 'take', pids: ['jerusalem'], n: 1, text: 'Retake Jerusalem', why: 'Lost to the crusaders in 1099; al-Afdal\'s armies tried and failed at Ramla in 1101, 1102 and 1105.' },
    { id: 'fat-ascalon', kind: 'keep', pids: ['ascalon'], text: 'Hold Ascalon all century', why: 'The last Fatimid fortress in Palestine; it fell in 1153.' },
    { id: 'fat-tyre', kind: 'take', pids: ['tyre', 'acre'], n: 2, text: 'Keep Tyre and Acre', why: 'Acre fell to the crusaders in 1104, Tyre in 1124.' },
    { id: 'fat-egypt', kind: 'keep', pids: ['cairo', 'alexandria'], text: 'Hold Cairo and Alexandria all century', why: 'Saladin ended the caliphate in 1171.' },
    { id: 'fat-zirids', kind: 'bind', realms: ['zirid'], n: 1, text: 'Bring the Zirids back to the caliph', why: 'They had renounced the Fatimids around 1048.' },
    { id: 'fat-trade', kind: 'posts', n: 3, text: 'Three trading posts abroad', why: 'Alexandria and the Red Sea ports carried the Indian trade.' },
  ],
};
