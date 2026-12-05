// SPDX-License-Identifier: CC-BY-4.0.
/*
  This is the unit-counter test module for:
  https://github.com/uablrek/hex-games/tree/main/wie
*/

import Konva from 'konva'
import {ui, unit, die} from '@uablrek/hex-games'
import {g} from './game.js'
import * as units from './units.js'


;(async () => {
	ui.init()
	await units.init()
	units.add("geinf", 8)
	units.add("gepz", 5)
	units.add("gepz3", 2)
	units.add("gemec", 4)
	units.add("poinf", 3)
	units.add("pocav", 2)
	units.add("poalp", 2)
	units.add("frinf", 6)
	let x = 100, y = 100, delta = 55
	for (const u of g.units) {
		if (x > 800) {
			y += delta
			x = 100
		}
		if (u.bimg && die.roll() < 3) units.flip(u)
		u.img.position({x:x, y:y})
		u.img.draggable(true)
		ui.board.add(u.img)
		x += delta
	}
})()
