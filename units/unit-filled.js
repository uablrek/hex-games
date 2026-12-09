// SPDX-License-Identifier: CC-BY-4.0.
/*
  Define the "filled", unit-sub-type for:
  https://github.com/uablrek/hex-games/
*/

import Konva from 'konva'
import {unit} from '@uablrek/hex-games'

export function ugenFilled(conf, u, side, type, fill) {
	u.add(new Konva.Rect({
		fill: fill,
		width: unit.c.rw,
		height: unit.c.rh,
		x: unit.c.rx,
		y: unit.c.ry,
	}))
	conf.type = type
	return false
}
// No exported init() because this is a sub-type
