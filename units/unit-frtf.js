// SPDX-License-Identifier: CC-BY-4.0.
/*
  Define the "fg" (fighter) unit-type for:
  https://github.com/uablrek/hex-games/
*/

import Konva from 'konva'
import {unit} from '@uablrek/hex-games'

function ugenFrtf(conf, u, side) {
	const pathFort = 'M 264.0 97.0 L 214.5 124.7 L 222.8 164.0 L 180.6 147.9 L 157.0 184.0 L 118.4 146.9 L 69.2 151.0 L 88.5 122.7 L 46.0 105.0 L 80.5 75.3 L 64.2 40.0 L 124.4 55.1 L 153.0 24.0 L 172.6 51.1 L 223.8 37.0 L 220.5 76.3 Z'
	const nscale = 0.13
	u.add(new Konva.Path({
		x: 9,
		y: 4,
		data: pathFort,
		stroke: conf.stroke,
		strokeWidth: 16,
		scale: {x:nscale,y:nscale}
	}))
	unit.addTxt(conf, u)
	return true					// full custom
}
export function init() {
	unit.addUnitGenerator('frtf', ugenFrtf)
}
