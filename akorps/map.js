// SPDX-License-Identifier: CC-BY-4.0.
/*
  This is the map module for:
  https://github.com/uablrek/hex-games/tree/main/akorps
*/

import Konva from 'konva'
import {ui, grid, map, unit} from '@uablrek/hex-games'
import {g} from './game.js'
import {faction, place} from './units.js'
import * as unitboard from './unitboard.js'
//import mapData from './akorps-map.png'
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
// ----------------------------------------------------------------------
// Sea movement

export const seabox = {}		// (export for save/restore)
function selectFn(b,u) {
	// we allow only one unit to be selected in *either* the al or ax
	// sea-boxes
	if (b == seabox.al)
		seabox.ax.unselect()
	else
		seabox.al.unselect()
	return true
}
function createSeaBoxes() {
	seabox.al = unitboard.create({
		label: "Allies at Sea",
		position: {x:3000, y:200},
		cols: 5,
		selectFn: selectFn,
	})
	seabox.al.box.draggable(false)
	unitboard.adjustSize(seabox.al, {x:4, y:1}, true)
	ui.board.add(seabox.al.box)
	seabox.ax =  unitboard.create({
		label: "Axis at Sea",
		position: {x:220, y:550},
		cols: 5,
		selectFn: selectFn,
	})
	seabox.ax.box.draggable(false)
	unitboard.adjustSize(seabox.ax, {x:4, y:1}, true)
	seabox.ax.box.rotation(-60)
	ui.board.add(seabox.ax.box)
}
export function embark(...ua) {
	for (const u of ua) {
		seabox[faction(u)].add(u)	// add to sea-box
		unit.remove(u)				// remove from map
	}
}
export function debark(hex, all) {
	let b = seabox.al
	if (!b.u) b = seabox.ax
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
		unitboard.adjustSize(b, {x:4, y:1}, true)
	}
}
// (needed for restore)
export function resetSeaboxes() {
	for (const b of [seabox.al, seabox.ax]) {
		b.clear()
		unitboard.adjustSize(b, {x:4, y:1}, true)
	}
}
