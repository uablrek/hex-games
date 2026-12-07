# Hex-Games: War in Europe

[War in Europe](https://boardgamegeek.com/boardgame/2802/war-in-europe)
is an *absolutely monumental* board game (but apparently not the
largest). The map is about 20,000 hexes, there are about 3600 units
(counters), and 4 rule books!

<img src="map-layout.svg" width="40%" />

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

## Play

* [Poland Scenario](https://uablrek.github.io/hex-games/wie/wie.html)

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

The game can be saved and restored at any point.

There are 4 waypoints available with keys z,x,c,v. To set a waypoint,
click on the map, and press Z,X,C,V. The scenario sets waypoint 'z',
and 'Home' centers on it.

## Download a local copy

If you intend to play this game much, you may download it to your
computer to make it (re)load faster, or stick to a particular
version.

* [wie.zip](https://uablrek.github.io/hex-games/wie/wie.zip) -
  Right-click and "Save link as..."

Download the archive and un-zip.  Then load the `index.html` by a
double-click, or load the link `file:///path/to/wie/index.html`.

If you already have a local installation, it is sufficient to replace
`bundle.js`. Rename the old bundle.js for backup, and replace it with
the new. If something is wrong with the new, like restore fails, you
can always switch back.

* [bundle.js](https://uablrek.github.io/hex-games/wie/bundle.js) -
  Right-click and "Save link as..."

**NOTE**: You may have to allow "file://" URL's, which may be
  considered unsafe.

**NOTE2**: On Ubuntu Linux, Firefox is installed by "snap", and runs in
  a sandbox, so files are unreachable. Switch to Chrome, or install
  Firefox in a better way


## Development

The code is <1000 lines (scenario.js excluded, which is only data, and
the hex-games lib). If someone likes to contribute, pull requests
(PR) and issues are welcome, or a simple text file for new scenarios
or deployments. Defining new scenarios or deployments require no
programming skill, but is tedious work.

I will continue developing this game as long as I find interresting
things, or there is some interest from others. I started this mostly
to test a really big game with my [hex-games](
https://github.com/uablrek/hex-games) library, and for nostalgia. I
purchased this game back in 1970's, but never played it due to lack of
space and time. I had a friend who built a big table just for this
game. We started it, but did not have the endurance to play for very
long.

New features may be:

1. A way to deploy new units during the game
2. More units, and scenarios
3. A way to keep track of turns
4. Markers. Interdict, rail, etc
5. Support some scanned charts, and dice


### Map and Grid

The map is downloaded from [spigames](
https://spigames.net/PDFv5/wie-map-full-2.jpg). It is resized with
[Gimp](https://www.gimp.org/) to 7500x7276 pixels.
The program uses an internal hex-grid that should match the printed
grid. This is a "best effort" fit, and you may notice that the
internal grid and the printed grid are slightly misaligned on some
areas of the map (e.g. Morocco). Units placed here will not be
centered. This is because the glued and scanned map can't possibly
have a perfect grid, but IMO the scan is *very, very good*, so it
works well enough.

The printed hex id's are quite blurry, but you can toggle the internal
grid id's with `i`.


### Define deployment for a scenario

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


### Save a game as json

Games are saved in [localStorage](
https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
in your browser. This usually the best, but you can't backup or share
this data (well, perhaps you *can* if you use the browser development
tools, but never mind).

As an alternative, you can download your save in
[JSON](https://en.wikipedia.org/wiki/JSON) format to your
computer. You may save a game this way any time, but restore is
quite complicated.

If you have loaded the game from a server, you can't restore from
json, unless you can control the server. If you are in control of the
server, you may copy the json-save to the server and load from a URL
like:

```
http://localhost:8081/index.html?json=wie-0.json
```

If you load a downloaded game (file:// URL) you can't load a local
json file, or any file for that matter. This is a *very important*
security setting, and even if you find a way to disable this,
**DON'T DO THAT!**

There is a work-around, but is is a bit complicated. You can
convert the json file to a javascript file, which can be loaded. You
must enclose the json data in a string, like:

```js
const saveData = '(the json-file goes here)'
// (you can even edit the saved json file if you like)
```
and then copy the file to "saveData.js" in the game directory.
When the game is loaded, it will use the json save.


## Other computer implementations

* [Vassal module](https://vassalengine.org/library/projects/War_in_Europe).
  I haven't tried this one. Not updated for 5 years. Good scans though.

* [PC version by Decision Games](
   https://shop.decisiongames.com/productdetails.php?ProductCode=2100).
  Seems unmaintained, no AI, and I run Linux

Personally I like the simplicity of a web-browser version.


## Resources

* [BGG Page](https://boardgamegeek.com/boardgame/2802/war-in-europe)

* [Spigames resources](https://spigames.net/rules_downloads.htm#W).
  Rules, maps, counters, charts... (this is great!). A full map in jpg
  format is here (90M)

* [Vassal module](https://vassalengine.org/library/projects/War_in_Europe).
  The map is in 3 parts. There are some nice scans of charts here.

* [Simpubs resources](https://nextcloud.simpubs.org/s/pHK7TWgEzc32rNH).
  There is a better "War in Europe Exclusive Rules" here (no rotated pages)

* [PC version by Decision Games](
   https://shop.decisiongames.com/productdetails.php?ProductCode=2100)
