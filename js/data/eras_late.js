/* Conquest starts, 1680 to 1944, in the same form as eras_ancient.js. */
(function () {
  'use strict';
  const S = window.SAM;
  /* Himalayan and eastern neighbours that hardly change between 1680 and 1803 */
  const hills = (skip) => { const o = { ladakh: { own: 'leh', cap: 'leh', mil: 1.5 }, bhutan: { own: 'punakha', cap: 'punakha', mil: 1.5 }, garhwal: { own: 'garhwal', cap: 'garhwal', mil: 1.3 }, kumaon: { own: 'almora', cap: 'almora', mil: 1.3 }, licchavi: { n: 'Mallas of Nepal', own: 'kathmandu', cap: 'kathmandu', mil: 1.5 }, nepal: { own: 'gorkha', cap: 'gorkha' }, kachari: { own: 'maibang', cap: 'maibang' }, tripura: { own: 'tripura', cap: 'tripura' }, manipur: { own: 'imphal', cap: 'imphal' }, kamata: { n: 'Koch Bihar', own: 'kamata', cap: 'kamata' }, nala: { n: 'Bastar', own: 'bastar', cap: 'bastar', mil: 1.2 }, kutch: { own: 'bhuj', cap: 'bhuj' }, jaisalmer: { own: 'jaisalmer', cap: 'jaisalmer' }, bikaner: { own: 'bikaner', cap: 'bikaner' }, baghela: { own: 'rewa', cap: 'rewa' }, cochin: { own: 'cochin', cap: 'cochin' }, kolathiri: { own: 'cannanore', cap: 'cannanore' }, calicut: { own: 'calicut', cap: 'calicut', mil: 1.2 } }; (skip || '').split(' ').forEach((k) => delete o[k]); return o; };
  const with_ = (base, extra) => { for (const k in extra) base[k] = Object.assign({}, base[k] || {}, extra[k]); return base; };

  /* ================= The Marathas ================= */
  S.addEra({
    id: 'e1680', age: 'maratha', lead: 'maratha', year: 1680, month: 1, name: 'Alamgir and the Mountain Rats', blurb: 'The Mughal Empire has never been larger, and never had so many enemies: Shivaji in the hills, the Rathores in the desert, the Ahoms on the Brahmaputra. Shaista Khan governs Bengal, the province that pays for much of it.',
    facs: with_(hills(), {
      bengal: { n: 'Bengal Subah', own: '@bengal sylhet chittagong midnapore', cap: 'dhaka', cic: 'shaista' },
      mughal: { own: 'delhi kabul ghazni peshawar attock lahore rohtas multan uch @sindh srinagar jammu kangra sirhind bathinda hansi agra bharatpur gwalior orchha ajmer ranthambore badaun kannauj @awadh kara varanasi jaunpur kalpi @bihar ahmedabad patan cambay surat junagadh navanagar @malwa burhanpur devagiri ahmadnagar ellichpur nanded bidar solapur @odisha gauhati', cap: 'delhi', cic: 'aurangzeb', mil: 0.62, gold: 500 },
      amber: { own: 'amber', cap: 'amber', cic: 'ramsingh', gens: 'ramsingh', mil: 1.8 },
      marwar: { n: 'Rathores of Marwar', own: 'jodhpur', cap: 'jodhpur', cic: 'durgadas', mil: 3 },
      mewar: { own: 'udaipur chittor abu', cap: 'udaipur', cic: 'rajsingh', mil: 1.5 },
      bikaner: { cic: 'anup', mil: 1.2 },
      kota: { own: 'kota', cap: 'kota', mil: 1.2 },
      bundela: { n: 'Chhatrasal’s Bundelas', own: 'kalinjar', cap: 'kalinjar', cic: 'chhatrasal', mil: 2, note: 'Kalinjar stands here for the hills of Panna and Mahoba. The great fort itself came to him a few years later.' },
      maratha: { n: 'Maratha Swarajya', own: 'raigad pune salher kolhapur dabhol jinji', cap: 'raigad', cic: 'shivaji', mil: 2.8, gold: 520, pers: 'expansionist' },
      siddi: { own: 'janjira', cap: 'janjira', cic: 'qasimsiddi', mil: 1.8 },
      bijapur: { own: 'bijapur gulbarga raichur belgaum vijayanagara', cap: 'bijapur', cic: 'masud', pers: 'cautious' },
      golconda: { own: 'golconda warangal @andhra kalinga vizag udayagiri kurnool chandragiri kanchi', cap: 'golconda', cic: 'abulhasan', gold: 420 },
      mysore: { own: 'mysore halebidu coimbatore salem', cap: 'mysore', cic: 'chikkadeva', mil: 1.5 },
      ikkeri: { own: 'ikkeri mangalore', cap: 'ikkeri', cic: 'chennamma', mil: 1.3 },
      durga: { own: 'chitradurga', cap: 'chitradurga', mil: 1.5 },
      madurai: { own: 'madurai trichy tirunelveli', cap: 'madurai', cic: 'chokkanatha' },
      ramnad: { own: 'ramnad', cap: 'ramnad', cic: 'kilavan', mil: 1.6 },
      thanjavur: { own: 'thanjavur bangalore', cap: 'thanjavur', cic: 'ekoji', mil: 1.1, note: 'Ekoji is Shivaji’s half-brother. Bangalore was still his family’s estate.' },
      travancore: { n: 'Venad', own: 'quilon', cap: 'quilon' },
      british: { own: 'bombay madras', cap: 'madras', cic: 'charnock', pers: 'mercantile', gold: 380, sub: 10, mil: 1.5 },
      french: { own: 'pondicherry', cap: 'pondicherry', cic: 'martin', pers: 'mercantile', gold: 320, sub: 8, mil: 1.5 },
      portuguese: { own: 'goa vasai diu', cap: 'goa', cic: 'almeida', sub: 6 },
      dutch: { own: 'colombo galle jaffna trinco nagapattinam', cap: 'colombo', cic: 'goens', gold: 360, sub: 8 },
      lanka: { n: 'Kandy', own: 'kandy polonnaruwa', cap: 'kandy', cic: 'rajasinha2', mil: 1.5 },
      gond: { n: 'Gondwana', own: 'garha nagpur chanda', cap: 'garha' },
      kosala: { n: 'Kalachuris of Ratnapura', own: 'ratanpur', cap: 'ratanpur' },
      ladakh: { cic: 'deldan' }, garhwal: { cic: 'prithvipat' }, kumaon: { cic: 'udyot' }, bhutan: { cic: 'rabgye' }, manipur: { cic: 'paikhomba' },
      persia: { n: 'Persian Kandahar', own: 'kandahar', cap: 'kandahar', mil: 2, pers: 'cautious' },
      kalat: { own: 'kalat', cap: 'kalat', cic: 'ahmad_kl', mil: 1.5 },
      pathan: { n: 'Khushal Khan’s Tribes', own: 'bannu', cap: 'bannu', cic: 'khushal', mil: 2 },
      ahom: { own: 'garhgaon sadiya nagaon', cap: 'garhgaon', cic: 'gadadhar', mil: 1.9 },
      tripura: { cic: 'ramamanik' },
      arakan: { own: 'mrauku', cap: 'mrauku', cic: 'sandathu', mil: 1.4 },
      burma: { own: '@burma', cap: 'ava', pers: 'cautious' }
    }),
    rels: [['mughal', 'maratha', 'war', -40], ['mughal', 'marwar', 'war', -30], ['mughal', 'mewar', 'war', -25], ['marwar', 'mewar', 'ally', 30], ['mughal', 'ahom', 'war', -30], ['mughal', 'bundela', 'war', -30], ['mughal', 'pathan', -30], ['mughal', 'bijapur', -35], ['mughal', 'golconda', -28], ['mughal', 'persia', -20], ['maratha', 'bundela', 35], ['maratha', 'golconda', 'ally', 25], ['maratha', 'siddi', 'war', -35], ['maratha', 'bijapur', -10], ['maratha', 'portuguese', -15], ['maratha', 'thanjavur', -5], ['bengal', 'arakan', -25], ['mysore', 'madurai', 'war', -25], ['madurai', 'thanjavur', -25], ['dutch', 'lanka', -20], ['dutch', 'french', -20], ['garhwal', 'kumaon', 'war', -25], ['ladakh', 'bhutan', -30], ['kalat', 'persia', -15]],
    vassals: [['bengal', 'mughal', 0.3], ['amber', 'mughal', 0.15], ['bikaner', 'mughal', 0.12], ['kota', 'mughal', 0.12], ['jaisalmer', 'mughal', 0.08], ['baghela', 'mughal', 0.08], ['siddi', 'mughal', 0.05], ['cochin', 'dutch', 0.12], ['ramnad', 'madurai', 0.08]]
  });

  S.addEra({
    id: 'e1707', age: 'maratha', lead: 'maratha', year: 1707, month: 5, name: 'The Heirs of Aurangzeb', blurb: 'Aurangzeb is dead at eighty-eight. Three sons claim the throne and two of them are marching on Agra. Shivaji’s grandson Shahu has been let out of a Mughal camp after seventeen years, and his aunt Tarabai, who fought on while he was a prisoner, does not mean to step aside. The Khalsa holds no land yet. Banda Singh will reach the Punjab in two years.',
    facs: with_(hills(), {
      mughal: { n: 'Bahadur Shah', own: 'delhi agra gwalior orchha hansi sirhind bathinda lahore rohtas attock peshawar kabul ghazni multan uch @sindh srinagar jammu kangra badaun kannauj @awadh kara varanasi jaunpur kalpi @bihar ajmer ranthambore', cap: 'agra', cic: 'muazzam', mil: 0.7, hold: 0.75, gold: 520 },
      prince1: { n: 'Azam Shah', own: 'ahmadnagar devagiri burhanpur ellichpur nanded solapur @malwa ahmedabad patan cambay surat junagadh navanagar', cap: 'ahmadnagar', cic: 'azam', gens: 'azam zulfiqar bidarbakht', mil: 1.15, gold: 520 },
      prince2: { n: 'Kam Bakhsh', own: 'bijapur gulbarga raichur vijayanagara golconda bidar warangal @andhra kalinga vizag kurnool penukonda', cap: 'bijapur', cic: 'kambakhsh', mil: 0.7, pers: 'cautious' },
      carnatic: { n: 'Daud Khan’s Carnatic', own: 'kanchi jinji udayagiri chandragiri', cap: 'kanchi', cic: 'daud_p' },
      bengal: { n: 'Bengal under Murshid Quli', own: '@bengal -calcutta midnapore @odisha sylhet chittagong', cap: 'murshidabad', cic: 'murshidquli', mil: 0.8 },
      amber: { own: 'amber', cap: 'amber', cic: 'sawai', gens: 'sawai', mil: 1.6 },
      marwar: { own: 'jodhpur', cap: 'jodhpur', cic: 'ajit', mil: 2.4 },
      mewar: { own: 'udaipur chittor abu', cap: 'udaipur', cic: 'amar2', mil: 1.2 },
      kota: { own: 'kota', cap: 'kota', mil: 1.3 },
      bundela: { n: 'Chhatrasal’s Bundelas', own: 'kalinjar', cap: 'kalinjar', cic: 'chhatrasal', mil: 2 },
      jat: { n: 'Jats of Sinsini', own: 'bharatpur', cap: 'bharatpur', cic: 'churaman', mil: 1.7 },
      maratha: { n: 'Shahu', own: 'salher', cap: 'salher', cic: 'shahu', gens: 'shahu balaji_v', mil: 3.8, gold: 620, pers: 'expansionist' },
      kolhapur: { n: 'Tarabai’s Marathas', own: 'pune raigad kolhapur belgaum', cap: 'kolhapur', cic: 'tarabai', gens: 'dhanaji amatya', mil: 1.5, gold: 460, pers: 'expansionist', note: 'Dhanaji Jadhav was sent to stop Shahu, and went over to him at Khed in October.' },
      angre: { own: 'dabhol', cap: 'dabhol', cic: 'kanhoji', mil: 2.2 },
      siddi: { own: 'janjira', cap: 'janjira', mil: 1.7 },
      mysore: { own: 'mysore halebidu bangalore coimbatore salem', cap: 'mysore', cic: 'kanthirava2', mil: 1.1 },
      ikkeri: { own: 'ikkeri mangalore', cap: 'ikkeri', cic: 'basappa1' },
      durga: { own: 'chitradurga', cap: 'chitradurga', mil: 1.5 },
      madurai: { own: 'madurai trichy tirunelveli', cap: 'madurai', cic: 'vijayaranga' },
      ramnad: { own: 'ramnad', cap: 'ramnad', cic: 'kilavan', mil: 1.8 },
      thanjavur: { own: 'thanjavur', cap: 'thanjavur', cic: 'shahuji1' },
      travancore: { n: 'Venad', own: 'quilon', cap: 'quilon' },
      british: { own: 'madras bombay calcutta', cap: 'madras', cic: 'pitt', mil: 1.3, gold: 420, sub: 12, pers: 'mercantile' },
      french: { own: 'pondicherry', cap: 'pondicherry', mil: 1.4, gold: 320, sub: 7, pers: 'mercantile' },
      portuguese: { own: 'goa vasai diu', cap: 'goa', sub: 6, pers: 'cautious' },
      dutch: { own: 'colombo galle jaffna trinco nagapattinam', cap: 'colombo', cic: 'simons', gold: 360, sub: 8 },
      lanka: { n: 'Kandy', own: 'kandy polonnaruwa', cap: 'kandy', cic: 'narendrasinha', mil: 1.4 },
      persia: { n: 'Persian Kandahar', own: 'kandahar', cap: 'kandahar', cic: 'gurgin_g', mil: 2, pers: 'cautious' },
      kalat: { own: 'kalat', cap: 'kalat', cic: 'samandar', mil: 1.5 },
      pathan: { own: 'bannu', cap: 'bannu', mil: 1.6 },
      gond: { n: 'Gondwana', own: 'nagpur garha chanda', cap: 'nagpur', cic: 'bakhtbuland', mil: 1.2 },
      kosala: { n: 'Kalachuris of Ratnapura', own: 'ratanpur', cap: 'ratanpur' },
      garhwal: { cic: 'fatehshah' }, manipur: { cic: 'charairongba' },
      ahom: { own: 'garhgaon sadiya nagaon gauhati', cap: 'garhgaon', cic: 'rudrasingha', mil: 1.6 },
      arakan: { own: 'mrauku', cap: 'mrauku' },
      burma: { own: '@burma', cap: 'ava', cic: 'sanay', mil: 0.8, pers: 'cautious' }
    }),
    rels: [['mughal', 'prince1', 'war', -45], ['mughal', 'prince2', -30], ['prince1', 'prince2', -10], ['prince1', 'kolhapur', 'war', -40], ['prince2', 'kolhapur', -30], ['prince1', 'maratha', 'nap', 5], ['maratha', 'kolhapur', 'war', -35], ['mughal', 'marwar', 'war', -30], ['mughal', 'mewar', -15], ['marwar', 'mewar', 25], ['marwar', 'amber', 15], ['mughal', 'jat', -20], ['mughal', 'bundela', -5], ['bundela', 'maratha', 25], ['angre', 'siddi', -35], ['angre', 'british', -20], ['angre', 'portuguese', -25], ['mysore', 'madurai', -20], ['madurai', 'thanjavur', -20], ['carnatic', 'british', -10], ['ahom', 'kachari', 'war', -30], ['ahom', 'mughal', -20], ['persia', 'kalat', -20], ['gond', 'prince1', -20], ['garhwal', 'kumaon', -25], ['manipur', 'burma', -20], ['ramnad', 'thanjavur', -15]],
    vassals: [['bengal', 'mughal', 0.3], ['amber', 'prince1', 0.12], ['bikaner', 'mughal', 0.12], ['kota', 'mughal', 0.12], ['jaisalmer', 'mughal', 0.08], ['baghela', 'mughal', 0.08], ['angre', 'kolhapur', 0.1], ['cochin', 'dutch', 0.12]]
  });

  S.addEra({
    id: 'e1737', age: 'maratha', lead: 'maratha', year: 1737, month: 10, name: 'Bajirao’s Horsemen', blurb: 'In the spring Bajirao rode to the suburbs of Delhi and rode away again, to show that he could. Now the Emperor has called the old Nizam north to stop him. At Kandahar the new Shah of Persia, Nadir, is starving out the last Afghan king and asking questions about the road to Delhi.',
    facs: with_(hills(), {
      maratha: { n: 'Peshwa Bajirao', own: 'pune raigad salher mandu ujjain kalpi', cap: 'pune', cic: 'bajirao', mil: 3.6, gold: 640, pers: 'expansionist' },
      bhonsle: { own: 'ellichpur', cap: 'ellichpur', cic: 'raghoji1', gens: 'raghoji1 bhaskar', mil: 2, pers: 'expansionist' },
      gaekwad: { own: 'ahmedabad', cap: 'ahmedabad', cic: 'damaji', gens: 'damaji', mil: 1.6 },
      kolhapur: { own: 'kolhapur belgaum', cap: 'kolhapur', cic: 'sambhaji2' },
      angre: { own: 'dabhol', cap: 'dabhol', cic: 'sambhaji_a', mil: 2 },
      siddi: { own: 'janjira', cap: 'janjira', mil: 1.5 },
      portuguese: { own: 'goa vasai diu', cap: 'goa', cic: 'cardim', mil: 1.1, sub: 8, pers: 'cautious' },
      mughal: { n: 'Muhammad Shah’s Delhi', own: 'delhi agra hansi gwalior sirhind ajmer ranthambore kara kabul ghazni peshawar attock srinagar', cap: 'delhi', cic: 'muhammadshah', mil: 0.75, gold: 480, pers: 'cautious' },
      lahore: { own: 'lahore rohtas multan uch', cap: 'lahore', cic: 'zakariya', mil: 1.2 },
      awadh: { own: '@awadh varanasi jaunpur', cap: 'ayodhya', cic: 'saadatkhan', mil: 1.2 },
      bangash: { own: 'kannauj', cap: 'kannauj', cic: 'muhammad_bg', mil: 2 },
      rohilla: { own: 'badaun', cap: 'badaun', cic: 'alimuhammad', mil: 1.7 },
      bengal: { n: 'Nawab of Bengal', own: '@bengal -calcutta midnapore sylhet chittagong @bihar @odisha', cap: 'murshidabad', cic: 'shujauddin', mil: 0.8 },
      nizam: { own: 'devagiri ahmadnagar solapur nanded burhanpur bidar golconda warangal bijapur gulbarga raichur vijayanagara @andhra kalinga vizag kurnool', cap: 'devagiri', cic: 'asafjah', gens: 'asafjah', mil: 0.85 },
      carnatic: { own: 'kanchi jinji udayagiri chandragiri trichy madurai tirunelveli', cap: 'kanchi', cic: 'dostali' },
      amber: { own: 'amber', cap: 'amber', cic: 'sawai', gens: 'sawai', mil: 2 },
      jat: { own: 'bharatpur', cap: 'bharatpur', cic: 'badan', mil: 2 },
      marwar: { own: 'jodhpur', cap: 'jodhpur', cic: 'abhai', mil: 1.8 },
      bikaner: { cic: 'zorawar_b', mil: 1.3 },
      mewar: { own: 'udaipur chittor abu', cap: 'udaipur', cic: 'jagat2' },
      kota: { own: 'kota', cap: 'kota', cic: 'durjansal', mil: 1.4 },
      bundela: { own: 'kalinjar orchha', cap: 'kalinjar', cic: 'hirde_b', mil: 1.3 },
      sikh: { n: 'Dal Khalsa', own: 'bathinda', cap: 'bathinda', cic: 'kapur', mil: 1.8, note: 'The grant at Amritsar was taken back in 1735. The bands live in the scrub and desert south of the Sutlej.' },
      jammu: { own: 'jammu', cap: 'jammu', cic: 'ranjitdev', mil: 1.5 },
      kangra: { own: 'kangra', cap: 'kangra', mil: 1.4 },
      persia: { n: 'Nadir Shah', own: 'kalat', cap: 'kalat', cic: 'nadir', mil: 6, gold: 700, sub: 30, note: 'The Khan of Kalat has already submitted to him. The rest of his country lies beyond the map.' },
      durrani: { n: 'Hotaks of Kandahar', own: 'kandahar', cap: 'kandahar', cic: 'hussain_h', mil: 2.4 },
      pathan: { own: 'bannu', cap: 'bannu', mil: 1.6 },
      sindh: { n: 'Kalhoras of Sindh', own: '@sindh', cap: 'sehwan', cic: 'noor_k' },
      mysore: { own: 'mysore bangalore halebidu coimbatore salem', cap: 'mysore', cic: 'devarajaiya' },
      ikkeri: { own: 'ikkeri mangalore', cap: 'ikkeri', cic: 'somashekhara2' },
      durga: { own: 'chitradurga', cap: 'chitradurga', cic: 'madakari4', mil: 1.7 },
      thanjavur: { own: 'thanjavur', cap: 'thanjavur', cic: 'ekoji2' },
      ramnad: { own: 'ramnad', cap: 'ramnad', mil: 1.4 },
      travancore: { own: 'quilon', cap: 'quilon', cic: 'marthanda', mil: 2.2, pers: 'expansionist' },
      british: { own: 'madras bombay calcutta', cap: 'madras', cic: 'benyon', mil: 1.3, gold: 440, sub: 14, pers: 'mercantile' },
      french: { own: 'pondicherry', cap: 'pondicherry', cic: 'dumas', mil: 1.7, gold: 380, sub: 10 },
      dutch: { own: 'colombo galle jaffna trinco nagapattinam', cap: 'colombo', cic: 'imhoff', gold: 380, sub: 8 },
      lanka: { n: 'Kandy', own: 'kandy polonnaruwa', cap: 'kandy', cic: 'narendrasinha', mil: 1.4 },
      gond: { n: 'Gondwana', own: 'nagpur garha chanda', cap: 'nagpur' },
      kosala: { n: 'Kalachuris of Ratnapura', own: 'ratanpur', cap: 'ratanpur' },
      nepal: { cic: 'narabhupal' }, licchavi: { cic: 'jayaprakash' }, manipur: { cic: 'pamheiba', mil: 2.4, pers: 'expansionist' },
      ahom: { own: 'garhgaon sadiya nagaon gauhati', cap: 'garhgaon', cic: 'sivasingha', mil: 1.2 },
      arakan: { own: 'mrauku', cap: 'mrauku' },
      burma: { own: '@burma', cap: 'ava', cic: 'mahadhammaraza', mil: 0.7, pers: 'cautious' }
    }),
    rels: [['maratha', 'mughal', 'war', -35], ['maratha', 'nizam', 'war', -35], ['nizam', 'mughal', 'ally', 20], ['maratha', 'portuguese', 'war', -35], ['maratha', 'siddi', -30], ['maratha', 'kolhapur', 5], ['maratha', 'angre', -10], ['maratha', 'amber', 5], ['mughal', 'amber', 20], ['mughal', 'bengal', 30], ['mughal', 'awadh', 25], ['maratha', 'bundela', 'ally', 35], ['maratha', 'awadh', -25], ['maratha', 'marwar', -15], ['angre', 'british', 'war', -30], ['angre', 'portuguese', -20], ['persia', 'durrani', 'war', -50], ['persia', 'mughal', -30], ['persia', 'sindh', -20], ['sikh', 'lahore', 'war', -45], ['bengal', 'bhonsle', -15], ['carnatic', 'thanjavur', -25], ['carnatic', 'mysore', -15], ['travancore', 'dutch', -20], ['travancore', 'cochin', -20], ['calicut', 'cochin', -30], ['marwar', 'bikaner', -25], ['rohilla', 'bangash', -10], ['rohilla', 'mughal', -15], ['manipur', 'burma', 'war', -40], ['manipur', 'tripura', -25], ['nepal', 'licchavi', -25], ['sindh', 'kutch', -20], ['ikkeri', 'mysore', -15], ['durga', 'ikkeri', -20]],
    vassals: [['bhonsle', 'maratha', 0.1], ['gaekwad', 'maratha', 0.15], ['kota', 'maratha', 0.2], ['lahore', 'mughal', 0.15], ['bangash', 'mughal', 0.08], ['jat', 'amber', 0.1], ['carnatic', 'nizam', 0.12], ['cochin', 'dutch', 0.1]]
  });

  S.addEra({
    id: 'e1760', age: 'maratha', lead: 'maratha', year: 1760, month: 3, name: 'The Road to Panipat', blurb: 'The Bhau has beaten the Nizam at Udgir and is taking the best army in India north, with its guns and its families. Ahmad Shah Durrani is camped near Delhi with Najib at his side. In the Carnatic Coote has just broken the French at Wandiwash, and a runaway Mughal prince is trying to take Bihar.', noGen: ['clive', 'bussy', 'imad'],
    facs: with_(hills('kamata'), {
      maratha: { n: 'Maratha Confederacy', own: 'pune raigad dabhol vasai salher ahmadnagar solapur bijapur belgaum devagiri burhanpur mandu ujjain chanderi gwalior kalpi orchha ajmer', cap: 'pune', cic: 'bhau', mil: 1.25, gold: 460 },
      bhonsle: { own: 'nagpur ellichpur chanda ratanpur sambalpur @odisha', cap: 'nagpur', cic: 'janoji', mil: 0.9 },
      gaekwad: { own: 'ahmedabad patan', cap: 'ahmedabad', cic: 'damaji', gens: 'damaji' },
      kolhapur: { own: 'kolhapur', cap: 'kolhapur', cic: 'sambhaji2' },
      durrani: { own: 'kandahar kabul ghazni peshawar attock rohtas lahore multan delhi hansi', cap: 'kandahar', cic: 'ahmadshah', mil: 1.9, gold: 520 },
      kashmir: { n: 'Sukh Jiwan’s Kashmir', own: 'srinagar', cap: 'srinagar', mil: 1.3 },
      kalat: { own: 'kalat', cap: 'kalat', cic: 'nasirkhan_k', mil: 1.8 },
      pathan: { own: 'bannu', cap: 'bannu', mil: 1.5 },
      sindh: { n: 'Kalhoras of Sindh', own: '@sindh', cap: 'sehwan', cic: 'ghulamshah' },
      bahawalpur: { own: 'uch', cap: 'uch', cic: 'mubarak_bp' },
      jammu: { own: 'jammu', cap: 'jammu', cic: 'ranjitdev', mil: 1.6 },
      kangra: { own: 'kangra', cap: 'kangra', cic: 'ghamand', mil: 1.5 },
      sikh: { n: 'Dal Khalsa', own: 'sirhind', cap: 'sirhind', cic: 'ahluwalia', mil: 2.6, note: 'An Afghan governor sits in Sirhind town. The misls ride where they like around it, and took it for good in 1764.' },
      patiala: { own: 'bathinda', cap: 'bathinda', cic: 'alasingh', mil: 1.3 },
      rohilla: { own: 'badaun', cap: 'badaun', cic: 'najib', gens: 'najib', mil: 2.8 },
      bangash: { own: 'kannauj', cap: 'kannauj', cic: 'ahmad_bg', mil: 1.6 },
      awadh: { own: '@awadh varanasi jaunpur kara', cap: 'ayodhya', cic: 'shuja', gens: 'shuja beni' },
      jat: { own: 'bharatpur agra', cap: 'bharatpur', cic: 'surajmal', mil: 1.9 },
      mughal: { n: 'Shah Alam in Bihar', own: 'rohtasgarh', cap: 'rohtasgarh', cic: 'shahalam', gens: 'shahalam', mil: 2.2, pers: 'honourable' },
      bengal: { n: 'Mir Jafar’s Bengal', own: '@bengal -calcutta midnapore sylhet chittagong patna munger tirhut kamata', cap: 'murshidabad', cic: 'mirjafar', mil: 0.8 },
      british: { own: 'calcutta madras bombay surat masulipatnam', cap: 'madras', cic: 'coote', mil: 2.2, gold: 600, sub: 26 },
      french: { own: 'pondicherry jinji', cap: 'pondicherry', cic: 'lally', mil: 1.8, gold: 320, sub: 8 },
      carnatic: { own: 'kanchi udayagiri chandragiri trichy madurai tirunelveli', cap: 'kanchi', cic: 'wallajah', mil: 0.7 },
      nizam: { own: 'golconda warangal bidar nanded gulbarga raichur vijayanagara kurnool kondavidu rajahmundry vizag kalinga', cap: 'golconda', cic: 'salabat', mil: 0.8 },
      mysore: { own: 'mysore bangalore halebidu coimbatore salem', cap: 'mysore', cic: 'hyder', mil: 1.4 },
      ikkeri: { own: 'ikkeri mangalore', cap: 'ikkeri' },
      durga: { own: 'chitradurga', cap: 'chitradurga', cic: 'madakari5', mil: 1.7 },
      thanjavur: { own: 'thanjavur', cap: 'thanjavur', cic: 'pratapsingh' },
      ramnad: { own: 'ramnad', cap: 'ramnad', mil: 1.3 },
      travancore: { own: 'quilon', cap: 'quilon', cic: 'ramavarma', mil: 2.2 },
      dutch: { own: 'colombo galle jaffna trinco nagapattinam', cap: 'colombo', cic: 'schreuder', sub: 6 },
      lanka: { n: 'Kandy', own: 'kandy polonnaruwa', cap: 'kandy', cic: 'kirtisri', mil: 1.4 },
      portuguese: { own: 'goa diu', cap: 'goa', sub: 5, pers: 'cautious' },
      siddi: { own: 'janjira', cap: 'janjira', mil: 1.3 },
      amber: { own: 'amber ranthambore', cap: 'amber', cic: 'madho', mil: 1.3 },
      marwar: { own: 'jodhpur', cap: 'jodhpur', cic: 'vijay_r', mil: 1.5 },
      mewar: { own: 'udaipur chittor abu', cap: 'udaipur', cic: 'rajsingh2', mil: 0.7 },
      kota: { own: 'kota', cap: 'kota', cic: 'zalim', mil: 1.4 },
      bundela: { own: 'kalinjar', cap: 'kalinjar', mil: 1.3 },
      bhopal: { own: 'raisen', cap: 'raisen' },
      gond: { n: 'Garha-Mandla', own: 'garha', cap: 'garha' },
      nepal: { cic: 'prithvinarayan', mil: 2.6 }, licchavi: { cic: 'jayaprakash' }, manipur: { cic: 'bhagyachandra' },
      ahom: { own: 'garhgaon sadiya nagaon gauhati', cap: 'garhgaon', cic: 'kirtichandra', pers: 'cautious' },
      arakan: { own: 'mrauku', cap: 'mrauku' },
      burma: { n: 'Alaungpaya’s Burma', own: '@burma', cap: 'ava', cic: 'alaung', mil: 1.5 }
    }),
    rels: [['maratha', 'durrani', 'war', -55], ['maratha', 'rohilla', 'war', -45], ['maratha', 'bangash', -25], ['maratha', 'awadh', -5], ['maratha', 'jat', 15], ['maratha', 'nizam', -30], ['maratha', 'mysore', -30], ['maratha', 'amber', -30], ['maratha', 'marwar', -30], ['maratha', 'siddi', -25], ['maratha', 'portuguese', -22], ['durrani', 'rohilla', 'ally', 45], ['durrani', 'bangash', 'ally', 20], ['durrani', 'awadh', 15], ['durrani', 'jat', -30], ['durrani', 'kashmir', -20], ['sikh', 'durrani', 'war', -50], ['sikh', 'patiala', 20], ['british', 'french', 'war', -50], ['mughal', 'bengal', 'war', -40], ['mughal', 'awadh', 20], ['mughal', 'british', -20], ['french', 'mysore', 25], ['calicut', 'cochin', 'war', -30], ['travancore', 'calicut', -30], ['travancore', 'cochin', 15], ['dutch', 'lanka', -25], ['british', 'dutch', -25], ['nepal', 'licchavi', 'war', -35], ['burma', 'manipur', -40], ['bengal', 'bhonsle', -15], ['bhonsle', 'maratha', 5], ['jat', 'amber', -10], ['ikkeri', 'mysore', -15], ['durga', 'mysore', 5]],
    vassals: [['gaekwad', 'maratha', 0.2], ['bhonsle', 'maratha', 0.1], ['mewar', 'maratha', 0.25], ['kota', 'maratha', 0.2], ['kalat', 'durrani', 0.05], ['sindh', 'durrani', 0.12], ['bahawalpur', 'durrani', 0.1], ['jammu', 'durrani', 0.08], ['bengal', 'british', 0.25], ['carnatic', 'british', 0.25]]
  });

  /* ================= The Company ================= */
  S.addEra({
    id: 'e1756', age: 'company', lead: 'bengal', year: 1756, month: 4, name: 'The Nawab and the Company', blurb: 'Old Alivardi is dead and Siraj ud-Daulah, his grandson, is Nawab of Bengal, Bihar and Orissa, with rivals in his own house. The Marathas are the strongest power in India, Ahmad Shah is counting horses at Kandahar, and in Calcutta the English are mending their walls without permission.', noGen: ['alivardi'],
    facs: with_(hills(), {
      bengal: { n: 'Nawab of Bengal', own: '@bengal -calcutta sylhet chittagong midnapore @bihar', cap: 'murshidabad', cic: 'siraj', mil: 0.85 },
      british: { own: 'calcutta madras bombay', cap: 'madras', cic: 'clive', mil: 2.8, gold: 620, sub: 26 },
      french: { own: 'pondicherry masulipatnam rajahmundry vizag kalinga', cap: 'pondicherry', cic: 'leyrit', mil: 1.3, gold: 420, sub: 12 },
      maratha: { n: 'Maratha Confederacy', own: 'pune raigad salher ahmadnagar solapur dabhol belgaum vasai burhanpur mandu ujjain chanderi gwalior orchha ajmer kalpi', cap: 'pune', cic: 'bhau', gold: 420 },
      bhonsle: { own: 'nagpur ellichpur chanda ratanpur sambalpur @odisha', cap: 'nagpur', cic: 'janoji', mil: 0.9 },
      gaekwad: { own: 'ahmedabad patan', cap: 'ahmedabad', cic: 'damaji', gens: 'damaji' },
      kolhapur: { own: 'kolhapur', cap: 'kolhapur', cic: 'sambhaji2' },
      nizam: { own: 'golconda devagiri bidar nanded gulbarga warangal raichur bijapur kurnool vijayanagara kondavidu', cap: 'golconda', cic: 'salabat' },
      mysore: { own: 'mysore bangalore halebidu coimbatore salem', cap: 'mysore', cic: 'nanjaraja', mil: 1.3 },
      ikkeri: { own: 'ikkeri mangalore', cap: 'ikkeri' },
      durga: { own: 'chitradurga', cap: 'chitradurga', cic: 'madakari5', mil: 1.7 },
      carnatic: { own: 'kanchi jinji udayagiri chandragiri trichy madurai tirunelveli', cap: 'kanchi', cic: 'wallajah', mil: 0.7 },
      thanjavur: { own: 'thanjavur', cap: 'thanjavur', cic: 'pratapsingh' },
      ramnad: { own: 'ramnad', cap: 'ramnad', mil: 1.3 },
      travancore: { own: 'quilon', cap: 'quilon', cic: 'marthanda', mil: 2.4 },
      dutch: { own: 'colombo galle jaffna trinco nagapattinam', cap: 'colombo', cic: 'schreuder', sub: 6 },
      lanka: { n: 'Kandy', own: 'kandy polonnaruwa', cap: 'kandy', cic: 'kirtisri', mil: 1.4 },
      portuguese: { own: 'goa diu', cap: 'goa', cic: 'alva', sub: 5 },
      siddi: { own: 'janjira', cap: 'janjira', mil: 1.5 },
      mughal: { n: 'Mughal Delhi', own: 'delhi agra hansi', cap: 'delhi', cic: 'imad', gens: 'imad', mil: 0.6, gold: 90, pers: 'cautious' },
      rohilla: { own: 'badaun', cap: 'badaun', cic: 'najib', gens: 'najib', mil: 2.4 },
      bangash: { own: 'kannauj', cap: 'kannauj', cic: 'ahmad_bg', mil: 1.4 },
      awadh: { own: '@awadh kara varanasi jaunpur', cap: 'ayodhya', cic: 'shuja' },
      jat: { own: 'bharatpur', cap: 'bharatpur', cic: 'surajmal', mil: 3, gold: 380 },
      amber: { own: 'amber ranthambore', cap: 'amber', cic: 'madho', mil: 1.2 },
      marwar: { own: 'jodhpur', cap: 'jodhpur', cic: 'vijay_r', mil: 1.5 },
      mewar: { own: 'udaipur chittor abu', cap: 'udaipur', cic: 'rajsingh2', mil: 0.7 },
      kota: { own: 'kota', cap: 'kota', cic: 'durjansal', mil: 1.2 },
      bundela: { own: 'kalinjar', cap: 'kalinjar', mil: 1.3 },
      bhopal: { own: 'raisen', cap: 'raisen' },
      gond: { n: 'Garha-Mandla', own: 'garha', cap: 'garha' },
      sikh: { n: 'Dal Khalsa', own: 'sirhind', cap: 'sirhind', cic: 'ahluwalia', mil: 2.4, note: 'An Afghan governor sits in Sirhind town. The misls ride where they like around it.' },
      patiala: { own: 'bathinda', cap: 'bathinda', cic: 'alasingh', mil: 1.2 },
      durrani: { own: 'kandahar kabul ghazni peshawar attock rohtas lahore multan', cap: 'kandahar', cic: 'ahmadshah', mil: 1.4, gold: 420 },
      kashmir: { n: 'Sukh Jiwan’s Kashmir', own: 'srinagar', cap: 'srinagar', mil: 1.3 },
      kalat: { own: 'kalat', cap: 'kalat', cic: 'nasirkhan_k', mil: 1.6 },
      pathan: { own: 'bannu', cap: 'bannu', mil: 1.5 },
      sindh: { n: 'Kalhoras of Sindh', own: '@sindh', cap: 'sehwan' },
      bahawalpur: { own: 'uch', cap: 'uch', cic: 'mubarak_bp' },
      jammu: { own: 'jammu', cap: 'jammu', cic: 'ranjitdev', mil: 1.6 },
      kangra: { own: 'kangra', cap: 'kangra', cic: 'ghamand', mil: 1.5 },
      nepal: { cic: 'prithvinarayan', mil: 2.6 }, licchavi: { cic: 'jayaprakash' },
      ahom: { own: 'garhgaon sadiya nagaon gauhati', cap: 'garhgaon', cic: 'kirtichandra', pers: 'cautious' },
      burma: { n: 'Alaungpaya’s Burma', own: 'ava prome', cap: 'ava', cic: 'alaung', mil: 2.2 },
      pegu: { n: 'Restored Hanthawaddy', own: 'pegu', cap: 'pegu', cic: 'binnyadala', mil: 1.8 },
      arakan: { own: 'mrauku', cap: 'mrauku' }
    }),
    rels: [['maratha', 'durrani', -45], ['sikh', 'durrani', 'war', -45], ['bengal', 'british', -40], ['bengal', 'french', 22], ['bengal', 'bhonsle', -12], ['british', 'french', 'war', -45], ['nizam', 'french', 'ally', 25], ['maratha', 'nizam', -28], ['maratha', 'mysore', -30], ['rohilla', 'durrani', 'ally', 40], ['rohilla', 'maratha', -35], ['awadh', 'rohilla', -20], ['awadh', 'bangash', -20], ['travancore', 'calicut', -25], ['calicut', 'cochin', -30], ['siddi', 'maratha', -25], ['maratha', 'portuguese', -22], ['jat', 'mughal', -15], ['amber', 'maratha', -22], ['marwar', 'maratha', -25], ['carnatic', 'french', -30], ['bengal', 'awadh', 5], ['burma', 'pegu', 'war', -50], ['burma', 'manipur', -35], ['nepal', 'licchavi', -35], ['sikh', 'patiala', 20], ['mysore', 'carnatic', -20], ['kota', 'amber', -15]],
    vassals: [['bhonsle', 'maratha', 0.1], ['gaekwad', 'maratha', 0.2], ['carnatic', 'british', 0.25], ['sindh', 'durrani', 0.12], ['bahawalpur', 'durrani', 0.1], ['kalat', 'durrani', 0.08], ['jammu', 'durrani', 0.08], ['mewar', 'maratha', 0.25], ['kota', 'maratha', 0.2]]
  });

  S.addEra({
    id: 'e1780', age: 'company', lead: 'mysore', year: 1780, month: 8, name: 'Hyder Ali Comes Down the Passes', blurb: 'The Company has Bengal and is at war with the Marathas. Now Hyder Ali of Mysore has come down into the Carnatic with ninety thousand men, French officers and iron rockets, and the villages are burning within sight of Madras. If Poona, Hyderabad and Mysore really act together, the English are finished.', noGen: ['raghunath'],
    facs: with_(hills('licchavi calicut'), {
      british: { own: '@bengal midnapore sylhet chittagong @bihar gwalior bombay surat madras masulipatnam rajahmundry vizag kalinga pondicherry', cap: 'calcutta', cic: 'hastings', mil: 0.66, gold: 560, sub: 22 },
      carnatic: { own: 'kanchi jinji udayagiri chandragiri trichy madurai tirunelveli ramnad', cap: 'kanchi', cic: 'wallajah', mil: 0.7 },
      thanjavur: { own: 'thanjavur', cap: 'thanjavur', cic: 'tuljaji' },
      benares: { own: 'varanasi jaunpur', cap: 'varanasi', cic: 'chait' },
      mysore: { own: 'mysore bangalore halebidu ikkeri chitradurga mangalore coimbatore salem vijayanagara penukonda calicut', cap: 'mysore', cic: 'hyder', mil: 1.8, gold: 560 },
      kolathiri: { n: 'Cannanore', own: 'cannanore', cap: 'cannanore' },
      cochin: { cic: 'saktan' },
      travancore: { own: 'quilon', cap: 'quilon', cic: 'ramavarma', mil: 2.2 },
      maratha: { n: 'Poona under Nana Phadnavis', own: 'pune raigad vasai dabhol belgaum ahmadnagar solapur bijapur salher kalpi', cap: 'pune', cic: 'nana_ph', mil: 1.7, gold: 560 },
      scindia: { own: 'ujjain chanderi burhanpur ajmer', cap: 'ujjain', cic: 'mahadji', gens: 'mahadji', mil: 2 },
      holkar: { own: 'mandu', cap: 'mandu', cic: 'ahilyabai', mil: 2.2 },
      jhansi: { own: 'orchha', cap: 'orchha', cic: 'raghunath_h' },
      bhonsle: { own: 'nagpur ellichpur chanda ratanpur sambalpur @odisha', cap: 'nagpur', cic: 'mudhoji', mil: 1.1, pers: 'cautious' },
      gaekwad: { own: 'ahmedabad patan cambay', cap: 'ahmedabad', cic: 'fateh_g' },
      kolhapur: { own: 'kolhapur', cap: 'kolhapur', cic: 'shivaji3', mil: 1.2 },
      siddi: { own: 'janjira', cap: 'janjira', mil: 1.2 },
      nizam: { own: 'golconda warangal devagiri bidar nanded gulbarga raichur kurnool kondavidu', cap: 'golconda', cic: 'nizamali' },
      portuguese: { own: 'goa diu', cap: 'goa', sub: 5, pers: 'cautious' },
      dutch: { own: 'colombo galle jaffna trinco nagapattinam', cap: 'colombo', cic: 'falck', sub: 6, pers: 'cautious' },
      lanka: { n: 'Kandy', own: 'kandy polonnaruwa', cap: 'kandy', cic: 'kirtisri', mil: 1.4 },
      awadh: { own: '@awadh kara', cap: 'lucknow', cic: 'asaf', mil: 0.8 },
      rohilla: { n: 'Rohillas of Rampur', own: 'badaun', cap: 'badaun', cic: 'faizullah', mil: 1.2 },
      bangash: { own: 'kannauj', cap: 'kannauj', cic: 'muzaffar_bg' },
      mughal: { n: 'Najaf Khan’s Delhi', own: 'delhi agra', cap: 'delhi', cic: 'najaf', gens: 'najaf shahalam', mil: 1.6 },
      jat: { own: 'bharatpur', cap: 'bharatpur', cic: 'ranjit_b', mil: 1.6 },
      amber: { own: 'amber ranthambore', cap: 'amber', cic: 'pratap_j2', mil: 1.3 },
      marwar: { own: 'jodhpur', cap: 'jodhpur', cic: 'vijay_r', mil: 1.5 },
      mewar: { own: 'udaipur chittor abu', cap: 'udaipur', cic: 'bhimsingh', mil: 0.7 },
      kota: { own: 'kota', cap: 'kota', cic: 'zalim', mil: 1.6 },
      bundela: { own: 'kalinjar', cap: 'kalinjar', mil: 1.3 },
      bhopal: { own: 'raisen', cap: 'raisen', cic: 'hayat_b' },
      gond: { n: 'Garha-Mandla', own: 'garha', cap: 'garha', note: 'The last Gond king of Garha-Mandla. The Marathas of Saugor ended the line the next year.' },
      sikh: { n: 'The Misls', own: 'lahore rohtas sirhind', cap: 'lahore', cic: 'ahluwalia', mil: 2.2, gold: 380 },
      patiala: { own: 'bathinda hansi', cap: 'bathinda', cic: 'amar_pt', mil: 1.3 },
      jammu: { own: 'jammu', cap: 'jammu', cic: 'ranjitdev', mil: 1.3 },
      kangra: { own: 'kangra', cap: 'kangra', cic: 'sansar', mil: 1.7 },
      durrani: { own: 'kabul ghazni kandahar peshawar attock multan srinagar', cap: 'kabul', cic: 'timur_d', mil: 1.1, pers: 'cautious' },
      kalat: { own: 'kalat', cap: 'kalat', cic: 'nasirkhan_k', mil: 1.6 },
      pathan: { own: 'bannu', cap: 'bannu', mil: 1.5 },
      sindh: { n: 'Kalhoras of Sindh', own: '@sindh', cap: 'sehwan', mil: 0.8 },
      bahawalpur: { own: 'uch', cap: 'uch', cic: 'bahawal2' },
      nepal: { own: 'kathmandu gorkha', cap: 'kathmandu', cic: 'abhiman_b', mil: 2.2, pers: 'expansionist' },
      manipur: { cic: 'bhagyachandra' },
      ahom: { own: 'garhgaon sadiya nagaon gauhati', cap: 'garhgaon', cic: 'lakshmi_a', mil: 0.8, pers: 'cautious' },
      arakan: { own: 'mrauku', cap: 'mrauku' },
      burma: { own: '@burma', cap: 'ava', cic: 'singu', mil: 1.1 }
    }),
    rels: [['british', 'mysore', 'war', -50], ['british', 'maratha', 'war', -40], ['mysore', 'maratha', 'nap', 10], ['mysore', 'nizam', 15], ['british', 'nizam', -20], ['british', 'bhonsle', 5], ['bhonsle', 'maratha', 15], ['gaekwad', 'maratha', 'war', -25], ['gaekwad', 'british', 'ally', 25], ['mysore', 'travancore', -35], ['travancore', 'british', 'ally', 30], ['mughal', 'sikh', -30], ['mughal', 'amber', -20], ['mughal', 'jat', -25], ['mughal', 'maratha', 5], ['sikh', 'durrani', -40], ['sikh', 'patiala', -5], ['kangra', 'sikh', 0], ['nepal', 'kumaon', -20], ['nepal', 'bhutan', -5], ['british', 'dutch', -20], ['mysore', 'dutch', 10], ['scindia', 'jhansi', 15], ['scindia', 'marwar', -30], ['scindia', 'amber', -25], ['bhopal', 'british', 15], ['gond', 'maratha', -35], ['burma', 'manipur', -40], ['burma', 'arakan', -20]],
    vassals: [['carnatic', 'british', 0.3], ['thanjavur', 'british', 0.25], ['benares', 'british', 0.35], ['awadh', 'british', 0.3], ['rohilla', 'awadh', 0.12], ['bangash', 'awadh', 0.15], ['kamata', 'british', 0.2], ['tripura', 'british', 0.2], ['scindia', 'maratha', 0.05], ['holkar', 'maratha', 0.05], ['jhansi', 'maratha', 0.15], ['mewar', 'maratha', 0.25], ['kota', 'maratha', 0.2], ['cochin', 'mysore', 0.25], ['kolathiri', 'mysore', 0.2], ['bahawalpur', 'durrani', 0.1], ['kalat', 'durrani', 0.05], ['sindh', 'durrani', 0.12], ['jammu', 'sikh', 0.15]]
  });

  S.addEra({
    id: 'e1803', age: 'company', lead: 'british', year: 1803, month: 8, name: 'The Company or the Crown of India', blurb: 'Tipu is dead. The Peshwa has signed away his freedom. The Company now rules from Bengal to Madras, and only Scindia, Holkar, the Bhonsle and young Ranjit Singh at Lahore can still say no.',
    facs: with_(hills('kumaon licchavi kolathiri calicut'), {
      bengal: { n: 'Bengal Rising', whatif: 1, from: 'british', own: 'murshidabad nadia gaur pandua ekdala ghoraghat rajmahal bishnupur midnapore jessore dhaka egarasindur bakla', cap: 'murshidabad', cic: 'wazirali', gold: 620, mil: 1.3, pers: 'honourable', note: 'WHAT IF: Bengal was firmly under the Company in 1803. Here Wazir Ali escapes from Fort William, the Chuar chiefs of Midnapore rise again, and the titular Nawab raises the old flag at Murshidabad.' },
      british: { own: '@bengal midnapore sylhet chittagong @bihar varanasi jaunpur kara badaun gorakhpur kannauj @tondai chandragiri udayagiri penukonda @pandinadu @cholanadu @kongu calicut cannanore mangalore bombay surat @andhra vizag kalinga colombo galle jaffna trinco', cap: 'calcutta', cic: 'wellesley', mil: 0.55, gold: 520, sub: 20 },
      awadh: { own: 'lucknow ayodhya', cap: 'lucknow', cic: 'saadat', mil: 0.8 },
      scindia: { own: 'gwalior ujjain delhi agra hansi ajmer burhanpur chanderi', cap: 'gwalior', cic: 'daulatrao', mil: 1.6, gold: 480 },
      holkar: { own: 'mandu salher', cap: 'mandu', cic: 'yashwant', mil: 3.2, gold: 380 },
      bhonsle: { own: 'nagpur ellichpur chanda ratanpur garha sambalpur @odisha', cap: 'nagpur', cic: 'raghoji2', mil: 1.1 },
      maratha: { n: 'The Peshwa', own: 'pune raigad ahmadnagar solapur dabhol belgaum vasai kalpi', cap: 'pune', cic: 'bajirao2', mil: 0.7, pers: 'cautious' },
      kolhapur: { own: 'kolhapur', cap: 'kolhapur', cic: 'shivaji3', mil: 1.2 },
      siddi: { own: 'janjira', cap: 'janjira' },
      jhansi: { own: 'orchha', cap: 'orchha', cic: 'shivrao' },
      bundela: { own: 'kalinjar', cap: 'kalinjar', mil: 1.2 },
      gaekwad: { own: 'ahmedabad patan cambay', cap: 'ahmedabad', cic: 'anandrao', mil: 0.7 },
      nizam: { own: 'golconda devagiri bidar nanded gulbarga warangal raichur bijapur vijayanagara kurnool', cap: 'golconda', cic: 'sikandarjah', mil: 0.7 },
      mysore: { n: 'Wodeyar Mysore', own: 'mysore bangalore halebidu ikkeri chitradurga', cap: 'mysore', cic: 'purnaiah', gens: 'purnaiah', mil: 0.7, pers: 'cautious' },
      travancore: { own: 'quilon', cap: 'quilon', cic: 'veluthampi', mil: 1.3 },
      cochin: { cic: 'saktan' },
      portuguese: { own: 'goa diu', cap: 'goa', pers: 'cautious' },
      jat: { own: 'bharatpur', cap: 'bharatpur', cic: 'ranjit_b', mil: 2.6 },
      amber: { own: 'amber ranthambore', cap: 'amber', cic: 'jagat', mil: 1.2 },
      marwar: { own: 'jodhpur', cap: 'jodhpur', cic: 'mansingh_r', mil: 1.5 },
      mewar: { own: 'udaipur chittor abu', cap: 'udaipur', cic: 'bhimsingh', mil: 0.7 },
      kota: { own: 'kota', cap: 'kota', cic: 'zalim', mil: 1.5 },
      bikaner: { cic: 'suratsingh' },
      kutch: { cic: 'fatehm', mil: 1.4 },
      bhopal: { own: 'raisen', cap: 'raisen', cic: 'hayat_b' },
      sikh: { n: 'Ranjit Singh’s Lahore', own: 'lahore rohtas', cap: 'lahore', cic: 'ranjit', mil: 2.6, gold: 420 },
      patiala: { own: 'bathinda sirhind', cap: 'sirhind', cic: 'sahibsingh' },
      jammu: { own: 'jammu', cap: 'jammu', mil: 1.3 },
      kangra: { own: 'kangra', cap: 'kangra', cic: 'sansar', mil: 1.8 },
      durrani: { own: 'kabul ghazni kandahar peshawar attock multan srinagar', cap: 'kabul', cic: 'fatehkhan', mil: 0.9, pers: 'cautious' },
      kalat: { own: 'kalat', cap: 'kalat', cic: 'mahmud_kl', mil: 1.2 },
      pathan: { own: 'bannu', cap: 'bannu', mil: 1.5 },
      bahawalpur: { own: 'uch', cap: 'uch', cic: 'bahawal2' },
      sindh: { n: 'Talpurs of Sindh', own: '@sindh', cap: 'sehwan', cic: 'ghulamali' },
      nepal: { own: 'kathmandu gorkha almora', cap: 'kathmandu', cic: 'amarthapa', mil: 2.2, pers: 'expansionist' },
      manipur: { cic: 'marjit' },
      ahom: { own: 'garhgaon sadiya nagaon gauhati', cap: 'garhgaon', cic: 'purnananda', pers: 'cautious' },
      burma: { own: '@burma mrauku', cap: 'ava', cic: 'bodaw', mil: 1.2 },
      lanka: { n: 'Kandy', own: 'kandy polonnaruwa', cap: 'kandy', cic: 'vikramar', mil: 1.6 }
    }),
    rels: [['british', 'scindia', 'war', -40], ['british', 'bhonsle', 'war', -30], ['scindia', 'bhonsle', 'ally', 30], ['holkar', 'scindia', -35], ['holkar', 'british', -35], ['holkar', 'maratha', -30], ['holkar', 'jat', 25], ['jat', 'british', -15], ['sikh', 'durrani', -38], ['sikh', 'nepal', -20], ['sikh', 'kangra', -20], ['sikh', 'patiala', -15], ['nepal', 'garhwal', 'war', -40], ['nepal', 'kangra', -30], ['lanka', 'british', 'war', -40], ['burma', 'ahom', -20], ['burma', 'manipur', -30], ['sikh', 'british', 0], ['amber', 'marwar', -20], ['bengal', 'british', 'war', -60], ['bengal', 'scindia', 25], ['bengal', 'holkar', 30], ['bengal', 'nepal', 10]],
    vassals: [['awadh', 'british', 0.35], ['maratha', 'british', 0.2], ['gaekwad', 'british', 0.2], ['nizam', 'british', 0.25], ['mysore', 'british', 0.3], ['travancore', 'british', 0.25], ['cochin', 'british', 0.25], ['kamata', 'british', 0.2], ['tripura', 'british', 0.2], ['jhansi', 'maratha', 0.15], ['mewar', 'scindia', 0.25], ['nala', 'bhonsle', 0.1], ['bahawalpur', 'durrani', 0.1], ['kalat', 'durrani', 0.05]]
  });

  /* ================= British India and the states under it ================= */
  const PROV = '@bihar @bengal midnapore sylhet chittagong gauhati nagaon garhgaon sadiya maibang mrauku @odisha sambalpur kalinga vizag @andhra @seema @tondai -pondicherry @cholanadu @pandinadu @kongu calicut cannanore mangalore vijayanagara belgaum solapur ahmadnagar pune salher raigad dabhol vasai bombay surat ahmedabad cambay @sindh delhi hansi agra badaun kannauj kara varanasi jaunpur gorakhpur kalpi ajmer garhwal almora garha @lanka';
  const PUNJAB = ' lahore multan attock rohtas peshawar kangra', LATER = ' lucknow ayodhya nagpur chanda ratanpur ellichpur bijapur burhanpur prome pegu';
  const STATE = { amber: 'amber ranthambore', marwar: 'jodhpur', mewar: 'udaipur chittor', bikaner: 'bikaner', jaisalmer: 'jaisalmer', kota: 'kota', jat: 'bharatpur', scindia: 'gwalior ujjain chanderi', holkar: 'mandu', bhopal: 'raisen', baghela: 'rewa', bundela: 'kalinjar orchha', kutch: 'bhuj', gaekwad: 'patan', nizam: 'golconda warangal devagiri nanded bidar gulbarga raichur', mysore: 'mysore bangalore halebidu chitradurga ikkeri', travancore: 'quilon', cochin: 'cochin', kolhapur: 'kolhapur', siddi: 'janjira', bahawalpur: 'uch', patiala: 'bathinda sirhind', jammu: 'jammu srinagar leh', manipur: 'imphal', tripura: 'tripura', kamata: 'kamata', nala: 'bastar', kalat: 'kalat' };
  const NAMES = { nala: 'Bastar', kamata: 'Cooch Behar', bundela: 'Bundelkhand States', kota: 'Kota and Bundi', jammu: 'Jammu and Kashmir' };
  const states = (skip, extra) => { const o = {}, no = skip.split(' '); for (const k in STATE) if (!no.includes(k)) o[k] = { n: NAMES[k], own: STATE[k], mil: 0.55, pers: 'cautious' }; return with_(o, extra); };
  const loyal = (o, more) => Object.keys(o).filter((k) => STATE[k]).map((k) => [k, 'british', k === 'nizam' || k === 'mysore' ? 0.15 : 0.1]).concat(more || []);

  const F45 = states('jammu nala kalat', {
    sikh: { n: 'The Lahore Durbar', own: 'lahore multan peshawar attock rohtas srinagar kangra', cap: 'lahore', cic: 'tejsingh', mil: 2.6, gold: 640, pers: 'honourable', note: 'The Khalsa army is the best in Asia. Two of the men who command it are writing to the enemy.' },
    british: { own: PROV + ' -sambalpur', cap: 'calcutta', cic: 'gough', mil: 0.42, gold: 560, sub: 24 },
    jammu: { n: 'Gulab Singh of Jammu', own: 'jammu leh', cap: 'jammu', cic: 'gulab', mil: 1.7 },
    awadh: { own: 'lucknow ayodhya', cap: 'lucknow', mil: 0.7, pers: 'cautious' },
    maratha: { n: 'Raja of Satara', own: 'bijapur', cap: 'bijapur', mil: 0.6, pers: 'cautious' },
    bhonsle: { own: 'nagpur chanda ratanpur', cap: 'nagpur', mil: 0.7 },
    scindia: { own: 'gwalior ujjain chanderi burhanpur', cic: 'jayajirao' },
    nizam: { own: STATE.nizam + ' ellichpur' },
    holkar: { cic: 'tukoji2' }, bhopal: { cic: 'sikandar_bg' }, amber: { cic: 'ramsingh_j' }, patiala: { cic: 'karam_pt', mil: 0.9 },
    jhansi: { own: 'orchha', cap: 'orchha', mil: 0.7, pers: 'cautious' }, bundela: { own: 'kalinjar' },
    nala: { n: 'Bastar', own: 'bastar', cap: 'bastar', mil: 0.8 },
    nepal: { own: 'kathmandu gorkha', cap: 'kathmandu', cic: 'jang', mil: 1.8 },
    bhutan: { own: 'punakha', cap: 'punakha', mil: 1.4 },
    nagahills: { own: 'kohima', cap: 'kohima', mil: 1.6 },
    burma: { own: '@burma', cap: 'ava', cic: 'tharrawaddy', pers: 'cautious' },
    durrani: { n: 'Dost Mohammad’s Kabul', own: 'kabul ghazni', cap: 'kabul', cic: 'dost', mil: 1.6 },
    kabulm: { n: 'Sardars of Kandahar', own: 'kandahar', cap: 'kandahar', cic: 'kohandil', mil: 1.5 },
    kalat: { own: 'kalat', cap: 'kalat', mil: 1.3 },
    pathan: { own: 'bannu', cap: 'bannu', mil: 1.6 },
    portuguese: { own: 'goa diu', cap: 'goa', pers: 'cautious' }, french: { n: 'French India', own: 'pondicherry', cap: 'pondicherry', pers: 'cautious' }
  });
  S.addEra({
    id: 'e1845', age: 'company', lead: 'sikh', year: 1845, month: 12, name: 'The Last Kingdom', blurb: 'Ranjit Singh has been dead six years and four of his heirs have followed him, none of them quietly. His army, eighty thousand men with guns as good as any in Europe, has crossed the Sutlej. Everything else in India already belongs to the Company or takes its orders.', noGen: ['mathabar'],
    facs: F45,
    rels: [['sikh', 'british', 'war', -50], ['sikh', 'durrani', -35], ['sikh', 'pathan', -30], ['durrani', 'british', -25], ['durrani', 'kabulm', 5], ['kabulm', 'british', -25], ['nepal', 'british', -10], ['burma', 'british', -20], ['nagahills', 'british', -15], ['bhutan', 'british', -20], ['kalat', 'british', -10], ['british', 'portuguese', 15], ['british', 'french', 5]],
    vassals: loyal(F45, [['awadh', 'british', 0.25], ['maratha', 'british', 0.15], ['bhonsle', 'british', 0.2], ['jhansi', 'british', 0.15], ['nala', 'bhonsle', 0.1], ['jammu', 'sikh', 0.15]]).filter((v) => !(v[1] === 'british' && (v[0] === 'jammu' || v[0] === 'nala' || v[0] === 'kalat')))
  });

  /* ================= Empire and freedom ================= */
  const F57 = states('bundela', {
    mughal: { n: 'Delhi under the Rebels', own: 'delhi hansi', cap: 'delhi', cic: 'bakhtkhan', mil: 4, gold: 520, pers: 'honourable', note: 'Bahadur Shah was eighty-one and wrote better verse than orders. The regiments that rode in from Meerut made him Emperor of India again.' },
    awadh: { n: 'Birjis Qadr’s Awadh', own: 'lucknow ayodhya', cap: 'lucknow', cic: 'hazratmahal', mil: 3.6, gold: 480, pers: 'honourable' },
    nana: { own: 'kannauj kalpi', cap: 'kannauj', cic: 'tatya', mil: 2.8, gold: 420, note: 'Kannauj stands here for Cawnpore, a few miles down the Ganges.' },
    rohilla: { n: 'Khan Bahadur’s Bareilly', own: 'badaun', cap: 'badaun', cic: 'khanbahadur', mil: 2.4, pers: 'honourable' },
    jagdishpur: { own: 'rohtasgarh', cap: 'rohtasgarh', cic: 'kunwar', mil: 2.2, gold: 320 },
    jhansi: { own: 'orchha', cap: 'orchha', cic: 'lakshmibai', mil: 3, gold: 380, note: 'Rani Lakshmibai governed Jhansi through the summer and wrote to the British for help against her neighbours. No answer came, and in March 1858 an army did.' },
    bundela: { n: 'Bundelkhand States', own: 'kalinjar', cap: 'kalinjar', mil: 0.9, pers: 'cautious' },
    british: { own: PROV + PUNJAB + ' nagpur chanda ratanpur ellichpur bijapur burhanpur prome pegu -delhi -hansi -kannauj -kalpi -badaun -rohtasgarh', cap: 'calcutta', cic: 'havelock', mil: 0.36, gold: 420, sub: 30 },
    scindia: { cic: 'jayajirao' }, holkar: { cic: 'tukoji2' }, bhopal: { cic: 'sikandar_bg' }, amber: { cic: 'ramsingh_j' }, nizam: { cic: 'salarjung' }, patiala: { cic: 'narinder', mil: 1.3 }, jammu: { cic: 'ranbir' }, manipur: { cic: 'chandrakirti' },
    nepal: { n: 'Nepal', own: 'kathmandu gorkha', cap: 'kathmandu', cic: 'jang', mil: 2 },
    bhutan: { own: 'punakha', cap: 'punakha', mil: 1.4 },
    nagahills: { own: 'kohima', cap: 'kohima', cic: 'khonoma', mil: 1.6 },
    burma: { n: 'Mindon’s Burma', own: 'ava', cap: 'ava', cic: 'mindon', mil: 1.5, pers: 'cautious' },
    durrani: { n: 'Afghanistan', own: 'kabul ghazni kandahar', cap: 'kabul', cic: 'dost', mil: 1.4, pers: 'cautious' },
    pathan: { own: 'bannu', cap: 'bannu', mil: 1.5 },
    portuguese: { own: 'goa diu', cap: 'goa', pers: 'cautious' }, french: { n: 'French India', own: 'pondicherry', cap: 'pondicherry', pers: 'cautious' }
  });
  S.addEra({
    id: 'e1857', age: 'crown', lead: 'mughal', year: 1857, month: 7, name: 'The Great Rising', blurb: 'The Bengal Army has turned its muskets round. Delhi has an emperor again, Lucknow’s Residency is under siege, Nana Sahib is Peshwa at Cawnpore and old Kunwar Singh is about to ride. The Company has a few thousand Europeans near enough to matter, the telegraph, and the Punjab.',
    facs: F57,
    rels: [['mughal', 'british', 'war', -60], ['awadh', 'british', 'war', -60], ['nana', 'british', 'war', -60], ['rohilla', 'british', 'war', -50], ['jagdishpur', 'british', 'war', -50], ['jhansi', 'british', -40], ['mughal', 'awadh', 'ally', 35], ['mughal', 'nana', 'ally', 30], ['mughal', 'rohilla', 'ally', 35], ['mughal', 'jagdishpur', 'ally', 25], ['awadh', 'nana', 'ally', 30], ['awadh', 'rohilla', 'ally', 25], ['awadh', 'jagdishpur', 'ally', 25], ['nana', 'rohilla', 'ally', 20], ['nana', 'jagdishpur', 'ally', 25], ['nana', 'jhansi', 'ally', 40], ['jhansi', 'bundela', -30], ['nepal', 'british', 'ally', 25], ['nepal', 'awadh', -20], ['durrani', 'british', 10], ['burma', 'british', -15], ['nagahills', 'british', -20], ['bhutan', 'british', -20], ['pathan', 'british', -20], ['mughal', 'patiala', -30], ['mughal', 'scindia', -5], ['british', 'portuguese', 10], ['british', 'french', 5]],
    vassals: loyal(F57)
  });

  const F79 = states('', {
    british: { n: 'British Indian Empire', own: PROV + PUNJAB + LATER + ' kandahar', cap: 'calcutta', cic: 'roberts', mil: 0.36, gold: 640, sub: 30, note: 'Troops from Kandahar to Rangoon. Ceylon was governed from London, not Calcutta, but its garrison is counted here.' },
    durrani: { n: 'Afghanistan', own: 'kabul ghazni', cap: 'kabul', cic: 'mohammadjan', mil: 4.6, gold: 560, pers: 'honourable' },
    nagahills: { n: 'Khonoma and its Allies', own: 'kohima', cap: 'kohima', cic: 'khonoma', mil: 2.6 },
    pathan: { own: 'bannu', cap: 'bannu', mil: 2, note: 'Bannu town was a British cantonment. It stands here for the free tribes in the hills above it.' },
    burma: { n: 'Thibaw’s Burma', own: 'ava', cap: 'ava', cic: 'thibaw', mil: 1.6, pers: 'cautious' },
    scindia: { cic: 'jayajirao' }, holkar: { cic: 'tukoji2' }, bhopal: { cic: 'shahjahan_b' }, amber: { cic: 'ramsingh_j' }, marwar: { cic: 'pratap_jo' }, nizam: { cic: 'salarjung' }, jammu: { cic: 'ranbir' }, manipur: { cic: 'chandrakirti' },
    nepal: { n: 'Nepal', own: 'kathmandu gorkha', cap: 'kathmandu', cic: 'ranodip', mil: 1.8 },
    bhutan: { own: 'punakha', cap: 'punakha', mil: 1.4 },
    portuguese: { own: 'goa diu', cap: 'goa', pers: 'cautious' }, french: { n: 'French India', own: 'pondicherry', cap: 'pondicherry', pers: 'cautious' }
  });
  S.addEra({
    id: 'e1879', age: 'crown', lead: 'british', year: 1879, month: 9, name: 'The Empress and the Amir', blurb: 'Victoria is Empress of India. The envoy she sent to Kabul has been dead a week, killed with his escort in the Residency, and General Roberts is hauling guns over the Shutargardan pass. In the Naga hills the village of Khonoma has built stone forts and stopped paying tribute.',
    facs: F79,
    rels: [['british', 'durrani', 'war', -55], ['british', 'nagahills', 'war', -40], ['british', 'burma', -30], ['british', 'pathan', -35], ['durrani', 'pathan', 'ally', 30], ['nepal', 'british', 'ally', 30], ['bhutan', 'british', -5], ['burma', 'manipur', -20], ['nagahills', 'manipur', -15], ['british', 'portuguese', 15], ['british', 'french', -5]],
    vassals: loyal(F79)
  });

  const F15 = states('', {
    ghadar: { whatif: 1, own: 'lahore rohtas bathinda kangra', cap: 'lahore', cic: 'sarabha', mil: 2.4, gold: 620, sub: 14, note: 'WHAT IF: the rising was fixed for 21 February 1915 and betrayed by an informer named Kirpal Singh. Here nobody talks, and the regiments at Lahore, Ferozepur and Mian Mir rise on the night.' },
    jugantar: { whatif: 1, own: 'calcutta satgaon nadia jessore dhaka balasore', cap: 'calcutta', cic: 'jatin', mil: 1.6, gold: 620, sub: 14, note: 'WHAT IF: Bagha Jatin was waiting for a German arms ship, the Maverick, that never came. Here it does, and Calcutta rises with the Punjab.' },
    british: { n: 'British Indian Empire', own: PROV + PUNJAB + LATER + ' ava kohima', cap: 'delhi', cic: 'duff', mil: 0.22, gold: 640, sub: 30, note: 'Most of the army is in France and Mesopotamia. For a time fewer than fifteen thousand British regulars were left in the whole country.' },
    pathan: { own: 'bannu', cap: 'bannu', cic: 'turangzai', mil: 4, gold: 360, note: 'Bannu stands here for the free tribes in the hills above it.' },
    durrani: { n: 'Afghanistan', own: 'kabul ghazni kandahar', cap: 'kabul', cic: 'habibullah', mil: 1.8, pers: 'cautious' },
    marwar: { cic: 'pratap_jo' }, bikaner: { cic: 'gangasingh' }, scindia: { cic: 'madho2' }, nizam: { cic: 'mirosman' }, patiala: { own: 'bathinda sirhind' },
    nepal: { n: 'Nepal', own: 'kathmandu gorkha', cap: 'kathmandu', cic: 'chandra_s', mil: 2.2 },
    bhutan: { own: 'punakha', cap: 'punakha', mil: 1.2 },
    portuguese: { own: 'goa diu', cap: 'goa', pers: 'cautious' }, french: { n: 'French India', own: 'pondicherry', cap: 'pondicherry', pers: 'cautious' }
  });
  S.addEra({
    id: 'e1915', age: 'crown', lead: 'ghadar', year: 1915, month: 2, name: 'The Ghadar Year', blurb: 'The Army is in France. Thousands of Punjabis have sailed home from California and Canada to start a rising, and in Bengal Jatin Mukherjee is waiting for a German ship. In the real year an informer stopped the first and the ship never came. Most of India’s freedom struggle was fought without weapons. This is about the men who thought it could not be.',
    facs: F15,
    rels: [['ghadar', 'british', 'war', -60], ['jugantar', 'british', 'war', -60], ['ghadar', 'jugantar', 'ally', 45], ['ghadar', 'pathan', 30], ['ghadar', 'durrani', 20], ['ghadar', 'patiala', -30], ['jugantar', 'french', 15], ['pathan', 'british', 'war', -45], ['durrani', 'pathan', 25], ['durrani', 'british', -15], ['nepal', 'british', 'ally', 40], ['bhutan', 'british', 'ally', 20], ['british', 'portuguese', 15], ['british', 'french', 'ally', 40]],
    vassals: loyal(F15)
  });

  const F44 = states('', {
    british: { n: 'British Indian Empire', own: PROV + PUNJAB + LATER + ' kohima -mrauku -prome -pegu -sadiya -raigad', cap: 'delhi', cic: 'slim', mil: 0.4, gold: 700, sub: 45, u: 'rifle imphal;rifle imphal;howz imphal;tank imphal;rifle kohima;irreg kohima;rifle chittagong;rifle chittagong;tank chittagong' },
    japan: { own: 'ava pegu mrauku', cap: 'ava', cic: 'mutaguchi', mil: 4.6, gold: 640, sub: 30, note: 'Three divisions carrying three weeks’ rice. The fourth week was to be eaten out of captured British stores.' },
    ina: { own: 'prome', cap: 'prome', cic: 'netaji_sc', mil: 4, gold: 480, sub: 16, note: 'The Indian National Army’s headquarters had moved to Rangoon in January. Prome stands here for its camps in Burma.' },
    xforce: { own: 'sadiya', cap: 'sadiya', cic: 'stilwell', mil: 5, gold: 520, sub: 24, note: 'Chinese divisions trained at Ramgarh in Bihar, fighting down the new road from Ledo.' },
    prati: { own: 'raigad', cap: 'raigad', cic: 'nanapatil', mil: 1.6, gold: 200, note: 'A parallel government ran in the villages of Satara from 1943 to 1946, with its own courts. Raigad stands here for that country.' },
    pathan: { n: 'The Faqir of Ipi’s Tribes', own: 'bannu', cap: 'bannu', cic: 'ipi', mil: 2.4 },
    durrani: { n: 'Afghanistan', own: 'kabul ghazni kandahar', cap: 'kabul', cic: 'shahmahmud', mil: 1.6, pers: 'cautious' },
    amber: { cic: 'mansingh2' }, nizam: { cic: 'mirosman' }, manipur: { mil: 0.8 },
    nepal: { n: 'Nepal', own: 'kathmandu gorkha', cap: 'kathmandu', cic: 'juddha', mil: 2.2 },
    bhutan: { own: 'punakha', cap: 'punakha', mil: 1.2 },
    portuguese: { own: 'goa diu', cap: 'goa', pers: 'cautious' }, french: { n: 'French India', own: 'pondicherry', cap: 'pondicherry', pers: 'cautious' }
  });
  S.addEra({
    id: 'e1944', age: 'crown', lead: 'ina', year: 1944, month: 3, name: 'The Road to Delhi', blurb: 'The Japanese Fifteenth Army is over the Chindwin, and Subhas Chandra Bose’s Indian National Army marches with it toward Imphal. Two million other Indians wear the King’s uniform, all volunteers. Gandhi and most of the Congress have been in prison since 1942 for telling the British to leave, without a gun among them. Bengal has just buried the dead of a famine.',
    facs: F44,
    rels: [['british', 'japan', 'war', -60], ['british', 'ina', 'war', -50], ['japan', 'ina', 'ally', 35], ['xforce', 'japan', 'war', -60], ['xforce', 'british', 'ally', 30], ['xforce', 'ina', 'war', -30], ['british', 'prati', -45], ['british', 'pathan', -40], ['ina', 'prati', 30], ['ina', 'pathan', 15], ['nepal', 'british', 'ally', 40], ['nepal', 'japan', 'war', -30], ['durrani', 'british', 0], ['bhutan', 'british', 20], ['british', 'portuguese', 10], ['british', 'french', 'ally', 30]],
    vassals: loyal(F44)
  });
})();
