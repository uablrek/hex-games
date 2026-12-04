// SPDX-License-Identifier: CC-BY-4.0.
/*
  This is the main module for:
  https://github.com/uablrek/hex-games/tree/main/gettysburg
*/

import Konva from 'konva'
import {ui, grid} from '@uablrek/hex-games'
import mapData from './gettysburg.png'

// Convert a Gettysburg coordinate to hex
function gbToHex(str) {
	const x = str.charCodeAt(0) - 64
	const o = (x % 2) ? 1 : 0
	const y = Number(str.substring(1)) - o
	return {x:x, y:y}
}
// Convert hex to Gettysburg coordinate
function hexToGb(hex) {
	let c = String.fromCharCode(hex.x + 64)
	const o = (hex.x % 2) ? 1 : 0
	return `${c}${hex.y+o}`
}

// ----------------------------------------------------------------------
// Main
;(async () => {
	ui.init()
	const mapImage = await ui.mapImage(mapData)
	ui.board.add(mapImage)
	const o = {x:50, y:-10}
	grid.configure(102.5, 1.0, o, true)
    const pattern = new Image()
    pattern.src = grid.patternSvg("black")
    await new Promise(resolve => pattern.onload = resolve)
    const hexGrid = new Konva.Rect({
        width: 2000,
        height: 1200,
        fillPatternImage: pattern,
        fillPatternRepeat: 'repeat',
        fillPatternScale: grid.patternScale(),
		offset: o,
    })	
	hexGrid.cache()
	ui.board.add(hexGrid)
	const mhex = gbToHex("O7")
	console.log(hexToGb(mhex))
	const pos = grid.hexToPixel(mhex)
	const marker = new Konva.Circle({
		stroke: 'black',
		fill: 'red',
		radius: 20,
		position: pos,
	})
	ui.board.add(marker)
})()
