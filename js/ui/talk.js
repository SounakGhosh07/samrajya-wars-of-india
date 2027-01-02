/* Speak with a ruler in your own words. Nothing leaves the computer: the words are read by the rules below, weighed by the same sums as the
   proposals in the courts (S.dipEval) and answered in the temper of that ruler. The answers are the game's own, never quotations. */
(function () {
  'use strict';
  const S = window.SAM, ui = S.ui, E = S.esc;
  const plain = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9' .,;!?-]+/g, ' ').replace(/-/g, ' ').replace(/\s+/g, ' ').trim();
  const WORD = { ten: 10, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 }, UNIT = { a: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
  const number = (t) => {
    let m = t.match(/\b(\d[\d,]*)\b/); if (m) return Math.min(99999, +m[1].replace(/,/g, ''));
    m = t.match(/\b(a|one|two|three|four|five|six|seven|eight|nine|ten) (hundred|thousand)\b(?: and (\w+))?/); if (m) return UNIT[m[1]] * (m[2] === 'hundred' ? 100 : 1000) + (WORD[m[3]] || 0);
    for (const w of t.split(/[^a-z]+/)) if (WORD[w]) return WORD[w]; return 0;
  };
  const has = (t, n) => new RegExp('(^|[^a-z])' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z]|$)').test(t);
  const captives = (g, me) => Object.keys(g.gens).filter((id) => g.gens[id].st === 'captive' && g.gens[id].s === me);
  const COMMON = /^(kingdom|kingdoms|empire|sultanate|chiefs|states|lower|upper|great|eastern|western|northern|southern|company|house|india|republics|tribes|hill|peoples)$/;

  /* what may be proposed just now, as in the courts */
  S.talkMay = (g, me, k, act) => {
    const r = S.rel(g, me, k), war = r.st === 'war', X = g.sides[k], sd = g.sides[me];
    switch (act) {
      case 'peace': return war; case 'nap': return r.st === 'peace'; case 'ally': return !war && r.st !== 'ally'; case 'access': return !war && !r.acc.includes(me) && !S.friendly(g, me, k);
      case 'join': return !war && S.warsOf(g, me).some((x) => x !== k); case 'gift': return !war; case 'tribute': return !war && (r.st !== 'ally' || X.lord === me); case 'rate': return X.lord === me || sd.lord === k; case 'marry': return !war && S.canMarry(g, me, k); case 'annex': return war || X.lord === me; case 'yield': return war || sd.lord === k; case 'vassal': return X.lord !== me && sd.lord !== k;
      case 'submit': return sd.lord === null && X.lord !== me && S.strength(g, k) > S.strength(g, me) * 1.3; case 'ransom': return captives(g, me).length > 0;
    }
    return false;
  };

  /* who pays, looked for clause by clause: above 0 the player pays, below 0 they do */
  const THEY = /\b(pay|give|send|hand|bring|owe)\w*( over)?( to)? (me|us)\b|\byou(r)?( people| court)?( will| must| shall| should| can| could)? (pay|give|send|hand|owe)|\b(i|we)('ll| will)? (want|demand|take|ask|need|require|claim|expect)|\byour (gold|money|treasury|coin)|^(please )?(tribute|pay|send|give|hand over)\b(?! (to )?you\b)/;
  const MINE = /\b(i|we)('ll|'d| will| would| can| could| shall| am ready to| are ready to)?( gladly)? ?(pay|give|offer|send|add|bring)|\b(accept|take) (this|my|our|these)|\bmy (gold|gift)|\bfor \d/;
  const sum = (g, k, t) => {
    let way = 0; t = t.replace(/\b(a|one|two|three|four|five|six|seven|eight|nine|ten) (hundred|thousand)\b(?: and [a-z]+ty\b)?/g, number);
    for (const q of t.replace(/(\d),(?=\d{3})/g, '$1').split(/[,;.!?]| and | but | if | in return | in exchange /)) {
      const n = number(q), d = THEY.test(q) ? -1 : MINE.test(q) ? 1 : 0;
      if (n) { if (d || !way) way = n * (d || (/tribute|demand|chauth/.test(t) ? -1 : 1)); }
      else if (d < 0 && /\b(all|everything)\b.*(gold|money|treasury)|whole treasury/.test(q)) way = -Math.max(10, S.means(g, k).purse);
    }
    return way;
  };

  /* words that threaten. "or else", "I will burn your towns", "my army stands at your gate" */
  const THREAT = /\b(crush|destroy|burn|conquer|ruin|attack|invade|raze|storm|besiege|sack|flatten|kill|behead|march (on|against|into)|wipe out|finish) (you|your)\b|\btake your (throne|head|capital|towns?|land|kingdom|realm)|\bor (else\b|face |it is war|it's war|there will be (war|blood))|\b(last|final) (chance|warning)\b|\byou will (regret|burn|suffer|die|fall|pay for (this|that|it))|\b(do not|don't) (test|try) me\b|\bprepare (for war|to die)|\bmy (army|armies|guns|soldiers|elephants|horsemen|cannons?) (is|are|stands?|waits?|will (come|march))\b.*\b(you|your)\b/;
  S.talkIsThreat = (t) => { t = String(t).toLowerCase().replace(/[’‘]/g, "'"); return THREAT.test(t) && !/\b(never|not|won't|don't want to|no wish to|did|has|have|who|they|he) (\w+ )?(crush|destroy|burn|conquer|ruin|attack|invade)/.test(t); };

  /* read a sentence. prev: the offer on the table. Returns {act, o} or {topic} */
  S.talkRead = (g, me, k, text, prev) => {
    const t = plain(text.replace(/(\d) ?%/g, '$1 percent')), war = S.hostile(g, me, k), is = (re) => re.test(t), o = {}; if (!t) return { topic: 'lost' };
    const towns = g.cities.filter((c) => c.n.length > 2 && has(t, plain(c.n))), take = towns.filter((c) => c.own === k).map((c) => c.id), give = towns.filter((c) => c.own === me).map((c) => c.id), way = sum(g, k, t);
    const named = (i) => { const n = plain(g.sides[i].n), s = plain(S.FAC[g.sides[i].f].n); return has(t, n) || has(t, s) || n.split(' ').concat(s.split(' ')).some((w) => w.length > 4 && !COMMON.test(w) && (has(t, w) || has(t, w + 's') || (w.endsWith('s') && has(t, w.slice(0, -1))))); };
    const who = g.sides.map((s, i) => i).filter((i) => i !== me && i !== k && g.sides[i].alive && g.sides[i].f !== 'local' && named(i));
    if (way) o.gold = way; if (take.length) o.take = take; if (give.length) o.give = give;
    const deal = (act, x) => ({ act, o: Object.assign(o, x) }), W = S.warsOf(g, me).filter((x) => x !== k), asks = is(/^(what|who|why|how|when|where|do|does|are|is|tell|speak)\b/);

    /* an answer to the offer on the table */
    if (prev && is(/^(yes|aye|agreed|agree|done|deal|very well|so be it|i accept|we accept|accepted|ok|okay|fine|it is a deal|sealed|seal it)\b/) && !is(/\bbut\b/)) return { topic: 'yes' };
    if (prev && is(/^(no|nay|never|not that|too much|forget it)\b/) && !way && !towns.length) return { topic: 'no' };
    /* questions */
    if (is(/^why\b|\bwhy (not|do|did|will|would|are|is)\b|what stops you/)) return { topic: 'why' };
    if (is(/what (would|will|do|must) (you|it|i)\b.*\b(want|take|ask|need|accept|cost|give)|name your (price|terms)|your (price|terms)|what terms|on what terms|how much/)) return { topic: 'terms', act: is(/all(y|iance)/) ? 'ally' : is(/pass|march/) ? 'access' : is(/prisoner|ransom|captive/) ? 'ransom' : is(/pact|truce/) && !war ? 'nap' : is(/join|against/) ? 'join' : is(/peace|war/) && war ? 'peace' : null };
    if (is(/really happen|true history|real history|in history|history say|history books/)) return { topic: 'history' };
    if (asks && is(/who are you\b|about yourself|your (story|life|name|father)|who (am i|is) (speaking|talking)/)) return { topic: 'who' };
    if (is(/(your|have) (enem|foe|rival)|who .*(fight|at war|threat|hate)|your wars|your (friends|allies)|who .*(all(y|ied)|friend)/)) return { topic: 'foes' };
    if (is(/(think|feel|opinion|say) (of|about) (me|us)|do you (like|trust|hate|fear) (me|us)|are we friends|where do we stand/)) return { topic: 'opinion' };
    if (asks && is(/strong|strength|army|armies|soldiers|troops|how many men|elephants/)) return { topic: 'strength' };
    if (asks && is(/rich|treasury|gold|money|revenue|coin/) && !way) return { topic: 'purse' };
    if (who.length && asks && is(/(think|feel|opinion|know|about|trust)/)) return { topic: 'third', x: who[0] };
    /* everything in exchange for life, marriages, and the share a vassal pays */
    const ALL = /\b(everything|all (of )?(your|my|our|his|the|its)? ?(towns?|cities|land|lands|kingdom|realm|armies|army)|(your|my|our) (whole |entire )?(kingdom|realm|throne|crown)|unconditional(ly)?|every (town|city))\b/;
    if ((is(ALL) && is(/\b(give|surrender|hand|yield|take|leave|cede|abdicate|lay|renounce)/)) || is(/\babdicate\b|unconditional/)) { if (is(/\b(i|we)('ll| will| want to| wish to| must)? ?(give|surrender|yield|abdicate|hand|lay|renounce)|\btake (everything|all|my|our)\b|spare (me|us|my|our)|let (me|us) live/)) return { act: 'yield', o: {} }; return { act: 'annex', o: way > 0 ? { gold: way } : {} }; }
    if (is(/\bmarr(y|ied|iage|iages)\b|\bwed(ding)?\b|\bbride\b|\bdowry\b|\bshaadi\b|\bvivah\b|\bnikah\b|matrimon|(son|daughter) in law|join our (houses|families)/) && !asks) { const f = is(/\byour (daughter|sister|niece|princess)/) ? k : is(/\b(my|our) (daughter|sister|niece|princess)/) ? me : undefined; return { act: 'marry', o: Object.assign(way ? { gold: way } : {}, f === undefined ? {} : { from: f }) }; }
    const lordly = g.sides[k].lord === me, serf = g.sides[me].lord === k; if ((lordly || serf) && is(/\b(share|rate|percent|per cent|tribute|dues|quarter|half)\b|\d ?%/) && (is(/\d+ ?(%|percent|per cent)/) || is(/\b(raise|increase|more|higher|heavier|lower|reduce|less|lighter|cut|halve|double)\b/)) && !is(/\d+ ?(gold|coins?)/)) { const now = g.sides[lordly ? k : me].trib, m = t.match(/(\d+) ?(%|percent|per cent)/); return { act: 'rate', o: { rate: S.clamp(m ? +m[1] / 100 : Math.round((now + (is(/lower|reduce|less|lighter|cut|halve/) ? -0.1 : 0.1)) * 20) / 20, 0, 0.5) } }; }
    /* threats and proposals */
    if (S.talkIsThreat(text)) { const cut = text.split(/\b(?:or|otherwise)\b/i)[0]; if (cut !== text && cut.trim()) { const r = S.talkRead(g, me, k, cut, prev); if (r.act) return Object.assign(r, { threat: true }); } }
    if (is(/declare war|this means war|(will|shall|'ll) (crush|destroy|burn|conquer|ruin|end|attack|invade) (you|your)|prepare (for war|to die|your walls)|then (it is |we are at )?war\b|we are at war now|war it is/)) return { topic: 'war' };
    if (is(/(i|we)('ll| will| would| want to| wish to| offer to| am ready to)? ?(submit|kneel|bow|serve you|surrender|swear)|(be|become) your (vassal|servant|subject)|under your protection|accept your (over)?lord/) && !is(/you (will|must|shall|should)|(submit|kneel|bow) to (me|us)/)) return { act: 'submit', o: {} };
    if (is(/\b(submit|kneel|bow|surrender|vassal|fealty|overlord|obey me|serve me|serve us|swear loyalty|acknowledge me)/)) return { act: 'vassal', o: {} };
    const pris = captives(g, me).filter((id) => plain(S.GEN[id].n).split(' ').some((w) => w.length > 3 && has(t, w)));
    if (is(/ransom|prisoner|captive|captured|set .* free|release (him|her|them|my|our)/) || (pris.length && is(/free|release|back|return/))) return deal('ransom', { id: pris[0] || captives(g, me)[0] });
    if (is(/\bjoin\b|\bagainst\b|help (me|us)\b.*\b(fight|war|defeat|beat|crush|destroy)|attack .*(with me|with us|together)|fight (beside|with|alongside) (me|us)|(make|declare) war on/) && !(war && is(/peace/))) { const x = who.find((i) => W.includes(i)), y = x !== undefined ? x : who.length ? who[0] : W[0]; return y === undefined ? { topic: 'nowar' } : deal('join', { x: y }); }
    if (is(/passage|pass through|march through|cross your|let (my|our) (army|armies|troops|men|soldiers)|right of way|open your roads/)) return deal('access');
    if (is(/\bpeace\b|end (the|this|our) (war|fight)|stop (the|this) (war|fight)|stop fighting|cease|truce|lay down/)) return war ? deal('peace') : { act: S.rel(g, me, k).st === 'peace' ? 'nap' : 'ally', o: {} };
    if (is(/non aggression|nonaggression|\bpact\b|treaty|not (attack|fight) (each|one)|leave (each other|one another)|quiet border/)) return war ? deal('peace') : { act: 'nap', o: {} };
    if (is(/\b(ally|allies|alliance|allied)\b|stand (together|with me|with us)|brothers? in arms|friends? in war|side by side/)) return war ? { topic: 'notnow' } : { act: 'ally', o: {} };
    if (is(/tribute|chauth|pay me|pay us|pay up|protection money/) || (way < 0 && !war)) return { act: war ? 'peace' : 'tribute', o };
    /* a new sum or town for the offer on the table */
    if (prev && (way || take.length || give.length)) { const q = Object.assign({}, prev.o, o); if (way && prev.act !== 'peace') q.gold = Math.abs(way); return { act: prev.act, o: q }; }
    if (take.length || give.length || way) return war ? deal('peace') : take.length || give.length ? { topic: 'land' } : deal('gift');
    if (is(/\bgifts?\b|\bpresents?\b/)) return deal('gift');
    /* manners */
    if (is(/\b(fool|coward|dog|pig|idiot|stupid|weak|pathetic|ugly|thief|liar|traitor|worm|rat|snake|swine|scum|hate you|shut up|go to hell|damn you)\b/)) return { topic: 'insult' };
    if (is(/\b(great|wise|noble|brave|honou?r(ed)?|respect|admire|glory|glorious|splendid|magnificent|famous|praise|just ruler|beautiful)\b/)) return { topic: 'praise' };
    if (is(/\b(thank|thanks|grateful|shukriya|dhanyavad)/)) return { topic: 'thanks' };
    if (is(/\b(bye|goodbye|farewell|until next|leave you now)\b/)) return { topic: 'bye' };
    if (is(/^(hi|hello|hey|greetings|salaam|salam|namaste|namaskar|namaskaram|vanakkam|nomoshkar|sat sri akal|adaab|good (morning|day|evening)|hail|my (lord|lady|king|queen)|your (majesty|highness))\b/)) return { topic: 'greet' };
    if (is(/\bhelp\b|what can (i|we) (say|ask)/)) return { topic: 'help' };
    return who.length ? { topic: 'third', x: who[0] } : { topic: 'lost' };
  };

  /* ---- what they say ---- */
  const SAY = {
    honourable: {
      war: ['You come with words while our men bury each other. Speak.', 'I fight you, but I will hear you. An envoy is safe here.'], ally: ['My friend. My house is yours.', 'An ally needs no introduction. Sit.'], cold: ['I know what is said of you. Prove it wrong.', 'You are received. That is all I promise.'], warm: ['You are welcome here. Speak plainly and I will do the same.', 'Good faith is rarer than gold. Let us see what you bring.'],
      yes: ['You have my word, and I have never had to give it twice.', 'Agreed. I will keep this, and I expect you to.'], no: ['No. I will not promise what I do not mean to keep.', 'I must refuse, and I would rather you heard it from me.'], but: ['There is a way I could accept with honour.', 'Bring me this instead, and we can shake hands.'], lost: ['I do not follow. Say it simply.', 'My interpreter shrugs. Once more?'], bye: 'Go safely. My guards will see you to the border.'
    },
    expansionist: {
      war: ['Have you come to hand me the keys?', 'Talk quickly. My army does not like waiting.'], ally: ['Ah, my partner. Whose land are we discussing today?', 'Good, it is you. Who do we march on?'], cold: ['You have a fine country. I have been looking at the map.', 'Well? I have a campaign to plan.'], warm: ['You I can work with. What is it?', 'Come in. Mind the maps on the floor.'],
      yes: ['Done. Now let us both get on with winning.', 'Agreed. Do not make me regret it.'], no: ['No. Why should I?', 'You ask much and bring little.'], but: ['Make it worth my while. Like this.', 'Here is what I would take. Today.'], lost: ['Is that a proposal or a poem?', 'Get to the point.'], bye: 'We will meet again. I do hope on good terms.'
    },
    mercantile: {
      war: ['This war is ruining us both. Do you have figures?', 'Every day of this costs me a fortune. I am listening.'], ally: ['My favourite neighbour. What shall we put our seal to?', 'Come, sit, have some fruit. Business first or after?'], cold: ['Your credit here is poor, but the door is open.', 'I trade with everyone. Trust is extra.'], warm: ['A pleasure. What are you offering?', 'Good roads, full markets, and now good company.'],
      yes: ['A fair bargain. My clerks will write two copies.', 'Agreed. Both of us will sleep better, and richer.'], no: ['The sums do not add up.', 'I have weighed it, and it comes out light.'], but: ['Let me suggest another price.', 'Add this to the scale and it balances.'], lost: ['I cannot put a price on that, because I do not understand it.', 'Say again? In gold, if possible.'], bye: 'Safe roads. Do look at the market on your way out.'
    },
    cautious: {
      war: ['I did not want this war. Say what you came to say.', 'My walls are high and I am in no hurry. Speak.'], ally: ['It is good to see a friend. There are so few.', 'I sleep better with you on that side of the map. Yes?'], cold: ['Forgive the extra guards. You understand.', 'Keep your hands where my captain can see them.'], warm: ['You are welcome. Quietly, please. The court has ears.', 'Come in. Nothing sudden, I hope?'],
      yes: ['Yes. I have thought about it a good deal, and yes.', 'Agreed, and I am relieved.'], no: ['I would rather not. It is too much risk.', 'No. I am sorry. I have to think of the winter after this one.'], but: ['If you could see your way to this, I would feel safer.', 'Perhaps. On these terms, and no others.'], lost: ['I want to be sure I understand you. Could you say it another way?', 'That could mean several things, and some of them worry me.'], bye: 'Go well. And please, send word before you visit with an army.'
    }
  };
  const voice = (X) => SAY[X.pers] || SAY.cautious, by = (X, h, e, m, c) => ({ honourable: h, expansionist: e, mercantile: m })[X.pers] || c;
  /* the sums of S.dipEval put into words: [pattern, when it counts against the player, when it counts for them] */
  const WHY = [
    [/^They are winning/, 'I am winning this war. Why would I stop now?', ''], [/^They are losing/, '', 'This war goes badly for me, and we both know it.'], [/^War weariness/, '', 'My people are tired of burying their sons.'], [/^Other wars/, 'I have wars enough already.', 'I have other wars to think of.'],
    [/^Balance of strength/, 'You are not strong enough to ask this of me.', 'I have counted your soldiers. Twice.'], [/^Your strength/, 'You could not protect yourself, let alone a treaty.', 'You are strong, and I would rather not test it.'], [/^Temper/, 'I was not raised to leave a fight half finished.', 'I have no love of war.'], [/^The war has just begun/, 'The war has barely started. Ask me when the grass has grown back.', ''],
    [/^Opinion of you/, 'I do not trust you. You know why.', 'I think well of you.'], [/^Gold offered|^Gold$/, 'Your purse is too light.', 'Your gold is welcome.'], [/^Gold demanded/, 'You want my gold as well?', ''], [/^(More than|Their treasury is empty)/, 'I do not have that much. Look in the vaults if you like. Bring a lamp.', ''],
    [/^Land offered/, '', 'That is good land you offer.'], [/^Land demanded/, 'You ask for towns my people bled for.', ''], [/^Wants quiet/, '', 'I could use a quiet border.'], [/^Covets/, 'I will be honest. I want your land more than your friendship.', ''], [/^Reluctance/, 'I do not like to be bound to anyone’s quarrels.', ''],
    [/^Marriage tie|^Joined by marriage/, '', 'We are family now.'], [/^Duty of a vassal/, '', 'I am sworn to you, and I know what that means.'], [/^A heavier share/, 'You already take a good part of my harvest.', ''], [/^Raised only lately/, 'You raised it only a little while ago.', ''], [/^A lighter share/, '', 'My farmers will bless you.'], [/^Income they would lose/, 'That money pays my soldiers.', ''], [/^Honour of the match/, 'The match is beneath my house.', 'It would be an honoured match.'], [/^Customs far apart/, 'Our customs are far apart.', ''], [/^Oath of the house of Mewar/, 'There is an old oath against such a marriage.', ''], [/^No match can be made/, 'There is no match to be made between us now.', ''], [/^Everything would be lost/, 'You ask for my throne, my towns and my name in one breath.', ''], [/^Towns they still hold/, 'I still have walls to stand behind.', ''], [/^They are not beaten/, 'You have not beaten me.', ''], [/^Besieged at home/, '', 'Your men are at my gate.'], [/^Trust that you would spare them/, 'I do not trust you to let my family live.', 'They say you keep your word. Let my family live.'], [/^Sworn only lately/, 'I have only just sworn to you. Is that not enough?', ''], [/^A whole realm/, '', 'I will not spill blood for what is freely given.'], [/^Extra demands/, 'You ask for more every season.', ''],
    [/^Shared enemies/, '', 'We hate the same people. It is a start.'], [/^Existing allies/, 'I have allies already, and they are jealous.', ''], [/^Needs help/, '', 'I could use a friend just now.'], [/^You are too weak to help/, 'If I am attacked, what would you send me? A letter?', ''], [/^You are fighting their ally/, 'You are at war with my ally. Did you think I would forget?', ''],
    [/^Foreign soldiers/, 'Foreign soldiers on my roads eat everything and pay for nothing.', ''], [/^Bound to (.*)/, 'I am bound to $1. I do not break my bonds.', ''], [/^Pact with (.*)/, 'I have put my seal to a pact with $1.', ''], [/^Opinion of (.*)/, 'I have no quarrel with $1.', 'I have no love for $1.'], [/^Cost of war/, 'War is expensive, and you want me to pay for yours.', ''],
    [/^Alliance/, '', 'We are allies. That should mean something.'], [/^Chance of success/, 'I do not think we would win.', 'Together we would win.'], [/^Too far away/, 'That war is a very long march from here.', ''], [/^(Pride|Loss of independence)/, 'My house has never bowed to yours, and it will not begin with me.', ''],
    [/^Fortunes of war/, 'You have not beaten me yet.', 'You have beaten me in the field. I do not deny it.'], [/^Size of the realm/, 'A realm this size does not kneel.', ''], [/^Already serve/, 'I already have an overlord. One is plenty.', ''], [/^Your army is far/, 'Your army is a long way from here. I checked.', ''],
    [/^(Sum against|It would empty)/, 'That sum would break me.', ''], [/^Bled by/, 'You have squeezed me enough already.', ''], [/^They (paid|have just paid)/, 'I have only just paid you.', ''], [/^A new vassal/, '', 'I can always use another loyal prince.'], [/^Your enemies become/, 'Your enemies would become mine, and you have collected a good many.', '']
  ];
  const phrase = (w) => { for (const [re, no, yes] of WHY) { const m = w[0].match(re), t = m && (w[1] < 0 ? no : yes); if (t) return t.replace('$1', m[1] || ''); } return ''; };
  const heavy = (why) => S.by(why.slice(), (w) => -Math.abs(w[1])), reasons = (why, sign, n) => heavy(why.filter((w) => w[1] * sign > 0)).map(phrase).filter((t, i, L) => t && L.indexOf(t) === i).slice(0, n), signed = (v) => (v < 0 ? '−' : '+') + Math.abs(Math.round(v)), sums = (why, n) => heavy(why).slice(0, n).map((w) => w[0] + ' ' + signed(w[1])).join(', ') + '.';

  /* the smallest change that turns a no into a yes, or null */
  S.talkCounter = (g, me, k, act, o) => {
    const ok = (q) => S.dipEval(g, me, k, act, q).v > 0, rich = Math.floor(Math.max(0, g.sides[me].gold)), base = Object.assign({}, o);
    if (act === 'tribute') { for (let v = Math.floor(Math.min(S.means(g, k).purse, (o.gold || 200) - 5) / 5) * 5; v >= 10; v -= 5) if (ok({ gold: v })) return { gold: v }; return null; }
    if (act === 'rate') { const V = g.sides[k].lord === me ? g.sides[k] : g.sides[me], step = o.rate > V.trib ? -0.05 : 0.05; for (let v = Math.round((o.rate + step) * 20) / 20; (v - V.trib) * step < -1e-9; v += step) if (ok({ rate: Math.round(v * 100) / 100 })) return { rate: Math.round(v * 100) / 100 }; return null; }
    if (!['peace', 'access', 'join', 'ransom', 'marry', 'annex'].includes(act)) return null;
    const tries = [base]; if (act === 'peace' && (base.take || base.gold < 0)) { const q = Object.assign({}, base); delete q.take; tries.push(Object.assign({}, base, { gold: 0 }), q, {}); }
    for (const q of tries) for (let v = Math.ceil((q.gold || 0) / 10) * 10; v <= Math.min(rich, 600); v += 10) { const c = Object.assign({}, q, { gold: v }); if (ok(c)) return c; }
    if (act === 'peace') for (const c of S.by(S.citiesOf(g, me).filter((q) => q.id !== g.sides[me].cap), (q) => q.size)) for (const v of [0, 50, 100, 200, 400]) if (v <= rich && ok({ give: [c.id], gold: v })) return { give: [c.id], gold: v };
    return null;
  };
  const list = (L) => (L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1]), town = (g, L) => list(L.map((id) => S.city(g, id).n));
  S.talkTerms = (g, me, k, act, o) => {
    const n = g.sides[k].n, v = Math.round(Math.abs(o.gold || 0)), pay = o.gold > 0 ? 'you pay ' + v + ' gold' : o.gold < 0 ? 'they pay ' + v + ' gold' : '', plus = pay ? ': ' + pay : '';
    switch (act) {
      case 'peace': return 'Peace with ' + n + [pay, o.take && 'you receive ' + town(g, o.take), o.give && 'you give up ' + town(g, o.give)].filter(Boolean).map((t, i) => (i ? ', ' : ': ') + t).join('');
      case 'nap': return 'A pact of non-aggression with ' + n + ' for 30 turns'; case 'ally': return 'An alliance with ' + n + ' for 48 turns'; case 'access': return 'Right of passage through ' + n + plus; case 'join': return n + ' joins your war against ' + g.sides[o.x].n + plus;
      case 'rate': { const me2 = g.sides[k].lord === me; return (me2 ? n + ' pays you ' : 'You pay ' + n + ' ') + Math.round(o.rate * 100) + '% of ' + (me2 ? 'its' : 'your') + ' revenue each turn, instead of ' + Math.round(g.sides[me2 ? k : me].trib * 100) + '%'; }
      case 'marry': { const m = S.match(g, me, k, o.from === undefined ? S.brideFrom(g, me, k) : o.from); return 'A marriage between your house and ' + n + ': ' + m.bride + ' and ' + m.groom + plus; }
      case 'annex': return n + ' gives up throne, towns, army and treasury to you, and the family lives' + plus; case 'yield': return 'You give up throne, towns, army and treasury to ' + n + ', and your family lives. The game ends';
      case 'vassal': return n + ' accepts you as overlord'; case 'submit': return 'You accept ' + n + ' as your overlord'; case 'tribute': return n + ' pays you ' + v + ' gold'; case 'gift': return 'You send ' + v + ' gold to ' + n; case 'ransom': return S.GEN[o.id].n + ' comes home' + plus;
    }
    return '';
  };
  S.talkHello = (g, me, k, c) => { const X = g.sides[k], B = voice(X), r = S.rel(g, me, k), L = r.st === 'war' ? B.war : r.st === 'ally' ? B.ally : S.opinion(g, k, me).v < -5 ? B.cold : B.warm; return X.lord === me ? 'My lord. You sent for me?' : L[c.n++ % L.length]; };

  /* why something cannot be proposed at all just now */
  const barred = (g, me, k, act) => {
    if (act === 'rate') return 'Neither of us serves the other. There is no share to speak of.'; if (act === 'marry' && !S.hostile(g, me, k)) return !S.hasHouse(g, k) ? 'There is no ruling family here to marry into.' : !S.hasHouse(g, me) ? 'You have no ruling house to offer a match.' : S.oneHouse(g, me, k) ? 'We are one family already, by blood.' : 'Our houses were joined only lately. Let the garlands dry.'; if (act === 'annex' || act === 'yield') return 'We are at peace. Why would anybody give up a throne?';
    const r = S.rel(g, me, k), war = r.st === 'war', lord = g.sides[me].lord; if (act === 'peace') return 'We are not at war. Shall we keep it that way?'; if (act === 'ransom') return 'I hold none of your commanders.';
    if (act === 'submit') return lord !== null ? 'You already have an overlord. Settle that first.' : 'You are too strong to kneel to me. I would never sleep.'; if (act === 'vassal') return g.sides[k].lord === me ? 'I already serve you. What more do you want?' : 'You serve me, and not the other way round.';
    if (war) return 'We are at war. Make peace first, and then we can talk about that.'; if (act === 'access') return 'My roads are open to you already.'; return r.st === 'ally' ? 'We are already allies. What is there to add?' : r.st === 'nap' ? 'We have a pact already, and I intend to keep it.' : 'That is not something we can settle now.';
  };
  const propose = (g, me, k, act, o, c) => {
    const X = g.sides[k], sd = g.sides[me], B = voice(X), pick = (L) => L[c.n++ % L.length], purse = Math.floor(Math.max(0, sd.gold));
    if (act === 'join' && !S.warsOf(g, me).includes(o.x)) return { say: 'You are not at war with ' + g.sides[o.x].n + '. Start it yourself, and then come and ask me.' };
    if (!S.talkMay(g, me, k, act)) return { say: barred(g, me, k, act) };
    if (act === 'tribute') o.gold = Math.abs(o.gold || 0) || Math.max(10, Math.min(60, S.means(g, k).purse)); if (act === 'gift') o.gold = Math.abs(o.gold || 0) || Math.min(100, purse); if (['access', 'join', 'ransom', 'annex'].includes(act) && o.gold < 0) o.gold = 0; if (act === 'rate') o.rate = S.clamp(o.rate === undefined ? g.sides[g.sides[k].lord === me ? k : me].trib + (g.sides[k].lord === me ? 0.05 : -0.05) : o.rate, 0, 0.5); if (act === 'marry' && o.from === undefined) o.from = S.brideFrom(g, me, k);
    const e = S.dipEval(g, me, k, act, o), owe = act === 'tribute' ? 0 : Math.max(0, o.gold || 0); c.last = { act, o, e }; c.prev = null;
    if (owe > purse || (act === 'gift' && owe < 1)) return { say: by(X, 'You promise gold you do not have.', 'With what? My spies have seen your vaults.', 'I had a man ask about your treasury. You do not have that.', 'Forgive me, but I do not think you have that much.'), note: 'You have ' + purse + ' gold.' };
    if (act === 'gift') { c.prev = { act, o }; return { say: by(X, 'That is generous. I will remember it.', 'I like you better already.', 'For me? You should not have. But do.', 'How kind. Is there something I should know?'), deal: { act, o } }; }
    if (e.v > 0) { c.prev = { act, o }; return { say: reasons(e.why, 1, 1).concat(pick(B.yes)).join(' '), deal: { act, o } }; }
    const w = reasons(e.why, -1, 2), x = S.talkCounter(g, me, k, act, o); if (x) { c.prev = { act, o: x }; return { say: w.slice(0, 1).concat(pick(B.but)).join(' '), deal: { act, o: x }, counter: true }; }
    return { say: [pick(B.no)].concat(w).join(' '), note: ['nap', 'ally'].includes(act) ? 'Gifts, a shared enemy or a kept treaty would improve their opinion of you.' : act === 'vassal' ? 'Only far stronger powers, or winners in war, hear a yes to this.' : act === 'peace' ? 'Nothing you can pay now would be enough. Win a battle, or wait until they tire.' : '' };
  };

  /* manners count once a turn. Returns true when they changed something */
  S.talkFeel = (g, me, k, how) => {
    const sd = g.sides[me], bad = how === 'insult', had = (S.rel(g, me, k).why.find((w) => w.x === 'Courteous words') || { v: 0 }).v; sd.spoke = sd.spoke || {}; if (sd.spoke[k] === g.turn || (!bad && had >= 6)) return false;
    sd.spoke[k] = g.turn; S.addWhy(g, me, k, bad ? 'Insulted the ruler' : 'Courteous words', bad ? -5 : 2); return true;
  };

  /* one turn of talk. c = {prev, last, n}, read: what the words mean, when already known. Returns {say, note, deal, seal, war, bye} */
  S.talkReply = (g, me, k, text, c, read) => {
    const X = g.sides[k], sd = g.sides[me], q = read || S.talkRead(g, me, k, text, c.prev), view = S.opinion(g, k, me), op = view.v, war = S.hostile(g, me, k);
    if (q.threat || (q.topic === 'war' && S.talkIsThreat(text))) S.talkThreat(g, me, k);
    if (q.act && !q.topic) return propose(g, me, k, q.act, q.o, c);
    const foes = S.warsOf(g, k).filter((x) => x !== me), al = S.others(g, k).filter((x) => x !== me && S.rel(g, k, x).st === 'ally'), nm = (L) => list(L.slice(0, 4).map((x) => g.sides[x].n)), ru = S.rulerOf(g, k);
    switch (q.topic) {
      case 'yes': return { seal: true, say: '' };
      case 'no': c.prev = null; return { say: by(X, 'As you wish. The door stays open.', 'Your loss.', 'Then we have both wasted a pleasant afternoon.', 'Perhaps it is for the best.') };
      case 'terms': {
        const L = c.last && S.talkMay(g, me, k, c.last.act) ? c.last : null, act = q.act || (L ? L.act : war ? 'peace' : S.talkMay(g, me, k, 'nap') ? 'nap' : 'ally'), W = S.warsOf(g, me).filter((x) => x !== k);
        if (act === 'join' && !W.length) return { say: 'Against whom? You are at war with nobody.' }; let o = L && L.act === act ? Object.assign({}, L.o) : act === 'join' ? { x: W[0] } : act === 'ransom' ? { id: captives(g, me)[0] } : {}; if (act === 'peace' && o.gold < 0) o = {}; return propose(g, me, k, act, o, c);
      }
      case 'why': { const L = c.last && S.talkMay(g, me, k, c.last.act) ? c.last : null, y = L ? L.e.why : view.why, s = L ? (L.e.v > 0 ? 1 : -1) : op < 0 ? -1 : 1, w = reasons(y, s, 3).join(' '); return { say: w || 'I have told you all I care to tell.', note: y.length ? 'In numbers: ' + sums(y, 4) : '' }; }
      case 'who': return ru ? { say: 'I am ' + S.GEN[ru].n + '. You will have heard the rest, and some of it is even true.', note: S.GEN[ru].title + '. ' + S.GEN[ru].bio } : { say: 'I speak for ' + X.n + '. My name would mean nothing to you.', note: 'No ruler or commander of this power is recorded for these years.' };
      case 'history': return { say: 'How should I know? I am still living it.', note: S.AFTER[g.id] };
      case 'foes': return { say: (foes.length ? 'I am at war with ' + nm(foes) + '.' : 'I am at war with nobody else, and I like it.') + (al.length ? ' ' + nm(al) + (al.length > 1 ? ' stand' : ' stands') + ' with me.' : ' I have no allies to speak of.') };
      case 'opinion': return { say: op > 35 ? 'You are a friend, and I do not use the word often.' : op > 10 ? 'I have met worse neighbours. Most of mine, in fact.' : op > -10 ? 'You are a stranger who has done me neither good nor harm.' : op > -35 ? 'I do not like what I have seen of you.' : 'If you were on fire, I would send for oil.', note: 'Their opinion of you is ' + signed(op) + '. ' + (view.why.length ? sums(view.why, 3) : '') };
      case 'strength': { const r = S.strength(g, k) / Math.max(0.1, S.strength(g, me)); return { say: r > 1.5 ? 'Enough. Count the campfires yourself, if you have the whole night.' : r > 0.9 ? 'Enough to make you think twice. I have thought twice about yours.' : r > 0.5 ? 'Fewer than yours. They know every ford and hill here.' : 'You know very well. That is why you are smiling.' }; }
      case 'purse': { const m = S.means(g, k); return { say: m.purse < 10 ? 'Empty. Are you offering?' : by(X, 'That is a strange thing to ask a host.', 'Enough to pay an army. Shall I show you?', 'A merchant who tells you that is not one.', 'Why do you ask?'), note: 'Your agents think their treasury is ' + m.n.toLowerCase() + '.' }; }
      case 'third': { const v = S.opinion(g, k, q.x).v, st = S.rel(g, k, q.x).st, n = g.sides[q.x].n; return { say: st === 'war' ? n + '? We are at war. I will not waste breath on them.' : st === 'ally' ? n + ' is my ally. Choose your next words with care.' : v > 20 ? 'I think well of ' + n + '.' : v < -20 ? 'Between us, I would not weep if ' + n + ' had a bad year.' : n + '? We leave each other alone.' }; }
      case 'nowar': return { say: 'Against whom? You are at war with nobody.' };
      case 'notnow': return { say: 'We are killing each other’s soldiers. Peace first. Friendship later.' };
      case 'land': return { say: 'Towns change hands in war, or at the end of one. I do not sell mine and I do not buy yours.' };
      case 'war': { const no = S.canDeclare(g, me, k); return war ? { say: 'We are at war already. Had you not noticed?' } : no ? { say: 'You cannot even choose your own wars.', note: no + '.' } : { say: by(X, 'If you mean it, say it openly, and I will meet you.', 'At last. I was getting bored.', 'Do you have any idea what that would cost?', 'Please. Think about this. Think for both of us.'), war: true }; }
      case 'insult': return { say: by(X, 'You are a guest, so I will pretend I did not hear. Once.', 'I will have that carved over your gate. After I take it.', 'That just became more expensive for you.', 'There is no need for that.'), note: S.talkFeel(g, me, k, 'insult') ? 'Their opinion of you falls by 5.' : '' };
      case 'praise': return { say: by(X, 'Kindly said. I will judge you by what you do.', 'True. Go on.', 'Flattery is the one coin that costs nothing. I accept it anyway.', 'You are kind. What do you want?'), note: S.talkFeel(g, me, k, 'praise') ? 'Their opinion of you rises by 2.' : '' };
      case 'thanks': return { say: 'It is nothing. Well, it is something. Remember it.' };
      case 'bye': return { say: voice(X).bye, bye: true };
      case 'greet': return { say: S.talkHello(g, me, k, c) };
      case 'chat': return { say: voice(X).lost[c.n++ % 2] };
      case 'help': return { say: 'Say what you want, and what you will give for it.', note: 'You can ask for peace, a pact, an alliance, passage, help against an enemy, tribute, submission or a prisoner. Name sums and towns. You can also ask about enemies, strength, what they think of you, or who they are.' };
    }
    return { say: voice(X).lost[c.n++ % 2], note: 'Try “What would you take for ' + (war ? 'peace' : 'a pact') + '?”' };
  };

  const ideas = (g, me, k) => {
    const W = S.warsOf(g, me).filter((x) => x !== k), may = (a) => S.talkMay(g, me, k, a), L = [];
    if (may('peace')) L.push('I want peace', 'What would you take for peace?', 'Pay me 100 gold and the war ends'); if (may('ally')) L.push('Let us be allies'); if (may('nap')) L.push('Let us sign a pact'); if (may('join')) L.push('Join me against ' + g.sides[W[0]].n); if (may('marry')) L.push('Let our houses be joined by marriage'); if (may('rate')) L.push(g.sides[k].lord === me ? 'Raise your tribute' : 'Lower my tribute'); if (may('annex') && S.citiesOf(g, k).length < 4) L.push('Give up everything and live'); if (may('tribute')) L.push('Pay me 60 gold'); if (may('gift')) L.push('I offer 100 gold as a gift');
    return L.concat('What do you think of me?', 'Who are your enemies?', 'Who are you?', 'What really happened in history?');
  };

  /* ---- a whole bargain weighed at once: several terms, each judged as if the ones before it were already kept (a gift first, then the alliance).
     Returns {status: accept | counter | refuse | impossible, items, say, why}. Nothing in the game changes. ---- */
  const ORDER = ['peace', 'gift', 'tribute', 'marry', 'ally', 'nap'], rank = (d) => (ORDER.indexOf(d.act) + 1 || 9);
  const trial = (g, me, k, f) => { const r = S.rel(g, me, k), A = g.sides[me], B = g.sides[k], was = JSON.stringify(r), ga = A.gold, gb = B.gold; try { return f(r, A, B); } finally { for (const q in r) delete r[q]; Object.assign(r, JSON.parse(was)); A.gold = ga; B.gold = gb; } };
  const pretend = (g, me, k, d, r, A, B) => { const v = Math.abs(d.o.gold || 0), to = d.act === 'tribute' || d.o.gold < 0 ? 1 : -1; A.gold += to * v; B.gold -= to * v; if (d.act === 'gift') S.addWhy(g, me, k, 'Gifts', Math.min(26, 3 + v / 9)); if (d.act === 'peace') r.st = 'nap'; if (d.act === 'marry') { r.kins = (r.kins || []).concat({ t: g.turn }); S.addWhy(g, me, k, 'A wedding between the houses', 10); } if (d.act === 'nap' || d.act === 'ally') { r.st = d.act; S.addWhy(g, me, k, d.act === 'nap' ? 'Signed a pact' : 'Sworn friendship', d.act === 'nap' ? 8 : 12); } };
  S.talkWeigh = (g, me, k, deals) => {
    let L = S.by(deals.map((d) => ({ act: d.act, o: Object.assign({}, d.o) })), rank); const pe = L.find((d) => d.act === 'peace'), out = { status: 'accept', items: [], say: '', why: [] };
    if (pe) L = L.filter((d) => { if (d.act === 'nap') return false; if (d.act !== 'gift' && d.act !== 'tribute') return true; pe.o.gold = (pe.o.gold || 0) + (d.act === 'gift' ? 1 : -1) * Math.abs(d.o.gold || 0); return false; });
    if (!L.length) return Object.assign(out, { status: 'impossible', say: 'Nothing was proposed.' });
    return trial(g, me, k, (r, A, B) => {
      for (const d of L) {
        const c = { prev: null, last: null, n: g.turn + k }, q = propose(g, me, k, d.act, d.o, c), why = c.last && c.last.e && d.act !== 'gift' ? sums(c.last.e.why, 5) : ''; if (why) out.why.push(d.act + ': ' + why); if (q.say) out.say = q.say;
        let use = q.deal ? [q.deal] : null; if (q.counter) out.status = 'counter';
        /* a pact or an alliance cannot be bought, but a gift can win the friendship it lacks */
        if (!use && c.last && ['nap', 'ally'].includes(d.act) && !out.items.some((x) => x.act === 'gift')) for (let v = 20; v <= Math.min(210, A.gold) && !use; v += 10) { const e = trial(g, me, k, (r2, A2, B2) => { pretend(g, me, k, { act: 'gift', o: { gold: v } }, r2, A2, B2); return S.dipEval(g, me, k, d.act, d.o).v; }); if (e > 0) { use = [{ act: 'gift', o: { gold: v } }, d]; out.status = 'counter'; out.say = reasons(c.last.e.why, -1, 1).concat('Show me first that you mean it. A gift of ' + v + ' gold would do.').join(' '); } }
        if (!use) return Object.assign(out, { status: c.last ? 'refuse' : 'impossible', failed: d.act, note: q.note }); for (const x of use) { out.items.push(x); pretend(g, me, k, x, r, A, B); }
      }
      return out;
    });
  };
  S.talkTable = (g, me, k, L) => L.map((d) => S.talkTerms(g, me, k, d.act, d.o)).join('. ');
  /* carry a bargain out, if it still stands. Returns its terms, or '' */
  S.talkSeal = (g, me, k, L) => {
    const gone = L.some((d) => (d.o.take || []).some((id) => S.city(g, id).own !== k) || (d.o.give || []).some((id) => S.city(g, id).own !== me)), w = gone ? null : S.talkWeigh(g, me, k, L); if (!w || w.status !== 'accept') return '';
    const t = S.talkTable(g, me, k, w.items), sizes = w.items.some((d) => d.act === 'annex') ? [S.citiesOf(g, k).length, S.unitsOf(g, k).length] : null; for (const d of w.items) S.dipDo(g, me, k, d.act, d.o); S.audio.play(w.items.every((d) => ['gift', 'tribute'].includes(d.act)) ? 'coin' : 'capture'); return t + (sizes ? '. You take over ' + sizes[0] + (sizes[0] === 1 ? ' town and ' : ' towns and ') + sizes[1] + (sizes[1] === 1 ? ' unit' : ' units') : '');
  };

  /* ---- the window. What was said is kept with the game (g.talks), so a ruler remembers earlier talks. ---- */
  S.talk = (g, me, k, done) => {
    const X = g.sides[k], ru = S.rulerOf(g, k), c = { prev: null, last: null, n: g.turn + k }, now = S.dateText(g), all = (g.talks = g.talks || {}), log = (all[k] = (all[k] || []).slice(-40)), from = log.length, name = ru ? S.GEN[ru].n : 'The envoy of ' + X.n; let table = null, war = false, busy = false, trouble = null, H = null;
    const add = (kind, t) => { if (t) log.push([kind, t, now]); }, lay = (L) => { table = L && L.length ? L : null; c.prev = table ? table[table.length - 1] : null; }, ai = () => S.mind.on && S.cfg.talkAI !== false;
    H = ui.modal({
      title: 'A word with ' + name, cls: 'talk', onClose: () => { all[k] = log.slice(-40); if (done) done(); },
      html: '<div class="ch">' + (ru ? ui.face(ru, 104) : ui.crest(X.f, 76)) + '<div class="grow"><b>' + E(ru ? S.GEN[ru].title : X.n) + '</b><small>' + E(X.n) + ' · ' + S.PERS[X.pers].n + ' · <span id="tkop"></span></small><small class="muted" id="tkby"></small></div></div><div class="tlog" id="tklog" role="log" aria-live="polite"></div><div id="tkdeal"></div><div class="ideas" id="tkideas"></div><form class="tline" id="tkform"><input type="text" id="tkin" maxlength="400" autocomplete="off" placeholder="For example: I will pay 150 gold for peace" aria-label="What you say"><button class="primary" type="submit">Say it</button></form>',
      on: {
        ai: () => { S.cfg.talkAI = !ai(); S.saveCfg(); paint(); }, keys: () => ui.aiKeys(() => paint()), idea: (d) => hear(d.k), again: () => again(), seal: () => seal(), drop: () => { lay(null); paint(); },
        war: () => { if (S.canDeclare(g, me, k)) return; ui.ask('War with ' + X.n + '?', '<p>An open declaration costs reputation, and more if you break a treaty. Their allies may join them.</p>', [['Not yet', 0], ['Declare war', 1, true]]).then((v) => { if (!v) return; S.declareWar(g, me, k); S.audio.play('drum'); war = false; lay(null); add('aside', 'You are at war with ' + X.n + '.'); paint(); }); }
      }
    });
    const el = (id) => S.$('#' + id, H.el);
    const paint = () => {
      if (!H.el.isConnected) return; const on = ai(); let day = now;
      el('tkby').innerHTML = on ? 'Spoken by AI' + (S.mind.model ? ' (' + E(S.mind.model.split('/').pop()) + ')' : '') + ' through ' + E(S.mind.by) + ', not anybody’s real words. What you type is sent there. <button class="quiet" data-a="keys">AI settings</button> <button class="quiet" data-a="ai">Use built-in answers</button>' : S.mind.on ? 'These are built-in answers, nobody’s real words. <button class="quiet" data-a="ai">Use the AI</button>' : 'These are built-in answers, nobody’s real words. <b class="warn">For real talk, connect an AI.</b> <button class="quiet" data-a="keys">Set up AI</button>';
      el('tkop').textContent = 'thinks of you ' + signed(S.opinion(g, k, me).v); el('tklog').innerHTML = log.map(([w, t, d], i) => { const head = (i ? d !== day : d !== now) ? '<p class="aside day">' + E(d) + '</p>' : ''; day = d; return head + '<p class="' + w + '">' + E(t) + '</p>'; }).join('') + (busy ? '<p class="them wait"><i></i><i></i><i></i></p>' : trouble ? '<p class="aside bad">No answer: ' + E(trouble.why) + '. <button class="quiet" data-a="again">Try again</button> <button class="quiet" data-a="keys">AI settings</button></p>' : ''); el('tklog').scrollTop = 1e6;
      el('tkdeal').innerHTML = table ? '<div class="deal">' + table.map((d) => '<b>' + E(S.talkTerms(g, me, k, d.act, d.o)) + '</b>').join('') + '<div class="row end"><button data-a="drop">Leave it</button><button class="primary" data-a="seal">' + S.ic('seal') + (table.every((d) => d.act === 'gift') ? 'Send it' : 'Seal the agreement') + '</button></div></div>' : war ? '<div class="deal"><div class="row end"><button class="danger" data-a="war">' + (g.sides[me].lord === k ? 'Rebel' : 'Declare war') + '</button></div></div>' : '';
      /* stock questions help only when stock answers come back */
      el('tkideas').innerHTML = on ? '' : ideas(g, me, k).map((t) => '<button data-a="idea" data-k="' + E(t) + '">' + E(t) + '</button>').join(''); el('tkin').placeholder = on ? 'Say anything, in any language' : 'For example: I will pay 150 gold for peace'; H.el.querySelectorAll('#tkideas button, #tkdeal button, #tkform button').forEach((b) => { b.disabled = busy; });
    };
    const seal = (L) => { const next = L ? table : null; L = L || table; if (!L || busy) return; const t = S.talkSeal(g, me, k, L); lay(next); c.last = null; if (t) add('aside done', 'Agreed. ' + t + '.'); else add('aside', 'Things have changed. That offer no longer stands.'); paint(); if (!X.alive || g.over) setTimeout(() => { if (H.el.isConnected) H.close(); }, 1600); };
    const take = (r) => { if (r.table !== undefined) lay(r.table); else lay(r.deal ? [r.deal] : null); war = !!r.war; if (r.deal || r.say) add('them', r.say); add('aside', r.note); paint(); if (r.seal) seal(r.seal); };
    /* everything said with the AI on goes to it, the greeting included (t null). Nothing is answered from stock when it fails. */
    const send = async (t, past) => {
      busy = true; trouble = null; paint(); let r = null; try { r = await S.mind.talk(g, me, k, t, { past, table, plainly: t === null ? null : S.talkRead(g, me, k, t, c.prev), here: () => H.el.isConnected && S.game.g === g }); } catch (e) { trouble = { t, past, why: e.message }; } finally { busy = false; }
      if (!H.el.isConnected) return; if (r) take(r); else paint(); if (matchMedia('(pointer:fine)').matches) el('tkin').focus();
    };
    const hear = async (t) => {
      t = t.trim(); if (!t || busy) return; war = false; const past = log.slice(); trouble = null;
      if (ai()) { add('me', t); return send(t, past); } const plainly = S.talkRead(g, me, k, t, c.prev); add('me', t); const r = S.talkReply(g, me, k, t, c, plainly); return r.seal ? seal() : take(r);
    };
    const again = () => { const q = trouble; if (q && !busy) return send(q.t, q.past); };
    el('tkform').onsubmit = (e) => { e.preventDefault(); const q = el('tkin'); if (busy) return; hear(q.value); q.value = ''; }; H.hear = hear; H.again = again; H.state = () => ({ deal: table && table[table.length - 1], table, war, log, trouble, busy });
    H.ready = Promise.resolve(); if (!from || log[from - 1][2] !== now) { if (ai()) H.ready = send(null, log.slice()); else add('them', S.talkHello(g, me, k, c)); } if (!busy) paint(); if (matchMedia('(pointer:fine)').matches) el('tkin').focus(); return H;
  };
})();
