// SPDX-License-Identifier: CC-BY-4.0.
/*
  Map module for:
  https://github.com/uablrek/hex-games/tree/main/gettysburg
*/

import Konva from 'konva'
import {ui, grid, map} from '@uablrek/hex-games'
import {g} from './game.js'
import mapData from './gettysburg.png'
import mapProperties from './map-data.json'
const log = console.log

export let allHexes

export async function init() {
	grid.configure(102.5, 1.0, {x:50, y:-10}, true)
	map.init({
		mapProperties: mapProperties,
	})
	allHexes = new Set(map.hexMap.values())
    const mapImage = await ui.mapImage(mapData)
    ui.board.add(mapImage)
	grid.mapFunctions(map.getAxial, blocked, getMovementCost, resetD)
	for (const h of allHexes)
		h.neigh = grid.neighboursAxial(h.ax)
}

// Convert a Gettysburg coordinate to hex
export function gbToHex(str) {
	const x = str.charCodeAt(0) - 64
	const o = (x % 2) ? 1 : 0
	const y = Number(str.substring(1)) - o
	return {x:x, y:y}
}
// Convert hex to Gettysburg coordinate
export function hexToGb(hex) {
	let c = String.fromCharCode(hex.x + 64)
	const o = (hex.x % 2) ? 1 : 0
	return `${c}${hex.y+o}`
}

// ----------------------------------------------------------------------
// Movement functions

function resetD() {
	for (const h of allHexes) {
		h.d = -1
		h.o = 0
	}
}
// From hex 'h' to hex 'n' over edge 'i' with unit 'u'
function getMovementCost(h, n, i, u) {
	// Occupied by enemy units?
	if (n.ezoc >= 100) return 100
	// If we are in an EZOC we may not enter another EZOC hex
	if (h.ezoc && n.ezoc) return 100
	// Do we have a road?
	if (h.edges && h.edges.charAt(i) == 'r' && !n.ezoc) return 0.5
	if (u.type == "art" || u.type == "hart") {
		if (n.prop.includes('o') && n.prop.includes('f'))
			return 100
	}
	let cost = 1
	if (n.ezoc) cost++
	if (n.prop.includes('f')) cost++
	if (n.prop.includes('h')) cost++
	if (n.prop.includes('o')) cost++
	if (h.edges && h.edges.charAt(i) == 's') cost++
	return cost
}
function blocked(h, n, i) {
	// we have no blocked edges
	return false
}

let mmask
export function toggleMoves() {
	if (mmask) {
		clearMoves()
		return
	}
	clearMoves()
	const u = ui.selected.unit
	if (!u) return
	let mp = u.m
	if (u.img.findOne('.mark1')) mp -= 0.5 // pay for entering the map
	const reachable = grid.movementAxial(mp, grid.hexToAxial(u.hex), u)
	const unreachable = allHexes.difference(reachable)
	mmask = new Konva.Group({
		listening: false,
	})
	for (const h of unreachable) {
		mmask.add(grid.hmask.clone({
			fill: 'black',
			opacity: 0.3,
			position: grid.hexToPixel(h.hex),
		}))
	}
	if (true) {
		for (const h of reachable) {
			mmask.add(new Konva.Text({
				text: `${u.m-h.d}`,
				//text: `${h.ezoc}`,
				fill: 'black',
				fontStyle: 'bold',
				fontSize: 24,
				position: grid.hexToPixel(h.hex),
			}))
		}
	}
	ui.board.add(mmask)
}
export function clearMoves() {
	if (mmask) {
		mmask.destroy()
		mmask = null
	}
}
export function computeZOC() {
	for (const h of allHexes) h.ezoc = 0
	log("computeZOC", g.nat)
	for (const u of g.units) {
		if (!u.hex || u.nat == g.nat || u.type == "cmd") continue
		const h = map.getHex(u.hex)
		h.ezoc += 100
		for (const n of h.neigh) if (n) n.ezoc++
	}
}
