// The people of each starting year: five typical lives and one witness.
// Life card: [title, text, how sure (3 well recorded, 2 partly, 1 thin), source].
// The lives are typical, not real persons. Witness: { who, when, text, quote, src };
// quote is true only where the words were checked against the printed translation.
(function () {
  'use strict';
  const S = window.SAM = window.SAM || {};
  const P = S.PEOPLE = {};
  const ROLES = S.LIVES = ['farmer', 'maker', 'soldier', 'trader', 'woman'];
  const add = (id, see, ...lives) => {
    P[id] = { see: { who: see[0], when: see[1], text: see[2], quote: !!see[3], src: see[4] },
      lives: lives.map((l, i) => ({ role: ROLES[i], title: l[0], text: l[1], sure: l[2], src: l[3] })) };
  };
  const MEG = 'Megasthenes, in later Greek writers', ART = 'Arthashastra (date debated; finished centuries later)';

  // ---------------------------------------------------------------- Maurya
  add('b321', ['Megasthenes, Greek envoy', 'about 300 BC', 'the tillers of the soil, even when battle is raging in their neighbourhood, are undisturbed by any sense of danger', 1, 'Megasthenes, tr. McCrindle'],
    ['A farmer on the Ganga plain', 'Lives in the village with the family and hardly ever goes to town. Grows rice and barley and pays the king a tribute on the land. The Greek envoy says armies left farmers alone. That may be too kind.', 2, MEG],
    ['An armourer', 'Most craftsmen pay tax on what they make. Those who build weapons and ships for the king are paid by him instead, and may work for nobody else.', 2, MEG],
    ['A foot soldier', 'Paid by the king in peace as well as war, with others to cook and to care for the animals. Between campaigns, the envoy says, soldiers idle and drink.', 2, MEG],
    ['A trader at the city gate', 'Pays in small silver pieces stamped with marks. A toll is due at the gate, and officials check weights and measures.', 2, 'Coins found in the ground; ' + ART],
    ['A widow who spins', 'The handbook of government tells officials to give spinning to widows and to women who cannot leave home, and to pay by the fineness of the thread.', 2, ART]);
  add('b305', ['Megasthenes, Greek envoy', 'about 300 BC', 'Their houses and property they generally leave unguarded.', 1, 'Megasthenes, tr. McCrindle'],
    ['A farmer by a canal', 'Officials measure the land and inspect the sluices, so that each field gets its share of water. In return the king takes his part of the crop.', 2, MEG],
    ['A carpenter of Pataliputra', 'The capital stands behind a wall of timber with towers and a ditch. Diggers have found its great beams still in the ground. Keeping it sound is endless work.', 3, 'Megasthenes; excavations at Patna'],
    ['An elephant driver', 'Sits on the neck while three archers fight from behind. The beasts belong to the king, and looking after one takes a small crew every day of the year.', 2, MEG],
    ['A stallholder', 'City officers watch the sales and take a tenth of the price. The envoy claims that cheating on this tax was punished with death.', 2, MEG],
    ['A woman of the king’s guard', 'Women guard the king inside the palace and ride armed to the hunt beside him. They were an exception. We know little of what they thought of it.', 2, MEG]);
  add('b262', ['Ashoka, king of Magadha', 'about 256 BC', 'In his own rock edict the king counts the cost of Kalinga: 150,000 people carried off, 100,000 killed, and many times that number dead. He says he regrets it. At the rocks in Kalinga itself this text was left out.', 0, 'Rock Edict XIII'],
    ['A farmer of Kalinga', 'If the king’s own count is right, 150,000 people were marched away. The edict does not say where, or whether any came back. Their fields would have stood empty.', 2, 'Rock Edict XIII'],
    ['A stone polisher', 'Cuts tall pillars from hard sandstone and rubs them until they shine like glass. They then travel hundreds of kilometres by river and road.', 3, 'The pillars themselves'],
    ['A soldier home from Kalinga', 'The king now praises victory by goodness over victory by arms. But he keeps the army, and warns the forest peoples that he still has power to punish.', 2, 'Rock Edict XIII'],
    ['A carter on the royal road', 'The king says he has planted banyans for shade along the roads, dug wells and built rest houses for people and animals.', 3, 'Pillar Edict VII'],
    ['A mother at a birth', 'She holds small ceremonies for births, weddings and journeys. The king grumbles that women do many such things, and that they bring little reward.', 3, 'Rock Edict IX']);
  add('b185', ['The donors of Bharhut', '2nd century BC', 'The stone railing of the Bharhut stupa carries short inscriptions naming the people who paid for its parts. Many are not kings but nuns, monks and lay followers, and a good number are women.', 0, 'Bharhut inscriptions'],
    ['A farmer of central India', 'No text describes this life closely. Carvings show thatched huts, bullocks and two-wheeled carts that would not look strange two thousand years later.', 1, 'Carvings at Bharhut and Sanchi'],
    ['A maker of clay figures', 'Presses small figures of women and goddesses from moulds, by the hundred. Many homes could afford one, and they turn up in most towns of the age.', 3, 'Finds from north Indian towns'],
    ['A soldier of the new king', 'His general killed the last Maurya king at a parade of the army, later books say. What the ranks were told about it, nobody wrote down.', 1, 'Puranas; Bana’s Harshacharita (7th century)'],
    ['A trader giving to a stupa', 'Towns on the trade roads grow, and merchants spend part of the profit on stone for the Buddha’s monuments, with their names cut into it.', 2, 'Bharhut and Sanchi inscriptions'],
    ['A nun with money of her own', 'She has left her family, but she still gives gifts under her own name and names her home town. So some nuns kept property.', 2, 'Sanchi and Bharhut inscriptions']);

  // ---------------------------------------------------------------- Kushan
  add('b150', ['Heliodorus, Greek envoy', 'about 113 BC', 'A Greek from Taxila set up a pillar to the god Vasudeva at Vidisha and called himself a worshipper. The people whom war had brought to India were becoming part of it.', 0, 'Besnagar pillar inscription'],
    ['A farmer of the Punjab', 'The rulers now have Greek names. Coins carry Greek on one side and an Indian script on the other. The plough and the wheat stay the same.', 1, 'Indo-Greek coins'],
    ['A die cutter at the mint', 'Cuts a king’s face, no larger than a thumbnail, so well that historians know some rulers only from this work.', 3, 'Indo-Greek coins'],
    ['A hired horseman', 'Serves whoever pays. Small kingdoms rise and fall quickly in the north-west. A line of a Sanskrit grammar mentions Greeks besieging Saketa.', 1, 'Patanjali’s Mahabhashya (date debated)'],
    ['A merchant of Taxila', 'Stands where roads from Iran, Central Asia and the Ganga meet. Excavators found streets of houses and shops laid out in a grid.', 2, 'Excavations at Sirkap, Taxila'],
    ['A householder in a town', 'Grinds grain and keeps the household fires. Archaeologists find her querns, pots and bangles. Her name is almost never found.', 1, 'Finds from early towns']);
  add('b45', ['The ivory workers of Vidisha', '1st century BC', 'A short inscription on the south gateway at Sanchi says that the ivory workers of Vidisha did the carving. It is a rare case of craftsmen named on their own work.', 0, 'Sanchi inscription'],
    ['A farmer of Kalinga', 'King Kharavela boasts of repairing a canal and letting people off their taxes. His inscription is worn, and scholars read it in different ways.', 2, 'Hathigumpha inscription (date debated)'],
    ['An ivory carver', 'Belongs to a guild and passes the craft to a son. A hand used to tusks of ivory also cuts the crowded scenes on a stone gateway.', 2, 'Sanchi inscriptions'],
    ['A Shaka rider', 'His people have moved south from Central Asia over several generations. He fights from the saddle with a bow, far from any place his grandparents knew.', 1, 'Coins and inscriptions of the Shakas'],
    ['A pepper trader of the south', 'Ships from Egypt have begun to use the monsoon wind and cross straight to India. They come for pepper and leave gold and silver coin behind.', 2, 'Strabo; Roman coins found in south India'],
    ['A woman poet of the Tamil land', 'Some of the Sangam poems of love and war are by women. They sing of waiting, of hunger and of sons sent to battle.', 2, 'Sangam poems (dates debated)']);
  add('e130', ['A Greek-speaking sea trader', 'about AD 50', 'They send large ships to these market-towns on account of the great quantity and bulk of pepper and malabathrum.', 1, 'Periplus of the Erythraean Sea, tr. Schoff'],
    ['A farmer near Nashik', 'Kings give the tax of whole villages to monks in rock-cut caves. The farmer goes on ploughing. Only the one who collects has changed.', 2, 'Nashik cave inscriptions'],
    ['A weaver of Govardhana', 'The guild is trusted like a bank. About AD 120 a prince left 3,000 coins with two weavers’ guilds, and the interest was to pay for monks’ robes.', 3, 'Inscription of Ushavadata, Nashik'],
    ['A soldier of the Satavahanas', 'His king fights the Shakas for the ports and passes of the west. One ruler had the silver coins of his beaten enemy struck again with his own marks.', 2, 'Jogalthambi coin hoard'],
    ['A merchant of Bharuch', 'Ships out cotton cloth, ivory and pepper. Takes in wine, coral, glass and coin. Pilots go out to meet foreign ships because the river mouth is dangerous.', 3, 'Periplus of the Erythraean Sea'],
    ['A woman giving to the caves', 'At the western caves, wives, mothers and nuns pay for a pillar or a cistern and have it recorded in their own names.', 3, 'Inscriptions at Karle, Kanheri and Nashik']);
  add('e250', ['Bodhisiri, a lay woman', '3rd century', 'At Nagarjunakonda a woman named Bodhisiri, who does not seem to be of royal blood, paid for a shrine for monks from Ceylon. Her inscription lists her other gifts and the relatives who share the merit.', 0, 'Nagarjunakonda inscription (Epigraphia Indica XX)'],
    ['A farmer on the Krishna', 'Grows rice between river and dry hills. Inscriptions record gifts of land to monks and priests far more often than they mention those who worked it.', 1, 'Inscriptions of the lower Krishna'],
    ['A stone carver', 'Works pale limestone into scenes of markets, boats and palaces. They are among our best pictures of how people then dressed.', 3, 'Sculpture of Amaravati and Nagarjunakonda'],
    ['A soldier of a small king', 'The large kingdoms have broken up. He may serve three rulers in a lifetime, and little is recorded of any of them.', 1, 'Coins and scattered inscriptions'],
    ['A merchant facing thinner trade', 'Fewer new Roman coins reach India than before. Trade with Ceylon and South-East Asia still gives a living to those who can change.', 2, 'Coin finds'],
    ['A woman who builds', 'Around Nagarjunakonda most of the great gifts to Buddhist houses come from women, while their husbands make offerings to other gods.', 3, 'Nagarjunakonda inscriptions']);

  // ---------------------------------------------------------------- Gupta
  add('e350', ['Harishena, court poet', 'about 350', 'His poem of praise on the Allahabad pillar lists king after king beaten, uprooted or made to pay by Samudragupta. Of the people who lived under those kings it says nothing at all.', 0, 'Allahabad pillar inscription'],
    ['A farmer of Magadha', 'Law books of the age speak of a sixth of the crop as the king’s share. They give the rule. What the collector really took, we cannot know.', 2, 'Law books of the Gupta age'],
    ['A goldsmith', 'The king’s gold coins show him with a battle-axe, or playing a lute. They are fine work, and worth far more than most people ever held.', 3, 'Gupta gold coins'],
    ['An archer on the southern march', 'The army goes deep into the south, beats the kings there and then gives them back their thrones. For him it was a very long walk.', 2, 'Allahabad pillar inscription'],
    ['A town merchant', 'Shells from distant islands serve as small change, since a gold coin is no use for buying vegetables.', 2, 'Faxian, about 400'],
    ['A young wife', 'The law books tell women to obey father, husband and son in turn. That they repeat it so often suggests that not everyone did.', 2, 'Laws of Manu; Narada']);
  add('e395', ['Faxian, Chinese pilgrim', 'about 400', 'only those who cultivate the royal land have to pay (a portion of) the grain from it. If they want to go, they go; if they want to stay on, they stay.', 1, 'Faxian, tr. Legge'],
    ['A farmer of the middle country', 'The pilgrim found people well off and free to move. He was a guest who stayed in monasteries, so he may not have met the poorest.', 2, 'Faxian'],
    ['An iron worker', 'Smiths can forge a pillar of more than six tonnes that has stood in the open for some 1,600 years with very little rust.', 3, 'The iron pillar now in Delhi'],
    ['A guard of the king', 'Faxian says that the king’s guards and attendants have salaries, and that even rebels lose a hand and not their lives.', 2, 'Faxian'],
    ['A Chandala at the gate', 'Lives outside the town and is allowed only hunting, fishing and selling meat. On entering a market such a person must strike a piece of wood, so that others can keep away.', 3, 'Faxian'],
    ['A sick woman with no family', 'In the capital she can go to a house paid for by the well-to-do. The pilgrim says the poor, orphans and the ill got food and medicine there.', 2, 'Faxian']);
  add('e455', ['The dam builders of Girnar', '455 to 456', 'Heavy rain broke the old Sudarshana dam in Gujarat. The inscription says that people were in despair, and that the governor’s son had the breach mended within about two months.', 0, 'Junagadh inscription of Skandagupta'],
    ['A farmer below a dam', 'One wall of earth and stone, already some seven hundred years old, holds the water for the fields. When it bursts, the year’s crop can go with it.', 3, 'Junagadh inscriptions'],
    ['A silk weaver of Mandasor', 'The guild moved here from Gujarat and built a temple of the Sun in 437. When trade changed, some became archers, astrologers or story-tellers. In 473 they repaired the temple.', 3, 'Mandasor inscription'],
    ['A soldier facing the Hunas', 'Skandagupta’s inscription says he spent a night of the crisis on bare earth. His men will have known many such nights.', 2, 'Bhitari pillar inscription'],
    ['A member of the oil pressers\' guild', 'Takes gifts of money that must never be spent. The interest buys oil to keep a temple lamp burning for ever. That was the plan, at least.', 3, 'Indore copper plate, 465'],
    ['A wife dressed in silk', 'The weavers’ own poem says that youth, gold and flowers do not make a woman complete until she puts on a pair of silk garments. It is one of the oldest advertisements in India.', 3, 'Mandasor inscription']);
  add('e510', ['The widow of Goparaja', '510', 'A pillar at Eran says that Goparaja fell in a great battle there, and that his wife, devoted to him, went with him into the fire. It is among the earliest dated records of a widow’s burning.', 0, 'Eran pillar inscription'],
    ['A farmer on the road of armies', 'Within a few years Eran has a Gupta lord and then a Huna overlord. Each inscription is dated by a different ruler.', 2, 'Eran inscriptions'],
    ['A stone mason', 'Still cuts images for temples while the dynasty above him changes. The great boar at Eran has the name of the Huna king Toramana on its chest.', 3, 'Eran boar inscription'],
    ['A soldier under Goparaja', 'Fought beside a chief whose name is remembered because someone paid for a stone. The ranks have none.', 2, 'Eran pillar inscription'],
    ['A merchant of the north-west', 'The gold coin in his purse holds less gold than his grandfather’s did. War on the roads makes each journey dearer.', 2, 'Late Gupta coins'],
    ['A widow', 'The fire was not the usual fate. Law books mostly tell a widow to live plainly and not to marry again, which could mean many years of want.', 2, 'Law books of the Gupta age']);

  // ---------------------------------------------------------------- After the Guptas
  add('e575', ['Cosmas, a trader turned monk', 'about 550', 'His book lists the ports of western India, and five on the pepper coast. He had it from sailing men; whether he ever landed in India himself is not certain.', 0, 'Cosmas Indicopleustes, Christian Topography'],
    ['A farmer of a granted village', 'The king gives the village to a learned family by a deed on copper plates. Taxes, and often unpaid work, are now owed to them.', 2, 'Copper-plate grants'],
    ['A temple cutter of Badami', 'Starts at the top of a cliff and carves downwards. One wrong blow cannot be mended, since the hall is a single piece with the hill.', 3, 'Cave of Mangalesha, Badami, 578'],
    ['A soldier of a hill fort', 'Holds a rock above a lake for the Chalukya kings. He guards a gate, a grain store and a stair, and waits.', 1, 'The fort at Badami'],
    ['A pepper merchant', 'Loads pepper for Persia and the Red Sea. Christians from Persia live in some ports of the coast, with their own priests.', 2, 'Cosmas Indicopleustes'],
    ['A woman in the fields', 'A handbook on the stars from this century looks for signs of good rain, since a late monsoon means hunger. Transplanting rice is work for many hands.', 1, 'Varahamihira, Brihat Samhita']);
  add('e610', ['Bana, a writer at Harsha’s court', 'about 640', '‘Where’s the king?’ ‘What right has he to be king?’ ‘What a king!’', 1, 'Harshacharita, tr. Cowell and Thomas: villagers whose ripe grain the army has taken'],
    ['A farmer on the line of march', 'Waits by the road with curds and sugar and begs for the crops to be protected. The army cuts the bean field for fodder all the same.', 2, 'Bana, Harshacharita'],
    ['A dyer for a royal wedding', 'Dyers, printers of cloth, carpenters and goldsmiths are all called to the palace when a princess is to marry.', 2, 'Bana, Harshacharita'],
    ['A camp follower', 'Wakes in the dark to folding tents, creaking carts and shouting grooms. He lives on what the camp leaves behind.', 2, 'Bana, Harshacharita'],
    ['A poor man with an ox', 'The army takes wretched villagers’ oxen to carry its loads. The animals faint on the road, and their owners walk beside them.', 2, 'Bana, Harshacharita'],
    ['Rajyashri, a young widow', 'Even a princess is not safe. Her husband is killed, she is thrown into prison, and she flees to the forest. Her brother finds her about to enter the fire. She was a real person.', 2, 'Bana, Harshacharita']);
  add('e642', ['Xuanzang, Chinese pilgrim', 'about 640', 'The families are not entered on registers, and the people are not subject to forced labour (conscription).', 1, 'Xuanzang, tr. Beal'],
    ['A tenant on the king’s land', 'Pays a sixth of the crop. The pilgrim calls taxes light, and says that those called out for public works are paid for it. Inscriptions of the age do mention unpaid labour.', 2, 'Xuanzang; copper plates'],
    ['A mason of Mamallapuram', 'Carves whole chariots from boulders on the beach for the Pallava king. Some were never finished, and his chisel marks are still sharp.', 3, 'The monuments at Mamallapuram'],
    ['A soldier at Vatapi', 'In 642 the Pallavas take the Chalukya capital and their king is probably killed. A Pallava inscription on a rock there marks the victory.', 2, 'Badami rock inscription'],
    ['A ferry trader', 'Small tolls are due at river crossings and road barriers, and after that the road is open.', 2, 'Xuanzang'],
    ['A devotee who sings', 'In the Tamil land the songs to Shiva are in the speech of the market. Karaikkal Ammaiyar, a merchant’s wife, had left her home to become a poet of this faith.', 2, 'Tamil devotional poems (her date is debated)']);
  add('e712', ['Hyecho, Korean pilgrim', 'about 727', 'He noted that people gave the king a fixed share of their grain, about one measure in five, and owed no other tax or labour. He also saw lands in the west partly ruined by Arab raids.', 0, 'Hyecho, Memoir of a Pilgrimage'],
    ['A farmer of Sindh', 'The new Arab governor keeps the old tax collectors. Those who do not become Muslim pay a tax for it, and may keep their temples.', 2, 'Chachnama (a later Persian version); al-Baladhuri'],
    ['A builder at Debal', 'The port fell after a great stone-thrower brought down the flag on its temple. Later he may have worked on one of the first mosques in the land.', 1, 'Al-Baladhuri; excavations at Banbhore'],
    ['A Jat of the river bank', 'The old kings forbade the Jats to ride saddled horses or wear silk, the chronicle says, and the conqueror kept these rules. Some had joined him all the same.', 2, 'Chachnama'],
    ['A merchant of Multan', 'Pilgrims bring offerings to the great temple of the Sun. The conquerors leave the idol standing, and take most of the income.', 2, 'Al-Baladhuri'],
    ['A captive', 'Conquest also meant slaves. The Arab books count a fifth of the prisoners for the state. They give numbers, and hardly any names.', 2, 'Chachnama; al-Baladhuri']);

  // ---------------------------------------------------------------- Pala
  add('e750', ['The Khalimpur copper plate', 'about 800', 'Gopala’s son had it written that the people, or perhaps the chief officers, made his father king to end the time when big fish ate small ones.', 0, 'Khalimpur plate of Dharmapala'],
    ['A farmer of Bengal', 'For about a century there has been no strong king. In Sanskrit it is called the law of the fishes. Whoever has armed men takes the rice.', 2, 'Khalimpur plate'],
    ['A potter', 'Needs only river clay, a wheel and fuel, so the craft lives through bad times. Clay plaques with animals, dancers and hunters soon cover the great monastery at Paharpur.', 3, 'Plaques from Paharpur'],
    ['A chief’s armed man', 'Follows a local lord. When the lords agree on one king, he becomes a soldier of the Palas, or has to find other work.', 1, 'Khalimpur plate'],
    ['A river boatman', 'In the delta the roads are water. Old songs speak of the ferry, the oar and the fare, and use them to talk of the soul.', 2, 'Charyapada songs (8th to 12th century)'],
    ['A Dombi basket seller', 'She is called an outcast and lives outside the town. She makes and sells looms and baskets, and the song of a holy man is addressed to her.', 2, 'Charyapada songs']);
  add('e800', ['A Pala land grant', 'about 800', 'When the king gives away a village, his order is addressed to everyone there: officers, farmers, and down to the Medas, Andhras and Chandalas. The lowest are at the end, but they are on the list.', 0, 'Copper plates of the Pala kings'],
    ['A farmer of a monastery village', 'The rice feeds monks and students at Nalanda or Paharpur. About two hundred villages are said to support Nalanda alone.', 2, 'Yijing (about 690); Pala grants'],
    ['A bronze caster', 'Makes the image in wax, packs it in clay, melts the wax and pours the metal. Pala images travel as far as Nepal, Tibet and Java.', 3, 'Pala bronzes'],
    ['A soldier bound for Kannauj', 'Three great powers fight over one city for generations. He marches the length of the Ganga, wins it, and it is lost again.', 2, 'Inscriptions of the three powers'],
    ['A village moneylender', 'There are few coins from these kings, so he counts in cowrie shells, rice and trust.', 2, 'Inscriptions and the lack of Pala coins'],
    ['A weaver’s wife', 'The songs of the age mention cotton being carded and thread being spun. She works at the thread, and his loom waits for her.', 2, 'Charyapada songs']);
  add('e860', ['Sulaiman, a merchant', '851', 'The Arabic account given under his name says that a kingdom which seems to be in Bengal made cotton garments so fine that one could be drawn through a ring.', 0, 'Account of China and India, 851'],
    ['A farmer under Bhoja', 'Arab visitors describe a king with many horses and little love for the Arabs, and a country safe from robbers. Farmers paid for the horses.', 2, 'Account of China and India, 851'],
    ['A weaver of fine cotton', 'Works thread so thin that damp air is needed to keep it from breaking. The stranger who wrote about the cloth did not ask who made it.', 2, 'Account of China and India, 851'],
    ['A rider of the Pratiharas', 'His king’s power rests on horses bought at markets like Pehowa, where dealers meet and agree to give part of each sale to temples.', 3, 'Pehowa inscription, 882'],
    ['An oil presser', 'In Gwalior the guilds of oil pressers and gardeners promise oil and garlands for a temple, every month, for ever.', 3, 'Gwalior inscriptions, 870s'],
    ['A flower seller', 'Works with the gardeners who supply the temple with garlands each day. The stone names the headmen of the guild, all of them men.', 2, 'Gwalior inscriptions']);
  add('e950', ['The assembly of Uttaramerur', '919 and 921', 'Rules on a temple wall tell how a village of Brahmins chose its committees: names on palm leaf, put in a pot and drawn by lot. A man had to own land, and whoever had not shown his accounts was barred.', 0, 'Uttaramerur inscriptions'],
    ['A tenant in a Tamil village', 'The tank must be cleared of silt each year or the fields go dry. A committee sees to it. Those who dig have no vote in it.', 3, 'Uttaramerur inscriptions'],
    ['A bronze caster', 'Pours the dancing Shiva and the goddess for processions in the street, so that people who may not enter the shrine can see them.', 3, 'Chola bronzes'],
    ['A soldier at Takkolam', 'In 949 the Chola prince Rajaditya is shot on his elephant, and the army breaks. Stones are set up for single men who died well.', 3, 'Atakur inscription; hero stones'],
    ['A member of the Five Hundred', 'Belongs to a company of merchants from Aihole that trades across the whole south with its own rules and its own armed guards.', 3, 'Inscriptions of the Ayyavole Five Hundred'],
    ['A temple donor', 'Gives sheep so that their ghee will feed a lamp for ever. The stone names her, counts the sheep, and names the shepherd who must deliver.', 3, 'Chola temple inscriptions']);

  // ---------------------------------------------------------------- Chola
  add('e985', ['The wall of the great temple', 'about 1010', 'At Thanjavur an inscription lists 400 women brought from other temples. Each has a numbered house on a named street and one share, set by the rice from a fixed piece of land. Many of their names are there.', 0, 'Thanjavur temple inscription'],
    ['A farmer of the Kaveri delta', 'Officers measure every field, down to tiny fractions. Rice is good here. So the tax is high, and villages far away send theirs to one temple.', 3, 'Chola land surveys'],
    ['A stone hauler', 'The temple tower rises over sixty metres. Its granite had to be brought from many kilometres away, as the delta has no stone.', 3, 'The Thanjavur temple'],
    ['A soldier of a named regiment', 'His regiment has a title taken from the king. It makes gifts and looks after money for the temple, like a guild.', 3, 'Thanjavur temple inscriptions'],
    ['A merchant of Nagapattinam', 'Ships go to Sumatra and China. A king from Sumatra pays for a Buddhist house in the port, and the Chola king gives it a village.', 3, 'Leiden copper plates'],
    ['A dancer of the temple', 'Moved from her home town by royal order. She has a house, a share of rice and a place in the record. Whether she wished to come, it does not say.', 3, 'Thanjavur temple inscription']);
  add('e1023', ['Al-Biruni, scholar', 'about 1030', 'He came in the wake of Mahmud’s raids and did not hide what they did: the prosperity of the country was ruined, he wrote, and the Hindus were scattered like atoms of dust.', 0, 'Al-Biruni’s India, ch. 1 (retold after Sachau)'],
    ['A farmer of the Punjab', 'The raiders come in the cold season, when the roads are dry and the barns are full. Those who can, hide the grain and go.', 2, 'Accounts of Mahmud’s raids'],
    ['A captive craftsman', 'Marched over the passes to Ghazni, where skilled hands are wanted for building. So many captives came after one raid that the price of slaves fell, a court writer says.', 2, 'Al-Utbi'],
    ['A Hindu soldier of Ghazni', 'Mahmud’s army has Indian troops with an Indian commander, paid like the rest. The war did not follow lines of faith as neatly as later tales do.', 2, 'Baihaqi'],
    ['A merchant who knows both sides', 'Silver coins struck at Lahore carry Arabic on one face and Sanskrit on the other. Trade needs both to be read.', 3, 'Coins of Mahmud, 1027 to 1028'],
    ['A widow', 'Al-Biruni writes that she may not marry again, and must choose between the fire and a life of ill treatment. He adds that an heir has to feed and clothe her.', 2, 'Al-Biruni’s India, ch. 69']);
  add('e1076', ['Sandhyakara Nandi, poet', 'about 1100', 'His poem tells in double meanings how the Kaivarta chief Divya took north Bengal from the Palas, and how Ramapala won it back. He wrote for the winners, so the rebels are heard only through him.', 0, 'Ramacharitam'],
    ['A Kaivarta of Varendra', 'His people fish and farm. Some of them rise with Divya and hold the land for about a generation. Historians still argue over whether it was a revolt of farmers or of lords.', 2, 'Ramacharitam'],
    ['A weaver', 'In the songs of this age a weaver counts warp and weft and finds the infinite in them. The pay was probably smaller.', 2, 'Charyapada songs'],
    ['A soldier of Ramapala', 'The king has to buy help from many vassals with land and money. Boats are tied together to bring the army over the Ganga.', 2, 'Ramacharitam'],
    ['A salt and betel dealer', 'Land grants of the time list betel, coconuts, mangoes and salt among the things that make a Bengal village worth having.', 2, 'Copper plates of Bengal'],
    ['A woman whose pot is empty', 'One of the old songs says: there is no rice in my pot, and guests come every day. It is a riddle about the soul. It is also how hunger sounds.', 3, 'Charyapada 33 (retold)']);
  add('e1150', ['Benjamin of Tudela, Jewish traveller', 'about 1170', 'They are honest in commerce.', 1, 'Itinerary, tr. Adler: on the people of Quilon'],
    ['A pepper grower of Malabar', 'Vines climb the trees around the houses, and each one knows his own. The little white berries are dried in the sun until they turn black.', 2, 'Benjamin of Tudela'],
    ['A brass worker of Mangalore', 'A Jewish merchant from Tunisia runs a workshop here. Customers in Aden send broken brass by sea, with letters asking for new bowls and lamps.', 3, 'Letters from the Cairo Geniza'],
    ['A hero in stone', 'Killed defending the village cattle from raiders. The stone shows the fight below, and above it he is carried to heaven.', 3, 'Hero stones of the Deccan'],
    ['Bomma, an agent', 'Sails to Aden with his master’s goods, buys, sells and sometimes drinks too much. His master’s letters name him with respect. He was a real person, and a slave.', 3, 'Letters from the Cairo Geniza'],
    ['Ashu, a freed woman', 'In 1132 in Mangalore a merchant named Ben Yiju bought her freedom; she seems to have become his wife and the mother of his children. She was a real person. Her own words are lost.', 3, 'Letters from the Cairo Geniza']);

  // ---------------------------------------------------------------- Delhi
  add('e1191', ['Minhaj-i Siraj, judge and historian', 'about 1260', 'He tells how Bakhtiyar rode into Nadia about 1204 with only eighteen men beside him, and how the townspeople took him for a dealer in horses.', 0, 'Tabaqat-i Nasiri'],
    ['A farmer near Tarain', 'Two great battles are fought on the same plain within about a year. The dead are counted in chronicles. The trampled fields are not.', 1, 'Chronicles of the Ghurid wars'],
    ['A mason in Delhi', 'The first great mosque is put up with pillars from broken temples. Masons who know how to lay flat beams now try to make arches.', 3, 'Quwwat al-Islam mosque, Delhi'],
    ['A bought soldier', 'Taken from the steppe as a boy, sold, trained and given a horse. If he is able he may command an army. Delhi’s first sultans began this way.', 3, 'Minhaj-i Siraj'],
    ['A Jain merchant of Gujarat', 'Trades through Cambay and gives to temples. His letters and contracts follow set forms, and a book of these forms has survived.', 2, 'Lekhapaddhati (13th century and later)'],
    ['A woman sold in a famine', 'A book of model contracts has one for a girl sold as a slave. It lists her work: to cut, grind, sweep, fetch water and carry dung.', 3, 'Lekhapaddhati']);
  add('e1236', ['Minhaj-i Siraj, judge and historian', 'about 1260', 'He served Raziya and wrote that she had every quality a king needs. But she was not born a man, he added, so what use were they to her?', 0, 'Tabaqat-i Nasiri'],
    ['A farmer of the Doab', 'The sultan’s officers live on the tax of a district and may be moved in a few years. There is little reason for them to spare it.', 2, 'Histories of the Delhi sultanate'],
    ['A spinner with a new wheel', 'The spinning wheel is spreading in India about now. It makes several times more thread in a day than the old hand spindle.', 2, 'Isami (1350), the first clear mention'],
    ['A Turkish slave officer', 'One of a band that makes and unmakes sultans. They let Raziya rule as long as they think she will obey.', 3, 'Minhaj-i Siraj'],
    ['A dealer in cowries', 'In Bengal the small money is not metal but shells from the Maldives, counted by the thousand. Even the generous old king of Nadia gave in cowries, Minhaj heard.', 3, 'Minhaj-i Siraj'],
    ['A woman told to spin', 'A poet of the next century is angry at Raziya’s rule, and writes that a woman’s place is at the spinning wheel.', 3, 'Isami, 1350']);
  add('e1296', ['Marco Polo, Venetian', 'about 1293', 'in sooth they look like tissue of spider’s web!', 1, 'Marco Polo, tr. Yule: on the cottons of the Kakatiya coast'],
    ['A farmer under Alauddin', 'The chronicler Barani says the sultan took half the crop and taxed houses and grazing as well, until the village headmen could not afford a horse or good clothes.', 2, 'Ziauddin Barani'],
    ['A weaver of Telingana', 'The cotton is as fine as spider’s web, the Venetian reports, and no king or queen would be ashamed to wear it. The weaver most likely could not.', 2, 'Marco Polo'],
    ['A horseman of Delhi', 'Paid in cash, with the horse branded so that he cannot pass off a poor one. Prices are held down so that he can live on the pay.', 2, 'Ziauddin Barani'],
    ['A grain carrier', 'The sultan fixes the price of grain and makes the carriers settle by the Yamuna with their families, as pledges for each other. For short weight, Barani says, flesh is cut from the cheat.', 2, 'Ziauddin Barani'],
    ['A headman’s wife', 'Barani writes with pleasure that the wives of ruined headmen had to go and work for wages in the houses of Muslims.', 2, 'Ziauddin Barani']);
  add('e1338', ['Ibn Battuta, judge from Morocco', 'about 1335', 'a maund of wheat rose to six dinars', 1, 'Ibn Battuta, tr. Gibb: on the famine in Delhi'],
    ['A farmer who ran away', 'The tax in the Doab went up just as the rains failed. Whole villages left their fields and hid in the forest, and the sultan’s men hunted them there.', 3, 'Ziauddin Barani'],
    ['A coppersmith', 'The sultan gave brass and copper coins the value of silver. Barani jokes that every house became a mint. The scheme had to be given up.', 3, 'Ziauddin Barani'],
    ['A soldier without a war', 'A huge army is raised to conquer Khurasan, paid for a year, and then sent home. He has his memories and no wage.', 2, 'Ziauddin Barani'],
    ['A runner of the royal post', 'Carries letters with a stick hung with bells, and hands on to the next man after a third of a mile. News reaches the sultan faster than any horseman, the traveller says.', 3, 'Ibn Battuta'],
    ['A woman in the famine', 'Delhi’s people were to get grain from the sultan’s stores for six months. She had to be on the list of her quarter, and the villages had no such list.', 2, 'Ibn Battuta']);

  // ---------------------------------------------------------------- Sultanates
  add('e1353', ['Ibn Battuta, judge from Morocco', 'about 1346', 'nowhere in the world have I seen any land where prices are lower than there', 1, 'Ibn Battuta, tr. Gibb: on Bengal'],
    ['A rice farmer of Bengal', 'The land is rich and food is cheap. But the traveller also heard of people near Sylhet who had to give up half the crop, and other dues besides.', 2, 'Ibn Battuta'],
    ['A weaver of Sonargaon', 'Thirty cubits of very fine cotton sell for two gold dinars. Visitors call it a bargain. They do not say what the weaver got.', 2, 'Ibn Battuta'],
    ['A foot soldier at Ekdala', 'Bengal’s foot soldiers, the paiks, sit behind water and mud walls while Firuz Shah’s army waits outside. The monsoon is their best ally.', 2, 'Barani; Shams Siraj Afif'],
    ['A grain boatman', 'Carries rice down the great rivers between villages, orchards and water wheels. The traveller compared the view with the Nile.', 2, 'Ibn Battuta'],
    ['A girl in the market', 'Ibn Battuta noted the price of hens, sheep and cloth, and in the same list that of a young slave woman. He bought one himself.', 3, 'Ibn Battuta']);
  add('e1400', ['Ma Huan, interpreter with the Chinese fleet', 'about 1420', 'He describes Bengal as a wide, crowded and wealthy country with two rice crops a year, five or six kinds of fine cotton, and its own shipbuilders.', 0, 'Ma Huan, Yingyai Shenglan'],
    ['A farmer near Delhi', 'Timur’s army passed in 1398. It stripped the country for food, and hunger and disease followed when it had gone.', 3, 'Chronicles of Timur and of Delhi'],
    ['A stone mason of Delhi', 'When the city was sacked, Timur ordered that skilled workers be kept alive and shared out. Masons were sent to build his mosque in Samarkand.', 3, 'Sharafuddin Yazdi; Timur’s chronicles'],
    ['A prisoner before the battle', 'Timur feared that his captives would rise while he fought for Delhi. His own historians say that up to 100,000 were killed. The number may be too high. That it happened is not in doubt.', 2, 'Chronicles of Timur'],
    ['A merchant of Chittagong', 'Sends cloth to the treasure ships of China. The sultan sends a giraffe, and the court in China takes it for a lucky beast.', 3, 'Ma Huan; Chinese records, 1414'],
    ['Lal Ded, a poet of Kashmir', 'A Brahmin wife who was ill treated, tradition says, and walked out to wander and sing. Hindus and Muslims both keep her verses. She was a real person, though few facts are certain.', 2, 'The sayings of Lal Ded']);
  add('e1443', ['Abd-er-Razzak, envoy from Herat', '1443', 'the jewellers sell publicly in the bazaar pearls, rubies, emeralds, and diamonds', 1, 'India in the Fifteenth Century, ed. Major: on Vijayanagara'],
    ['A farmer on dry land', 'Grows millet between granite hills and looks after the village tank. An officer holds the land for the king, and must send soldiers and money for it.', 2, 'Inscriptions of Vijayanagara'],
    ['A paper maker of Kashmir', 'Sultan Zain-ul-Abidin brings in masters of paper, shawls and papier-mâché. These crafts are still at home in the valley.', 2, 'Chronicles of Kashmir'],
    ['A Muslim archer of Vijayanagara', 'King Deva Raya hires Muslim bowmen for his wars with a Muslim sultan, and has a Quran placed before his throne so that they can bow to it.', 2, 'Firishta (written about 1600)'],
    ['A horse dealer from Hormuz', 'Every horse has to come by sea. Many die on the way, and the kings of the Deccan pay almost any price for the rest.', 3, 'Abd-er-Razzak; Nikitin'],
    ['A flower seller', 'The envoy saw roses for sale everywhere and thought that people could not live without them, any more than without food.', 3, 'Abd-er-Razzak (retold)']);
  add('e1498', ['Afanasy Nikitin, Russian trader', 'about 1470', 'The land is overstocked with people; but those in the country are very miserable, whilst the nobles are extremely opulent and delight in luxury.', 1, 'India in the Fifteenth Century, ed. Major: on the Bahmani Deccan'],
    ['A farmer of the Deccan', 'Goes barefoot and nearly naked while the lords pass on silver beds with a crowd of horsemen in front.', 2, 'Afanasy Nikitin'],
    ['Kabir, a weaver of Banaras', 'Came from a family of Muslim weavers and sang that God is in neither temple nor mosque alone. He was a real person; his dates and many of the poems are debated.', 2, 'The poems of Kabir'],
    ['A Nair of Malabar', 'Always carries a sword, and goes to war almost naked with a hide shield. He fights for the lord of Calicut when strange ships arrive.', 3, 'Abd-er-Razzak; Duarte Barbosa'],
    ['A Muslim trader of Calicut', 'His family has carried pepper to Egypt for generations. In 1498 three ships come round Africa, and by 1502 they are firing on his harbour.', 3, 'Portuguese accounts'],
    ['A weaver’s wife', 'Verses under Kabir’s name let the women of the house complain: he forgets the loom for holy men, and the children go hungry.', 1, 'The poems of Kabir']);

  // ---------------------------------------------------------------- Mughal
  add('e1525', ['Babur, conqueror', 'about 1528', 'hamlets and villages, towns indeed, are depopulated and set up in a moment!', 1, 'Baburnama, tr. Beveridge'],
    ['A villager near Agra', 'People have hidden in walled places and will not pay. Babur’s men can buy no food. Huts are built in a day and left in a day, he notes with surprise.', 3, 'Baburnama'],
    ['A stone cutter of Agra', 'One of 680 men who worked daily on Babur’s buildings there. The one thing he praised was that India had endless workmen of every kind.', 3, 'Baburnama'],
    ['A matchlock man', 'New to most of India. He needs a lit cord, dry powder and time, so he fires from behind carts tied together.', 3, 'Baburnama'],
    ['A merchant of Vijayanagara', 'A Portuguese visitor calls it the best provided city in the world, with markets full of rice, grain, fruit and animals at low prices.', 3, 'Domingo Paes, about 1520'],
    ['A woman wrestler', 'At the great festival in Vijayanagara there are women who wrestle, and women who handle sword and shield. Others keep the accounts of the palace.', 3, 'Domingo Paes; Fernao Nuniz']);
  add('e1540', ['Fernao Nuniz, Portuguese horse trader', 'about 1535', 'the common people suffer much hardship, those who hold the lands being so tyrannical', 1, 'Nuniz, tr. Sewell, A Forgotten Empire: on Vijayanagara'],
    ['A farmer under Sher Shah', 'The fields are measured and the share is written down on a paper the farmer keeps. The chronicle adds that soldiers who spoiled crops on the march were punished.', 2, 'Abbas Sarwani (an admirer, writing about 1580)'],
    ['A mint worker', 'Strikes a silver coin of a fixed weight called the rupiya. It is the ancestor of the rupee in use today.', 3, 'Coins of Sher Shah'],
    ['An Afghan soldier', 'Sher Shah has the horses branded and looks at the men himself. They dig earthworks at each night’s halt, even when tired.', 2, 'Abbas Sarwani'],
    ['A traveller on the great road', 'There is a walled inn every few miles, with separate water for Hindus and Muslims, trees for shade and horses for the post.', 2, 'Abbas Sarwani'],
    ['An old woman on the road', 'The chronicler boasts that even an old woman with a basket of gold could sleep in the open and need no guard. It was praise. It shows what people wished for.', 2, 'Abbas Sarwani (retold)']);
  add('e1556', ['Badauni, court scholar', 'about 1595', 'He remembered the famine around Delhi and Agra in 1555 and 1556, the years of the war for the throne. He wrote that he had seen with his own eyes people eating human flesh.', 0, 'Badauni, Muntakhab al-Tawarikh'],
    ['Mukundaram, a villager and poet', 'Officers measured waste land as good land and took false dues, he wrote, so he left his village with his family and little food. He was a real person, later in the century.', 3, 'Mukundaram, Chandimangal'],
    ['A builder of Fatehpur', 'Within some fifteen years a whole city of red stone goes up, and the court moves out again. Painters show women carrying mortar among the builders.', 3, 'Akbarnama paintings'],
    ['A Mughal trooper', 'Brings his own horses, which are branded and inspected. Pay depends on the horse as much as on the rider.', 3, 'Abul Fazl, Ain-i Akbari'],
    ['A pilgrim to Mathura', 'In 1563 Akbar ends the tax on pilgrims, and in the next year the tax on those who are not Muslims. For a small trader that is real money.', 3, 'Abul Fazl, Akbarnama'],
    ['Phullara, a hunter’s wife', 'In the poem she sells meat in the market and tells her hunger month by month: no roof in the rain, no warm cloth in the cold. She is invented. The poverty is not.', 2, 'Mukundaram, Chandimangal']);
  add('e1658', ['Francois Bernier, French doctor', 'about 1665', 'In Dehli there is no middle state. A man must either be of the highest rank or live miserably.', 1, 'Travels in the Mogul Empire, tr. Constable'],
    ['A farmer under a governor', 'The governor holds the district for a short time and wants his money back. Some who cannot pay lose even their children, and many leave the land, the Frenchman says.', 2, 'Francois Bernier'],
    ['An artist in a workshop', 'Works in a lord’s hall for embroidery, painting or lacquer. He is paid what the lord thinks right, and the whip hangs by the gate.', 2, 'Francois Bernier'],
    ['A soldier in a war of brothers', 'Four princes fight for one throne. When his prince falls off the elephant, the army thinks him dead and runs. His pay may run with him.', 2, 'Francois Bernier; Manucci'],
    ['A banker of Surat', 'A written note bought here is paid in Agra, so that no silver need cross the Deccan. The great merchants hide their wealth for fear of being asked to lend.', 2, 'Tavernier; Bernier'],
    ['A woman under thatch', 'In one year fire took some 60,000 thatched roofs in Delhi, says Bernier. Women who were not used to being seen in public were among the dead.', 2, 'Francois Bernier']);

  // ---------------------------------------------------------------- Maratha
  add('e1680', ['Jean-Baptiste Tavernier, jeweller', 'about 1665', 'Each has his diamond weights in a little bag suspended on one side', 1, 'Travels in India, tr. Ball: on children who trade in diamonds'],
    ['A farmer of the Maval hills', 'Ploughs in the rains and rides to war after the harvest. Shivaji’s orders tell the troops not to take even a stalk of grain from the peasants without paying.', 2, 'Letters of Shivaji'],
    ['A weaver of Coromandel', 'The Dutch and the English pay part of the price in advance for painted cotton. In a famine the weaver must sell the thread to eat.', 3, 'Records of the Dutch and English companies'],
    ['A hill fort soldier', 'Three officers of different castes share the command of each fort, so that no single one can sell it. He sleeps above the clouds and watches the road.', 2, 'Accounts of Shivaji’s government'],
    ['A young diamond trader', 'Aged between ten and sixteen, and already judging stones under a tree each morning. At night they share the profit.', 3, 'Jean-Baptiste Tavernier'],
    ['A woman on the Bengal coast', 'Pirates from Arakan and Portuguese freebooters carry off whole villages to sell as slaves. A Mughal officer wrote that they ran cane through the captives’ palms to hold them.', 2, 'Shihabuddin Talish, 1660s']);
  add('e1707', ['Niccolao Manucci, Venetian', 'about 1705', 'these provinces devoid of trees and bare of crops, their place being taken by the bones of men and beasts', 1, 'Storia do Mogor, tr. Irvine: on the Deccan after Aurangzeb’s wars'],
    ['A farmer who pays both sides', 'The Mughals want their revenue and the Marathas their fourth part. If the rains fail as well, Manucci says, farmers sell their sons and their cattle to pay.', 2, 'Niccolao Manucci'],
    ['A tent maker of the great camp', 'The emperor’s camp is a moving city, with bazaars and hundreds of thousands of mouths. Where it halts the country is eaten bare.', 2, 'Accounts of the Deccan wars'],
    ['A Mughal soldier after 25 years', 'Has grown old in the Deccan without seeing home. Wages are years behind, and forts are often won with money and not by storm.', 2, 'Manucci; Bhimsen'],
    ['A carrier of grain', 'The Banjaras move whole towns’ worth of grain on bullocks, with their families beside them. Every army needs them, so most leave them alone.', 3, 'Tavernier; later accounts'],
    ['Mai Bhago, a peasant’s daughter', 'Tradition says that she led forty men who had deserted Guru Gobind Singh back to fight at Muktsar in 1705. She is honoured as a real person, though the tale was written down later.', 1, 'Sikh tradition']);
  add('e1737', ['Niccolao Manucci, Venetian', 'about 1700', 'they sell their sons and their cattle to meet what they are obliged to pay', 1, 'Storia do Mogor, tr. Irvine: on farmers in a year without rain'],
    ['A farmer of Malwa', 'Maratha officers now collect a quarter of the revenue as the price of being left alone, and often a tenth on top.', 3, 'Maratha revenue papers'],
    ['A weaver near Calcutta', 'A broker pays in advance for cloth that the companies will ship to Europe. In October 1737 a great storm and flood drown much of the lower delta.', 2, 'Company records'],
    ['A Maratha horseman', 'Travels light, with a blanket, some grain and no tent. He is expected to bring home booty, since the pay is late.', 2, 'Accounts of the Maratha armies'],
    ['A shopkeeper of Delhi', 'In March 1739, after a rumour that Nadir Shah was dead, his soldiers were let loose on Chandni Chowk for some hours. At least 20,000 people are thought to have died.', 3, 'Accounts of Nadir Shah’s invasion'],
    ['A woman at the grindstone', 'Rises before light to grind the day’s flour, and sings. Such songs of Maharashtra were collected only much later, but the work is as old as grain.', 1, 'Grindmill songs of Maharashtra']);
  add('e1760', ['Ghulam Husain Khan, historian', '1780', 'burning the villages, spoiling the harvest, and slaughtering the husbandmen', 1, 'Seir Mutaqherin: on the Maratha way of war in Bengal in the 1740s'],
    ['A farmer of the Punjab', 'Afghan armies come down nearly every other year. A saying goes: what you eat and drink is yours, the rest belongs to Ahmad Shah.', 2, 'A Punjabi saying'],
    ['A gun founder', 'Casts bronze guns on French lines for the Maratha army of Ibrahim Khan Gardi. The guns are good. The oxen that pull them are starving.', 2, 'Accounts of Panipat'],
    ['A soldier inside the camp at Panipat', 'Surrounded for more than two months with no grain coming in. By January 1761 the men ask to be led out to fight, sooner than die of hunger.', 3, 'Kashiraj Pandit'],
    ['A banker with coded news', 'The famous message reads: two pearls dissolved, twenty-seven gold coins lost, and of the silver and copper the total cannot be counted.', 2, 'A merchant’s letter, as told by later historians'],
    ['A woman in the camp', 'Tens of thousands of wives, servants and pilgrims had come along. After the defeat most men were killed, and the women and children were led away as slaves.', 3, 'Kashiraj Pandit']);

  // ---------------------------------------------------------------- Company
  add('e1756', ['Ghulam Husain Khan, historian', '1780', 'rebuilding villages, tilling abandoned lands, cherishing the husbandmen', 1, 'Seir Mutaqherin: on Alivardi Khan’s work in Bengal after the Maratha raids'],
    ['A farmer of Bardhaman', 'For nearly ten years Maratha horsemen, the Bargis, came after the rains. Mothers in Bengal still sing children to sleep with a verse about them and the tax.', 3, 'Gangaram, Maharashta Purana, 1751; a lullaby'],
    ['A muslin weaver of Dhaka', 'One fine piece can take months. Dutch, French, English and Asian buyers compete for it. That gives a choice, and it will not last.', 3, 'Company records'],
    ['A soldier of Siraj', 'At Plassey in 1757 most of the nawab’s army stands still and watches, because its commanders have been bought. Mir Madan’s men fight, and fall.', 3, 'Accounts of Plassey'],
    ['A small trader', 'After Plassey the Company’s agents claim to be free of toll. They set their own price and use force. The nawab Mir Qasim complains of it in writing.', 3, 'Letters of Mir Qasim, 1762'],
    ['A spinner of Bengal', 'Spins the finest thread in the morning while the air is damp. Widows can live by it. The cloth trade rests on thousands like her.', 2, 'Company reports on the Dhaka cloth trade']);
  add('e1780', ['William Bolts, a dismissed Company servant', '1772', 'He wrote that the Company’s agents treated silk winders so badly that some were known to have cut off their own thumbs, so as not to be forced to work. He had quarrelled with the Company.', 0, 'Bolts, Considerations on India Affairs'],
    ['A farmer after the great famine', 'In 1769 and 1770 perhaps a third of Bengal died: the old estimate is ten million people. The tax was collected almost in full.', 2, 'Famine Commission report, 1945; Company records'],
    ['A rocket maker of Mysore', 'Packs powder into an iron tube and ties it to a bamboo or a blade. The idea goes to England later and is copied there.', 3, 'Accounts of the Mysore wars'],
    ['A Company sepoy', 'Has a red coat and, most of all, regular pay. That is why he stays. In some months an Indian king’s soldier gets nothing.', 3, 'Company army records'],
    ['A cloth broker cut out of the trade', 'The Company now deals with weavers through its own paid agents. Each weaver is bound to one buyer by an advance that can never be paid off.', 3, 'Company records, 1770s'],
    ['A mother driven from home', 'In 1783 a famine empties villages from Delhi to Kashmir. In the wars of Mysore, Haidar and Tipu also move whole peoples by force.', 2, 'Accounts of the Chalisa famine; Buchanan']);
  add('e1803', ['Francis Buchanan, surveyor', '1800', 'He walked through Mysore a year after Tipu’s death and wrote down what he saw: towns in ruins, milk sold by women at the roadside, and field workers of the lowest groups who were mostly slaves.', 0, 'Buchanan, Journey from Madras (retold)'],
    ['A farmer of Bengal', 'In 1793 the tax was fixed for ever, but for the landlord. He may raise the rent, and the farmer has almost no paper to show in court.', 3, 'The Permanent Settlement'],
    ['A weaver in Mysore', 'Makes coarse cloth for the weekly fair and finer cloth for merchants. They lend the money for thread, and then the cloth is theirs.', 3, 'Francis Buchanan'],
    ['A soldier without a master', 'When an army is disbanded, its men have a horse, a spear and no pay. Many join the Pindaris, who live by robbing villages.', 3, 'Accounts of central India'],
    ['A salt carrier', 'Salt is a monopoly of the Company in Bengal. It is the one thing that even the poorest must buy, so all of them pay.', 3, 'Company records'],
    ['A milk seller', 'Sits by the road with pots of milk and curds. Her small trade goes on under Haidar, Tipu, and now the English.', 3, 'Francis Buchanan']);
  add('e1845', ['William Sleeman, Company officer', '1844', 'Every village had its numbers of the dead and the dying', 1, 'Rambles and Recollections: on the famine of 1833'],
    ['A farmer of the north', 'The rent is due in silver on a fixed day, whatever the rain does. In the famine of 1837 and 1838 some 800,000 people may have died.', 3, 'Official estimates'],
    ['A weaver facing Manchester', 'Cloth and thread from English machines undersell his. Dhaka, once crowded, has lost much of its people.', 3, 'Evidence to Parliament, 1840'],
    ['A soldier of the Khalsa', 'Drilled by officers from France and Italy, and as good as any troops in Asia. At Ferozeshah in 1845 he comes very close to winning.', 3, 'Accounts of the first Sikh war'],
    ['An indigo planter’s debtor', 'Has taken an advance to grow blue dye on land that should be rice. The price never covers the debt, and the debt passes to his children.', 3, 'Evidence to the Indigo Commission, 1860'],
    ['A spinner who wrote to the paper', 'In 1828 a Bengali newspaper printed a letter from a widow of Shantipur. Her spinning had paid for a daughter’s wedding. Then English thread came, and nobody wanted hers.', 3, 'Samachar Darpan, 1828 (retold)']);

  // ---------------------------------------------------------------- Crown
  add('e1857', ['The Azamgarh Proclamation', '1857', 'the Europeans, by the introduction of English articles into India, have thrown the weavers, the cotton dressers, the carpenters, the blacksmiths, and the shoemakers, etc., out of employ', 1, 'Issued in the name of a prince of Delhi; author and date debated'],
    ['A farmer of Awadh', 'The Company took the kingdom in 1856 and made new demands for land tax. Nearly every village has a son in the army, so the anger reaches the barracks.', 3, 'Accounts of 1857'],
    ['A weaver of Mau', 'Has lost customers to factory cloth. Weavers are among those who rise in several towns, and among those who are hanged.', 2, 'Azamgarh Proclamation; trial records'],
    ['A sepoy', 'The cartridge is said to be greased with cow and pig fat. There is also low pay, no promotion, and service overseas. He risks a pension, and his life.', 3, 'Accounts of 1857'],
    ['A shopkeeper of Delhi', 'First the rebels want money and grain. In September the British retake the city, kill many and drive the rest out into the fields.', 3, 'Delhi papers of 1857; Ghalib’s diary'],
    ['Azizun, a courtesan of Kanpur', 'Said to have ridden with the cavalry, armed and in men’s clothes, and to have nursed the wounded. She was a real person. Much of the story was told later.', 1, 'Evidence collected at Kanpur, 1858']);
  add('e1879', ['Pandita Ramabai, scholar and reformer', '1887', 'A Hindu woman thinks it worse than death to lose her beautiful hair.', 1, 'The High-Caste Hindu Woman: on the shaving of widows'],
    ['A farmer of the Deccan', 'In 1875 farmers near Pune seized the moneylenders’ bonds and burnt them. Then the rains failed. Over five million died in the famine of 1876 to 1878, while grain was exported.', 3, 'Deccan Riots Commission; famine reports'],
    ['A mill hand in Bombay', 'Works from first light until dark in the heat and dust of the cotton mill, and shares a room with many others. The first factory law, in 1881, protects only children.', 3, 'Factory Commission reports'],
    ['A soldier bound for Kabul', 'Marches with winter clothing that is too thin. In the second Afghan war, more die of disease than by the enemy.', 2, 'Accounts of the Afghan war'],
    ['An emigrant on a five-year paper', 'Puts a thumb mark to a contract and sails from Calcutta to cut sugar cane in Trinidad, Fiji or Mauritius. Many never return.', 3, 'Records of Indian emigration'],
    ['A child widow', 'Married young, and a widow before she has lived with her husband. Ramabai says she is fed little, and blamed for his death. In 1889 Ramabai opens a school for such girls.', 3, 'Pandita Ramabai']);
  add('e1915', ['A wounded Punjabi Rajput soldier', 'January 1915', 'This is not war… it is the ending of the world', 1, 'A letter from England to India, in Omissi, Indian Voices of the Great War'],
    ['A farmer of Champaran', 'Must plant indigo on three parts in every twenty of the land for an English planter. In 1917 farmers tell Gandhi their story, and thousands of statements are written down.', 3, 'Champaran inquiry, 1917'],
    ['A jute worker near Calcutta', 'The trenches need sandbags, and the mills run day and night. The owners’ profits rise very high. Wages do not.', 3, 'Histories of the jute industry'],
    ['A soldier in France', 'One of over a million Indians sent overseas. He comes from a warm village, and his first winter is in a flooded trench. Letters home are read by a censor.', 3, 'Omissi, Indian Voices of the Great War'],
    ['A grain dealer', 'Ships are short and the army is buying. Prices go up by about half or more in the war years, and in 1918 hungry people loot shops.', 2, 'Price records of the war years'],
    ['A nurse of the sick', 'In 1918 influenza comes with the returning ships. Twelve million or more die in India. More women die than men, as they nurse the others and eat last.', 3, 'Census of 1921 and later studies']);
  add('e1944', ['The Famine Inquiry Commission', '1945', 'Between one and two million people died as a result of the famine and the outbreaks of epidemic disease', 1, 'Report on Bengal. Many later historians put the figure near three million'],
    ['A landless worker of Bengal', 'In 1943 the price of rice runs away from the wage. People sell pots, then tools, then the door of the house, and then walk to Calcutta.', 3, 'Famine Commission report'],
    ['A fisherman without a boat', 'The government took or broke boats on the coast so that the Japanese could not use them. Fishermen suffered among the worst.', 3, 'Famine Commission report'],
    ['A soldier at Imphal', 'One of some two and a half million volunteers. Across the line stand other Indians, of the Indian National Army, who also say that they fight for India.', 3, 'Accounts of the Burma campaign'],
    ['A rice dealer', 'Some hold back stocks and grow rich as prices climb. The report blames traders, and it blames the governments of Bengal and India too.', 3, 'Famine Commission report'],
    ['A mother at a relief kitchen', 'The crowds are mostly women, children and the old. The men have gone to look for work, or have died. She gets a thin gruel once a day.', 3, 'Famine Commission report']);

  S.SURE = { 3: 'Well recorded', 2: 'Partly recorded', 1: 'Thin evidence' };
})();
