// SPDX-License-Identifier: CC-BY-4.0.
/*
  Define the "fg" (fighter) unit-type for:
  https://github.com/uablrek/hex-games/

  Colors must be names. Colors like '#000' makes the pimg.src await
  forever (I don't know why).
*/

import Konva from 'konva'
import planeData from './plane.svg'
import {unit} from '@uablrek/hex-games'

export let img = new Map()
function ugenFg(conf, u, side) {
	
	let plane = img.get('black')
	if (conf.stroke && img.has(conf.stroke)) plane = img.get(conf.stroke)
	// Center the plane image if there is no "stat" field
	let y = side*0.05
	if (!conf.u.stat) y = side*0.2
	u.add(plane.clone({
		x: side*0.16,
		y: y,
		name: "plane",
	}))
	unit.addTxt(conf, u)
	return true					// full custom
}

async function mkImage(stroke, data) {
	const pimg = new Image()
	pimg.src = data
	await new Promise(resolve => pimg.onload = resolve)
	img.set(stroke, new Konva.Image({
		image: pimg,
		scaleX: 0.16,
		scaleY: 0.16,
	}))
}

export async function init(...strokes) {
	await mkImage("black", planeData)
	for (const s of strokes) {
		if (s == "black" || s == '') continue
		await mkImage(s, planeData.replace("black", s))
	}
	unit.addUnitGenerator('fg', ugenFg)
}
