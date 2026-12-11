// SPDX-License-Identifier: CC-BY-4.0.
/*
  Define the "sup" (supply) unit-type for:
  https://github.com/uablrek/hex-games/
*/

import Konva from 'konva'
import {unit} from '@uablrek/hex-games'

// Exported to allow different 'fill' options
function ugenSup(conf, u, side) {
	let rect = new Konva.Rect({
		x: unit.c.rx,
		y: unit.c.ry+1,
		width: unit.c.rw,
		height: unit.c.rh,
		stroke: conf.stroke,
	})
	if (conf.u.fill) rect.fill(conf.u.fill)
	u.add(rect)
	u.add(new Konva.Path({
		stroke: conf.stroke,
		y: unit.c.ry + unit.c.rh*0.7,
		x:unit.c.rx,
		data: `M0,1h${unit.c.rw}`,
	}))
	let r = unit.c.rh*0.14
	u.add(new Konva.Circle({
		fill: conf.stroke,
		x: unit.c.rx + r * 0.6,
		y: unit.c.ry + unit.c.rh + r*0.7,
		radius: r,
	}))
	u.add(new Konva.Circle({
		fill: conf.stroke,
		x: unit.c.rx + unit.c.rw - r * 0.6,
		y: unit.c.ry + unit.c.rh + r*0.7,
		radius: r,
	}))
	unit.addTxt(conf, u)
	return true
}

export function init() {
	unit.addUnitGenerator("sup", ugenSup)
}
