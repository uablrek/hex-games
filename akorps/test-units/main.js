// SPDX-License-Identifier: CC-BY-4.0.
/*
  Unit test for for:
  https://github.com/uablrek/hex-games/tree/main/akorps
*/

import Konva from 'konva'
import {ui, unit} from '@uablrek/hex-games'
import * as units from './units.js'
// satisfy dependency (fake)
export function unselect(){}

function getUnits(filter) {
	const ua = []
	for (const u of unit.units)
		if (filter(u)) ua.push(u)
	return ua
}

function addAl(ub) {
	// Add initial deployment
	let ua = getUnits(function(u){
		return units.faction(u) == "al" && u.ih
	})
	ub.add(...ua)
	for (let t of [5, 7, 9, 15, 27, 33, 37]) {
		ub.cr()
		ua = getUnits(function(u){
			return units.faction(u) == "al" && u.t == t
		})
		ub.add(...ua)
	}
	ua = getUnits(function(u){
		return units.faction(u) == "al" && u.type == "sup"
	})
	ub.cr()
	ub.add(...ua)
	ua = getUnits(function(u){
		return units.faction(u) == "al" && u.sz == "[BG]"
	})
	ub.cr()
	ub.add(...ua)
}

function addAx(ub) {
	// Add initial deployment
	let ua = getUnits(function(u){
		return units.faction(u) == "ax" && u.ih
	})
	ub.add(...ua)
	for (let t of [3, 15, 21, 29, 33]) {
		ub.cr()
		ua = getUnits(function(u){
			return units.faction(u) == "ax" && u.t == t
		})
		ub.add(...ua)
	}
	ua = getUnits(function(u){
		return units.faction(u) == "ax" && u.type == "sup"
	})
	ub.cr()
	ub.add(...ua)
}

// ----------------------------------------------------------------------
// Main
;(async () => {
	ui.init()
	await units.init()
	ui.board.add(new Konva.Rect({
		x:0,
		y:0,
		width: 1600,
		height: 2000,
		fill: 'lightgray',
	}))
	const ubAl = new unit.UnitBoard({
		position: {x:50, y:20},
		label: "Allies",
		cosl: 100,
	})
	addAl(ubAl)
	ui.board.add(ubAl.box)
	const ubAx = new unit.UnitBoard({
		position: {x:50, y:ubAl.height + 40},
		label: "Axis",
		cols: 100,
	})
	addAx(ubAx)
	ui.board.add(ubAx.box)
})()
