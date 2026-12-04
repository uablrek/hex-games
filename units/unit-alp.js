// SPDX-License-Identifier: CC-BY-4.0.
/*
  Define the "fg" (fighter) unit-type for:
  https://github.com/uablrek/hex-games/
*/

import Konva from 'konva'
import {unit} from '@uablrek/hex-games'

function ugenAlp(conf, u, side) {
	const bh = unit.c.rw * 0.15
	const dy = unit.c.rh/2
	const cy = unit.c.ry + unit.c.rh/2
	const cx = unit.c.rx + unit.c.rw/2
	const path = `M${cx},${cy}l${bh},${dy}l${-2*bh},0z`
	u.add(new Konva.Path({
		fill: conf.stroke,
		data: path,
	}))
	conf.type = "inf"
	return false
}
export function init() {
	unit.addUnitGenerator('alp', ugenAlp)
}
