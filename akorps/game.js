// SPDX-License-Identifier: CC-BY-4.0.
/*
  This is the main module for:
  https://github.com/uablrek/hex-games/tree/main/akorps
*/

import Konva from 'konva'
import {sequence, unit, ui, box} from '@uablrek/hex-games'
import * as units from './units.js'
import * as gmap from './map.js'
import * as movement from './movement.js'
import * as crt from './crt.js'
import {updateInfo, unselect, helpBox} from './main.js'
const log = console.log

// The global game struct
export let g = {
	units: [],
	turn: 1,
	save: "akorps-0",
	player: "ax",
	phase: "Welcome",
	ax: { available: new Set() },
	al: { available: new Set() },
}

export function init() {
	const myUrl = new URL(location.href)
	const slot = myUrl.searchParams.get("slot")
	if (slot) g.save = `akorps-${slot}`
	const restore = myUrl.searchParams.get("restore")
	if (restore) g.restore = `akorps-${restore}`
	g.showmoves = myUrl.searchParams.get("showmoves")
}

export function turnStr() {
	const month = [
		"Jan",
		"Feb",
		"Mar",
		"Apr",
		"May",
		"Jun",
		"Jul",
		"Aug",
		"Sep",
		"Oct",
		"Nov",
		"Dec",
	]
	const y = g.turn > 18 ? 42 : 41
	const mi = (Math.floor((g.turn-1)/2) + 3) % 12
	const mp = (g.turn-1) % 2 + 1
	return `${g.turn}: ${month[mi]}(${mp}), ${y}`
}

// ----------------------------------------------------------------------
// Save restore

const saveVersion = 4

// we can't save unit object, so save their indexes
function unitsToIndex(ua) {
	// note that 'ua' is an iterable, e.g. a Set()
	return Array.from(ua).map((u)=>u.i)
}
function indexToUnits(ia) {
	return ia.map((i)=>g.units[i])
}

export function save() {
	unselect()
	movement.unmask()
	ui.pushKeys({key:'y'}, {key:'n'})
	box.choiceBox({
		text: "Save Game?",
		choices: ["Yes", "No"],
		keys: ['y','n'],
		mid: {x:0.5, y:0.2},
	}, ui.info, true).then(function(v) {
		ui.popKeys()
		if (v == "Yes")
			localStorage.setItem(g.save, gameToJSON())
	})
}
function gameToJSON() {
	const s = { version: saveVersion }
	for (const k of ["turn","phase","player"])
		s[k] = g[k]
	if (helpBox.visible()) s.helpbox = true
	s.waypoint = gmap.waypoint
	s.al = {}
	s.ax = {}
	// Pending reinforcements?
	if (g.al.available.size)
		s.al.available = unitsToIndex(g.al.available)
	if (g.ax.available.size)
		s.ax.available = unitsToIndex(g.ax.available)
	// Units in sea-movement?
	if (g.al.seabox.units.size)
		s.al.seabox = unitsToIndex(g.al.seabox.units)
	if (g.ax.seabox.units.size) 
		s.ax.seabox = unitsToIndex(g.ax.seabox.units)
	// Save on-map units
	s.units = []
	for (const u of g.units) {
		if (!u.hex) continue	// don't save deleted/unplaced units
		const su = {i:u.i, hex:u.hex}
		if (u.mp) su.mp = u.mp
		if (u.shex) su.shex = u.shex
		if (u.mark) su.mark = u.mark
		s.units.push(su)
	}
	s.seq = sequence.snapshot()
	return JSON.stringify(s)
}

export function restore() {
	unselect()
	movement.unmask()
	const sjson = localStorage.getItem(g.save)
	if (!sjson) {
		ui.pushKeys({key:'o'})
		box.choiceBox({
			text: "No Saved Game",
			choices: ["Ok"],
			keys: ['o'],
			mid: {x:0.5, y:0.2},
		}, ui.info, true).then(ui.popKeys)
		return
	}
	ui.pushKeys({key:'y'},{key:'n'},{key:'d'})
	box.choiceBox({
		text: "Restore Game?",
		choices: ['Yes', 'No', 'Discard'],
		keys: ['y', 'n', 'd'],
		width: 350,
		mid: {x:0.5, y:0.2},
		align: 'center',
	}, ui.info, true).then(function(v) {
		ui.popKeys()
		if (v == "Discard") {
			localStorage.removeItem(g.save)
			return
		}
		if (v == "Yes") restoreGame(JSON.parse(sjson))
	})
}

export function restoreGame(s) {
	if (s.version != saveVersion) {
		if (!convertSave(s)) {
			alert(`Unsupported save version ${s.version}. Discard it!`)
			return false
		}
	}
	// remove/clean lingering boxes
	crt.crt.hide()
	units.deleteBox()
	gmap.resetSeaboxes()
	if (s.helpbox)
		helpBox.show()
	else
		helpBox.hide()
	for (const k of ["turn","phase","player"])
		g[k] = s[k]
	for (const [k,v] of Object.entries(s.waypoint)) gmap.waypoint[k] = v
	// Remove all units from the map
	for (const u of g.units) unit.remove(u)
	// Place units (and mark)
	for (const su of s.units) {
		const u = g.units[su.i]
		unit.place(u, su.hex)
		if (su.mark) units.mark(u, su.mark)
	}
	// Available reinforcements?
	if (s.al.available) g.al.available = new Set(indexToUnits(s.al.available))
	if (s.ax.available) g.ax.available = new Set(indexToUnits(s.ax.available))
	// Units in sea-movement? First clear the sea-movement boxes.
	if (s.al.seabox) gmap.embark(...indexToUnits(s.al.seabox))
	if (s.ax.seabox) gmap.embark(...indexToUnits(s.ax.seabox))
	// Phase handling
	if (g.phase == "Movement") {
		for (const su of s.units) {
			const u = g.units[su.i]
			u.shex = su.shex
			if (su.mp) u.mp = su.mp
		}
		markMoved()
		movement.computeZOC()
	}
	if (g.phase == "Reinforcements") {
		if (g[g.player].available.size) units.cycleBox()
	}
	if (g.phase == "Supply") {
		log("restore Supply", g.player)
		units.cycleBox()
		if (g.player == "ax") crt.crt.show()
	}
	if (g.phase == "Combat") {
		crt.crt.show()
	}
	sequence.restore(s.seq)
	updateInfo(g.phase)
	gmap.gotoWaypoint('x')
	return true
}

function convertSave(s) {
	if (s.version > saveVersion) return false
	if (s.version < 4) return false // seaboxes updated
	return true
}
function markMoved() {
	for (const u of g.units) {
		if (!u.hex) continue
		if (u.mp && u.mp.m == u.m && u.mp.r == 10) continue
		if (units.faction(u) != g.player) {
			// non-active units may have been dragged
			if (u.hex.x == u.shex.x && u.hex.y == u.shex.y) continue
		}
		unit.addMark1(u, 'red')
	}
}

// ----------------------------------------------------------------------
// Sequences

function updatePhase(seq) {
	g.phase = seq.currentStep.name
	updateInfo(g.phase)
}

// This is the top sequence
sequence.add(new sequence.Sequence({
	name: "game",
	steps: [
		{
			name: "Welcome",
			start: updatePhase,
		},
		{
			name: "Axis Turn",
			start: function(seq) {
				g.player = "ax"
				sequence.jump(seq, "turn")
			}
		},
		{
			//name: "Allied Turn",
			start: function(seq) {
				g.player = "al"
				sequence.jump(seq, "turn")
			},
		},
		{
			//name: "Step Turn",
			start: function(seq) {
				g.turn++
				if (g.turn >= 38) {
					seq.nextStep()
					return
				}
				seq.gotoStep("Axis Turn")
			}
		},
		{
			name: "End of Game",
			start: function(seq) {
				updatePhase(seq)
			}
		},
	],
}), true)

sequence.add(new sequence.Sequence({
	name: "turn",
	steps: [
		{
			name: "Supply",
			start: function(seq) {
				updatePhase(seq)
				units.cycleBox()
				if (g.player == "ax") crt.crt.show()
			},
			end: function(seq) {
				crt.crt.hide()
			}
		},
		{
			name: "Reinforcements",
			start: function(seq) {
				// Check for reinforcements
				const uset = g[g.player].available
				for (const u of g.units) {
					if (units.faction(u) != g.player) continue
					if (u.t && u.t == g.turn) uset.add(u)
				}
				if (uset.size == 0 && g.turn < units.turnRepl) {
					seq.nextStep()
					return
				}
				updatePhase(seq)
				units.cycleBox()
			},
		},
		{
			name: "Movement",
			start: function(seq) {
				movement.prepare()
				updatePhase(seq)
			},
			end: function(seq) {
				gmap.removeZocMarkers()
				g.al.seabox.unselect()
				g.ax.seabox.unselect()
				for (const u of g.units) {
					unit.removeMark1(u)
					u.mp = null
					u.shex = null
				}
			},
		},
		{
			name: "Combat",
			start: function(seq) {
				updatePhase(seq)
				crt.crt.show()
			},
			end: function(seq) {
				crt.crt.hide()
			}
		},
		{ start: sequence.back },
	],
}))


