# Hex-Games: War in Europe

[War in Europe](https://boardgamegeek.com/boardgame/2802/war-in-europe)
is an *absolutely monumental* board game (but apparently not the
largest). The map is about 20,000 hexes, there are about 3600 units
(counters), and 4 rule books!

This is an attempt to make a browser version using my [hex-games](
https://github.com/uablrek/hex-games) library. Because of it's size,
this project will be limited, but it is fun to see how far I can take
it. My intention is to provide the game board mechanics, such as the
map, units (counters) and markers. All book-keeping, production, and
"points", etc. is left out.

The 4 rule books (in order):

* [War in Europe Standard Rules](
   https://spigames.net/PDFv2/WarInEuropeStandardRules.pdf)
* [War in the West Exclusive Rules](
   https://spigames.net/PDFv4/War%20in%20the%20West%20Exclusive%20Rules.pdf)
* [War in the East Exclusive Rules](
   https://spigames.net/PDFv4/War%20in%20the%20East%20Exclusive%20Rules.pdf)
* [War in Europe Exclusive Rules](
   https://spigames.net/PDFv2/War%20in%20Europe%20Rules.pdf)

## Download a local copy

If you intend to play this game (seriously?), you must download it to
your computer. The game *can* be hosted on a server, but the map is
about `70MB` and takes time to load even on a fast connection. It also
puts stress on the server, so, you should run a local copy.

[Download](https://drive.google.com/file/d/1mehb0EiAfvbdoIEiBAoxYOrRG6uKvnXr/view?usp=drive_link)
from my Google drive. The file is too large for Google to scan for
viruses, but you will run the game inside your browser which is a
sandbox. And besides, there are no viruses.

Un-zip the archive and double-click on index.html, or load with a
`file://path/to/index.html` URL in your browser. You may add
`?slot=save-name` manually to the URL to save different games.

**NOTE**: You may have to allow "file://" URL's, which may be
  considered unsafe.

**NOTE2**: On Ubuntu Linux, Firefox is installed by "snap", and runs in
  a sandbox, so files are unreachable. Switch to Chrome, or install
  Firefox in a better way

**NOTE3**: The game-save file goes to [localStorage](
https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
in your browser, and is tied to the URL. So game-save files from
different URLs are invisible to each other.

## Play

Hit `h` for help.

The game starts with the Poland scenario, which is the only one
available for now. There are no reinforcements in this scenario.

Arm yourself with the rule books, dice, charts, and probably a
spread-sheet for out-of-map activities. There are no sequences and
turns. All units can be dragged, and the selected unit may be flipped,
deleted or marked. Stacks be viewed in the info-box when selected, and
can be rotated.

Units can be marked. The mark will stay until removed, or until the
unit is flipped. Use them creatively, e.g for entrained units. Mark1
is used to mark moved (dragged) units. The idea is to help you
remember which units that has moved during the movement phase. All
movement marks (all mark1 actually) should be cleared after the
movement phase. You can toggle this feature.

The game can be saved at any point.

There are 4 waypoints available with keys z,x,c,v. To set a waypoint,
click on the map, and press Z,X,C,V. The scenario sets
waypoint 'z', and 'Home' centers on it.

## The test-grid page

My test-grid program is included in the zip-file. Load `testgrid.html`
to start it. Id's for hexes are showed in the format I use, "map:hex",
for example `C:2209`. I find the printed ID's hard to read, so this
helps. Toggle id's with `i`. You may also toggle the internal hex-grid
with `h`. This is a "best effort" fit, and you will notice that the
internal grid and the printed grid are slightly misaligned on some
areas of the map. This is because the scanned map can't possibly have
a perfect grid, but IMO the scan is very, very good, so it works well.

## Define deployment for a scenario

Senarios are defined in [scenarios.js](scenarios.js), and the
deployment defines the placement of all units. While it is possible to
write this directly into [scenarios.js](scenarios.js), it is not fun
(I did it for Germans an Polish for the Poland scenario). To simplify
the process there is a short [Python program](deployments/deployment.py)
that translates a simple text file to javascript code
([example](deployments/poland.txt)). The format is:

```
- This is a comment
  This is also a comment
map:C
geinf: 6013 5829 5830 ...
map:G
geinf: 5424 5424 1017- ...
 Polish units:
poinf: 5527 5625 ...
...
```

The map section is defined with `map:`, then any number of rows with a
unit-type identifier, and a number of hex-id's separated by space. A
minus sign '-' after a hex means that the unit is flipped (a KG or BG).
Empty lines or lines not starting with [a-z] are ignored.
Translate the text-file to javascript with:

```
cd deployments
./deployment.py < poland.txt > ../d.js
```

The unit-type identifiers can be found in [units.js](units.js).

## Future development

I will not develop this game much further, unless there is some
interest from others. I started this mostly to test a really big game
with my [hex-games](https://github.com/uablrek/hex-games) library, and
for nostalgia. I purchased this game back in 1970's, but never played
it due to lack of space and time. I had a friend who built a big table
just for this game. We started it, but did not have the endurance to
play for very long.

New features may be:

1. A way to deploy new units during the game (UnitBox)
2. More units, and scenarios
3. A way to keep track of turns
4. Markers. Interdict, rail, etc
5. Support some scanned charts, and dice

The code is <1000 lines now, and if someone likes to contribute, pull
requests (PR) and issues are welcome. To define new scenarios or units
require no programming skill, but is tedious work.

## Miscellaneous

The map is downloaded from [spigames](
https://spigames.net/PDFv5/wie-map-full-2.jpg). It is resized and
exported to png with [Gimp](https://www.gimp.org/). I may redo this
and keep jpg to see if the size can be reduced.

Other computer implementations:

* [Vassal module](https://vassalengine.org/library/projects/War_in_Europe).
  I haven't tried this one. Not updated for 5 years. Good scans though.

* [PC version by Decision Games](
   https://shop.decisiongames.com/productdetails.php?ProductCode=2100).
  Seems unmaintained, no AI, and I run Linux

Personally I like the simplicity of a web-browser version.


## Resources

* [BGG Page](https://boardgamegeek.com/boardgame/2802/war-in-europe)

* [Spigames resources](https://spigames.net/rules_downloads.htm#W).
  Rules, maps, counters, charts... (this is great). A full map in jpg
  format is here (90M)

* [Vassal module](https://vassalengine.org/library/projects/War_in_Europe).
  The map is in 3 parts. There are some nice scans of charts here.

* [Simpubs resources](https://nextcloud.simpubs.org/s/pHK7TWgEzc32rNH).
  There is a better "War in Europe Exclusive Rules" here (no rotated pages)

* [PC version by Decision Games](
   https://shop.decisiongames.com/productdetails.php?ProductCode=2100)