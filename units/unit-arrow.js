// SPDX-License-Identifier: CC-BY-4.0.
/*
  Define the "arrow" marker unit-type for:
  https://github.com/uablrek/hex-games/
*/

import Konva from 'konva'
import {unit} from '@uablrek/hex-games'

const arrowPath = 'm 10 0 l 5 0 l -15 -20 l -15 20 l 5 0 l 0 20 l 20 0 l z'
function ugenArrow(conf, u, side) {
	const scale = 0.75
	const rotation = conf.u.rotation ? conf.u.rotation : 0
	const fill = conf.u.fill ? conf.u.fill : ''
	u.add(new Konva.Path({
		data: arrowPath,
		fill: fill,
		stroke: conf.stroke,
		strokeWidth: 3.5,
		scale: {x:scale, y:scale},
		x: side/2,
		y: side/2,
		rotation: rotation,
		name: "arrow",
	}))
	unit.addTxt(conf, u)
	return true
}
export function init() {
        unit.addUnitGenerator("arrow", ugenArrow)
}
