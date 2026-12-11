// SPDX-License-Identifier: CC-BY-4.0.
/*
  Define the "part" (partisan) unit-type for:
  https://github.com/uablrek/hex-games/
*/

import Konva from 'konva'
import {unit} from '@uablrek/hex-games'

export function ugenPart(conf, u, side) {
	if (conf.u.fill) {
		u.add(new Konva.Rect({
			fill: conf.u.fill,
			width: unit.c.rw,
			height: unit.c.rh,
			x: unit.c.rx,
			y: unit.c.ry,
		}))
	}
	u.add(new Konva.Text({
		text: 'P',
		fontSize: 18,
		x: side * 0.38,
		y: side * 0.22,
		fontStyle: "bold",
		fontFamily: 'sans-serif',
		fill: conf.stroke,
	}))
	return false
}

export function init() {
	unit.addUnitGenerator("part", ugenPart)
}
