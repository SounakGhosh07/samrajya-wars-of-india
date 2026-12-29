/* Conquest starts, 321 BC to 510 AD. Years BC are negative.
   own = towns held (@name = a whole region, see S.REGIONS in sim/setup.js; -name takes a town away again). Towns nobody lists belong to independent chiefs.
   rels: [a, b, 'war'|'ally'|'nap'|number, base opinion]   vassals: [vassal, overlord, share of revenue]
   lead = the power this start is about. Borders this early are far less certain than later ones; each start follows the common textbook picture. */
(function () {
  'use strict';
  const S = window.SAM;
  const PYU = { n: 'Pyu Kingdoms', own: '@burma', cap: 'prome', pers: 'mercantile' }, pyu = () => Object.assign({}, PYU), LANKA = '@lanka';

  /* ================= The Mauryas ================= */
  S.addEra({
    id: 'b321', age: 'maurya', lead: 'maurya', year: -321, month: 10, name: 'Fall of the Nandas', blurb: 'Alexander is dead and his officers quarrel over the Punjab. In Magadha sits the richest and most hated king in India. A young man called Chandragupta has an army and a very clever adviser.',
    facs: {
      nanda: { own: '@bihar varanasi jaunpur @awadh kannauj kara kalpi rewa gwalior orchha kalinjar @malwa garha rajmahal', cap: 'patna', cic: 'dhananda', mil: 0.65, hold: 0.6 },
      maurya: { own: 'lahore kangra sirhind bathinda hansi delhi agra bharatpur badaun', cap: 'lahore', cic: 'chandragupta_m', mil: 2.7, gold: 620, note: 'The old stories say he struck at the heart of the kingdom first and failed, then began again from the frontier. The western districts of the Nandas are already his.' },
      yavana: { own: 'kabul ghazni kandahar peshawar bannu kalat', cap: 'peshawar', cic: 'peithon' },
      taxila: { own: 'attock', cap: 'attock', cic: 'ambhi', mil: 2 },
      paurava: { own: 'rohtas jammu multan uch', cap: 'rohtas', cic: 'porus', mil: 1.5 },
      sindh: { n: 'Chiefs of the Lower Indus', own: '@sindh', cap: 'bhakkar', note: 'Alexander beat them one by one. When his governor left, they took their towns back.' },
      gana: { n: 'Malavas and Western Republics', own: 'amber ajmer bikaner jodhpur jaisalmer', cap: 'amber' },
      bengal: { n: 'Gangaridai', own: 'calcutta midnapore satgaon nadia jessore bakla bishnupur', cap: 'calcutta', cic: 'bg_king', note: 'Greek writers put this people at the mouths of the Ganges and sometimes gave them and Magadha one king. How far they obeyed him nobody knows.' },
      kalinga: { own: '@odisha kalinga vizag', cap: 'cuttack', cic: 'kal_king', mil: 1.3 },
      satavahana: { n: 'Andhras', own: '@telangana @andhra chanda nanded', cap: 'kondavidu', pers: 'cautious', note: 'Megasthenes heard of thirty walled towns and a thousand elephants.' },
      chola: { own: '@cholanadu pondicherry kanchi', cap: 'trichy', pers: 'cautious' },
      pandya: { own: '@pandinadu', cap: 'madurai', pers: 'mercantile' },
      chera: { own: '@kerala coimbatore', cap: 'cochin' },
      lanka: { n: 'Tambapanni', own: LANKA, cap: 'polonnaruwa', cic: 'pandukabhaya' },
      kashmir: { own: 'srinagar', cap: 'srinagar', mil: 1.5 },
      kamata: { n: 'Pragjyotisha', own: '@kamarupa', cap: 'gauhati' }
    },
    rels: [['maurya', 'nanda', 'war', -45], ['maurya', 'yavana', -30], ['nanda', 'kalinga', -25], ['paurava', 'taxila', -40], ['paurava', 'maurya', 'ally', 30], ['sindh', 'yavana', -25], ['chola', 'pandya', -15], ['chera', 'pandya', -10]],
    vassals: [['taxila', 'yavana', 0.15], ['bengal', 'nanda', 0.1]]
  });

  S.addEra({
    id: 'b305', age: 'maurya', lead: 'maurya', year: -305, month: 11, name: 'Chandragupta and Seleucus', blurb: 'Seleucus rules everything from Syria to the Hindu Kush and wants Alexander’s India back. He finds one king there now instead of a dozen. Chandragupta is waiting on the Indus with nine thousand elephants, says a Greek who later counted them.',
    facs: {
      maurya: { own: '@bihar @varendra murshidabad varanasi jaunpur @awadh kara kannauj kalpi rewa kalinjar orchha gwalior badaun delhi agra bharatpur hansi bathinda sirhind kangra jammu lahore rohtas attock multan uch @sindh @malwa @gujarat chittor udaipur abu ajmer amber ranthambore kota garha burhanpur', cap: 'patna', cic: 'chandragupta_m', mil: 0.7 },
      yavana: { n: 'Empire of Seleucus', own: 'kabul ghazni kandahar kalat peshawar bannu', cap: 'kandahar', cic: 'seleucus', mil: 2.2, gold: 640, sub: 22 },
      gana: { n: 'Desert Republics', own: 'jodhpur bikaner jaisalmer', cap: 'jodhpur' },
      vidarbha: { n: 'Rathikas and Bhojas', own: 'devagiri ahmadnagar pune salher solapur ellichpur nagpur vasai bombay janjira', cap: 'ellichpur' },
      bengal: { n: 'Gangaridai', own: 'calcutta midnapore satgaon nadia jessore bakla', cap: 'calcutta', cic: 'bg_king', note: 'The envoy Megasthenes gives them sixty thousand foot, a thousand horse and seven hundred elephants of their own.' },
      kalinga: { own: '@odisha kalinga vizag', cap: 'cuttack', cic: 'kal_king', mil: 1.4 },
      satavahana: { n: 'Andhras', own: '@telangana @andhra chanda nanded bidar', cap: 'kondavidu', pers: 'cautious' },
      chola: { own: '@cholanadu pondicherry kanchi', cap: 'trichy', pers: 'cautious' },
      pandya: { own: '@pandinadu', cap: 'madurai', pers: 'mercantile' },
      chera: { own: '@kerala coimbatore', cap: 'cochin' },
      satyaputra: { own: 'salem', cap: 'salem', mil: 2 },
      lanka: { n: 'Tambapanni', own: LANKA, cap: 'polonnaruwa', cic: 'mutasiva' },
      kashmir: { own: 'srinagar', cap: 'srinagar', mil: 1.5 },
      kamata: { n: 'Pragjyotisha', own: '@kamarupa', cap: 'gauhati' }
    },
    rels: [['maurya', 'yavana', 'war', -40], ['maurya', 'kalinga', -20], ['maurya', 'vidarbha', -10], ['chola', 'pandya', -15], ['chera', 'pandya', -10]],
    vassals: [['bengal', 'maurya', 0.12]]
  });

  S.addEra({
    id: 'b262', age: 'maurya', lead: 'maurya', year: -262, month: 10, name: 'Ashoka and Kalinga', blurb: 'One family rules from Kandahar to the edge of the Tamil country, through princes sent out to four provincial capitals. Only Kalinga on the eastern sea refuses. Ashoka has been crowned eight years, and he is not yet the man of the pillars.',
    facs: {
      maurya: { own: '@bihar varanasi jaunpur @awadh kara kannauj kalpi rewa kalinjar orchha gwalior badaun delhi agra bharatpur hansi ajmer amber ranthambore garha @varendra @radha @vanga midnapore sonargaon kathmandu gorkha almora garhwal', cap: 'patna', cic: 'ashoka', mil: 0.9 },
      taxila: { n: 'Viceroy at Taxila', own: 'attock peshawar bannu rohtas lahore multan uch sirhind bathinda kangra jammu srinagar @sindh', cap: 'attock', cic: 'kunala', mil: 0.8 },
      avanti: { n: 'Viceroy at Ujjain', own: '@malwa @gujarat chittor udaipur kota abu burhanpur', cap: 'ujjain', cic: 'tushaspha', gens: 'tushaspha', mil: 0.8 },
      suvarna: { n: 'Viceroy at Suvarnagiri', own: 'raichur kurnool vijayanagara chitradurga bangalore gulbarga solapur bijapur belgaum penukonda udayagiri', cap: 'raichur', mil: 0.8 },
      vidarbha: { n: 'Rathikas and Bhojas', own: 'ellichpur nagpur devagiri ahmadnagar pune salher vasai bombay janjira', cap: 'ellichpur' },
      satavahana: { n: 'Andhras', own: '@telangana @andhra chanda nanded bidar', cap: 'kondavidu', pers: 'cautious' },
      yavana: { n: 'Yonas and Kambojas', own: 'kabul ghazni kandahar kalat', cap: 'kandahar', note: 'Ashoka had his orders carved for them in Greek and Aramaic.' },
      gana: { n: 'Desert Republics', own: 'jodhpur bikaner jaisalmer', cap: 'jodhpur' },
      kalinga: { own: '@odisha kalinga sambalpur vizag', cap: 'cuttack', cic: 'kal_king', mil: 2.4, gold: 620, note: 'Ashoka himself counted a hundred thousand killed here and many times that number dead of what followed. It is the reason he stopped.' },
      chola: { own: '@cholanadu jinji kanchi pondicherry madras', cap: 'trichy' },
      pandya: { own: '@pandinadu', cap: 'madurai', pers: 'mercantile' },
      chera: { own: '@kerala coimbatore', cap: 'cochin' },
      satyaputra: { own: 'salem', cap: 'salem', mil: 2 },
      lanka: { n: 'Tambapanni', own: LANKA, cap: 'polonnaruwa', cic: 'mutasiva' },
      kamata: { n: 'Pragjyotisha', own: '@kamarupa', cap: 'gauhati' }
    },
    rels: [['maurya', 'kalinga', 'war', -60], ['maurya', 'lanka', 20], ['maurya', 'chola', 5], ['chola', 'pandya', -15], ['chera', 'pandya', -10], ['chera', 'satyaputra', -10]],
    vassals: [['taxila', 'maurya', 0.3], ['avanti', 'maurya', 0.3], ['suvarna', 'maurya', 0.3], ['vidarbha', 'maurya', 0.15], ['satavahana', 'maurya', 0.15], ['yavana', 'maurya', 0.15]]
  });

  S.addEra({
    id: 'b185', age: 'maurya', lead: 'shunga', year: -185, month: 3, name: 'Death of the Last Maurya', blurb: 'The last Maurya king was reviewing his troops when his own general cut him down in front of them. Pushyamitra now holds Pataliputra. The provinces have gone, and Demetrius of Bactria is already through the passes.',
    facs: {
      shunga: { own: '@bihar varanasi jaunpur @awadh kara kannauj badaun kalpi gwalior kalinjar rewa orchha chanderi raisen ujjain @varendra murshidabad agra', cap: 'patna', cic: 'pushyamitra', mil: 1.05 },
      yavana: { n: 'Greeks of Bactria', own: 'kabul ghazni kandahar peshawar attock bannu', cap: 'kabul', cic: 'demetrius', mil: 2.2, gold: 520, sub: 12 },
      vidarbha: { own: 'ellichpur nagpur chanda', cap: 'ellichpur', cic: 'yajnasena', mil: 1.4 },
      gana: { n: 'Yaudheyas and Arjunayanas', own: 'hansi bathinda delhi bharatpur amber ajmer ranthambore jodhpur bikaner', cap: 'hansi' },
      kuninda: { own: 'garhwal almora sirhind kangra', cap: 'garhwal' },
      satavahana: { n: 'Andhras of the Deccan', own: 'devagiri ahmadnagar pune salher solapur nanded bidar @telangana', cap: 'devagiri', note: 'The Satavahana house rises from here. Books disagree by more than a century about when its first king, Simuka, lived.' },
      kalinga: { n: 'Chedis of Kalinga', own: '@odisha kalinga sambalpur vizag', cap: 'cuttack' },
      vengi: { n: 'Kings of Bhattiprolu', own: '@andhra', cap: 'kondavidu', cic: 'kubiraka' },
      chola: { own: '@cholanadu @tondai polonnaruwa trinco jaffna', cap: 'trichy', cic: 'elara', note: 'Elara, a Chola, has ruled Anuradhapura for twenty years with a bell at his door for anyone who wanted justice.' },
      lanka: { n: 'Rohana', own: 'galle kandy colombo', cap: 'galle', cic: 'kavantissa', mil: 1.4 },
      pandya: { own: '@pandinadu', cap: 'madurai', pers: 'mercantile' },
      chera: { own: '@kerala coimbatore', cap: 'cochin' },
      satyaputra: { own: 'salem', cap: 'salem', mil: 2 },
      kashmir: { own: 'srinagar', cap: 'srinagar', mil: 1.5 },
      kamata: { n: 'Pragjyotisha', own: '@kamarupa', cap: 'gauhati' }
    },
    rels: [['shunga', 'yavana', 'war', -40], ['shunga', 'vidarbha', 'war', -30], ['shunga', 'kalinga', -15], ['chola', 'lanka', -30], ['chola', 'pandya', -15], ['yavana', 'gana', -20]]
  });

  /* ================= Greeks, Sakas and Kushans ================= */
  S.addEra({
    id: 'b150', age: 'kushan', lead: 'yavana', year: -150, month: 11, name: 'Menander at Sagala', blurb: 'A Greek king sits at Sagala in the Punjab, strikes coins in two languages and argues philosophy with monks. Old Pushyamitra has sacrificed two horses to prove that Magadha is still an empire. In Lanka, Dutugamunu has just united his island.',
    facs: {
      yavana: { n: 'Kingdom of Menander', own: 'lahore rohtas attock peshawar bannu kabul ghazni kandahar multan uch sirhind jammu agra @sindh junagadh', cap: 'lahore', cic: 'menander', mil: 1.05 },
      shunga: { own: '@bihar varanasi jaunpur @awadh kara kannauj badaun kalpi gwalior kalinjar rewa orchha chanderi raisen ujjain @varendra murshidabad', cap: 'patna', cic: 'pushyamitra' },
      vidarbha: { own: 'ellichpur nagpur chanda', cap: 'ellichpur', cic: 'madhavasena' },
      gana: { n: 'Yaudheyas and Arjunayanas', own: 'hansi bathinda delhi bharatpur amber ajmer ranthambore jodhpur bikaner', cap: 'hansi' },
      kuninda: { own: 'garhwal almora kangra', cap: 'garhwal' },
      satavahana: { n: 'Satavahanas and Maharathis', own: 'devagiri ahmadnagar pune salher solapur nanded bidar @telangana', cap: 'devagiri' },
      kalinga: { n: 'Chedis of Kalinga', own: '@odisha kalinga sambalpur vizag', cap: 'cuttack' },
      vengi: { n: 'Kings of the Lower Krishna', own: '@andhra', cap: 'kondavidu' },
      chola: { own: '@cholanadu @tondai', cap: 'trichy' },
      pandya: { own: '@pandinadu', cap: 'madurai', pers: 'mercantile' },
      chera: { own: '@kerala coimbatore', cap: 'cochin' },
      satyaputra: { own: 'salem', cap: 'salem', mil: 2 },
      lanka: { n: 'Anuradhapura', own: LANKA, cap: 'polonnaruwa', cic: 'dutugamunu', mil: 1.2 },
      kashmir: { own: 'srinagar', cap: 'srinagar', mil: 1.5 },
      kamata: { n: 'Pragjyotisha', own: '@kamarupa', cap: 'gauhati' }
    },
    rels: [['yavana', 'shunga', 'war', -35], ['yavana', 'gana', -20], ['shunga', 'satavahana', -15], ['shunga', 'kalinga', -15], ['chola', 'lanka', -30], ['chola', 'pandya', -15]],
    vassals: [['vidarbha', 'shunga', 0.2]]
  });

  S.addEra({
    id: 'b45', age: 'kushan', lead: 'azes', year: -45, month: 10, name: 'Azes and Kharavela', blurb: 'Horsemen from the steppe have ended Greek rule almost everywhere in the north-west. Azes the Saka is king of kings at Taxila. In the east Kharavela of Kalinga has humbled Magadha, and in the Deccan the Satavahanas are becoming a great power.',
    facs: {
      azes: { own: 'attock peshawar rohtas bannu jammu multan uch @sindh', cap: 'attock', cic: 'azes1', mil: 1.3 },
      saka: { n: 'Sakas of Arachosia', own: 'kandahar ghazni kalat', cap: 'kandahar', cic: 'spalirises', mil: 1.2 },
      yavana: { n: 'Last Greeks of the Punjab', own: 'lahore sirhind', cap: 'lahore', cic: 'zoilos2', mil: 1.5, pers: 'cautious' },
      kushan: { n: 'Yuezhi of Kabul', own: 'kabul', cap: 'kabul', mil: 1.8, note: 'Five clans from beyond the Oxus. One of them, the Kushans, will one day rule the rest.' },
      mathura: { own: 'agra bharatpur', cap: 'agra', cic: 'hagamasha', mil: 1.4 },
      mitra: { own: 'badaun kannauj @awadh kara varanasi jaunpur kalpi rewa', cap: 'kara' },
      shunga: { n: 'Kings of Magadha', own: '@bihar', cap: 'patna', cic: 'bahasatimita' },
      gana: { n: 'Yaudheyas, Malavas and Arjunayanas', own: 'hansi bathinda delhi amber ajmer ranthambore jodhpur bikaner chittor kota', cap: 'hansi' },
      kuninda: { own: 'garhwal almora kangra', cap: 'garhwal', cic: 'amoghabhuti', mil: 1.3 },
      avanti: { own: '@malwa', cap: 'ujjain', note: 'Legend puts King Vikramaditya here, driving out the Sakas in 57 BC. The era that carries his name is real. Whether the king was is another matter.' },
      satavahana: { own: '@desh @konkan ellichpur bidar golconda kolhapur bijapur gulbarga', cap: 'devagiri', cic: 'satakarni1' },
      kalinga: { n: 'Kharavela’s Kalinga', own: '@odisha kalinga sambalpur vizag', cap: 'cuttack', cic: 'kharavela', mil: 2.2, gold: 560, pers: 'expansionist' },
      vengi: { n: 'Sada Kings of the Krishna', own: '@andhra', cap: 'kondavidu' },
      chola: { own: '@cholanadu @tondai', cap: 'trichy' },
      pandya: { own: '@pandinadu', cap: 'madurai', pers: 'mercantile' },
      chera: { own: '@kerala coimbatore', cap: 'cochin' },
      satyaputra: { own: 'salem', cap: 'salem', mil: 2 },
      lanka: { n: 'Anuradhapura', own: LANKA, cap: 'polonnaruwa', cic: 'anula', mil: 0.8 },
      kashmir: { own: 'srinagar', cap: 'srinagar', mil: 1.5 },
      kamata: { n: 'Pragjyotisha', own: '@kamarupa', cap: 'gauhati' },
      burma: pyu()
    },
    rels: [['azes', 'yavana', 'war', -30], ['azes', 'saka', 'ally', 30], ['azes', 'kushan', -20], ['saka', 'kushan', -15], ['kalinga', 'shunga', 'war', -35], ['kalinga', 'satavahana', -20], ['kalinga', 'pandya', -10], ['mathura', 'mitra', -20], ['mathura', 'gana', -20], ['chola', 'pandya', -15], ['chola', 'lanka', -15]]
  });

  S.addEra({
    id: 'e130', age: 'kushan', lead: 'satavahana', year: 130, month: 1, name: 'Kanishka and the Satavahanas', blurb: 'Silk, pepper and Roman gold flow through India and everyone wants a share. Kanishka rules from Bactria to Varanasi, the Sakas hold Ujjain, the Satavahanas the Deccan. Karikala is rising in the south.',
    facs: {
      kushan: { own: 'kabul ghazni kandahar peshawar bannu attock rohtas lahore multan uch srinagar jammu kangra sirhind delhi agra badaun kannauj kara varanasi ayodhya lucknow', cap: 'peshawar', cic: 'kanishka', mil: 0.85 },
      saka: { own: 'ujjain mandu raisen @gujarat abu chittor udaipur thatta sehwan', cap: 'ujjain', cic: 'chashtana' },
      satavahana: { own: '@desh @konkan kolhapur bijapur ellichpur gulbarga bidar @telangana raichur @andhra kurnool ikkeri belgaum', cap: 'devagiri', cic: 'pulumavi', mil: 0.9 },
      gana: { n: 'Yaudheyas and Malavas', own: 'hansi bathinda bikaner amber ajmer ranthambore jodhpur bharatpur', cap: 'hansi' },
      kuninda: { own: 'garhwal almora', cap: 'garhwal' },
      murunda: { own: '@bihar gorakhpur jaunpur', cap: 'patna' },
      naga: { own: 'gwalior orchha kalpi chanderi kalinjar', cap: 'gwalior' },
      bengal: { n: 'Gangaridai', own: 'calcutta satgaon nadia jessore bakla midnapore', cap: 'calcutta', cic: 'bg_gange', note: 'The port of Gange sent out muslin, pearls and oils, says a Greek sailor’s handbook.' },
      kalinga: { own: '@odisha kalinga vizag', cap: 'cuttack' },
      chola: { own: '@cholanadu @tondai', cap: 'trichy', cic: 'karikala', mil: 1.3 },
      pandya: { own: '@pandinadu', cap: 'madurai', cic: 'nedunjeliyan', mil: 1.3 },
      chera: { own: '@kerala coimbatore', cap: 'cochin', cic: 'nedunjeralathan' },
      satyaputra: { own: 'salem', cap: 'salem', mil: 2, note: 'The chiefs of Tagadur, called Adiyaman in Tamil poems.' },
      lanka: { n: 'Anuradhapura', own: LANKA, cap: 'polonnaruwa', cic: 'gajabahu' },
      kamata: { n: 'Pragjyotisha', own: '@kamarupa', cap: 'gauhati' },
      burma: pyu()
    },
    rels: [['saka', 'satavahana', 'war', -40], ['saka', 'kushan', 15], ['kushan', 'gana', -25], ['saka', 'gana', -25], ['chola', 'chera', -30], ['chola', 'pandya', -30], ['chera', 'pandya', -10], ['chola', 'lanka', -20], ['satyaputra', 'chera', -20], ['kushan', 'murunda', -15]]
  });

  S.addEra({
    id: 'e250', age: 'kushan', lead: 'kushan', year: 250, month: 1, name: 'After the Empires', blurb: 'The Kushans have lost Bactria to Persia and the Ganges to their own subjects. The Satavahanas are gone. A dozen new houses share the ruins, and one of them is a small family on the river called Gupta.',
    facs: {
      kushan: { n: 'Last of the Great Kushans', own: 'attock rohtas lahore multan uch jammu srinagar sirhind kangra', cap: 'attock', cic: 'vasishka' },
      sasan: { own: 'kabul ghazni kandahar peshawar bannu kalat', cap: 'kabul', cic: 'peroz1', mil: 1.7, gold: 520, sub: 10 },
      gana: { n: 'Yaudheyas', own: 'hansi bathinda delhi bikaner', cap: 'hansi', mil: 1.3 },
      malava: { n: 'Malavas', own: 'amber ajmer ranthambore kota chittor jodhpur', cap: 'ranthambore', pers: 'honourable' },
      kuninda: { own: 'garhwal almora', cap: 'garhwal' },
      naga: { own: 'agra bharatpur gwalior kannauj badaun kalpi orchha chanderi', cap: 'gwalior', cic: 'virasena_n', pers: 'expansionist' },
      mitra: { n: 'Kings of Ayodhya', own: '@awadh', cap: 'ayodhya' },
      magha: { own: 'kara rewa kalinjar', cap: 'kara', mil: 1.2 },
      gupta: { n: 'House of Gupta', own: 'varanasi jaunpur', cap: 'varanasi', cic: 'shrigupta', mil: 1.6 },
      murunda: { own: 'patna munger rohtasgarh', cap: 'patna' },
      licchavi: { n: 'Licchavis of Vaishali', own: 'tirhut kathmandu gorkha', cap: 'tirhut' },
      saka: { own: 'ujjain mandu raisen @gujarat abu udaipur @sindh', cap: 'ujjain', cic: 'vijayasena_k', mil: 0.9 },
      abhira: { own: 'salher ahmadnagar pune burhanpur vasai bombay janjira', cap: 'salher', cic: 'ishvarasena', mil: 1.2 },
      vakataka: { own: 'ellichpur nagpur garha', cap: 'ellichpur', cic: 'vindhyashakti', mil: 1.5, pers: 'expansionist' },
      ikshvaku: { own: '@andhra @telangana kurnool', cap: 'kondavidu', cic: 'virapurusha' },
      chutu: { own: 'ikkeri belgaum goa mangalore chitradurga vijayanagara halebidu kolhapur', cap: 'ikkeri' },
      kalinga: { own: '@odisha kalinga vizag', cap: 'cuttack' },
      pallava: { n: 'First Pallavas', own: 'kanchi madras udayagiri chandragiri', cap: 'kanchi' },
      chola: { own: '@cholanadu jinji pondicherry', cap: 'trichy' },
      pandya: { own: '@pandinadu', cap: 'madurai' },
      chera: { own: '@kerala coimbatore', cap: 'cochin' },
      satyaputra: { own: 'salem', cap: 'salem', mil: 2 },
      lanka: { n: 'Anuradhapura', own: LANKA, cap: 'polonnaruwa', cic: 'gothabhaya' },
      kamata: { n: 'Pragjyotisha', own: '@kamarupa', cap: 'gauhati' },
      arakan: { n: 'Dhanyawadi', own: 'mrauku', cap: 'mrauku', mil: 1.4 },
      burma: pyu()
    },
    rels: [['sasan', 'kushan', 'war', -35], ['gana', 'kushan', -30], ['naga', 'magha', -15], ['malava', 'saka', -30], ['abhira', 'saka', -20], ['saka', 'ikshvaku', 25], ['ikshvaku', 'pallava', -25], ['ikshvaku', 'chutu', 15], ['gupta', 'murunda', -10], ['gupta', 'licchavi', 15], ['vakataka', 'saka', -15], ['chola', 'pandya', -20]]
  });

  /* ================= The Guptas ================= */
  S.addEra({
    id: 'e350', age: 'gupta', lead: 'gupta', year: 350, month: 1, name: 'Samudragupta’s Great March', blurb: 'North India is split between a dozen kings, and Samudragupta of Pataliputra has a list with all their names on it. The Nagas, the republics, the Sakas and the kings of the south stand in his way.',
    facs: {
      gupta: { own: '@bihar varanasi jaunpur kara @awadh', cap: 'patna', cic: 'samudragupta', mil: 1.35, gold: 450 },
      naga: { own: 'gwalior agra badaun kannauj kalpi orchha kalinjar chanderi', cap: 'gwalior', cic: 'ganapatinaga' },
      gana: { n: 'Yaudheyas and Malavas', own: 'hansi bathinda delhi sirhind bikaner amber ajmer ranthambore jodhpur bharatpur', cap: 'hansi' },
      kushan: { n: 'Kidarite Kushans', own: 'kabul peshawar bannu attock rohtas lahore ghazni kandahar multan uch', cap: 'peshawar', cic: 'kidara' },
      saka: { own: 'ujjain mandu patan ahmedabad cambay @saurashtra abu chittor udaipur thatta sehwan', cap: 'ujjain', cic: 'rudrasena3' },
      abhira: { own: 'surat salher vasai bombay', cap: 'salher' },
      vakataka: { own: 'nagpur ellichpur garha chanda burhanpur raisen', cap: 'nagpur', cic: 'prithivishena' },
      vatsa: { own: 'nanded devagiri ahmadnagar bidar', cap: 'nanded', cic: 'sarvasena' },
      kosala: { own: 'ratanpur sambalpur bastar', cap: 'ratanpur', cic: 'mahendra_k' },
      bengal: { n: 'Pushkarana', own: 'bishnupur midnapore murshidabad nadia satgaon', cap: 'bishnupur', cic: 'chandravarman', mil: 1.2 },
      samatata: { own: '@vanga sonargaon bhulua', cap: 'sonargaon' },
      davaka: { own: 'nagaon maibang', cap: 'nagaon' },
      kuninda: { n: 'Kartripura', own: 'almora garhwal', cap: 'almora' },
      kalinga: { n: 'Kings of Kalinga', own: '@odisha kalinga vizag rajahmundry', cap: 'rajahmundry', cic: 'mahendra_p' },
      vengi: { n: 'Shalankayanas of Vengi', own: 'masulipatnam kondavidu @telangana', cap: 'masulipatnam', cic: 'hastivarman' },
      pallava: { own: '@tondai chandragiri udayagiri', cap: 'kanchi', cic: 'vishnugopa' },
      kadamba: { n: 'Kadambas of Vanavasi', own: 'ikkeri goa belgaum mangalore chitradurga halebidu', cap: 'ikkeri', cic: 'mayurasharma', pers: 'expansionist' },
      wganga: { own: 'mysore bangalore penukonda', cap: 'bangalore', cic: 'konganivarman' },
      kalabhra: { own: '@pandinadu @cholanadu', cap: 'madurai' },
      chera: { own: '@kerala coimbatore', cap: 'cochin' },
      lanka: { n: 'Anuradhapura', own: LANKA, cap: 'polonnaruwa', cic: 'meghavarna' },
      licchavi: { own: 'kathmandu gorkha', cap: 'kathmandu', mil: 1.3 },
      kamata: { own: 'kamata gauhati', cap: 'gauhati', cic: 'pushyavarman', mil: 1.3 },
      kashmir: { own: 'srinagar', cap: 'srinagar', mil: 1.5 },
      arakan: { n: 'Dhanyawadi', own: 'mrauku', cap: 'mrauku', mil: 1.4 },
      burma: pyu()
    },
    rels: [['gupta', 'naga', 'war', -35], ['gupta', 'bengal', -25], ['gupta', 'samatata', -10], ['gupta', 'licchavi', 35], ['gupta', 'lanka', 15], ['gupta', 'gana', -15], ['gupta', 'kosala', -20], ['saka', 'vakataka', -20], ['saka', 'gana', -20], ['pallava', 'kadamba', 'war', -30], ['pallava', 'wganga', 20], ['pallava', 'vengi', 10], ['vakataka', 'naga', 20], ['vakataka', 'vatsa', 20], ['bengal', 'naga', 12], ['kamata', 'davaka', -10]]
  });

  S.addEra({
    id: 'e395', age: 'gupta', lead: 'gupta', year: 395, month: 11, name: 'Chandragupta and the Sakas', blurb: 'Chandragupta II has married his daughter into the Deccan and marched west. The last of the Western Satraps, whose fathers have held Ujjain for three hundred years, is alone. In the east the chiefs of Vanga have banded together against the emperor.',
    facs: {
      gupta: { own: '@bihar varanasi jaunpur @awadh kara kannauj badaun delhi agra bharatpur gwalior kalpi orchha kalinjar rewa raisen chanderi @varendra @radha midnapore', cap: 'patna', cic: 'chandragupta2', mil: 0.9 },
      saka: { own: 'ujjain mandu patan ahmedabad cambay surat @saurashtra abu udaipur', cap: 'ujjain', cic: 'rudrasimha3', mil: 1.1 },
      samatata: { n: 'Chiefs of Vanga', own: '@vanga sonargaon bhulua', cap: 'sonargaon', mil: 1.3, note: 'The iron pillar at Delhi praises a king Chandra who broke their alliance in battle. Most scholars take him for Chandragupta II.' },
      aulikara: { own: 'chittor kota', cap: 'chittor', cic: 'narmavarman', mil: 1.4 },
      vakataka: { own: 'nagpur ellichpur garha chanda burhanpur', cap: 'nagpur', cic: 'prabhavati' },
      vatsa: { own: 'nanded devagiri ahmadnagar bidar', cap: 'nanded', cic: 'vindhyasena' },
      traikutaka: { own: 'salher vasai bombay janjira', cap: 'salher' },
      gana: { n: 'Yaudheyas and Malavas', own: 'hansi bathinda sirhind bikaner amber ajmer ranthambore jodhpur', cap: 'hansi' },
      kushan: { n: 'Kidarites', own: 'kabul peshawar bannu attock rohtas lahore ghazni kandahar multan uch', cap: 'peshawar', mil: 0.9 },
      kosala: { own: 'ratanpur sambalpur bastar', cap: 'ratanpur' },
      kalinga: { n: 'Kings of Pishtapura', own: '@odisha kalinga vizag rajahmundry', cap: 'rajahmundry', cic: 'shaktivarman_k' },
      vengi: { n: 'Shalankayanas of Vengi', own: 'masulipatnam kondavidu @telangana', cap: 'masulipatnam' },
      pallava: { own: '@tondai chandragiri udayagiri', cap: 'kanchi' },
      kadamba: { n: 'Kadambas of Vanavasi', own: 'ikkeri goa belgaum mangalore chitradurga halebidu', cap: 'ikkeri', cic: 'raghu_k', pers: 'expansionist' },
      wganga: { own: 'mysore bangalore penukonda', cap: 'mysore', cic: 'harivarman' },
      kalabhra: { own: '@pandinadu @cholanadu', cap: 'madurai' },
      chera: { own: '@kerala coimbatore', cap: 'cochin' },
      lanka: { n: 'Anuradhapura', own: LANKA, cap: 'polonnaruwa', cic: 'upatissa' },
      licchavi: { own: 'kathmandu gorkha', cap: 'kathmandu', mil: 1.3 },
      kuninda: { n: 'Kartripura', own: 'almora garhwal', cap: 'almora' },
      kamata: { own: 'kamata gauhati', cap: 'gauhati', cic: 'samudravarman', mil: 1.3 },
      davaka: { own: 'nagaon maibang', cap: 'nagaon' },
      kashmir: { own: 'srinagar', cap: 'srinagar', mil: 1.5 },
      arakan: { n: 'Dhanyawadi', own: 'mrauku', cap: 'mrauku', mil: 1.4 },
      burma: pyu()
    },
    rels: [['gupta', 'saka', 'war', -45], ['gupta', 'samatata', 'war', -30], ['gupta', 'vakataka', 'ally', 50], ['gupta', 'kushan', -15], ['gupta', 'aulikara', 10], ['vakataka', 'vatsa', 15], ['vakataka', 'saka', -20], ['pallava', 'kadamba', 'war', -30], ['pallava', 'wganga', 20], ['kadamba', 'wganga', -10]],
    vassals: [['gana', 'gupta', 0.15], ['licchavi', 'gupta', 0.08], ['kuninda', 'gupta', 0.08], ['kamata', 'gupta', 0.05]]
  });

  S.addEra({
    id: 'e455', age: 'gupta', lead: 'gupta', year: 455, month: 4, name: 'Skandagupta’s Night on the Ground', blurb: 'The old emperor is dead, the treasury is thin and the Pushyamitras of Mekala are in the field. Skandagupta has slept a whole night on the bare earth to mend his family’s fortunes. Beyond the Hindu Kush a new people is moving, the Hunas.',
    facs: {
      gupta: { own: '@bihar varanasi jaunpur @awadh kara kannauj badaun kalpi agra bharatpur gwalior orchha kalinjar delhi hansi sirhind raisen chanderi ujjain @varendra @radha midnapore patan ahmedabad cambay @saurashtra abu ajmer amber ranthambore', cap: 'ayodhya', cic: 'skandagupta', mil: 0.8 },
      mekala: { n: 'Pushyamitras of Mekala', own: 'rewa garha', cap: 'garha', mil: 3, gold: 480 },
      huna: { n: 'Alchon Hunas', own: 'kabul ghazni kandahar kalat', cap: 'kabul', cic: 'khingila', mil: 2.4, gold: 520, sub: 8 },
      kushan: { n: 'Kidarites', own: 'peshawar bannu attock rohtas lahore multan uch', cap: 'peshawar', mil: 1.1 },
      aulikara: { own: 'chittor kota mandu', cap: 'chittor', cic: 'bandhuvarman' },
      samatata: { n: 'Governors of Vanga', own: '@vanga sonargaon bhulua', cap: 'sonargaon' },
      vakataka: { own: 'nagpur ellichpur chanda burhanpur', cap: 'nagpur', cic: 'narendrasena' },
      vatsa: { own: 'nanded devagiri ahmadnagar bidar', cap: 'nanded', cic: 'devasena_v' },
      nala: { own: 'bastar sambalpur', cap: 'bastar', cic: 'bhavadatta', mil: 2.6 },
      traikutaka: { own: 'surat salher vasai bombay janjira', cap: 'surat', cic: 'dahrasena' },
      kosala: { own: 'ratanpur', cap: 'ratanpur', mil: 1.4 },
      kalinga: { own: '@odisha kalinga vizag', cap: 'kalinga' },
      vengi: { n: 'Shalankayanas and Vishnukundins', own: '@andhra @telangana', cap: 'masulipatnam', cic: 'nandivarman_s' },
      pallava: { own: '@tondai chandragiri udayagiri', cap: 'kanchi', cic: 'simhavarman2' },
      kadamba: { n: 'Kadambas of Vanavasi', own: 'ikkeri goa belgaum mangalore chitradurga halebidu kolhapur bijapur', cap: 'ikkeri', cic: 'mrigesha' },
      wganga: { own: 'mysore bangalore penukonda', cap: 'mysore', cic: 'madhava3' },
      kalabhra: { own: '@pandinadu @cholanadu', cap: 'madurai', cic: 'accuta' },
      chera: { own: '@kerala coimbatore', cap: 'cochin' },
      lanka: { n: 'Anuradhapura', own: LANKA, cap: 'polonnaruwa', cic: 'dhatusena' },
      licchavi: { own: 'kathmandu gorkha', cap: 'kathmandu', cic: 'dharmadeva_n', mil: 1.3 },
      kuninda: { n: 'Kartripura', own: 'almora garhwal', cap: 'almora' },
      kamata: { own: '@kamarupa', cap: 'gauhati', cic: 'ganapativ' },
      kashmir: { own: 'srinagar', cap: 'srinagar', mil: 1.5 },
      arakan: { n: 'Dhanyawadi', own: 'mrauku', cap: 'mrauku', mil: 1.4 },
      burma: pyu()
    },
    rels: [['gupta', 'mekala', 'war', -40], ['gupta', 'huna', 'war', -45], ['huna', 'kushan', 'war', -30], ['gupta', 'vakataka', -10], ['nala', 'vakataka', 'war', -35], ['vakataka', 'vatsa', 15], ['kadamba', 'wganga', -20], ['pallava', 'wganga', 25], ['pallava', 'kadamba', -25], ['kalabhra', 'lanka', -25], ['kalabhra', 'pallava', -15]],
    vassals: [['aulikara', 'gupta', 0.2], ['samatata', 'gupta', 0.2], ['kuninda', 'gupta', 0.08]]
  });

  S.addEra({
    id: 'e510', age: 'gupta', lead: 'gupta', year: 510, month: 3, name: 'The Hunas at Eran', blurb: 'Toramana the Huna calls himself king of kings and his officers sit in Malwa. King Bhanugupta and his captain Goparaja are marching to meet him at Eran. Behind them the empire is already coming apart at the edges.',
    facs: {
      gupta: { own: '@bihar varanasi jaunpur @awadh kara kannauj badaun kalpi orchha @varendra murshidabad nadia', cap: 'patna', cic: 'bhanugupta' },
      huna: { n: 'Toramana’s Hunas', own: 'kabul ghazni peshawar bannu attock rohtas lahore multan uch jammu kangra sirhind bathinda hansi delhi agra bharatpur gwalior chanderi raisen', cap: 'lahore', cic: 'toramana', mil: 1.1 },
      aulikara: { own: 'chittor kota ujjain mandu', cap: 'chittor', cic: 'prakashadharman', mil: 1.6 },
      bengal: { n: 'Vainyagupta’s Vanga', own: '@vanga sonargaon bhulua satgaon', cap: 'sonargaon', cic: 'vainyagupta' },
      mekala: { n: 'Parivrajakas and Uchchakalpas', own: 'rewa garha kalinjar', cap: 'rewa', cic: 'hastin' },
      maitraka: { own: 'cambay ahmedabad patan @saurashtra', cap: 'cambay', cic: 'dronasimha' },
      traikutaka: { own: 'surat salher vasai bombay janjira', cap: 'surat' },
      nala: { own: 'bastar sambalpur nagpur', cap: 'bastar', mil: 1.6 },
      kosala: { own: 'ratanpur', cap: 'ratanpur', mil: 1.4 },
      kalinga: { n: 'Kings of Kongoda', own: '@odisha', cap: 'puri' },
      eganga: { own: 'kalinga', cap: 'kalinga', cic: 'indravarman_g', mil: 1.5 },
      vengi: { n: 'Vishnukundins', own: '@andhra @telangana vizag nanded', cap: 'masulipatnam', cic: 'madhavavarman2', pers: 'expansionist' },
      pallava: { own: '@tondai chandragiri udayagiri', cap: 'kanchi' },
      kadamba: { n: 'Kadambas of Vanavasi', own: 'ikkeri goa belgaum mangalore chitradurga halebidu kolhapur bijapur', cap: 'ikkeri', cic: 'ravivarman' },
      wganga: { own: 'mysore bangalore penukonda', cap: 'mysore', cic: 'avinita' },
      kalabhra: { own: '@pandinadu @cholanadu', cap: 'madurai' },
      chera: { own: '@kerala coimbatore', cap: 'cochin' },
      lanka: { n: 'Anuradhapura', own: LANKA, cap: 'polonnaruwa', cic: 'moggallana' },
      sindh: { n: 'Rais of Sindh', own: '@sindh kalat', cap: 'bhakkar', cic: 'rai_diwaji' },
      licchavi: { own: 'kathmandu gorkha', cap: 'kathmandu', cic: 'vasantadeva', mil: 1.3 },
      kuninda: { n: 'Kartripura', own: 'almora garhwal', cap: 'almora' },
      kamata: { own: '@kamarupa', cap: 'gauhati', cic: 'narayanav' },
      kashmir: { own: 'srinagar', cap: 'srinagar', mil: 1.5 },
      arakan: { n: 'Vesali', own: 'mrauku', cap: 'mrauku', mil: 1.4 },
      burma: pyu()
    },
    rels: [['gupta', 'huna', 'war', -50], ['aulikara', 'huna', 'war', -45], ['gupta', 'aulikara', 15], ['gupta', 'bengal', -10], ['huna', 'maitraka', -20], ['huna', 'sindh', -20], ['kadamba', 'pallava', 'war', -25], ['kadamba', 'wganga', -20], ['pallava', 'wganga', 20], ['vengi', 'nala', -20], ['vengi', 'eganga', -20], ['kalabhra', 'pallava', -15], ['kalabhra', 'lanka', -20]],
    vassals: [['mekala', 'gupta', 0.12]]
  });
})();
