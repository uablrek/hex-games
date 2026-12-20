# Afrika Korps - Game

A browser version of the [Afrika Korps game](
https://en.wikipedia.org/wiki/Afrika_Korps_(game)). The game runs in
your browser, no installation needed. No computer opponent is
available, only solitarie game (or hot-seat).

The game is built with the work of [Christian Holm Christensen](
https://boardgamegeek.com/profile/cholmcc), and my own JavaScript
library [hex-games](https://github.com/uablrek/hex-games). Christians
work is available under [CC-BY-SA-4.0](
https://creativecommons.org/licenses/by-sa/4.0/) license on [gitlab](
https://gitlab.com/wargames_tex/afrikakorps_tex), and on [BGG](
https://boardgamegeek.com/filepage/248857/printn-play-pdf-including-rules-counters-board-cha).

Christian also provide an excellent [Vassal module](
https://vassalengine.org/library/projects/afrika_korps_cholmcc),
including a tutorial, so a fair question is "Why do I bother?". The
answer is that, as a retired programmer, I code hobby projects for fun
and to learn. Besides, I like the simplicity of the browser.

## Play

* [Play Afrika Korps](https://uablrek.github.io/hex-games/akorps/akorps.html)

`h` - Toggle the help-box. The help-box is draggable

The info-box, at top of screen, shows the active player (flag), turn,
phase, hex, and units if selected.

The game imposes very few restrictions. You may drag any unit to any
hex at any time, or delete units at any time. You may however only add
reinforcements or replacement.

### Sequences and phases

The game follows the sequences described in the rules. To proceed to
the next phase, press `Enter`. The phases are different, for instance
in the "Reinforcements" phase, a unit-board will pop-up, and in the
"Movement" phase, you may click on (own) units to get suggested moves.

### Unit Boards

Boxes with units will pop-up (and diappear), either for the phase
(Reinforcements), or on demand. The procedure is to select a unit in
the box, click on a hex, and press `p` to place the unit. The hex is
"sticky", so if you want to place many units in the same hex, just
select them, and press `p` again. No need to re-select the hex.

When reinforcements arrive, you may want to place all in the same hex
e.g. your home base, then click on the base, then click on any unit in
the box, and press `P` (capital). All units in the box are placed, and
the box is removed.

There can be only *one* unit board with a selected unit. So, if you
want to debark from a sea movement box, make sure the supply box is
inactive.

### Waypoints

There are 3 waypoints: z,x,c. They defaults to axis base, Tobruk, and
allied base. If you press the waypoints key, the map will center on
the waypoint. You may set a waypoint by clicking on a hex, and press:
Z,X,C. When a game is restored it will center on waypoint `x`. Set it
to go directly to the action on a restore.

### Movement

During the Movement phase, you may click on an own unit to get
suggested moves. Please, note that these are *suggestions*, and you
may click on shaded hexes to move there. The movement algorithm
ignores the "Rommel bonus" (2MP), so you often click 2 hexes into the
shaded area because you add the Rommel bonus yourself. The algorithm
also prioritises road movement, so a short-cut over desert may be
missed. And, of course, the road-mess around "El Adem"...

Any moved unit will get a red mark (including dragged enemies)). You
may select a moved unit and press `Backspace` to move back to it's
original hex (regret move).  The red marks are removed when you
proceed to the Combat phase.

You can also drag any unit (as always), even enemies, but that will
forfeit the click movement possibility for that unit. If you drag
enemy units, hit `t` twice to re-compute ZOC.

### Combat

There is no combat assitance from the game, except for the CRT+die
box. You must compute odds, remove losses and supply units, and do
advance/retreat by dragging units, all by yourself.

### Reinforcements and Replacements

The game keps track of reinforcements, but *not* replacements, nor
battle groups (BG). In the "Reinforcements" phase a unit-board will
appear, if units are available. If no reinforcements are available,
the Reinforcements phase is skipped before turn 23. On turn 23 and
later, you may hit `a` to switch between a unit-box with
reinforcements (if available), and with lost units for
replacements. Battle groups (BG) will also be included in this box
after turn 33.

### Sea Movement

There are two fixed unit-boards on top of the printed "At sea"
boxes.

To embark units, select a stack, and press `e`. **All** units in that
hex are transfered to the sea-movement box. If you want to embark only
the selected unit, press `E` instead. The units doesn't have to be in
a port (on purpose).

To disembark, select a unit in the sea-movement box, and then a port
hex. This time it *must* be a port hex. Then, press `P` to disembark
all units in the sea-movement box. `p` disembark only the selected
unit.

The sea-movement boxes will re-size if you embark more than 8 units.
They will not re-size back until they are empty. So, make sure to empty
the sea-movement boxes from time to time. This should not normally be
a problem.

NOTE: You can't select units in a sea-movement box if you have the
supply box active. Press 'a' to remove it.

### Marks

The original game has markers for isolation and automatic victory. In
this game this is replaced by unit marks. Select a unit and press
`0-9` to set a mark with different colours. The marks will stay, until
removed with `0`.

Use the marks in any way you like, e.g. `1` for isolation 1 turn, and `2`
for isolation 2 turns.

### Save and Restore

You may save (`s`), and restore (`r`) at any time. Games are saved to
[localStorage](
https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
in your browser.

If you want to save several games, you must (manually) add
`?slot=savename` to the load URL. The "savename" may be any "sane"
string, and defaults to "0". Once you have done this, you may save the
URL as a bookmark for convenience.

### Automatic restore

You may want to go directly into a saved game, or want to have a "base
save" where you want to see if you could have done better? Then,
automatic restore is the answer. Add `restore=saveslot` to your URL,
e.g.

```
file:///path/to/akorps.html?restore=turn2&slot=test4"
```

Now the game will automatically restore from the "turn2" slot at
start-up, and saves (and in-game restore) goes to the "test4"
slot. Set restore and slot to the same value if you just want to
continue. If you reload the page (F5), you will be back to "turn2",
but then you can restore to get back to "test4".

I am a noob on Afrika Korps, so while axis turn 1 is pretty much the
same, but I am trying different allied tactics, I have a "turn1" save
in the middle of allies Movement phase.

### Rules

You will need the rules, if you are not familiar with the game. The
links on [Christians page on GitLab](
https://gitlab.com/wargames_tex/afrikakorps_tex) are broken, at the
time of writing, but you may download the rules [here](
https://gitlab.com/wargames_tex/afrikakorps_tex/-/releases/3.0.0/downloads/AfrikaKorpsA4.pdf).


## Download

You may download the game, for instance to play offline, or to get
much faster (re)load times. You must download these 3 items to the
same directory:

* [html](https://uablrek.github.io/hex-games/akorps/akorps.html) -
  Right-click and select "Save links as..."
* [bundle](https://uablrek.github.io/hex-games/akorps/bundle.js) -
  Right-click and select "Save links as..."
* [map](https://uablrek.github.io/hex-games/akorps/akorps-map.png) -
  Right-click and select "Save links as..."

Then you may start the game locally by double-click on the html file,
or load a file URL like `file///path/to/akorps.html?slot=mygame`.
An optional save name is included in this example.

On updates, only download the bundle. The old bundle can be renamed as
backup.

## Development

The source is available on
[GitHub](https://github.com/uablrek/hex-games), under [CC-BY-SA-4.0](
https://creativecommons.org/licenses/by-sa/4.0/) license. Issues and
Pull Requests are welcome.

### Bugs and browser development tools

If something goes wrong, or something "weird" happens, it may be a
bug, and you should bring up the browser development tools (F12). The
most important is to check if an exception has occured (a bug).
Console printouts can also be viewed here (ignore "Unsafe" complaints
on file URLs).

You can also examine [localStorage](
https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
here, where games are saved. It is hidden under the "Application"
menu, under "more tools" (Edge), or "more tabs" (Chrome).


### Movement

The separation of road movement, and the Rommel rule, makes it very
hard to develop an algorithm (IMO). There are also some [edge cases](
https://boardgamegeek.com/thread/3529552/help-clarification-needed-for-the-clarification-of),
especially around El Adem.

I have made a "best effort", but the algorithm makes mistakes
sometimes, and the Rommel rule is simply ignored. The player may
however move to *any* hex. I have no intention to "improve" this. To
make it 100% is simply not worth the effort. For instance the Rommel
rule would require the player to make explicit paths, and to keep
track of Rommel yourself is easy.

To show MPs computed by the algorithm, add `showmoves=1` as a
parameter to the URL.

### Graphics (attributions)

The map is taken from [Christians Vassal module](
https://vassalengine.org/library/projects/afrika_korps_cholmcc) and
resized.  IMHO, this map is true a work of art! The unit images are
generated, but the layout is taken from Christians rules (OOB).

The german flag is for Kriegsmarine 1935. It looks nicer than a
swastika. It is downloaded from [Wikimedia Commons](
https://commons.wikimedia.org/wiki/File:War_Ensign_of_Germany_(1933%E2%80%931935).svg),
and cleaned up with [svgo](https://github.com/svg/svgo). The Brittish
flag is also from [Wikimedia Commons](
https://commons.wikimedia.org/wiki/File:Flag_of_the_United_Kingdom_(1-2).svg).

## Resources

* [Afrika Korps gaming website](https://afk-game.com/index.html)
* [Vassal module](https://vassalengine.org/library/projects/afrika_korps_cholmcc)
* [BGG](https://boardgamegeek.com/boardgame/2259/afrika-korps)
* [Christian Holm Christensen's gitlab page](
   https://gitlab.com/wargames_tex/afrikakorps_tex)
