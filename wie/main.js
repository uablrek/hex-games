// SPDX-License-Identifier: CC-BY-4.0.
/*
  This is the main module for:
  https://github.com/uablrek/hex-games/tree/main/wie
*/

import Konva from 'konva'
import {ui, map, grid, unit, box} from '@uablrek/hex-games'
import * as units from './units.js'
import {g} from './game.js'
import {init as mapInit, pos as mapPos} from './map.js'
import {scenario} from './scenarios.js'

const release = {version:"5.0.0-rc5", date:"2026-12-04"}
const log = console.log

// Keyboard
ui.setKeys([
	{key:'ArrowUp', fn:scroll},
	{key:'ArrowDown', fn:scroll},
	{key:'ArrowLeft', fn:scroll},
	{key:'ArrowRight', fn:scroll},
	{key:'Home', fn:center},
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
])
function scroll(e) {
	map.scroll(e, grid.hexToPixel({x:160, y:134}))
}
let centerHex = {x:88, y:46}	// Berlin by default, but may me reset
function center() {
	map.center(grid.hexToPixel(centerHex))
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

// Clicks and drag
let selectMarker
let selectedUnit
function select(e) {
	const u = ui.selected.u
	//log("select", u)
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

// ----------------------------------------------------------------------
// Save/restore

const saveVersion = 1
let slot = "0"
// Things to save:
//   - version
//   - scenario name
//   - Center hex
//   - Unit array, with hexes, flip, and marks
function save() {
	const s = { version: saveVersion }
	s.center = centerHex
	s.scenario = "poland"
	s.units = []
	for (const u of g.units) {
		const su = {}
		su.id = u.ut.id
		if (u.hex) su.hex = u.hex
		if (u.moved) su.moved = u.moved
		if (u.img == u.bimg) su.flip = true
		if (u.img.findOne('.mark2')) su.mark2 = true
		if (!u.moved && u.img.findOne('.mark1')) su.mark2 = true
		s.units.push(su)
	}
	box.choiceBox({
		text: "Save Game?",
		choices: ["Yes", "No"],
		keys: ['y','n'],
		mid: {x:0.5, y:0.2},
	}, ui.info, true).then(function(v) {
		if (v == "Yes")
			localStorage.setItem(`wie-${slot}`, JSON.stringify(s))
	})
}

async function restore() {
	const name = `wie-${slot}`
	const sjson = localStorage.getItem(name)
	if (!sjson) return false
	const choice = await box.choiceBox({
		text: "A save was found. Use it?",
		choices: ['Yes', 'No (discard)'],
		keys: ['y', 'n'],
		width: 350,
		mid: {x:0.5, y:0.2},
	}, ui.info, true)
	if (choice != "Yes") {
		localStorage.removeItem(name)
		return false
	}
	const s = JSON.parse(sjson)
	if (s.version != saveVersion) {
		log(`Save has wrong version ${s.version}, supported ${saveVersion}`)
		localStorage.removeItem(name)
		return false
	}
	centerHex = s.center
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
	center()
	return true
}

// ----------------------------------------------------------------------
// Main
import helpData from './help.txt'
;(async () => {
	ui.init()
	ui.setClicks(select) // (there are no units yet)
	ui.parseHelp(helpData)
	await mapInit()
	await units.init()
	unit.setDragstart(dragstart)
	ui.env.set("VERSION", `${release.version} ${release.date}`)
	if (!await restore()) {
		const sc = scenario.poland
		centerHex = mapPos[sc.center]
		center()
		units.deploy(sc.deployment)
		toggleHelp()
	}
})()
