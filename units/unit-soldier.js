// SPDX-License-Identifier: CC-BY-4.0.
/*
  Define the "soldier" (AI-generated, very ugly) unit-type for:
  https://github.com/uablrek/hex-games/
*/

import Konva from 'konva'
import {unit} from '@uablrek/hex-games'

function ugenSoldier(conf, u, side) {
	const pHelmet = 'M38 22 C38 11, 62 11, 62 22 L64 25 L36 25 Z'
	const pBody = 'M41 25 C41 33, 59 33, 59 25 L55 34 L68 38 L74 62 L66 64 L61 46 L61 72 L65 112 L54 112 L50 80 L46 112 L35 112 L39 72 L39 46 L31 58 L46 53 L48 59 L25 65 L23 58 L33 38 L45 34 Z'
	const pRifle = 'M20 63 L78 44 L79 47 L62 53 L64 58 L59 60 L57 54 L36 61 L37 66 L21 67 Z'
	const nscale = 0.3
	for (const path of [pHelmet, pBody, pRifle]) {
		u.add(new Konva.Path({
			x:12,
			data: path,
			fill: conf.stroke,
			scale: {x:nscale,y:nscale}
		}))
	}
	unit.addTxt(conf, u)
	return true
}
export function init() {
	unit.addUnitGenerator('soldier', ugenSoldier)
}
