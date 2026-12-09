// SPDX-License-Identifier: CC-BY-4.0.
/*
  Define the "gen" unit-type for:
  https://github.com/uablrek/hex-games/
*/

import Konva from 'konva'
import hussarData from './hussar.svg'
import {unit} from '@uablrek/hex-games'

let img = {}
function ugenGen(conf, u, side) {
	let hussar = img.black
	if (conf.stroke && (conf.stroke in img)) hussar = img[conf.stroke]
	u.add(new Konva.Image({
		x: side*0.2,
		y: side*0.05,
		image: hussar,
		scaleX: 0.045,
		scaleY: 0.045,
	}))
	// use a smaller font-size for stat
	unit.c.tz = side * 0.28
	unit.c.ty = side * 0.62
	unit.addTxt(conf, u)
	// Restore
	unit.c.tz = side * 0.38
	unit.c.ty = side * 0.58
	return true
}

async function mkImage(stroke, data) {
	img[stroke] = new Image()
	img[stroke].src = data
	return new Promise(resolve => img[stroke].onload = resolve)
}

export async function init(...strokes) {
	await mkImage("black", hussarData)
	for (const s of strokes) {
		if (s == "black") continue
		await mkImage(s, hussarData.replace("black", s))
	}
	unit.addUnitGenerator('gen', ugenGen)	
}
