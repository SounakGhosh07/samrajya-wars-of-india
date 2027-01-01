# Samrajya: Wars of India, 326 BC to 1945

A turn-based strategy game for the browser. 21 campaigns (84 battles) from Porus to the Sikh wars, and 48 conquest starts: 12 ages with four starting years each, from the fall of the Nandas in 321 BC to the road to Delhi in 1944. Every power on the map is playable.

**Play it now:** [sounakghosh07.github.io/samrajya-wars-of-india](https://sounakghosh07.github.io/samrajya-wars-of-india/), in Chrome, Edge or Firefox on a computer or phone.

**To play offline:** download this repository and double-click `index.html`. Nothing to install.

**Saving:** the game saves itself in the browser every turn, and Menu, Save slots holds three more. Menu, **Save to file** puts the game in a file on your phone or computer, and **Load from file**, there or on the title screen, opens it again on any device. Chrome and Edge ask where to keep the file. Other browsers put it in Downloads.

The map is drawn in 3D by the graphics chip. On Automatic it lowers the sharpness first, and detail only after that, when the chip cannot keep up. You can also fix the picture quality in Settings. If the browser has no WebGL2, the game switches to a simpler flat map by itself, without close-ups or turning.

**Slow or small machines:** built-in graphics and phones start on medium detail, and those with little memory on low. The map draws less often while nothing moves, and stops after 40 seconds without a touch. If the page dies while the 3D map is starting, the next visit uses Low, and after a second time the flat map. The first visit downloads about 3.3 MB, and music and portraits follow as they are needed.

**Moving the view:**

| | Mouse | Touch | Keys |
|---|---|---|---|
| Move | drag | drag | arrows |
| Zoom | wheel | pinch | `+` `-` |
| Turn | right-drag sideways, or Ctrl and drag | twist two fingers | Shift and left or right |
| Tilt | right-drag up or down | slide two fingers up or down | Shift and up or down |
| Face north again | click the compass | tap the compass | `C` |

**Close-up battles:** the camera drops to ground level when you attack, and at turning points of the enemy's turn. Click or press Space to hurry it. Settings can show every fight this way, or none. Settings also has switches for hints and for the camera following enemy moves.

**Tactics that decide battles** (all shown in the forecast before you attack, and under How to play, Ground and tactics):

- **Hammer and anvil:** attack an enemy while another of your units stands on its far side and both strike at once. The helper keeps its own action. Once per enemy in a turn, not against walls. The enemy does it too.
- **Rivers:** attacking while standing in a great river halves your blow, makes the answer half as hard again and costs morale. Guns suffer most, elephants least. A ford or a friendly boat alongside helps. Troops caught in a river have half their defence.
- **Ground:** hills and mountains protect and add 15% to blows struck downhill, foot waiting in a forest ambush at +18%, and charges need firm, open, level ground.

**Sound:** recorded battle sounds and Indian music. Settings has a separate volume for each. Browsers start sound only after your first click.

## Where things are

| Folder | What it holds |
|---|---|
| `js/data` | `textures.js` holds the photographed surfaces. Units, factions, generals, the India map with the old names of towns, campaigns, eras, battle balance |
| `js/sim` | Rules: combat, morale, supply, economy, diplomacy, computer players. Never touches the page. |
| `js/render` | The 3D map: `view3d.js` camera, light and labels; `land.js` ground and water; `turf.js` ground surfaces, grass and crops; `matter.js` cloth, metal, skin and hide; `clay.js` and `body.js` sculpted men and animals; `rigs.js` uniforms, weapons and movements; `trees.js` trees; `mesh.js` towns and other shapes; `forge.js` builds the models in the background; `stage.js` marching and fighting; `cine.js` close-up battles; `gallery.js` unit pictures and title scene. `view.js`, `terrain.js` and `sprites.js` are the flat map. |
| `js/ui` | Menus, battle and conquest screens. `story.js` explains each fight and enemy turn. `icons.js` holds the icons and the metal frames. |
| `music` | The six pieces of music. `js/audio.js` says which plays when, and `js/data/sounds.js` holds the battle recordings as text. |
| `css/style.css` | Colours, buttons, windows and phone layout. The colours are named at the top. |
| `img/commanders` | Pictures of the generals. `js/data/portraits.js` lists where each one came from. |
| `fonts` | Eczar and Mukta, free under the SIL Open Font License |
| `tests` | Checks that run in headless Chrome |

To change a battle, edit its entry in `js/data/campaigns`. To change a general, edit `js/data/generals.js` (from 1178) or `js/data/generals_early.js` (before it). The older campaigns are in `ancient.js` and `early_medieval.js`. The conquest starts are in `eras_ancient.js` (321 BC to 510), `eras_early.js` (575 to 1150), `eras_sultan.js` (1191 to 1658) and `eras_late.js` (1680 to 1944), twelve in each. Their generals are in `generals_ages1.js` to `generals_ages5.js`, in order of time.

## Pictures of the generals

The pictures come from Wikimedia Commons and Wikipedia and were only cropped and resized. Some need a credit, which the game gives under Credits on the title screen. Keep that page if you share the game. A general without a usable picture shows a silver cameo.

To add a picture, save it as `img/commanders/ID.jpg` (320 x 400), where ID is the first word of that general's line in `generals.js` or `generals_early.js`. Then add a line to `js/data/portraits.js` in the same form as the others.

## Music and sounds

Keep these credits if you share the game. The game shows them under Credits on the title screen.

- **Music:** "Dhaka", "Jalandhar", "Vadodora" and "Opium" by Kevin MacLeod ([incompetech.com](https://incompetech.com)), licensed under Creative Commons: By Attribution 4.0, http://creativecommons.org/licenses/by/4.0/. "[Relaxing, atmospheric and calm indian sitar in forest](https://archive.org/details/jamendo-330252)" and "[Relaxing Indian Sitar and Sea](https://archive.org/details/jamendo-391423)" by Nerevarin, CC BY 3.0. The files were made smaller, nothing else.
- **Galloping horses:** recorded by Alan McKinney, [CC BY 3.0](https://opengameart.org/content/horse-gallop-loop), cut and mixed.
- **Free for any use (CC0):** film recordings from the Internet Archive's USC and Sunset Editorial collections (elephants, camels, marching, cheering, rifles, explosions, thunder); from OpenGameArt [bows](https://opengameart.org/content/medieval-sound-effects-weapon-textures), [sword clashes](https://opengameart.org/content/20-sword-sound-effects-attacks-and-clashes), [powder shots](https://opengameart.org/content/gunshots), [cannon](https://opengameart.org/content/battle-at-sea), [crowd](https://opengameart.org/content/crowd-shoutingspeaking-ambience) and [war drums](https://opengameart.org/content/horde-war-drums-loop).

To swap a piece of music, put an mp3 in `music` and change its name in the lists near the end of `js/audio.js`.

## Surface photographs

The ground, cloth, leather, mail, bark, plaster and thatch textures come from [ambientCG.com](https://ambientcg.com), free for any use under CC0 1.0. They were shrunk and packed into `js/data/textures.js`. Ground: Grass004, Ground037, Ground103, ScatteredLeaves009, Rock051, Ground080, Ground051, Snow010A, Ground067, Ground109, Ground048, ThatchedRoof001A. Objects: Fabric036, Fabric061, Chainmail002, Leather026, Bark012, Plaster001, ThatchedRoof001A. All men, animals and buildings are modelled in code.

## Licence

The code and the game's own text are under the [MIT licence](LICENSE): use them as you like, and keep the copyright notice. The MIT licence does not cover work by other people, which keeps its own terms:

- `music`: Creative Commons Attribution, with the credits above.
- `js/data/sounds.js`: the galloping horses are CC BY 3.0, the other recordings CC0.
- `img/commanders`: mostly public domain, some under Creative Commons or other free licences. `js/data/portraits.js` lists the source and licence of each picture.
- `js/data/textures.js`: CC0, from ambientCG.
- `fonts`: SIL Open Font License, with the licence texts in the folder.

## Checks (PowerShell)

```
.\tests\run.ps1                              rules and data
.\tests\par.ps1 "what=battles&n=8" 8         computer plays every battle
.\tests\run.ps1 "what=conquest&era=e1525"    computer plays one conquest start
.\tests\par.ps1 "what=conquest" 12          computer plays all 48
.\tests\par.ps1 "what=fate&n=3&turns=48" 12 who grows and who falls in each start
.\tests\run.ps1 "what=budget"               powers whose army costs more than they earn
.\tests\ui.ps1                               taps through every screen
.\tests\balance.ps1                          retunes army sizes in every battle
.\tests\balance.ps1 -Id 'maurya,plassey'     only these campaigns or battles
```

## Pace and money

- **How long fights last** is set by `S.TUNE` at the top of `js/sim/combat.js`: `battle` and `conquest` are damage per clash, `mor` is morale lost with it, `grit` is how long a whole army holds on. Two equal units should settle it in two or three clashes. After a change run `.\tests\balance.ps1` (about a minute).
- `.\tests\par.ps1 "what=pace&n=2" 6` counts attacks and turns until units break and towns fall.
- **What a court can pay** is worked out in `S.means` in `js/sim/diplomacy.js`: never more than its treasury, and less willingly the more it has already paid.
