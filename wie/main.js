// SPDX-License-Identifier: CC-BY-4.0.
/*
  This is the main module for:
  https://github.com/uablrek/hex-games/tree/main/wie
*/

import Konva from 'konva'
import {ui, map, grid, unit, box} from '@uablrek/hex-games'
import * as units from './units.js'
import {g} from './game.js'
import {init as mapInit, pos as mapPos, hexToWie} from './map.js'
import {scenario} from './scenarios.js'

const release = {version:"5.0.0-rc5", date:"2026-12-05"}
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
	unselect()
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

// Waypoints
let waypoint = {
	z: {x:88, y:46},			// Scenario center
	x: {x:88, y:46},			// Berlin
	c: {x:60, y:43},			// Paris
	v: {x:64, y:73},			// Rome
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
			height: 640,
			y: 140,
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

const saveVersion = 1

function mkSaveName() {
	const myUrl = new URL(location.href)
	let slot = myUrl.searchParams.get("slot")
	if (slot)
		g.save = `wie-${slot}`
	else
		g.save = "wie-0"
}

// Things to save:
//   - version
//   - scenario name
//   - waypoints hex
//   - Unit array, with hexes, flip, and marks
function save() {
	const s = { version: saveVersion }
	s.waypoint = waypoint
	s.scenario = "poland"
	s.units = []
	for (const u of g.units) {
		const su = {}
		su.id = u.ut.id
		if (u.hex) su.hex = u.hex
		if (u.moved) su.moved = u.moved
		if (u.img == u.bimg) su.flip = true
		if (u.img.findOne('.mark2')) su.mark2 = true
		if (!u.moved && u.img.findOne('.mark1')) su.mark1 = true
		s.units.push(su)
	}
	box.choiceBox({
		text: "Save Game?",
		choices: ["Yes", "No"],
		keys: ['y','n'],
		mid: {x:0.5, y:0.2},
	}, ui.info, true).then(function(v) {
		if (v == "Yes")
			localStorage.setItem(g.save, JSON.stringify(s))
	})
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
		log("restore", v)
		if (v == "Discard") {
			localStorage.removeItem(g.save)
			return
		}
		if (v != "Yes") return
		const s = JSON.parse(sjson)
		if (s.version != saveVersion) {
			log(`Save has wrong version ${s.version}, supported ${saveVersion}`)
			localStorage.removeItem(g.save)
			return
		}
		reloadGame(s)
	})
}

function reloadGame(s) {
	// Remove all units from the map
	for (const u of g.units) unit.remove(u)
	// Discard the unit array, and re-init unit-types
	g.units = []
	unit.setUnitArray(g.units)
	units.initUnitTypes()
	// Load the game from save
	if (s.waypoint) waypoint = s.waypoint
	if (s.center) waypoint.z = s.center // backward compatible
	for (const su of s.units) {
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
		if (su.hex) units.place(u, su.hex)
	}
	keyWaypoint({key:'z'})
}

// ----------------------------------------------------------------------
// Main
import helpData from './help.txt'
;(async () => {
	ui.init()
	ui.setClicks(select, boardClick)
	ui.parseHelp(helpData)
	await mapInit()
	await units.init()
	unit.setDragstart(dragstart)
	ui.env.set("VERSION", `${release.version} ${release.date}`)
	mkSaveName()
	const sc = scenario.poland
	waypoint.z = mapPos[sc.center]
	keyWaypoint({key:'z'})
	units.deploy(sc.deployment)
	//toggleHelp()
	updateInfo()
})()
