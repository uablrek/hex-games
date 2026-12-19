# Hex-games - Custom Units

This directory contains reusable custom unit types. The general
pattern is to import the unit-*.js file and call the init() function.

```js
import {init as alpInit} from './unit-alp.js'
alpInit()
```

A "trick" to create custom units, is to ask an AI to create a
silhouette in SVG using only paths (or even *one* path). The paths can
then be used in a Konva.Path object.

Some units may be "filled", i.e. the type box will have a different
colour than the base. The fill color is specified in the unit array.
```js
  {type:"sup", nat:"ge", stat:"0-10", sz:"xx", fill:"orange"},
```

You man also create "fill-versions" of the built-in types.
```js
import {ugenFilled} from './unit-filled.js'
function ugenRecf(conf, u, side) {
	return ugenFilled(conf, u, side, 'rec')
}
unit.addUnitGenerator("recf", ugenRecf)
```

For unit types that imports an SVG image, the used colours must be
declared beforehand (black is default, and always available).
```js
import {init as fgInit} from './unit-fg.js'
await fgInit("white", "blue") // define "fg" (fighter) with colours
```
