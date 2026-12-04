// SPDX-License-Identifier: CC-BY-4.0.
/*
  This is the grid test module for:
  https://github.com/uablrek/hex-games/tree/main/wie

  Since the map isn't perfect, the grid is slightly misaligned at some
  places. This will cause units to be slightly off-center. It is
  somewhat optimized for good alignment in central Europe.
*/

import Konva from 'konva'
import {ui, map, grid, box} from '@uablrek/hex-games'
import {hexToWie, wieToHex} from './map.js'

let hexGrid
function toggleGrid(e) {
	if (hexGrid.visible())
		hexGrid.hide()
	else
		hexGrid.show()
}

let infoBox
function updateInfo(txt) {
	if (!infoBox) {
		infoBox = box.info({
			x: 200,
			y: 40,
			height: 50,
			width: 600,
			destroyable: false,
		})
		ui.info.add(infoBox)
	}
	box.update(infoBox, '', txt)
}
const marker = new Konva.Circle({
	fill: 'red',
	stroke: 'black',
	strokeWidth: 2,
	radius: 15,
	listening: false,
})
function moveMarker(hex) {
	const pos = grid.hexToPixel(hex)
	marker.position(pos)
}
function boardClick(e) {
    const pos = ui.board.getRelativePointerPosition()
    const hex = grid.pixelToHex(pos)
	moveMarker(hex)
	const wie = hexToWie(hex)
	const h = wieToHex(wie)
	let txt = `Hex: ${hex.x},${hex.y}, ${wie}, ${h.x},${h.y}`
	updateInfo(txt)
}
function scroll(e) {
	map.scroll(e, grid.hexToPixel({x:160, y:134}))
}
function center() {
	const berlin = {x:88, y:46}
	moveMarker(berlin)
	map.center(grid.hexToPixel(berlin))
}

import {init as mapInit} from './map.js'
;(async function() {
	ui.init()
	updateInfo("Loading map...")
	await mapInit()
	updateInfo("Kbd: h-toggle grid, arrows-scroll map, home-center")
	const pattern = new Image()
	pattern.src = grid.patternSvg("yellow")
	await new Promise(resolve => pattern.onload = resolve)
	const o = {x:-2, y:-20}		// align with ../map.js
	hexGrid = new Konva.Rect({
		width: 7500,
		height: 7276,
		fillPatternImage: pattern,
		fillPatternRepeat: 'repeat',
		fillPatternScale: grid.patternScale(),
		offset: o,
	})	
	hexGrid.cache()
	ui.board.add(hexGrid)
	ui.setKeys([
		{key:'h', fn:toggleGrid},
		{key:'ArrowUp', fn:scroll},
		{key:'ArrowDown', fn:scroll},
		{key:'ArrowLeft', fn:scroll},
		{key:'ArrowRight', fn:scroll},
		{key:'Home', fn:center},
	])
	ui.board.add(marker)
	center()
	ui.board.on('click', boardClick)
})()
