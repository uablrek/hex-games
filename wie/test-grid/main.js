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

// UI
ui.setKeys([
	{key:'h', fn:toggleGrid},
	{key:'i', fn:toggleIds},
	{key:'ArrowUp', fn:scroll},
	{key:'ArrowDown', fn:scroll},
	{key:'ArrowLeft', fn:scroll},
	{key:'ArrowRight', fn:scroll},
	{key:'Home', fn:center},
])
function scroll(e) {
	map.scroll(e, grid.hexToPixel({x:160, y:134}))
}
let centerHex = {x:88, y:46}
function center() {
	map.center(grid.hexToPixel(centerHex))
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
function boardClick(e) {
    const pos = ui.board.getRelativePointerPosition()
    const hex = grid.pixelToHex(pos)
	moveMarker(hex)
	const wie = hexToWie(hex)
	const h = wieToHex(wie)
	let txt = `Hex: ${hex.x},${hex.y}, ${wie}, ${h.x},${h.y}`
	updateInfo(txt)
}

// Hex-grid and marker
let hexGrid
const o = {x:-2, y:-20}		// align with ../map.js
function toggleGrid(e) {
	if (hexGrid.visible())
		hexGrid.hide()
	else
		hexGrid.show()
}
const marker = new Konva.Circle({
	fill: 'red',
	stroke: 'black',
	strokeWidth: 2,
	radius: 15,
	listening: false,
})
function moveMarker(hex) {
	centerHex = hex
	const pos = grid.hexToPixel(hex)
	marker.position(pos)
}
async function initGrid() {
	const pattern = new Image()
	pattern.src = grid.patternSvg("yellow")
	await new Promise(resolve => pattern.onload = resolve)
	hexGrid = new Konva.Rect({
		width: 7500,
		height: 7276,
		fillPatternImage: pattern,
		fillPatternRepeat: 'repeat',
		fillPatternScale: grid.patternScale(),
		offset: o,
	})	
	hexGrid.cache()
	hexGrid.hide()
	ui.board.add(hexGrid)
	ui.board.add(marker)
	moveMarker(centerHex)
}

// Id-grid
let idGrid
function initIds() {
	idGrid = new Konva.Group()
	const bg = new Konva.Rect({
		width: 7500,
		height: 7276,
		offset: o,
	})
	let x, y
	for (x = 0; x < 160; x++) {
		for (y = 0; y < 133; y++) {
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
	ui.board.add(idGrid)
	//idGrid.moveToTop()
}
function toggleIds() {
	if (idGrid.visible())
		idGrid.hide()
	else
		idGrid.show()
}


import {init as mapInit} from './map.js'
;(async function() {
	ui.init()
	updateInfo("Loading map...")
	await mapInit()
	updateInfo("Kbd: h/i-toggle grid/ids, arrows-scroll map, home-center")
	center()
	await initGrid()
	initIds()
	ui.board.on('click', boardClick)
})()
