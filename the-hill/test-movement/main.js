// SPDX-License-Identifier: CC-BY-4.0.
/*
  This is the main module for:
  https://github.com/uablrek/hex-games/tree/main/movement
 */

import Konva from 'konva'
import {ui, grid, box, unit, map} from '@uablrek/hex-games'
import helpTxt from './help.txt'
import mapData from './example-map.svg'
import mapProperties from './map-data.json'
import * as gen from './unit-gen.js'
const log = console.log

ui.setKeys([
    {key: 'h', fn:toggleHelpBox},
    {key: ' ', fn:rotateStack},
    {key: 'Escape', fn:unselect},
	{key: 'z', fn:toggleZOC},
	{key: 'r', fn: function (e) {
		unit.regretMove(selectedUnit)
		selectedUnit = null
	}},
])

const marker = new Konva.Circle({
	radius: 6,
    fill: "lightgreen",
    stroke: 'lightgray',
    stroke_width: 1
})
let mask
function setMask(hexes, m) {
	if (mask) mask.destroy()
	mask = new Konva.Group()
	const mhexes = map.allHexes.difference(hexes)
	for (const h of mhexes) {
		const pos = grid.hexToPixel(h.hex)
		mask.add(grid.hmask.clone({
			fill: 'black',
			opacity: 0.3,
			position: grid.hexToPixel(h.hex),
		}))
	}
	for (const h of hexes) {
		mask.add(new Konva.Text({
			position: grid.hexToPixel(h.hex),
			text: `${m-h.d}`,
			offset: {x:5, y:5},
		}))
	}
	ui.board.add(mask)
}
function removeMask() {
	allowedHexes = null
	if (mask) {
		mask.destroy()
		mask = null
	}
}

function boardOnClick(e) {
	const h = ui.selected.h
	updateHexInfo(h, ui.selected.hex)
	if (h) {
		let ah = map.getAxial(h.ax)
		if (h != ah) alert("We have a problem...")
		moveSelectedUnit(h)
	}
}

// ----------------------------------------------------------------------
// Units

const nations = {
	fr: {color: 'lightblue'},
	en: {color: '#cc4444'},
}

const units = [
	{nat:'fr', type:'nav', stat: "1-5", sz:"ship", m: 5},
	{nat:'fr', type:'gen', stat: "0-8", lbl:'Nap', m: 8},
	{nat:'fr', type:'inf', stat: "3-4", sz:'x', lbl:'Igrd 1', m: 4},
	{nat:'fr', type:'inf', stat: "3-4", sz:'x', lbl:'Igrd 2', m: 4},
	{nat:'fr', type:'inf', stat: "3-4", sz:'x', lbl:'Igrd 3', m: 4},
	{nat:'fr', type:'cav', stat: "3-6", sz:'x', lbl:'Hc 1', m: 6},
	{nat:'fr', type:'cav', stat: "3-6", sz:'x', lbl:'Hc 2', m: 6},
	{nat:'fr', type:'art', stat: "8-(3)", sz:'x', lbl:'Bmb', m: 3},
	{nat:'en', type:'gen', stat: "0-8", lbl:'Well', m: 8},
	{nat:'en', type:'inf', stat: "3-4", sz:'x', lbl:'Sc 1', m: 4},
	{nat:'en', type:'inf', stat: "3-4", sz:'x', lbl:'Sc 2', m: 4},
	{nat:'en', type:'inf', stat: "3-4", sz:'x', lbl:'Sc 3', m: 4},
	{nat:'en', type:'cav', stat: "3-6", sz:'x', lbl:'Ex 1', m: 6},
	{nat:'en', type:'cav', stat: "3-6", sz:'x', lbl:'Ex 2', m: 6},
]

// Random place units in an area. They may be stacked. The 'nav' unit
// is placed in the lake
function placeUnits() {
	const lakeHexes = new Set()
	for (const h of map.allHexes)
		if (h.prop && h.prop.includes('w')) lakeHexes.add(h)
	const area = {
		fr: Array.from(grid.inRangeAxial(3, {r:6,q:11})),
		en: Array.from(grid.inRangeAxial(2, {r:5, q:6})),
	}
	for (const u of units) {
		let t = area[u.nat]
		if (u.type == 'nav') t = Array.from(lakeHexes)
		const h = t[Math.floor(Math.random() * t.length)]
		unit.place(u, h.hex)
	}
	recomputeZOC()
}

function dragstart(e) {
	unselect()
	e.target.moveToTop()
	if (zocMarkers) {
		zocMarkers.destroy()
		zocMarkers = null
	}
}
function dragend(e) {
	unit.defaultDragend(e)
	const u = unit.fromImg(e.target)
	if (u && u.nat == "fr") {
		u.ohex = null
		unit.removeMark1(u)
	} else {
		recomputeZOC()
	}
}

// ----------------------------------------------------------------------
// Boxes

let theHelpBox
function toggleHelpBox() {
	if (!theHelpBox) {
		theHelpBox = box.info({
			x: 400,
			y: 200,
			width: 400,
			label: "Help",
			text: ui.getHelp("help"),
			destroyable: false,
		})
		theHelpBox.hide()
		ui.board.add(theHelpBox)
	}
	if (theHelpBox.visible())
		theHelpBox.hide()
	else
		theHelpBox.show()
}

let hexInfoBox
function createHexInfoBox() {
	hexInfoBox = box.info({
		fontFamily: 'monospace',
		width: 550,
		height: 80,
		x: 800,
		y: 20,
		label: "Hex Information",
		text: "Press 'h' to toggle help",
		destroyable: false,
	})
	ui.board.add(hexInfoBox)
}

function updateHexInfo(h, hex) {
	let txt
	if (h) {
		txt = `Hex: ${h.hex.x},${h.hex.y}, ax: r:${h.ax.r},q:${h.ax.q}`
		if (h.prop) txt += `, prop: "${h.prop}"`
		if (h.edges) txt += `, edges: "${h.edges}"`
	} else {
		if (hex) txt = `Hex: ${hex.x},${hex.y}, undefined`
	}
	box.update(hexInfoBox, txt)
}

// ----------------------------------------------------------------------
// Movement

function blocked(h, n, i) {
	if (!n.prop) return false
	return n.prop.includes('x')
}
function getMovementCost(h,n,i,u) {
	if (u.type == 'nav') {
		if (n.prop && n.prop.includes('w')) return 1
		return 100
	}
	if (n.units.size > 0) {
		// The hex is uccupied
		if (n.zoc > 20) return 100 // enemy unit
		// stacking limit is 2, but generals don't count
		// NOTE: we can't check stacking limits here! It block passinf
		// through a stack (but we do it anyway here)
		if (n.units.size >= 2) {
			if (u.type != 'gen') {
				// Count the ground units
				let gu = 0
				for (const U of n.units) if (U.type != 'gen') gu++
				if (gu >= 2) return 100
			}
		}
	}
	let cost = 1
	if (h.zoc && n.zoc) cost += 2
	if (n.prop) {
		if (n.prop.includes('w')) return 100
		if (n.prop.includes('f')) {
			if (u.type == 'art') return 100
			cost += 1
			if (u.type == 'cav') cost += 1
		}
		if (n.prop.includes('m')) {
			if (u.type == 'cav' || u.type == 'art') return 100
			cost += 2
		}
	}
	if (h.prop && h.prop.includes('r')) cost += 1
	if (h.edges && h.edges.charAt(i) == 'u') cost += 2
	return cost
}

let selectedUnit
let allowedHexes
function unselect() {
	if (!selectedUnit) return
	removeMask()
	selectedUnit = null
	allowedHexes = null
}
function unitClick(e) {
	let u = ui.selected.u
	let h = ui.selected.h
	updateHexInfo(h, ui.selected.hex)
	if (selectedUnit == u) return
	// Check if this click is a movement-click (not a unit-select click)
	if (allowedHexes && allowedHexes.has(h)) {
		moveSelectedUnit(h)
		return
	}
	removeMask()				// (clears allowedHexes)
	selectedUnit = u
	if (u.nat == 'en') return	// French movement phase
	log("ohex", u)
	if (u.ohex) return			// Has already moved
	allowedHexes = grid.movementAxial(u.m, h.ax, u)
	setMask(allowedHexes, u.m)
}

function moveSelectedUnit(h) {
	if (!selectedUnit || !allowedHexes) return
	if (!allowedHexes.has(h)) return
	removeMask()
	selectedUnit.img.moveToTop()
	unit.moveTo(selectedUnit, h.hex)
}
function recomputeZOC() {
	for (const h of map.allHexes) h.zoc = 0
	for (const u of units) {
		if (u.nat != 'en') continue
		if (!u.hex) continue
		const h = map.getHex(u.hex)
		h.zoc += 100
		if (u.type == "gen") continue
		for (n of grid.neighboursAxial(h.ax)) {
			if (n) n.zoc++
		}
	}
	markZOC()
}
let zocMarkers
let zocMarker = new Konva.Circle({
	radius: 10,
	stroke: 'red',
})
function markZOC() {
	if (!zocMarkers) return
	zocMarkers.destroy()
	zocMarkers = new Konva.Group()
	for (const h of map.hexMap.values()) {
		if (h.zoc) {
			zocMarkers.add(zocMarker.clone({
				position: grid.hexToPixel(h.hex),
			}))
		}
	}
	ui.board.add(zocMarkers)
}
function toggleZOC() {
	if (zocMarkers) {
		zocMarkers.destroy()
		zocMarkers = null
	} else {
		zocMarkers = new Konva.Group()
		markZOC()
	}
}
function rotateStack(e) {
	let pos = ui.board.getRelativePointerPosition()
	let hex = grid.pixelToHex(pos)
	unit.rotateStack(hex)
	removeMask()
}

// ----------------------------------------------------------------------
// Main
;(async () => {
	ui.init()
	grid.configure(50)
    ui.parseHelp(helpTxt)
	ui.board.add(await ui.mapImage(mapData))
	await gen.init()			// define the "gen" unit type
	await unit.init(units, nations, 0.75)
	unit.setDragstart(dragstart)
	unit.setDragend(dragend)
	map.init({
		width: 28,
		height: 23,
        mapProperties: mapProperties,
    })
	log(`map ${map.width}x${map.height}`)
	for (const h of map.allHexes) h.units = new Set()
	grid.mapFunctions(map.getAxial, blocked, getMovementCost)
	createHexInfoBox()
	ui.setClicks()
	ui.selected.boardClick = boardOnClick
	ui.selected.unitClick = unitClick
	placeUnits()
})()
