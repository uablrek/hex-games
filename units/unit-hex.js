// SPDX-License-Identifier: CC-BY-4.0.
/*
  Define the "hex" marker unit-type for:
  https://github.com/uablrek/hex-games/
*/
import Konva from 'konva'
import {unit} from '@uablrek/hex-games'

function ugenHex(conf, u, side) {
	const rotation = conf.u.rotation ? conf.u.rotation : 0
	const fill = conf.u.fill ? conf.u.fill : ''
	const c = unit.c
	let y = side * 0.4
	let radius = side * 0.3
	if (conf.u.stat) {
		radius = side * 0.25
		c.tz = side * 0.28
		c.ty = side * 0.64
	} else {
		y = side * 0.5
	}
	u.add(new Konva.RegularPolygon({
		sides: 6,
		radius: radius,
		fill: fill,
		stroke: conf.stroke,
		strokeWidth: 2,
		x: side/2,
		y: y,
		rotation: rotation,
		name: "hex",
	}))
	unit.addTxt(conf, u)
	c.tz = side * 0.38
	c.ty = side * 0.58
	return true
}
export function init() {
        unit.addUnitGenerator("hex", ugenHex)
}
