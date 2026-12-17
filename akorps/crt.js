// SPDX-License-Identifier: CC-BY-4.0.
/*
  This is the CRT module for:
  https://github.com/uablrek/hex-games/tree/main/akorps
*/
import Konva from 'konva'
import {ui, die} from '@uablrek/hex-games'
import crtData from './crt.png'

export const crt = new Konva.Group({
	draggable: true,
	x: 500,
	y: 300,
})

export async function init() {
	const crtImg = await ui.imageFrom(crtData, {
		listening: false,
		x: 5,
		y: 5,
	})
	const rect = new Konva.Rect({
		width: crtImg.width() + 10,
		height: crtImg.height() + 80,
		fill: '#555',
		stroke: 'white',
	})
	rect.on('click', onClick)
	crt.add(rect)
	crt.add(crtImg)
	crt.add(new Konva.Text({
		width: crtImg.width() + 10,
		fontFamily: "sans-serif",
		fontSize: 28,
		fontStyle: "bold",
		text: "Click to roll die",
		fill: 'white',
		align: 'center',
		y: 220,
		listening: false,
	}))
	crt.lastRoll = 0
}

function onClick(e) {
	const txt = crt.findOne("Text")
	const n = die.roll()
	if (n == crt.lastRoll)
		txt.text(`${n} (again)`)
	else
		txt.text(`${n}`)
	crt.lastRoll = n
}
