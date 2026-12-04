// SPDX-License-Identifier: CC-BY-4.0.
/*
  This is the order-of-battle test module for:
  https://github.com/uablrek/hex-games/tree/main/gettysburg

  What we want is a json file with records like

    {i:0, turn:9, ih:"K5", flipped:true},
    {i:1, eliminated:true},

  for ALL units

  Procedure:
  1. Drag all units of some type, say 2-5, to some convenient place on the board
  2. Check the rule-book for this type
  3. Drag the unit to the init-hex
  4. Adjust turn using arrow-keys
  5. Select the unit by clicking it. THIS IS IMPORTANT!
  6. Flip/eliminate the unit if necessary, and click again
  7. Repeat for next unit or type
  8. Save the OOB

  Units are updated when selected (clicked). To clear the board, save
  and rebuild. Only not-placed units will appear in the UnitBoxes

  Set displayOnly = true and rebuild. Check against the rules. Select
  and hit 'c' for any faulty units, and save, then go back and correct
  Set "atstart" in this view.
*/

import Konva from 'konva'
import {ui, unit, box, grid, lsave} from '@uablrek/hex-games'
import mapData from './gettysburg.png'
import oobData from './oob.json'
import * as map from './map.js'
import * as units from './units.js'
const log = console.log

let turn = 0
const displayOnly = false

// Keyboard
ui.setKeys([
	{key:'s', fn:save},
	{key:'f', fn:flip},
	{key:'e', fn:eliminate},
	{key:'c', fn:clear},
	{key:'a', fn:atstart},
	{key:' ', fn:rotate},
	{key:'ArrowLeft', fn:warp},
	{key:'ArrowRight', fn:warp},
	{key:'ArrowUp', fn:warp},
	{key:'ArrowDown', fn:warp},
])
function save(e) {
	const oob = []
	for (const u of unit.units) {
		if (u.eliminated) {
			oob.push({i:u.i, eliminated:true})
			continue
		}
		if (!u.ih) continue
		const r = {i:u.i, ih:u.ih, t:u.t}
		if (u.flipped) r.flipped = true
		if (u.atstart) r.atstart = true
		oob.push(r)
	}
	lsave.saveJSON(oob, "oob.json")
}
function flip(e) {
	if (!selected.u) return
	const u = selected.u
	units.flip(u)
	updateInfo()
}
function eliminate(e) {
	if (!selected.u) return
	const u = selected.u
	u.eliminated = true
	unit.remove(u)
	selected.u = null
	updateInfo()
}
function atstart(e) {
	if (!selected.u) return
	const u = selected.u
	u.atstart = !u.atstart
	updateInfo()
}
function clear(e) {
	if (!selected.u || !displayOnly) return
	const u = selected.u
	delete u.t
	delete u.ih
	delete u.eliminated
	u.img.remove()
	selected.u = null
	updateInfo()
}
function rotate(e) {
	let pos = ui.board.getRelativePointerPosition()
	let hex = grid.pixelToHex(pos)
	unit.rotateStack(hex)
}
function warp(e) {
	switch (e.key) {
	case 'ArrowLeft':
		turn -= 8
		break
	case 'ArrowRight':
		turn += 8
		break
	case 'ArrowUp':
		turn++
		break
	case 'ArrowDown':
		turn--
		break
	}
	if (turn > 23) turn = 23
	if (turn < 0) turn = 0
	updateInfo(`Turn: ${turn}`)
}

// UnitBox'es
function mkUnitBox(f, pos) {
	const ub = new unit.UnitBox(ubconf[f])
	for (const u of unit.units) {
		if (u.nat != f) continue
		if (u.eliminated || u.ih) continue
		ub.addUnit(u)
	}
	ub.box.position(pos)
	ui.board.add(ub.box)
}
const ubconf = {
	un: {
		text: "Union",
		unitTypes: [
			{type:'inf', stat: "2-5"},
			{type:'inf', stat: "3-5"},
			{type:'inf', stat: "4-5"},
			{type:'cav', stat: "1-7"},
			{type:'cav', stat: "2-7"},
			{type:'art', stat: "1-5"},
			{type:'art', stat: "2-5"},
			{type:'hart',stat: "1-7"},
			{type:'hart',stat: "2-7"},
			{type:'cmd', stat: "*-10"},
		],
		destroyable: false,
	},
	cf: {
		text: "Confederate",
		unitTypes: [
			{type:'inf', stat: "4-5"},
			{type:'inf', stat: "5-5"},
			{type:'inf', stat: "6-5"},
			{type:'cav', stat: "1-7"},
			{type:'art', stat: "1-5"},
			{type:'art', stat: "2-5"},
			{type:'hart',stat: "1-7"},
			{type:'cmd', stat: "*-10"},
		],
		destroyable: false,
	},
}
// The InfoBox
let infoBox
function updateInfo() {
	if (!infoBox) {
        infoBox = box.info({
            x: window.innerWidth/2,
            y: 40,
            width: 600,
            height: 100,
			offsetX: 300,
            destroyable: false,
        })
        ui.board.add(infoBox)
	}
	let txt = `Turn: ${turn + 1}`
	if (selected.u) {
		const u = selected.u
		txt += `, Unit: ${u.ll}, i=${u.i}, t=${u.t}, ih=${u.ih}`
		if (u.flipped) txt += ", flipped"
		if (u.atstart) txt += ", at-start"
	}
	box.update(infoBox, txt)
}
// Clicks
const selected = {
	u: null,
	hex: null,
}
function unitClick(e) {
	const u = unit.fromImg(e.target)
	// Prevent a unitClick to "bubble" up to a boardClick, or other units
	e.cancelBubble = true
	if (!displayOnly) {
		// Update the unit
		u.t = turn
		u.ih = map.hexToGb(u.hex)
	}
	selected.u = u
	updateInfo()
}

// Display OOB
function showOob(nat, y) {
	let x
	const d = 90
	for (let t = 0; t < 23; t++) {
		let haveUnits = false
		for (const u of unit.units) {
			if (u.t != t || u.nat != nat) continue
			haveUnits = true
			break
		}
		if (!haveUnits) continue
		y += d
		ui.board.add(new Konva.Text({
			text: `${t+1}`,
			y: y,
			x: 20,
			fontSize: 20,
		}))
		x = 100
		for (const u of unit.units) {
			if (u.t != t || u.nat != nat) continue
			if (u.flipped) units.flip(u)
			u.img.position({x:x, y:y})
			ui.board.add(u.img)
			x += d
			if (x > 1000) {
				x = 100
				y += d
			}
		}			
	}
	x = 100
	y += d
	ui.board.add(new Konva.Text({
		text: `E`,
		y: y,
		x: 20,
		fontSize: 20,
	}))
	for (const u of unit.units) {
		if (!u.eliminated || u.nat != nat) continue
		u.img.position({x:x, y:y})
		ui.board.add(u.img)
		x += d
	}			

	return y
}

export function unselectUnit(){}
// ----------------------------------------------------------------------
// Main
;(async () => {
	ui.init()
	// The map MUST be initiated before units! Otherwise the unit
	// group (ugroup) will appear *under* the map. Or, call moveToTop()
	if (!displayOnly) await map.init()
	await units.init()
	for (const o of oobData) {
		const u = unit.units[o.i]
		if (o.eliminated) {
			u.eliminated = true
			continue
		}
		u.t = o.t
		u.ih = o.ih
		if (o.flipped) u.flipped = true
		if (o.atstart) u.atstart = true
	}
	ui.setClicks(unitClick)
	if (displayOnly) {
		const y = showOob("un", 0)
		showOob("cf", y + 50)
	} else {
		mkUnitBox("un", {x:50, y:50})
		mkUnitBox("cf", {x:50, y:300})
		updateInfo()
	}
})()
