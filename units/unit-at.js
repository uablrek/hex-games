// SPDX-License-Identifier: CC-BY-4.0.
/*
  Define the "at" (anti-tank) unit-type for:
  https://github.com/uablrek/hex-games/
*/

import Konva from 'konva'
import {unit} from '@uablrek/hex-games'

function ugenAt(conf, u, side) {
	const c = unit.c
	u.add(new Konva.Circle({
		fill: conf.stroke,
		x: c.rx + c.rw/2,
		y: c.ry+1 + c.rh/2,
		radius: c.rh/5,
	}))
	const dx = c.rw/2
	const dy = c.rh - 2
	const cy = c.ry + c.rh
	const cx = c.rx
	const path = `M${cx},${cy}l${dx},${-dy}l${dx},${dy}`
	u.add(new Konva.Path({
		stroke: conf.stroke,
		data: path,
	}))
	return false
}

export function init() {
	unit.addUnitGenerator("at", ugenAt)
}
