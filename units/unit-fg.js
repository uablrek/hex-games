// SPDX-License-Identifier: CC-BY-4.0.
/*
  Define the "fg" (fighter) unit-type for:
  https://github.com/uablrek/hex-games/
*/

import Konva from 'konva'
import planeData from './plane.svg'
import {unit} from '@uablrek/hex-games'

let img = {}
function ugenFg(conf, u, side) {
	let plane = img.black
	if (conf.stroke && (conf.stroke in img)) plane = img[conf.stroke]
	u.add(new Konva.Image({
		x: side*0.16,
		y: side*0.05,
		image: plane,
		scaleX: 0.16,
		scaleY: 0.16,
	}))
	unit.addTxt(conf, u)
	return true					// full custom
}

async function mkImage(stroke, data) {
	img[stroke] = new Image()
	img[stroke].src = data
	return new Promise(resolve => img[stroke].onload = resolve)
}
	
export async function init(...strokes) {
	await mkImage("black", planeData)
	for (const s of strokes) {
		if (s == "black") continue
		await mkImage(s, planeData.replace("black", s))
	}
	unit.addUnitGenerator('fg', ugenFg)
}
