// SPDX-License-Identifier: CC-BY-4.0.
/*
  This is the map module for:
  https://github.com/uablrek/hex-games/tree/main/wie

  The map is about 160x132=21120 hexes. I will try to avoid initiating
  that many map objects on start. Instead map objects are created on
  demand.
*/
import Konva from 'konva'
import {ui, grid} from '@uablrek/hex-games'

const o = {x:-2, y:-20}
export async function init() {
	grid.configure(54.35, 0.9935, o, true)
	const mapImage = await ui.mapImage("wie-map.jpg")
	ui.board.add(mapImage)
	initIds()
}

export const pos = {
	berlin: {x:88, y:46},
	paris: {x:60, y:42},
	london: {x:63, y:32},
	rome: {x:64, y:73},
	warsaw: {x:102, y:54},
	leningrad: {x:131, y:39},
	moscow: {x:139, y:55},
	stalingrad: {x:148, y:80},
	alexandria: {x:91, y:123},
	madrid: {x:27, y:51},
	beograd: {x:88, y:75},
	athens: {x:84, y:97},
}

export let idGrid
function initIds() {
	idGrid = new Konva.Group()
	const bg = new Konva.Rect({
		width: 7500,
		height: 7276,
		offset: o,
	})
	let x, y
	for (x = 1; x < 160; x++) {
		for (y = 0; y < 133; y++) {
			if ((x % 2) == 0 && y == 0) continue 
			const hex = {x:x, y:y}
			const id = hexToWie(hex)
			const pos = grid.hexToPixel(hex)
			idGrid.add(new Konva.Text({
				text: id,
				fill: 'white',
				fontFamily: "sans-serif",
				fontStyle: 'bold',
				position: pos,
				offsetX: 20,
				offsetY: 6,
			}))
		}
	}
	idGrid.cache()
	idGrid.hide()
	ui.board.add(idGrid)
}

// Hex coordinate conversion
export function hexToWie(hex) {
	let x, y, m
	if (hex.x < 39) {
		// Map A, Spain
		m = 'A'
		y = hex.y - 33
		x = hex.x
	} else if (hex.x < 99) {
		// First map row
		x = hex.x - 38
		if (hex.y < 33) {
			// Map B, Britain
			m = 'B'
			y = hex.y + 1
		} else if (hex.y < 66) {
			// Map C, France & Germany
			m = 'C'
			y = hex.y - 32
			if (y == 1 && x % 2 == 0) {
				y = 34
				m = 'B'
			}
		} else if (hex.y < 99) {
			// Map D, Italy & Yugoslavia
			m = 'D'
			y = hex.y - 65
			if (y == 1 && x % 2 == 0) {
				y = 34
				m = 'C'
			}
		} else {
			// Map E, Libya & Egypt
			m = 'E'
			y = hex.y - 98
			if (y == 1 && x % 2 == 0) {
				y = 34
				m = 'D'
			}
		}
	} else {
		// Second map row
		x = hex.x - 98
		if (hex.y < 33) {
			// Map F, Sweden & Finland
			m = 'F'
			y = hex.y + 1
		} else if (hex.y < 66) {
			// Map G, Warsaw & Moscow
			m = 'G'
			y = hex.y - 32
			if (y == 1 && x % 2 == 0) {
				y = 34
				m = 'F'
			}
		} else if (hex.y < 99) {
			// Map H, Black Sea & Stalingrad
			m = 'H'
			y = hex.y - 65
			if (y == 1 && x % 2 == 0) {
				y = 34
				m = 'G'
			}
		} else {
			// Map J, Turkey & Syria
			m = 'J'
			y = hex.y - 98
			if (y == 1 && x % 2 == 0) {
				y = 34
				m = 'H'
			}
		}
	}
	if (x % 2 == 0) y--
	const xstr = String(x).padStart(2, '0')
	const ystr = String(y).padStart(2, '0')
	return `${m}:${xstr}${ystr}`
}
export function wieToHex(wie) {
    let x = parseInt(wie.substring(2,4), 10)
    let y = parseInt(wie.substring(4), 10)
	const m = wie.charAt(0)
	switch (m) {
	case 'A':
		y += 33
		if (x % 2 == 0) y++
		break
	case 'B':
		x += 38
		if (x % 2) y--
		break
	case 'C':
		x += 38
		y += 32
		if (x % 2 == 0) y++
		break
	case 'D':
		x += 38
		y += 65
		if (x % 2 == 0) y++
		break
	case 'E':
		x += 38
		y += 98
		if (x % 2 == 0) y++
		break
	case 'F':
		x += 98
		if (x % 2) y--		
		break
	case 'G':
		x += 98
		y += 32
		if (x % 2 == 0) y++
		break
	case 'H':
		x += 98
		y += 65
		if (x % 2 == 0) y++
		break
	case 'J':
		x += 98
		y += 98
		if (x % 2 == 0) y++
		break
	}
	return {x:x, y:y}
}
