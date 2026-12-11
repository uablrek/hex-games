// SPDX-License-Identifier: CC-BY-4.0.
/*
  Define the "ab" (air-base) unit-type for:
  https://github.com/uablrek/hex-games/
*/

import Konva from 'konva'
import {unit} from '@uablrek/hex-games'

export function ugenAb(conf, u, side) {
	const fill = conf.u.fill ? conf.u.fill : ''
	u.add(new Konva.Circle({
		stroke: conf.stroke,
		radius: side*0.3,
		strokeWidth: 3,
		fill: fill,
		x: side/2,
		y: side/2,
	}))
	u.add(new Konva.Path({
		stroke: conf.stroke,
		data: unit.pathAirRaw,
		x: side*0.23,
		y: side*0.3,
	}))
	unit.addTxt(conf, u)
	return true
}
export function init() {
	unit.addUnitGenerator("ab", ugenAb)
}
