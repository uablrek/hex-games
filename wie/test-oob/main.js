// SPDX-License-Identifier: CC-BY-4.0.
/*
  This is the order of battle module for:
  https://github.com/uablrek/hex-games/tree/main/wie
*/

import Konva from 'konva'
import {ui, map, grid, box, unit} from '@uablrek/hex-games'
import {hexToWie, wieToHex} from './map.js'
import * as units from './units.js'
import {init as mapInit, pos as town } from './map.js'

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
	const wie = hexToWie(hex)
	let txt = `Hex: ${hex.x},${hex.y}, ${wie}`
	updateInfo(txt)
}
function scroll(e) {
	map.scroll(e, grid.hexToPixel({x:160, y:134}))
}

function mkunitbox() {
	units.add("geinf", 40)
    units.add("gepz", 10)
    units.add("gepz3", 4)
    units.add("gemec", 8)
	const ub = new unit.UnitBox(units.ubconf.ge)
	for (const u of unit.units) ub.addUnit(u)
	ub.box.position(grid.hexToPixel(town.warsaw))
	ui.board.add(ub.box)
}


;(async function() {
	ui.init()
	updateInfo("Loading map...")
	await mapInit()
	updateInfo("Kbd: h-toggle grid, arrows-scroll map, home-center")
	map.center(grid.hexToPixel(town.warsaw))
	await units.init()
	ui.setKeys([
		{key:'ArrowUp', fn:scroll},
		{key:'ArrowDown', fn:scroll},
		{key:'ArrowLeft', fn:scroll},
		{key:'ArrowRight', fn:scroll},
	])
	ui.board.on('click', boardClick)
	mkunitbox()
})()
