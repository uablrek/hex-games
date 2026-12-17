// SPDX-License-Identifier: CC-BY-4.0.
/*
  This is the main module for:
  https://github.com/uablrek/hex-games/tree/main/gettysburg
*/

import Konva from 'konva'
import {ui, unit} from '@uablrek/hex-games'
import * as units from './units.js'

function place(u, pos) {
	u.fimg.position(pos)
	ui.board.add(u.fimg)
	pos.x += unit.side * unit.scale
	u.bimg.position(pos)
	ui.board.add(u.bimg)
}

export function unselectUnit(){}
// ----------------------------------------------------------------------
// Main
;(async () => {
	ui.init()
	await units.init(false)
	let x = 100
	let y = 100
	for (const u of unit.units) {
		if (u.nat != "un") continue
		place(u, {x:x, y:y})
		x += unit.side * unit.scale * 2 + 20
		if (x > 2000) {
			x = 100
			y += unit.side * unit.scale + 20
		}
	}
	x = 100
	y += unit.side * unit.scale + 20
	for (const u of unit.units) {
		if (u.nat == "un") continue
		place(u, {x:x, y:y})
		x += unit.side * unit.scale * 2 + 20
		if (x > 2000) {
			x = 100
			y += unit.side * unit.scale + 20
		}
	}
})()
