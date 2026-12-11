// SPDX-License-Identifier: CC-BY-4.0.
/*
  Define the "filled", unit-sub-type for:
  https://github.com/uablrek/hex-games/

  It is used to create units with filled rectangles for the built-in
  types.
*/

import Konva from 'konva'
import {unit} from '@uablrek/hex-games'

export function ugenFilled(conf, u, side, type) {
	u.add(new Konva.Rect({
		fill: conf.u.fill,
		width: unit.c.rw,
		height: unit.c.rh,
		x: unit.c.rx,
		y: unit.c.ry,
	}))
	conf.type = type
	return false
}
