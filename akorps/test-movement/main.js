// SPDX-License-Identifier: CC-BY-4.0.
/*
  This is a movement test module for:
  https://github.com/uablrek/hex-games/tree/main/akorps
*/

import Konva from 'konva'
import {ui, grid, box, unit, map} from '@uablrek/hex-games'
import * as units from './units.js'
import {g} from './game.js'
import * as movement from './movement.js'
let log = console.log

ui.setKeys([
	{key:' ', fn: rotateStack},
	{key:'f', fn:flipSides},
	{key:'r', fn:movement.regret},
	{key:'Escape', fn:movement.unmask}
])

function flipSides(e) {
	for (const u of g.units) unit.removeMark1(u)
	movement.unmask()
	g.player = (g.player == 'ax') ? "al":"ax"
	movement.prepare()
	markZOC()
}
function rotateStack(e) {
	movement.unmask()
	let pos = ui.board.getRelativePointerPosition()
	let hex = grid.pixelToHex(pos)
	unit.rotateStack(hex)
}

function unitClick(e) {
	const u = this.u
	movement.mask(movement.reachableHexes(u), u)
}
function boardClick(e) {
	movement.unmask()
}
function dragend(e) {
	const u = unit.fromImg(e.target)
	movement.dragend(u)
	unit.defaultDragend(e)
}
let zocMarker
function markZOC() {
	if (zocMarker) zocMarker.destroy()
	zocMarker = new Konva.Group({
		listening: false,
	})
	for (const h of map.allHexes) {
		if (!h.zoc) continue
		zocMarker.add(new Konva.Circle({
			radius: 8,
			stroke: 'red',
			position: grid.hexToPixel(h.hex),
		}))
	}
	ui.board.add(zocMarker)
}
// ----------------------------------------------------------------------
// Main
import {init as mapInit} from './map.js'
;(async () => {
	ui.init()
	await mapInit()
	await units.init()
	unit.setDragend(dragend)
	units.initialDeployment()
	ui.setClicks(null, null, movement.click)
	g.player = "ax"
	movement.prepare()
	markZOC()
})()
