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

* [Poland Scenario](https://uablrek.github.io/hex-games/wie/wie.html) -
  Only 4 turns, and no reinforcements. Good to start with
* [War in the West 1939 Campaign](
  https://uablrek.github.io/hex-games/wie/wie.html?scenario=ww1939) -
  Includes Poland, but adds additional units
* [War in Europe 1939 Campaign](
  https://uablrek.github.io/hex-games/wie/wie.html?scenario=wie1939) -
  Includes the above, but adds eastern front units
* [Blanc](https://uablrek.github.io/hex-games/wie/wie.html?scenario=blanc) -
  No units. Intended for creating new deployments

Hit `h` for help.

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

To deploy (create) new units:

1. Bring up the deploy box `t`. Unit types are shown
2. Click on a unit-type in the deploy box to select it
3. Click on a hex on the map. The ID should be seen in the info-box
4. Press 'p' to create and place a unit of the selected type

If all units of a type has been created (e.g. 18x6-3) then 'p' will
(silently) have no effect.

## Download a local copy

If you intend to play this game, you should download it to your
computer to make it (re)load faster, or stick to a particular version.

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

The code is ~1100 lines (hex-games/lib excluded). If someone likes to
contribute, pull requests (PR) and issues are welcome, or a text/json
file for new deployments. Defining deployments require no programming
skill, but is tedious work.

I will continue developing this game as long as I find interresting
things, or there is some interest from others. I started this mostly
to test a really big game with my [hex-games](
https://github.com/uablrek/hex-games) library, and for nostalgia. I
purchased this game back in 1970's, but never played it due to lack of
space and time. I had a friend who built a big table just for this
game. We started it, but did not have the endurance to play for very
long.

New features may be:

1. Markers. Interdict, rail, etc
2. More units, and scenarios
3. A way to keep track of turns
4. Support some scanned charts, and dice


### Define a deployment

Deployments can be created in 2 ways:

1. Write a text file in the format below, and convert to json
2. Start with the `Blanc` scenario, deploy units, and save as json

I find the first better when copying scenario data with hexes from a
rule book, while the second is better for generic placement, like
"Anywhere in Italy".

The format of a text file is:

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
Translate the text-file to json with:

```
cd deployments
./deployment.py < poland.txt > poland.json
```

The unit-type identifiers can be found in [units.js](units.js).

### Save and load json deployments

You can download your deployment in
[JSON](https://en.wikipedia.org/wiki/JSON) format to your computer any
time, but restore is quite complicated.

You have to use a downloaded game (`file://` URL) for this. You must
convert the json file to a javascript file by enclosing the json
string in a constant:

```js
const saveData = `(the json-file goes here)`
// (you can even edit the saved json file if you like)
```

Then copy the file to "saveData.js" in the game directory. When a
`Blanc` game is loaded, it will use the json deployment.


### Map and Grid

The map is downloaded from [spigames](
https://spigames.net/PDFv5/wie-map-full-2.jpg). It is resized with
[Gimp](https://www.gimp.org/) to 7500x7276 pixels.  The program uses
an internal hex-grid that should match the printed grid. This is a
"best effort" fit, and you may notice that the internal grid and the
printed grid are slightly misaligned on some areas of the map
(e.g. Morocco and Finland). Units placed here will not be
centered. This is because the glued and scanned map can't possibly
have a perfect grid, but IMO the scan is *very, very good*, and it
works well enough.

The printed hex id's are quite blurry, but you can toggle the internal
grid id's with `i`.


## Other computer implementations

* [Vassal module](https://vassalengine.org/library/projects/War_in_Europe).
  I haven't tried this one. Not updated for 5 years. Good scans though.

* [PC version by Decision Games](
   https://shop.decisiongames.com/productdetails.php?ProductCode=2100).
  Seems unmaintained, no AI, and I run Linux

* [Cyberboard War in the East](
  https://limeyyankgames.co.uk/cyberboard/war-east-1st-edition).
  I couldn't find War in Europe, but I would love to test the map!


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
