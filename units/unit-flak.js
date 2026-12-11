// SPDX-License-Identifier: CC-BY-4.0.
/*
  Define the "flak" (AI-generated) unit-type for:
  https://github.com/uablrek/hex-games/
*/

import Konva from 'konva'
import {unit} from '@uablrek/hex-games'

function ugenFlak(conf, u, side) {
	const paths = [
		"M 25 145 L 155 145 L 159 152 L 21 152 Z",
		"M 45 145 L 65 125 L 115 125 L 135 145 Z",
		"M 72 105 L 108 105 L 108 125 L 72 125 Z",
		"M 65 105 L 65 75 L 88 62 L 112 75 L 112 105 Z",
		"M 52 95 L 65 95 L 65 102 L 48 102 L 48 82 L 52 82 Z",
		"M 81.1 70.6 L 138.0 7.4 L 142.5 11.5 L 85.6 74.6 Z",
		"M 134.9 8.7 L 139.6 3.5 L 146.3 9.5 L 141.6 14.7 Z",
		"M 89.3 78.0 L 140.2 21.5 L 144.6 25.5 L 93.8 82.0 Z",
		"M 137.1 22.7 L 141.7 17.5 L 148.4 23.5 L 143.7 28.7 Z",
		"M 66.3 84.1 L 83.7 64.8 L 99.3 78.9 L 81.9 98.2 Z",
	]
	const nscale = 0.2
	for (const path of paths) {
		u.add(new Konva.Path({
			x:8,
			y:4,
			data: path,
			fill: conf.stroke,
			scale: {x:nscale,y:nscale}
		}))
	}
	const c = unit.c
	c.tz = 0.27 * side
	c.ty = 0.63 * side
	unit.addTxt(conf, u)
	c.tz = 0.38 * side
	c.ty = 0.58 * side
	return true
}
export function init() {
	unit.addUnitGenerator('flak', ugenFlak)
}
