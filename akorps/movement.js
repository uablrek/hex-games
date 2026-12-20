// SPDX-License-Identifier: CC-BY-4.0.
/*
  This is the movement module for:
  https://github.com/uablrek/hex-games/tree/main/akorps
*/

import {map, grid, ui, unit} from '@uablrek/hex-games'
import {faction, move} from './units.js'
import {g} from './game.js'
let log = console.log

export function prepare() {
	computeZOC()
	// Initiate movement points (mp) for all on-board units
	for (const u of g.units) {
		if (!u.hex) continue
		u.shex = u.hex		// (can't use ohex)
		if (faction(u) == g.player)
			u.mp = {m:u.m, r:10}
		else
			u.mp = null
	}
}
export function computeZOC() {
	for (const h of map.allHexes) h.zoc = 0
	for (const u of g.units) {
		if (!u.hex || faction(u) == g.player) continue
		if (u.type == "rom") continue
		const h = map.getHex(u.hex)
		if (u.type == "sup") {
			// Supply has ZOC in it's own hex if in a fort
			if (h.prop.includes('f')) h.zoc = 10
			continue
		}
		h.zoc += 10				// Mark the own hex
		// ZOC does not extend out of, or into forts
		if (h.prop.includes('f')) continue
		for (const n of h.neigh) {
			if (n && !n.prop.includes('f')) n.zoc++
		}
	}
}
export function regret() {
	if (!selectedUnit) return
	const u = selectedUnit
	log("regret", u)
	unmask()
	u.ohex = u.shex
	if (faction(u) == g.player) u.mp = {m:u.m, r:10}
	unit.regretMove(u)
}
let selectedUnit
export function click() {
	if (selectedUnit) {
		const u = selectedUnit
		unmask()
		if (faction(u) != g.player) return
		const h = ui.selected.h
		if (!h) return			// illegal move
		if (h.mp)
			u.mp = h.mp
		else
			u.mp = {m:0, r:0}
		move(u, ui.selected.hex)
		return
	}
	if (!ui.selected.u) return
	selectedUnit = ui.selected.u
	if (faction(ui.selected.u) != g.player) return
	mask(reachableHexes(selectedUnit), selectedUnit)
}

export function dragend(u) {
	unmask()
	if (faction(u) == g.player) u.mp = {m:0, r:0}
	unit.addMark1(u, 'red')
}

let mvmask
export function mask(reachable, u) {
	if (mvmask) mvmask.destroy()
	mvmask = new Konva.Group({
		listening: false,
	})
	const unreachable = map.allHexes.difference(reachable)
	for (const h of unreachable) {
		mvmask.add(grid.hmask.clone({
			opacity: 0.3,
			fill: 'black',
			position: grid.hexToPixel(h.hex),
		}))
	}
	if (g.showmoves) {
		// debug
		for (const h of reachable) {
			const c = mdiff({m:u.m, r:10}, h.mp)
			mvmask.add(new Konva.Text({
				text: `${c.m},${c.r}`,
				position: grid.hexToPixel(h.hex),
				fontStyle: 'bold',
				offset: {x:10, y:3},
			}))
		}
	}
	ui.board.add(mvmask)
}
export function unmask() {
	if (mvmask) {
		mvmask.destroy()
		mvmask = null
	}
	selectedUnit = null
}

/*
  This is a variation of grid.movementAxial(). We must consider both
  normal movement and road movement. So, 'd' is now replaced by mp,
  for example {m:6, r: 10}
*/
export function reachableHexes(u) {
	for (const h of map.allHexes) h.mp = null
	const s = new Set()				// Reachable Hexes
	const me = map.getHex(u.hex)
	crawl(mdup(u.mp), me, s)
	return s
}
function crawl(mp, h, s) {
	if (mp.m < 0) return // forbidden
	if (s.has(h)) {
		// Here we consider only normal mp's
		if (h.mp.m >= mp.m) return
	}
	h.mp = mdup(mp)
	s.add(h)
	if (mp.m == 0 && mp.r == 0 ) return		// all points exhausted
	for (const [i, n] of h.neigh.entries()) {
		if (!n) continue		// unreachable neighbour
		const cost = getMovementCost(h, n, i, mp)
		crawl(mdiff(mp, cost), n, s)
	}
}
function getMovementCost(h, n, i, mp) {
	if (n.zoc >= 10) return {m:100, r:100} // enemy unit
	if (n.zoc && h.zoc) {
		// movement in enemy zoc, allowed if NOT the same unit
		return {m:100, r:100} // TODO: fix this!
	}
	// first check road movement
	if (h.edges && h.edges.charAt(i) == 'r') {
		if (n.zoc) return {m:mp.m, r:mp.r} // stop on zoc
		if (mp.r > 0) return {m:0, r:1}
		return {m:1, r:0}
	}
	if (mp.m == 0) return {m:100, r:0} // only road mp's left but no road
	if (n.zoc) return {m:mp.m, r:mp.r} // stop on zoc
	// escarpment enter consumes all mp's but no road mp's
	if (n.prop.includes('m')) return {m:mp.m, r:0}
	return {m:1, r:0}
}
function mdup(mp) {
	return {m:mp.m, r:mp.r}
}
function mdiff(a, b) {
	return {m:a.m-b.m, r:a.r-b.r}
}
