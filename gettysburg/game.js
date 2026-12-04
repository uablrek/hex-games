// SPDX-License-Identifier: CC-BY-4.0.
/*
  This game module for:
  https://github.com/uablrek/hex-games/tree/main/gettysburg
*/

import {sequence, server, ui, unit, box, grid, map} from '@uablrek/hex-games'
import {updateInfo, setFastMode, crt, selectUnit, unselectUnit} from './main.js'
import {toggleMoves, clearMoves, computeZOC} from './map.js'
import * as units from './units.js'
const log = console.log

export const g = {
	sides: ["Confederate", "Union"],
	turn: 0,
	fast: false,     // Fast mode have a summary InfoBox, and skips some steps
	//me: '',        // My side in AI, PvP game. Not set for solitarie games
	//active: '',    // The active side. May be 'None'
}

// The top-sequence
sequence.add(new sequence.Sequence({
	name: "game",
	steps: [
		{
			name: "Welcome",
			start: function(seq) {
				server.getUrl(g)
				if (g.side != "Union") g.side = "Confederate"
				ui.env.set("SIDE", g.side)
				let txt = ui.getHelp(g.mode)
				if (g.server) {
					ui.env.set("SERVER", g.server)
					txt += ('\n\n' + ui.getHelp("server"))
				}
				ui.env.set("MODE", txt)
				ui.env.set("SLOT", g.slot)
				if (!(g.scenario in scenario)) g.scenario = "day1"
				ui.env.set("SCENARIO", ui.getHelp(g.scenario))
				updateInfo(this.name)
			}
		},
		{
			start: function(seq) {
				if (g.server)
					sequence.jump(seq, "server.seq")
				else
					seq.nextStep()
			}
		},
		{
			//name: "restore",
			start: function(seq) {
				if (g.mode == "pvp") {
					seq.nextStep()
					return
				}
				g.save = `gettysburg-${g.slot}`
				const save = localStorage.getItem(g.save)
				if (!save) {
					seq.nextStep()
					return
				}
				const s = JSON.parse(save)
				if (s.version != saveVersion) {
					localStorage.removeItem(g.save)
					seq.nextStep()
					return
				}
				box.choiceBox({
					text: "A snapshot was found. Use it?",
					choices: ['Yes', 'Discard'],
					keys: ['y', 'd']
				}, ui.info, true).then(function(value) {
					if (value == "Yes" && restore(s)) return
					localStorage.removeItem(g.save)
					seq.nextStep()
				})
			}
		},
		{
			//name: "init scenario",
			start: function(seq) {
				g.sc = scenario[g.scenario]
				g.turn = g.sc.start
				initOob()
				units.deploy("cf", true)
				units.deploy("un", true)
				seq.nextStep()
			}
		},
		{
			name: "turn",
			start: function(seq) {
				turnString()
				seq.nextStep()
			}
		},
		{
			start: function(seq) {
				g.active = "Confederate"
				sequence.jump(seq, "player")
			}
		},
		{
			start: function(seq) {
				g.active = "Union"
				sequence.jump(seq, "player")
			}
		},
		{
			start: function(seq) {
				g.turn++
				if (g.turn <= g.sc.end) {
					seq.gotoStep("turn")
					return
				}
				seq.nextStep()
			}
		},		
		{
			name: "End of Game",
			start: function(seq) {
				localStorage.removeItem(g.save)
				// Compute victory-points (VP) for losses
				const losses = {
					cf: 0,
					un: 0,
				}
				for (const u of unit.units) {
					if (u.type == "cmd") continue
					if (u.flipped) losses[u.nat] += 1
					if (u.eliminated) {
						const s = u.fs.split('-')
						losses[u.nat] += Number(s[0])
					}
				}
				updateInfo(this.name)
			}
		},
	],
}), true)

sequence.add(new sequence.Sequence({
	name: "player",
	steps: [
		{
			start: function(seq) {
				if (g.turn == 0 && g.active == "Confederate") {
					// No Confederate is present in the first turn
					sequence.back(seq)
					return
				}
				ui.env.set("ACTIVE", g.active)
				g.nat = g.active == "Union" ? "un" : "cf"
				snapshot()
				seq.nextStep()
			}
		},
		{
			name: "Reinforcements",
			start: function(seq) {
				const cnt = units.deploy(g.nat)
				ui.env.set("REINFORCEMENTS", `${cnt}`)
				if (cnt == 0 || g.fast) {
					seq.nextStep()
					return
				}
				disableMovement()
				updateInfo(this.name)
			}
		},
		{
			name: "Movement",
			start: function(seq) {
				enableMovement(g.nat)
				updateInfo(this.name)
				ui.setKeys([{key:'m', fn:toggleMoves}])
				computeZOC()
			},
			end: function(seq) {
				unselectUnit()
				ui.removeKeys('m')
			}
		},
		{
			name: "Combat",
			start: function(seq) {
				if (g.turn == 0) {
					// No Confederate is present in the first turn
					sequence.back(seq)
					return
				}
				enableMovement()	// all units may advance or retreat
				ui.setKeys([
					{key:'f', fn:flipUnit},
					{key:'d', fn:deleteUnit},
					{key:'c', fn:toggleCrt},
				])
				updateInfo(this.name)
			},
			end: function(seq) {
				crt.hide()
				crt.dieText.text("Click to roll dice")
				ui.removeKeys('f', 'd', 'c')
			}
		},
		{ start: sequence.back },
	],
}))

// ----------------------------------------------------------------------
// Utils

const saveVersion = 2
const saveFields = ["turn", "nat", "scenario", "active", "fast"]
function restore(s) {
	if (s.version != saveVersion) return false
	for (f of saveFields) g[f] = s[f]
	g.sc = scenario[g.scenario]
	initOob()
	for (const ih of s.deployment) {
		const u = unit.units[ih.i]
		if (ih.flipped) units.flip(u)
		unit.place(u, ih.hex)
	}
	ui.env.set("ACTIVE", g.active)
	turnString()
	setFastMode()
	sequence.restore(s.seq)
	sequence.nextStep()
	return true
}

function snapshot() {
	const s = {version: saveVersion}
	for (f of saveFields)
		s[f] = g[f]
	s.deployment = []
	for (const u of unit.units)
		if (u.hex) s.deployment.push(
			{i:u.i, hex:u.hex, nat:u.nat, flipped:u.flipped})
	s.seq = sequence.snapshot()
	localStorage.setItem(g.save, JSON.stringify(s))
}
function enableMovement(nat) {
	for (const u of unit.units) {
		if (!nat) {
			u.img.draggable(true)
			continue
		}
		if (u.nat == nat)
			u.img.draggable(true)
		else
			u.img.draggable(false)
	}
	if (nat)
		ui.selected.fn = movementClick
	else
		ui.selected.fn = null
}
function disableMovement() {
	for (const u of unit.units) u.img.draggable(false)
	ui.selected.fn = null
}
// A click on a unit to move
function movementClick(e) {
	clearMoves()
	if (ui.selected.u) {
		if (ui.selected.u.nat != g.nat) return
		if (!ui.selected.unit) {
			selectUnit(e)
			return
		}
		if (ui.selected.u == ui.selected.unit) {
			// unselect on click on same unit
			unselectUnit()
			return
		}
	}
	// a board-click, or click on another friendly unit
	if (!ui.selected.unit) return // no unit selected
	// remove marks on newly arrived units
	unit.removeMark1(ui.selected.unit)
	unit.moveTo(ui.selected.unit, ui.selected.h.hex, true, false)
	unselectUnit()
}
function turnString() {
	const day = Math.floor(g.turn / 8) + 1
	const h = (g.turn & 7) * 2 + 6
	let time
	if (h >= 20) {
		g.night = true
		time = "Night"
	} else {
		g.night = false
		const s = String(h).padStart(2, '0')
		const e = String(h+2).padStart(2, '0')
		time = `${s}-${e}`
	}
	ui.env.set("TURN", `${g.turn+1}, July ${day}, ${time}`)
}
function initOob() {
	for (const o of g.sc.oob) {
		const u = unit.units[o.i]
		if (o.eliminated) {
			u.eliminated = true
			continue
		}
		if (o.flipped) units.flip(u)
		u.t = o.t
		u.ih = o.ih
		if (o.atstart) u.atstart = true
	}
}

function topUnit() {
	const pos = ui.board.getRelativePointerPosition()
	const hex = grid.pixelToHex(pos)
	const h = map.getHex(hex)
    if (!h || !h.units || h.units.size == 0) return null
	let top, z = -10000
    for (const u of h.units) {
		if (u.img.zIndex() > z) {
			top = u
			z = u.img.zIndex()
		}
	}
	return top
}
function flipUnit() {
	const u = topUnit()
	if (!u) return
	units.flip(u)
}
function deleteUnit() {
	const u = topUnit()
	if (!u) return
	units.deleteUnit(u)
}
export function toggleCrt() {
	if (crt.visible()) {
		crt.hide()
		crt.dieText.text("Click to roll dice")
	} else {
		const pos = ui.board.getRelativePointerPosition()
		crt.position(pos)
		crt.show()
	}
}

// ----------------------------------------------------------------------
// Scenarios

import oob1 from './oob1.json'
import oob2 from './oob2.json'
import oob3 from './oob3.json'
const scenario = {
	full1: {
		oob: oob1,
		start: 0,
		end: 23,
		victory: "Cf > Un (equal = tie)",
	},
	full2: {
		oob: oob2,
		start: 9,
		end: 23,
		victory: "Cf > Un (equal = tie)",
	},
	day1: {
		oob: oob1,
		start: 0,
		end: 7,
		victory: "Cf >= Un*2",
	},
	day2: {
		oob: oob2,
		start: 8,
		end: 15,
		victory: "Cf >= Un+15",
	},
	day3: {
		oob: oob3,
		start: 16,
		end: 23,
		victory: "Cf > Un (equal = tie)",
	},
}
