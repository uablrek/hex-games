// SPDX-License-Identifier: CC-BY-4.0.
/*
  This is the game module for:
  https://github.com/uablrek/hex-games/tree/main/wie
*/

import {ui, unit, box, lsave} from '@uablrek/hex-games'
import * as units from './units.js'
import {hexToWie, wieToHex} from './map.js'
import {waypoint, gotoWaypoint, unselect} from './main.js'
const log = console.log

export const g = {
	units: [],
	// 1:3/9/39
	turn: {
		no: 1,
		y: 39,
		c: 9,
		t: 3,
	},
}

export function stepTurn(back) {
	const t = g.turn
	if (back) {
		if (t.no <= 1) return
		t.no--
		t.t--
		if (t.t < 1) {
			t.t = 4
			t.c--
		}
		if (t.c < 1) {
			t.c = 14
			t.y--
		}
		return
	}
	t.no++
	t.t++
	if (t.t > 4) {
		t.t = 1
		t.c++
	}
	if (t.c > 13) {
		t.c = 1
		t.y++
	}
}

// ----------------------------------------------------------------------
// Save/restore
// Things to save:
//   - version
//   - scenario name
//   - waypoints hex
//   - Unit array, with hexes, flip, and marks

const saveVersion = 9

export function save() {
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
export function saveJSON() {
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
	s.turn = g.turn
	s.units = []
	for (const u of g.units) {
		if (!u.hex) continue	// don't save deleted units
		const su = {}
		su.id = u.ut.id
		su.hex = hexToWie(u.hex)
		if (units.isMarker(u)) {
			su.n = 0
			if (u.mcolor) su.n = u.mcolor
			if (u.s) su.n = u.s
			if (u.rotation) su.rotation = u.rotation
			s.units.push(su)
			continue
		}
		if (u.moved) su.moved = u.moved
		if (u.mark) su.mark = u.mark
		if (u.img == u.bimg) su.flip = true
		if (u.img.findOne('.mark2')) su.mark2 = true
		if (!u.moved && u.img.findOne('.mark1')) su.mark1 = true
		s.units.push(su)
	}
	return JSON.stringify(s)
}

export function restore() {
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
		if (units.isMarker(u)) {
			units.modifyMarker(u, su.n)
			if (su.rotation) units.setArrowRotation(u, su.rotation)
			units.place(u, wieToHex(su.hex))
			continue
		}
		if (su.flip) units.flip(u)
		if (su.moved) {
			u.moved = true
			unit.addMark1(u, 'red')
		}
		if (su.mark) {
			u.mark = su.mark
			if (su.mark == 1)
				unit.addMark2(u, 'gold')
			else
				unit.addMark2(u, 'magenta')
		}
		units.place(u, wieToHex(su.hex))
	}
	g.turn = s.turn
	for (const [k, v] of Object.entries(s.waypoint)) waypoint[k] = v
	gotoWaypoint('z')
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
		if (su.mark2) su.mark = 1 // (ignore mark1)
	}
	if (!s.turn) s.turn = g.turn
	if (!s.waypoint) s.waypoint = waypoint
	if (s.center) s.waypoint.z = s.center
	return true
}
