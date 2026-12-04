// SPDX-License-Identifier: CC-BY-4.0.
/*
  This is the map module for:
  https://github.com/uablrek/hex-games/tree/main/waterloo
*/

import {ui, grid, map} from '@uablrek/hex-games'
import {g} from './main.js'
import mapData from './waterloo.png'
import mapProperties from './map-data.json'

export const allHexes = new Set()

export async function init() {
    grid.configure(71.6, 1.0, {x:12, y:26}, true)
	const mapImage = await ui.mapImage(mapData, false)
	map.init({mapProperties: mapProperties})
	// Align the board with the bottom and left edge of the map
	ui.board.add(mapImage)
	const boardAdjust = {x:-216, y:ui.board.height() - mapImage.height()}
	ui.board.position(boardAdjust)
	// allHexes shoule be available as a Set
	for (const h of map.hexMap.values()) allHexes.add(h)
	// Define map functions and ZOC-hexes
	grid.mapFunctions(map.getAxial)
	for (const h of map.hexMap.values()) {
		// ZOC is never blocked by terrain (under basic rules), so
		// pre-compute *before* the "blocked" function is defined.
		h.neighZoc = grid.neighboursAxial(h.ax)
	}
	// *Now* define the mapFunctions!
	grid.mapFunctions(map.getAxial, blocked, getMovementCost)
}

export function hexToNaw(hex) {
	const x = String(hex.x - 3).padStart(2, '0')
	const y = String(hex.y).padStart(2, '0')
	return x + y
}
export function nawToHex(id) {
	const x = parseInt(id.substring(0,2), 10) + 3
	const y = parseInt(id.substring(2), 10)
	return {x:x,y:y}
}

// mapFunctions: blocked, getMovementCost
function blocked(h, n, i) {
	// Check if the edge has a road
	if (h.edges && h.edges.charAt(i) == 'r') return false
	// Under basic rules, we may not enter forrest hexes
	if (n.prop.includes('f')) return true
	// We can't leave a forrest, except via a road
	if (h.prop.includes('f')) return true
	return false
}
// From 'h' to 'n' over edge 'i'
function getMovementCost(h, n, i, u) {
	if (g.phase == "Retreat") {
		// We can retreat *out* of (E)ZOC, but not *into* it.
		// Either defender or attacker may retreat, so handle both cases
		if (nat(u) == g.nat && n.ezoc) return 100
		if (nat(u) != g.nat && n.zoc) return 100
		return 1
	}
	// If we are in EZOC, we can't move
	if (h.ezoc) return 100
	// Only French can move to exit hexes
	if (n.prop.includes('b') && u.nat != "fr") return 100
	// All others 1 (the blocked function takes care of roads and forrests)
	return 1
}
function nat(u) {
	if (u.nat == "pu") return "al"
	return u.nat
}
