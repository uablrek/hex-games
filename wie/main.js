// SPDX-License-Identifier: CC-BY-4.0.
/*
  This is the main module for:
  https://github.com/uablrek/hex-games/tree/main/wie
*/

import Konva from 'konva'
import {ui, map, grid, unit, box, lsave} from '@uablrek/hex-games'
import * as units from './units.js'
import {g} from './game.js'
import * as game from './game.js'
import {init as mapInit, pos as mapPos, hexToWie, wieToHex,
		idGrid} from './map.js'
import {scenario} from './scenarios.js'

const release = {version:"5.1.0", date:"2026-12-17"}
const log = console.log
const lrHex = {x:160, y:134}	// Lower Right hex. Clamp map scroll
// Keyboard
ui.setKeys([
	{key:'ArrowUp', fn:scroll},
	{key:'ArrowDown', fn:scroll},
	{key:'ArrowLeft', fn:scroll},
	{key:'ArrowRight', fn:scroll},
	{key:'Home', fn:keyWaypoint},
	{key:'z', fn:keyWaypoint},
	{key:'x', fn:keyWaypoint},
	{key:'c', fn:keyWaypoint},
	{key:'v', fn:keyWaypoint},
	{key:'Z', fn:keyWaypoint},
	{key:'X', fn:keyWaypoint},
	{key:'C', fn:keyWaypoint},
	{key:'V', fn:keyWaypoint},
	{key:'u', fn:toggleUnits},
	{key:'Escape', fn:unselect},
	{key:'f', fn:flip},
	{key:'d', fn:deleteUnit},
	{key:' ', fn:rotate},
	{key:'h', fn:toggleHelp},
	{key:'Enter', fn:units.clearMoved},
	{key:'m', fn:toggleMark2},
	{key:'s', fn:game.save},
	{key:'r', fn:game.restore},
	{key:'i', fn:toggleIds},
	{key:'j', fn:game.saveJSON},
	{key:'t', fn:units.toggleDeploymentBox},
	{key:'T', fn:units.toggleAllTypesBox},
	{key:'p', fn:createUnit},
	{key:'PageUp', fn:turn},
	{key:'PageDown', fn:turn},
	{key:'a', fn:rotateArrow},
	{key:'0', fn:keyNumber},
	{key:'1', fn:keyNumber},
	{key:'2', fn:keyNumber},
	{key:'3', fn:keyNumber},
	{key:'4', fn:keyNumber},
	{key:'5', fn:keyNumber},
	{key:'6', fn:keyNumber},
	{key:'7', fn:keyNumber},
	{key:'8', fn:keyNumber},
	{key:'9', fn:keyNumber},
])
function scroll(e) {
	map.scroll(e, grid.hexToPixel(lrHex))
}
function toggleUnits(e) {
	if (units.ugroup.visible())
		units.ugroup.hide()
	else
		units.ugroup.show()
}
function flip(e) {
	if (selectedUnit) units.flip(selectedUnit)
}
function deleteUnit(e) {
	if (!selectedUnit) return
	unit.remove(selectedUnit)
	unit.removeMark1(selectedUnit)
	unit.removeMark2(selectedUnit)
	unselect()
}
function rotate(e) {
	unselect()					// unselect the top unit
	let pos = ui.board.getRelativePointerPosition()
	let hex = grid.pixelToHex(pos)
	unit.rotateStack(hex)
}
function toggleMark2(e) {
	if (!selectedUnit) return
	units.toggleMark2(selectedUnit)
}
function toggleIds(e) {
	if (idGrid.visible())
		idGrid.hide()
	else
		idGrid.show()
}
function createUnit(e) {
	if (!units.selectedType) return
	const hex = ui.selected.hex
	if (!hex) return
	// First try to re-use a deleted unit
	let newu
	for (const u of g.units) {
		if (u.hex) continue		// in play
		if (u.ut.id == units.selectedType) {
			newu = u
			log("createUnit reuse", u)
			break
		}
	}
	if (!newu) {
		const i = g.units.length
		if (units.add(units.selectedType)) {
			// could not create a unit of this type
			// TODO: Add a warning here
			log("createUnit failed", units.selectedType)
			return
		}
		newu = g.units[i]
	}
	units.place(newu, hex)
}

// Waypoints
export let waypoint = {
	z: mapPos.berlin,			// Scenario center
	x: mapPos.berlin,
	c: mapPos.paris,
	v: mapPos.rome,
}
export function gotoWaypoint(k) {
	map.center(grid.hexToPixel(waypoint[k]), grid.hexToPixel(lrHex))
}
function keyWaypoint(e) {
	let k = e.key
	switch (k) {
	case 'Home':
		k = 'z'
	case 'z':
	case 'x':
	case 'c':
	case 'v':
		gotoWaypoint(k)
		break
	case 'Z':
	case 'X':
	case 'C':
	case 'V':
		//log("set waypoint", e.key, ui.selected.hex)
		if (ui.selected.hex)
			waypoint[k.toLowerCase()] = ui.selected.hex
		break
	}
}
function turn(e) {
	const back = (e.key == 'PageDown')
	game.stepTurn(back)
	updateInfo()
}
function rotateArrow(e) {
	if (!selectedUnit) return
	units.rotateArrow(selectedUnit)
}
function keyNumber(e) {
	if (!selectedUnit) return
	units.modifyMarker(selectedUnit, Number(e.key))
}

// Clicks and drag
let selectMarker
let selectedUnit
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
	updateInfo()
}
export function unselect() {
	if (selectMarker) selectMarker.remove()
	selectedUnit = null
}
function dragstart(e) {
	const u = unit.fromImg(e.target)
	if (u == selectedUnit) unselect()
	u.img.moveToTop()
}
function boardClick(e) {
	updateInfo()
}

// Boxes
let helpBox
function toggleHelp() {
	if (!helpBox) {
		helpBox = box.info({
			label: "Help",
			destroyable: false,
			text: ui.getHelp("Help"),
			width: 400,
			height: 800,
			y: 80,
			x: 100,
		})
		ui.info.add(helpBox)
		helpBox.hide()
	}
	if (helpBox.visible())
		helpBox.hide()
	else {
		helpBox.show()
	}
}
let infoBox
function updateInfo() {
	if (!infoBox) {
		infoBox = box.info({
			destroyable: false,
			label:`War in Europe, ${release.version} ${release.date}. Press 'h' for help`,
			width: 700,
			height: 50,
			y: 10,
		})
		let x = ui.stage.width()/2 - 300
		if (x < 0) x = 10
		infoBox.x(x)
		ui.info.add(infoBox)
		return
	}
	let txt = `${g.turn.no}:${g.turn.t}/${g.turn.c}/${g.turn.y}`
	const hex = ui.selected.hex
	if (!hex) return
	const wieHex = hexToWie(hex)
	txt += `, Hex ${wieHex}`
	const h = ui.selected.h
	if (h && h.units && h.units.size > 0) {
		txt += ", Units: "
		let d = ''
		for (const u of h.units) {
			let id = u.stat
			if (!id) id = u.type
			txt += `${d}${id}`
			d = ', '
		}
	}
	box.update(infoBox, '', txt)
}


// ----------------------------------------------------------------------
// Main

function analyzeURL() {
	const myUrl = new URL(location.href)
	const slot = myUrl.searchParams.get("slot")
	if (slot)
		g.save = `wie-${slot}`
	else
		g.save = "wie-0"
	g.scenario = "poland"
	const sc = myUrl.searchParams.get("scenario")
	if (sc && (sc in scenario)) g.scenario = sc
	const jsonurl = myUrl.searchParams.get("json")
	if (jsonurl) g.jsonurl = jsonurl
	//log("analyzeURL", g)
}

import helpData from './help.txt'
;(async () => {
	ui.init()
	ui.setClicks(select, boardClick)
	ui.parseHelp(helpData)
	await mapInit()
	await units.init()
	unit.setDragstart(dragstart)
	ui.env.set("VERSION", `${release.version} ${release.date}`)
	analyzeURL()
	updateInfo()
	if (g.scenario == "blank") {
		// Check if we should load from a local js file
		if (typeof saveData !== 'undefined') {
			units.deploy(JSON.parse(saveData))
			keyWaypoint({key:'z'})
			return
		}
	}
	scenario[g.scenario]()
	keyWaypoint({key:'z'})
})()
