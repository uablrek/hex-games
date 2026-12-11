# Hex-games

Experiments with turn-based games on a hex grid.

I have wanted to write a hex based, turn-based game for a long time. I
have actually started (and abandoned) such projects at least 3
times. A problem has been what language and graphic environment to
use. This take I use HTML5/canvas and JavaScript.

Much inspiration (and code) is taken from [Red Blob Games](
https://www.redblobgames.com/), and [Konva](
https://konvajs.org/docs/index.html) is used for canvas
manipulations. Both are *absolutely excellent!!*

I was trying to get the old (1974) board game [Rise and Decline of the
Third Reich](rdtr/README.md) (RDTR) to run in a browser. It turned out
to be far too complex to start with. So, instead I tried [Napoleon at
Waterloo](waterloo/README.md), but I got stuck on displacement on
retreat, and AI. [Wooden Ships & Iron Men](ws-im/README.md) can be
played against AI, but [lacks a lot of features](
https://github.com/uablrek/hex-games/issues/3). I also
experiment with tile-based maps in [LGeneral](./lgeneral/README.md).

#### Try a game

Visit: https://uablrek.github.io/hex-games/index.html

OR:

Unzip release-asset `waterloo.zip` or `ws-im.zip` and open
`index.html` in your browser. No dependencies needed!

**WARNING:** On Ubuntu Linux, Firefox may run in a "snap sandbox", so
  you can't browse local files. If so, I suggest to switch to Chrome.

**WARNING:** On Windows you can click on the zip-file without
  unpacking it. This is **not sufficient**. The zip-file must be extracted.

#### The Games

* [Waterloo](waterloo/README.md) - May be the best introductory hex&counter
  game ever
* [Wooden Ships & Iron Men](ws-im/README.md) - Ship combat from the
  Napoleonic era. Has computer opponent
* [Rise and Decline of the Third Reich](rdtr/README.md) - My favorite in the
  1970's
* [Gettysburg](gettysburg/README.md) - Another good introductory game.
  a server (which I don't have)
* [Panzer General](lgeneral/README.md) - Only maps and units. But *man*
  don't they look beautiful?
* [War in Europe](wie/README.md) - One of the largest board games ever, but
  runs nicely in a browser
* [The Hill](the-hill/README.md) - My test game. Has computer opponent
  (sort of)

## Snapshots

Most games take a "snapshot" to [localStorage](
https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
on the start of every turn. If a snapshot is found on load (or reload)
you will get a choice to use it.

I test this with Firefox and Chromium, so it "should work" on Chromium
based browsers like Chrome or Edge.

## URL

Initial configuration is made in the options sections of the URL
(after the `?`). Example:

```
http://localhost:8081/gettysburg.html?server=offline&mode=solitarie&scenario=day2
```

Supported options:

* **server** - Set to the web-socket server to connect to, or
    "offline". For http/https it defaults to the server in the URL,
    `ws://<server>/ws`. For "file://" URLs it defaults to "offline"

* **mode** - Game mode "solitarie|ai|pvp". If ai or pvp is not
    supported, the mode defaults to "solitarie". If a server is
    available, the mode defaults to "pvp"

* **scenario** - The scenario to play

* **slot** - The save-slot. Snapshots are named `gamename-slot`, for
    example "waterloo-0". May be any sane string, and defaults to "0"

* **side** - The side to play in ai-mode, ignored for solitarie and
    pvp. In pvp-mode the order of player connect determines the sides,
    and in solitarie you play as both sides


## Development

Dependencies:

* [NPM](https://www.npmjs.com/) - For building and using the library
* [esbuild](https://esbuild.github.io/) - As packager. Must be in your $PATH
* [Konva](https://konvajs.org/docs/index.html) - Scripts must be able to import
* [ExpressJs](https://expressjs.com/) - For the game server

Most things can be done with the [admin.sh](admin.sh) script.
```
eval $(./admin.sh alias) # Define "admin" alias with command completion
admin                    # Help printout
admin env                # Print working environment
admin <tab><tab>         # suggest available commands
```

Set environment variables if necessary. Example:
```
export GITHUBD=$HOME/go/src/github.com    # (only needed for mapgen2)
export BROWSER=/opt/google/chrome/chrome  # needed for --open
```

Admin builds in a temp area. Files are copied, `esbuild` is invoked,
and files used for building are removed. Usually only `bundle.js` and
`index.html` should remain.

```
admin env | grep __appd        # the application is built in $__appd
admin build --open the-hill    # build "the-hill" and open it with $BROWSER
```

### Versioning

[Semantic versioning](https://semver.org/) is used in the defined way.

A non-pre-relase, i.e. with a major version >0, is not guaranteed to
be "stable" (whatever that means). What *is* guaranteed is library
compatibility. If I make an incompatible update, I will step the major
version.

The example-games (e.g. [NaW](waterloo/README.md)) are updated with a
minor version increment. The major version is only for library
compatibility.

#### 5.x

Incompatible updates from 4.x:

* `ui.init()` replaces "ui.stage()"
* `sequence.jump()`: the 3'rd parameter is now a config object, not "reset"
* `unit.init()` is no longer async. Use `unit.toImages()` instead
* `sequence.*SeqHelp` is moved to `ui.*help`
* Units unique for RDTR removed from lib: `ugenNav`, `ugenAb`
* `server.getUrl()` sets an object and doesn't return anything
* The local server was removed
* `unit.place()` altered, `unit.fromStr()` removed

### JavaScript/npm

[NodeJS](https://nodejs.org/en/about) is a JavaScript/TypeScript
runtime and [npm](https://docs.npmjs.com/about-npm) is the cli-tool
for the npm software registry.

The Linux distros lag behind, so a local manual installation is
preferable. Go to the [download page](https://nodejs.org/en/download/current)
and click the `Standalone Binary (.xz)` button.

```
cd $HOME/lib
tar xf ~/Downloads/node-v26.8.2-linux-x64.tar.xz
export NODE_DIR=$HOME/lib/node-v26.8.2-linux-x64
```

*NOTE*: Don't use [nvm](https://github.com/nvm-sh/nvm), it's a horrible hack!

The `Envsettings` file sets up a local environment to install "global"
packages in your home dir, rather than some place that requires "sudo".

## Code structure

This varies from game to game, but after trying some games i have
settled for this (sort of):

```
main.js            # Initiate things, and call sequence.nextStep().
                   # Holds the InfoBox, and export the info update function.
                   # May contain UI (keyboard, clicks), and the top sequence.
game.js            # Holds the game structure 'g', and game sequences.
                   # Holds save/restore and scenario functions.
units.js           # Defines the unit array, special units, and UnitBox'es.
                   # Exports deployment/placement functions
                   # (note the plural units)
map.js             # Defines the map using definitions from the "map-maker".
                   # Exports coordinate transtormation function.
                   # (this conflicts with hex-games/map.js, so I might rethink)
server.js          # Connect to server, and handles messages
ai.js              # AI
help.txt           # Help texts
test-*             # Test/development programs
```

Dependencies kept to a minimum of course, but almost every module
imports the game structure, `g`. The `game.js` tends to grow out of
control, so it may be split into smaller modules, e.g. "movement.js"
or "combat.js".


## Hex grid

The hex grid should be a pattern. Either an
[SVG pattern](https://developer.mozilla.org/en-US/docs/Web/SVG/Tutorials/SVG_from_scratch/Patterns),
or a Konva `fillPatternImage`. Below are examples of SVG patterns:

<p float="left">
  <img src="figures/hexp.svg" width="30%" />
  <img src="figures/hexf.svg" width="30%" />
</p>

These images were created with:
```
eval $(./hex.py emit-completion)
hex emit-grid --size 40 --rect 480x240  > figures/hexp.svg
hex emit-grid --size 40 --rect 480x240 --flattop > figures/hexf.svg
```

An svg-pattern-grid can be created in this way and be imported as a
"layer" in `Inkscape`. A "layer" is actually an SVG "group" that you
can manipulate from a javascript, e.g. set transparency.

A Konva `fillPatternImage` can be generated by the script, please see
the `patternSvg` function in [grid.js](./lib/grid.js).

Konva fillPatternImage's are a delight to work with. For example, you
can use `fillPatternOffset` to align the grid with a map image. And
*always* set:

```
   // (compensate for pixel rounding errors)
   fillPatternScale: grid.patternScale(),
```

Please, also check the [grid demo](./grid/main.js).

```
admin build grid
```

## Units

Units are often called "counters" or "unit counters", but it is
confusing when programming, so I stick with "units"..

Units may be any image or figure really, but there is support for
generating units with [NATO military symbols](
https://en.wikipedia.org/wiki/NATO_Joint_Military_Symbology) as
Konva.Group's. Example:

<img src="./figures/generated-units.png" width="20%" />

```javascript
const units = [
    {nat:'ge' , type:'pz', stat:'4-6', lbl:'56'},
    {color:'olive', type:'inf', stat:'3-4', lbl:'3'},
    {color:'olive', type:'cav', stat:'5-6', sz:'xx', lbl:'Gdg 1234'},
    {color:'olive', type:'art', stat:'8-3', sz:'xx', lbl:'Nap'},
]
```

Only some unit types can be generated by the library, but unique units
can be defined in individual games.

### Unit cache and images

Units may be very complex, e.g a big SVG shape, so you may want to
[cache](https://konvajs.org/docs/performance/Shape_Caching.html) them.
But then marks and stack-shadows will not work!

So it's better to convert complex unit shapes to images.

```
await unit.toImages(function(u) {
    if (u.isComplex()) return false
    return true
})
```
If you have many complex units, this will take some time.


## Map

A game map can be created in many ways, like generating from some
simple format as [Battle for Wesnoth](https://www.wesnoth.org/), or
from pre-drawn tiles like [Panzer General](
https://en.wikipedia.org/wiki/Panzer_General). Possible procedure:

1. Generate a hex-grid (SVG)
2. Draw the map graphics with [Inkscape](https://inkscape.org/)
3. Define the map with a `map-maker` program
4. Improve the map with generative AI (please see [the-hill](./the-hill/README.md))

Draw the map:
```
hex emit-grid --rect=1400x1000 > example-map.svg
inkscape example-map.svg &
```

Or you can create absolutely beautiful maps using the [wargames_tex](
https://gitlab.com/wargames_tex) package by Christian Holm
Christensen. But the learning curve is pretty steep.


### Map maker

We must define properies of hexes, such as terrain, and possible for
edges between hexes, e.g. some obstacles. A `map-maker` shows the map
and let you defining this by clicking on hexes. The `map-maker` is
specific for a type of map, and must be adapted for different
maps. However the procedure is very similar and [map-maker.js](
map-maker/map-maker.js) serves as a template. The result is a `json`
file, something like:

```json
[
  {"hex":{"x":21,"y":8},"prop":"f"},
  {"hex":{"x":3,"y":11},"edges":"u....u"}  
]
```

**NOTE**: The definition can be (and probably often is)
"sparse". Meaning that only "interresting" hex'es are defined. For
instance, if the majority of hexes are "plain", you may leave them
undefined

The dimensions of the map are *not* defined in this json file.

The [example map](./the-hill/map-maker/example-map.svg) has 4 terrain types:
forrest (f), river (r), water (w) and mountain (m). It has one edge
type: up-slope (u), which can give combat/movement penalties.

The `json` file is used to store the map [in any way you prefer](
https://www.redblobgames.com/grids/hexagons/#map-storage).  Personally
I prefer to use a hash table (javascript Map()). A hex reference can
*not* be used as key since the object reference is used, instead
create a key something like:

```javascript
  let key = hex.x + hex.y * 1000
```

But, please note that the actual map-hex-objects *can* be used as keys
in a Map() or objects in a Set() since their reference never changes.

## Server

A [generic server](./server/README.md) is provided. A server is
required for multi-player, but may also used for save/restore.

[the-hill](./the-hill/README.md) uses the generic server in PvP mode.

The generic server Docker container:
```
docker pull uablrek/hex-games-server:latest
docker run -d -p 8081:8081 uablrek/hex-games-server:latest
# Both players adds "?server=http://localhost:8081/ws" to the url
admin build --page="index.html?server=http://localhost:8081/ws" ./the-hill
```

**WARNING**: This container has no security. Anyone with the
  ip-address can access it!

## AI

This is about an computer opponent, not about how to use AI for
programming.

I am experimenting with [influence maps](
https://www.google.com/search?q=games+influence+map). It seems
to be the way to go for turn based games. There are plenty of
articles, but I haven't found any that stands out yet, so make a
search yourself, and I am grateful if you share if you find something
good.

The [The Hill game](./the-hill) has a super-simple AI built on a
static influence map that simply gives the objective hexes high
weights.


## Red Blob Games

[Red Blob Games](https://www.redblobgames.com/)
([github](https://github.com/redblobgames)) is truly amazing. It seems
to cover everything! For instance [hex-grids](
https://www.redblobgames.com/grids/hexagons/). Older examples are
written in [ActionScript](https://en.wikipedia.org/wiki/ActionScript)
(flash), but newer are in JavaScript and [HTML5 canvas](
https://en.wikipedia.org/wiki/Canvas_element).

### Mapgen2 - ActionScript version

Here is a [demo of generated hex-maps](
https://theory.stanford.edu/~amitp/game-programming/polygon-map-generation/demo.html) ([github](https://github.com/amitp/mapgen2)). Clone it and update
submodules with `git submodule update --init`.

To build you need the [Flex SDK](
https://flex.apache.org/download-binaries.html). That in turn needs
`playerglobal.swc` which is hard to find since Adobe has cut support
(and downloading). After some google'ing I found it [here](
https://github.com/nexussays/playerglobal/blob/master/11.5/playerglobal.swc).
[Ruffle](https://github.com/ruffle-rs/ruffle) is used for flash emulation.
This project is maintained and built fine on my Ubuntu 24.04 LTS. Then run
`mapgen2.swf` with ruffle.

If you have cloned to `$GITHUBD` and downloaded required files, do:
```
admin red-blob-check
admin mapgen2-as-build
admin mapgen2-as-run
```

### Mapgen2

The new version of [mapgen2](https://www.redblobgames.com/maps/mapgen2/)
([github](https://github.com/redblobgames/mapgen2/))
uses JavaScript and HTML5.

To build and run, make sure [esbuild](https://esbuild.github.io/) is
in the path, and call `./build.sh` in the mapgen2 directory. Then open
`embed.html` in your browser. Or do:

```
export BROWSER=/opt/google/chrome/chrome
admin mapgen2-build --open
```

## Non-regular Hexagons

Initially I wanted to use non-regular Hexagons (e.g. for an isometric
view), but it becomes messy so I have abandoned this for now. A single
*size* parameter is not sufficient. Instead the hexagons may be
defined by *(sx, sy, h)*:

<img src="figures/hex.svg" width="50%" />
