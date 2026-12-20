// SPDX-License-Identifier: CC-BY-4.0.
/*
  This is the map module for:
  https://github.com/uablrek/hex-games/tree/main/akorps
*/

import Konva from 'konva'
import {ui, grid, map, unit} from '@uablrek/hex-games'
import {g} from './game.js'
import {faction, place, uboard, ugroup} from './units.js'
import mapProperties from './map-data.json'
const log = console.log

export let lrCorner		// Lower Right corner for clamping

export async function init() {
	grid.configure(64.52, 1.0, {x:50, y:17})
	let mapImage = await ui.mapImage('akorps-map.png')
	ui.board.add(mapImage)
	map.init({mapProperties: mapProperties})
	const blocked = function(h, n, i) {
		if (!h.edges) return false
		return (h.edges.charAt(i) == 'x')
	}
	grid.mapFunctions(map.getAxial, blocked)
	for (const h of map.allHexes) {
		h.neigh = grid.neighboursAxial(h.ax)
		h.units = new Set()
	}
	lrCorner = grid.hexToPixel({x:70, y:25})
	createSeaBoxes()
}

// Coordinates
// The akorp coordinates starts at weird places
const xStart = {
	B: 10,
	C: 9,
	D: 9,
	E: 8,
	F: 8,
	G: 7,
	H: 7,
	I: 6,
	J: 6,
	K: 5,
	L: 5,
	M: 4,
	N: 4,
	O: 3,
	P: 3,
	Q: 2,
	R: 2,
	S: 1,
	T: 1,
	U: 0,
	V: 0,
	W: -1,
	X: -1,
}
export function hexToAk(hex) {
	let r = String.fromCharCode(hex.y + 64)
	let x = hex.x
	x -= xStart[r]
	return r + x.toString()
}
export function akToHex(ak) {
	let y = ak.charCodeAt(0) - 64
	let r = ak.charAt(0)
	let x = parseInt(ak.substring(1)) + xStart[r]
	return {x:x,y:y}
}

// Waypoints
export let waypoint = {
	z: {x:5, y:23},
	x: {x:32, y:7},
	c: {x:68, y:10},
}
export function gotoWaypoint(k) {
	map.center(grid.hexToPixel(waypoint[k]), lrCorner)
}
export function keyWaypoint(e) {
	let k = e.key
	switch (k) {
	case 'Home':
		k = 'x'
	case 'z':
	case 'x':
	case 'c':
		gotoWaypoint(k)
		break
	case 'Z':
	case 'X':
	case 'C':
		if (ui.selected.hex)
			waypoint[k.toLowerCase()] = ui.selected.hex
		break
	}
}

// ZOC markers
export let zocMarker
export function showZocMarkers() {
	if (zocMarker) zocMarker.destroy()
	zocMarker = new Konva.Group({
		listening: false,
	})
	for (const h of map.allHexes) {
		if (h.zoc) {
			zocMarker.add(new Konva.Circle({
				radius: 10,
				stroke: 'red',
				position: grid.hexToPixel(h.hex),
			}))
		}
	}
	ugroup.add(zocMarker)
}
export function removeZocMarkers() {
	if (zocMarker) {
		zocMarker.destroy()
		zocMarker = null
	}
}

// ----------------------------------------------------------------------
// Sea movement

function selectFn(b,u) {
	// We allow only one unit to be selected in *either* the al or ax
	// sea-boxes, and select in seaboxes is forbidden if we have
	// another unitboard. This ensures that only one unitboard is
	// active when 'p' is pressed
	if (uboard) return false
	if (b == g.al.seabox)
		g.ax.seabox.unselect()
	else
		g.al.seabox.unselect()
	return true
}
function createSeaBoxes() {
	let ub = new unit.UnitBoard({
		label: "Allies at Sea",
		position: {x:3000, y:200},
		cols: 5,
		selectFn: selectFn,
	})
	ub.box.draggable(false)
	ub.adjustSize({x:4, y:1}, true)
	ui.board.add(ub.box)
	g.al.seabox = ub
	ub = new unit.UnitBoard({
		label: "Axis at Sea",
		position: {x:220, y:550},
		cols: 5,
		selectFn: selectFn,
	})
	ub.box.draggable(false)
	ub.adjustSize({x:4, y:1}, true)
	ub.box.rotation(-60)
	ui.board.add(ub.box)
	g.ax.seabox = ub
}
export function embark(...ua) {
	for (const u of ua) {
		const b = g[faction(u)].seabox
		b.add(u)				// add to sea-box
		unit.remove(u)			// remove from map
	}
}
export function debark(hex, all) {
	let b = g.al.seabox
	if (!b.u) b = g.ax.seabox
	if (!b.u || faction(b.u) != g.player) return
	const h = map.getHex(hex)
	if (!h || !h.prop || !h.prop.includes('h')) return
	const u = b.remove()
	place(u, hex, true)
	if (all) {
		const ua = Array.from(b.units)
		b.clear()
		for (const u of ua) place(u, hex, true)
	}
	if (b.units.size == 0) {
		b.clear()				// (reset row&col)
		b.adjustSize({x:4, y:1}, true)
	}
}
// (needed for restore)
export function resetSeaboxes() {
	for (const b of [g.al.seabox, g.ax.seabox]) {
		b.clear()
		b.adjustSize({x:4, y:1}, true)
	}
}
