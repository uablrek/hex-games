// SPDX-License-Identifier: CC-BY-4.0.
/*
  This is the main module for:
  https://github.com/uablrek/hex-games/tree/main/akorps
*/

import Konva from 'konva'
import {ui, grid, unit, sequence, map, box} from '@uablrek/hex-games'
import * as game from './game.js'
import * as movement from './movement.js'
import {g} from './game.js'
import shelp from './help.txt'
import flagGeData from './flag-ge.svg'
import flagGbData from './flag-gb.svg'
import * as units from './units.js'
import * as gmap from './map.js'
import * as crt from './crt.js'
import {hexToAk, keyWaypoint, gotoWaypoint, lrCorner} from './map.js'

let log = console.log
const release = {version:"5.2.1", date:"2026-12-20"}
let flag = {}

ui.setKeys([
	{key:'h', fn:toggleHelp},
	{key:' ', fn:rotateStack},
	{key:'Escape', fn:keyUnselect},
	{key:'Enter', fn:nextStep },
	{key:'ArrowUp', fn:scroll},
	{key:'ArrowDown', fn:scroll},
	{key:'ArrowLeft', fn:scroll},
	{key:'ArrowRight', fn:scroll},
	{key:'u', fn:toggleUnits},
	{key:'Backspace', fn:regretMove},
	{key:'a', fn:units.cycleBox},
	{key:'z', fn:keyWaypoint},
	{key:'x', fn:keyWaypoint},
	{key:'c', fn:keyWaypoint},
	{key:'Z', fn:keyWaypoint},
	{key:'X', fn:keyWaypoint},
	{key:'C', fn:keyWaypoint},
	{key:'Home', fn:keyWaypoint},
	{key:'s', fn:game.save},
	{key:'r', fn:game.restore},
	{key:'p', fn:place},
	{key:'P', fn:place},
	{key:'d', fn:deleteUnit},
	{key:'0', fn:markUnit},
	{key:'1', fn:markUnit},
	{key:'2', fn:markUnit},
	{key:'3', fn:markUnit},
	{key:'4', fn:markUnit},
	{key:'5', fn:markUnit},
	{key:'6', fn:markUnit},
	{key:'7', fn:markUnit},
	{key:'8', fn:markUnit},
	{key:'9', fn:markUnit},
	{key:'e', fn:embarkUnit},
	{key:'E', fn:embarkUnit},
	{key:'t', fn:toggleZOC},
])

function scroll(e) {
	map.scroll(e, lrCorner)
}
function rotateStack(e) {
	let pos = ui.board.getRelativePointerPosition()
	let hex = grid.pixelToHex(pos)
	const h = map.getHex(hex)
	if (h && h.units.size) {
		unit.rotateStack(hex)
		unselect()
	}
}
function nextStep(e) {
	units.deleteBox()
	sequence.nextStep()
}
function keyUnselect(e) {
	unselect()
	movement.unmask()
}
function toggleUnits(e) {
	if (units.ugroup.visible())
		units.ugroup.hide()
	else
		units.ugroup.show()
}
function regretMove(e) {
	if (g.phase == "Movement") {
		unselect()
		movement.regret()
	}
}
function place(e) {
	if (!ui.selected.h) return
	const u = units.uboardGet()
	if (!u) {
		debarkUnit(e)
		return
	}
	unit.place(u, ui.selected.hex, true)
	if (u && e.key == 'P') {
		// place *all* units in the box in this hex
		const ua = Array.from(units.uboard.units)
		for (const u of ua) {
			units.uboard.u = u	// fake a select
			unit.place(units.uboardGet(), ui.selected.hex, true)
		}
		units.deleteBox()
	}
}
function deleteUnit(e) {
	if (!selectedUnit) return
	const u = selectedUnit
	unselect()
	movement.unmask()
	unit.remove(u)
}
function markUnit(e) {
	if (!selectedUnit) return
	units.mark(selectedUnit, Number(e.key))
}
function embarkUnit(e) {
	if (!selectedUnit || units.faction(selectedUnit) != g.player)  return
	if (g.phase != "Movement") return
	const u = selectedUnit
	unselect()
	movement.unmask()
	if (e.key == 'E') {
		gmap.embark(u)
		return
	}
	// Embark all units from this hex
	const h = map.getHex(u.hex)
	const ua = Array.from(h.units)
	gmap.embark(...ua)
}
function debarkUnit(e) {
	if (!ui.selected.h) return
	if (g.phase != "Movement") return
	const all = e.key == 'P'
	gmap.debark(ui.selected.hex, all)
	unselect()
	movement.unmask()	
}
function toggleZOC(e) {
	if (g.phase != "Movement") return
	if (gmap.zocMarker) {
		gmap.removeZocMarkers()
		return
	}
	movement.computeZOC()
	gmap.showZocMarkers()
}

// Boxes
export let helpBox
function toggleHelp() {
	if (!helpBox) {
		helpBox = box.info({
			x: 40,
			y: 100,
			width: 400,
			height: 800,
			destroyable: false,
		})
		ui.info.add(helpBox)
		updateInfo("Welcome")
		return
	}
	if (helpBox.visible())
		helpBox.hide()
	else
		helpBox.show()
}
export function updateInfo(key) {
	box.update(helpBox, ui.getHelp(key), key)
	updateInfoBox(key)
}
let infoBox
function createInfoBox() {
	const box = new Konva.Rect({
		width: 820,
		height: 50,
		fill: 'black',
		stroke: 'gold',
		strokeWidth: 4,
		cornerRadius: 20,
	})
	infoBox = new Konva.Group({
		width: box.width(),
		height: box.height(),
	})
	infoBox.add(box)
	infoBox.add(flag.ax)
	infoBox.add(new Konva.Text({
		x: 100,
		y: 15,
		fontSize: 20,
		fontFamily: "sans-serif",
		fill: 'gold',
		text: '',
		name: "txt"
	}))
	ui.info.add(infoBox)
	infoBox.position(ui.center(infoBox, {x:0.5, y:0.04}))
}
function updateInfoBox(key) {
	const turn = game.turnStr()
	const flg = infoBox.findOne("Image")
	if (flg.name() != g.player) {
		flg.remove()
		infoBox.add(flag[g.player])
	}
	const txt = infoBox.findOne(".txt")
	let hex = ''
	let units = ''
	if (ui.selected.h) {
		const h = ui.selected.h
		hex = hexToAk(h.hex)
		let delim = ''
		for (const u of h.units) {
			if (units.length > 26) {
				units += ', ...'
				break
			}
			if (u.type == "rom")
				units += `${delim}Rommel`
			else
				units += `${delim}${u.stat}`
			delim = ', '
		}
	}
	txt.text(`${turn}, ${key}, Hex: ${hex}, Units: ${units}`)
}

// Clicks
let selectedUnit
let selectMarker
function unitClick(e) {
	select(e)
	updateInfoBox(g.phase)
	if (g.phase == "Movement") movement.click()
}
function boardClick(e) {
	updateInfoBox(g.phase)
	if (g.phase == "Movement") {
		unselect()
		movement.click()
	}
}
function select(e) {
	const u = ui.selected.u
	if (!u) return
	if (!selectMarker) {
		selectMarker = grid.hmask.clone({
			stroke: 'red',
			strokeWidth: 2,
			listening: false,
		})
	}
	unselect()
	selectedUnit = u
	selectMarker.position(grid.hexToPixel(u.hex))
	units.ugroup.add(selectMarker)
	//updateInfo()
}
export function unselect() {
	selectedUnit = null
	if (selectMarker) selectMarker.remove()
}
function dragend(e) {
	if (g.phase == "Movement")
		movement.dragend(unit.fromImg(e.target))
	unit.defaultDragend(e)
}
function dragstart(e) {
	e.target.moveToTop()
	unselect()
}
function resizeFn() {
	ui.stage.size({
		width: window.innerWidth,
		height: window.innerHeight,
	})
	if (infoBox) infoBox.position(ui.center(infoBox, {x:0.5, y:0.05}))
}


// ----------------------------------------------------------------------
// Main
import {init as mapInit} from './map.js'
;(async () => {
	ui.init({ resizeFn:resizeFn })
	await mapInit()
	await units.init()
	game.init()
	ui.parseHelp(shelp)
	ui.env.set("VERSION", `${release.version} ${release.date}`)
	ui.env.set("KEYBOARD", ui.getHelp("Keyboard"))
	unit.setDragend(dragend)
	unit.setDragstart(dragstart)
	units.initialDeployment()
	ui.setClicks(unitClick, boardClick)
	flag.ax = await ui.imageFrom(flagGeData, {
		scale: {x:0.04, y:0.04},
		x: 30,
		y: 8,
		name: "ax",
	})
	flag.al = await ui.imageFrom(flagGbData, {
		scale: {x:0.045, y:0.045},
		x: 30,
		y: 12,
		name: "al",
	})
	await crt.init()
	crt.crt.hide()
	ui.info.add(crt.crt)
	createInfoBox()
	toggleHelp()
	if (g.restore) {
		const sjson = localStorage.getItem(g.restore)
		if (sjson) {
			if (game.restoreGame(JSON.parse(sjson))) return
		}
	}
	gotoWaypoint('z')
	sequence.nextStep()
})()
