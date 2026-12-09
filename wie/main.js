// SPDX-License-Identifier: CC-BY-4.0.
/*
  This is the main module for:
  https://github.com/uablrek/hex-games/tree/main/wie
*/

import Konva from 'konva'
import {ui, map, grid, unit, box, lsave} from '@uablrek/hex-games'
import * as units from './units.js'
import {g} from './game.js'
import {init as mapInit, pos as mapPos, hexToWie, wieToHex,
		idGrid} from './map.js'
import {scenario} from './scenarios.js'

const release = {version:"5.0.0-rc9", date:"2026-12-09"}
const log = console.log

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
	{key:'1', fn:toggleMark},
	{key:'2', fn:toggleMark},
	{key:'h', fn:toggleHelp},
	{key:'Enter', fn:units.clearMoved},
	{key:'m', fn:units.toggleMarkMoved},
	{key:'s', fn:save},
	{key:'r', fn:restore},
	{key:'i', fn:toggleIds},
	{key:'j', fn:saveJSON},
	{key:'t', fn:units.toggleDeploymentBox},
	{key:'T', fn:units.toggleAllTypesBox},
	{key:'p', fn:createUnit},
])
function scroll(e) {
	map.scroll(e, grid.hexToPixel({x:160, y:134}))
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
function toggleMark(e) {
	if (!selectedUnit) return
	if (e.key == '2')
		units.toggleMark2(selectedUnit)
	else
		units.toggleMark1(selectedUnit)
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
function keyWaypoint(e) {
	switch (e.key) {
	case 'Home':
	case 'z':
		map.center(grid.hexToPixel(waypoint.z))
		break
	case 'x':
	case 'c':
	case 'v':
		map.center(grid.hexToPixel(waypoint[e.key]))
		break
	case 'Z':
	case 'X':
	case 'C':
	case 'V':
		//log("set waypoint", e.key, ui.selected.hex)
		if (ui.selected.hex)
			waypoint[e.key.toLowerCase()] = ui.selected.hex
		break
	}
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
function unselect() {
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
			width: 600,
			height: 50,
			y: 10,
		})
		let x = ui.stage.width()/2 - 300
		if (x < 0) x = 10
		infoBox.x(x)
		ui.info.add(infoBox)
	}
	const hex = ui.selected.hex
	if (!hex) return
	const wieHex = hexToWie(hex)
	let txt = `Hex ${wieHex}`
	const h = ui.selected.h
	if (h && h.units && h.units.size > 0) {
		txt += ", units: "
		let d = ''
		for (const u of h.units) {
			txt += `${d}${u.stat}`
			d = ', '
		}
	}
	box.update(infoBox, '', txt)
}

// ----------------------------------------------------------------------
// Save/restore
// Things to save:
//   - version
//   - scenario name
//   - waypoints hex
//   - Unit array, with hexes, flip, and marks

const saveVersion = 4

function save() {
	box.choiceBox({
		text: "Save Game?",
		choices: ["Yes", "No"],
		keys: ['y','n'],
		mid: {x:0.5, y:0.2},
	}, ui.info, true).then(function(v) {
		if (v == "Yes")
			localStorage.setItem(g.save, gameToJSON())
	})
}
// Only the deployment is saved
function saveJSON() {
	const depl = []
	for (const u of g.units) {
		if (!u.hex) continue	// don't save deleted units
		const su = {}
		su.ut = u.ut.id
		su.hex = hexToWie(u.hex)
		if (u.img == u.bimg) su.flip = true
		depl.push(su)
	}
	lsave.saveJSON(depl, g.save + ".json")
}

function gameToJSON() {
	const s = { version: saveVersion }
	s.waypoint = waypoint
	s.units = []
	for (const u of g.units) {
		if (!u.hex) continue	// don't save deleted units
		const su = {}
		su.id = u.ut.id
		su.hex = hexToWie(u.hex)
		if (u.moved) su.moved = u.moved
		if (u.img == u.bimg) su.flip = true
		if (u.img.findOne('.mark2')) su.mark2 = true
		if (!u.moved && u.img.findOne('.mark1')) su.mark1 = true
		s.units.push(su)
	}
	return JSON.stringify(s)
}

function restore() {
	unselect()
	const sjson = localStorage.getItem(g.save)
	if (!sjson) {
		box.choiceBox({
			text: "No Saved Game",
			choices: ["Ok"],
			keys: ['o'],
			mid: {x:0.5, y:0.2},
		}, ui.info, true)
		return
	}
	box.choiceBox({
		text: "Restore Game?",
		choices: ['Yes', 'No', 'Discard'],
		keys: ['y', 'n', ''],
		width: 350,
		mid: {x:0.5, y:0.2},
		align: 'center',
	}, ui.info, true).then(function(v) {
		if (v == "Discard") {
			localStorage.removeItem(g.save)
			return
		}
		if (v != "Yes") return
		restoreGame(JSON.parse(sjson))
	})
}

function restoreGame(s) {
	if (s.version != saveVersion) {
		if (!convertSave(s)) {
			alert(`Unsupported save version ${s.version}. Discard it!`)
			return false
		}
	}
	// Remove all units from the map
	for (const u of g.units) unit.remove(u)
	// Discard the unit array, and re-init unit-types
	g.units = []
	unit.setUnitArray(g.units)
	units.initUnitTypes()
	// Load the game from save
	for (const su of s.units) {
		if (!su.hex) continue	// deleted unit
		const i = g.units.length
		units.add(su.id)
		const u = g.units[i]
		if (su.flip) units.flip(u)
		if (su.moved) {
			u.moved = true
			unit.addMark1(u, '#ffa000')
		} else if (su.mark1) {
			unit.addMark1(u, 'red')
		}
		if (su.mark2) unit.addMark2(u, 'gold')
		units.place(u, wieToHex(su.hex))
	}
	g.waypoints = s.waypoints
	keyWaypoint({key:'z'})
	return true
}

// - Make sure su.hex is in wie-format
// - Make sure s.waypoint exist
// - Convert s.center to waypoint.z
function convertSave(s) {
	log("convertSave", s.version, saveVersion)
	if (s.version > saveVersion) return false
	for (const su of s.units) {
		if (!su.hex) continue
		if (!(typeof su.hex === 'string')) su.hex = hexToWie(su.hex)
	}
	if (!s.waypoint) s.waypoint = waypoint
	if (s.center) waypoint.z = s.center
	return true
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
	if (g.scenario == "blanc") {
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
