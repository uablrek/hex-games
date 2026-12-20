// SPDX-License-Identifier: CC-BY-4.0.
/*
  This is the units module for:
  https://github.com/uablrek/hex-games/tree/main/the-hill
*/

import Konva from 'konva'
import {ui, unit, map, box} from '@uablrek/hex-games'
import {g} from './game.js'
const log = console.log

export async function init() {
	// Units
	for (const u of units) {
		if (u.template) {
			u.cnt = 0
		} else {
			const s = u.stat.split('-')
			u.s = Number(s[0])
			u.m = Number(s[1])
		}
	}	
	await unit.init(units, nations, 0.75)
	g.units = units
}
export function deployEnglish() {
	const ub = new unit.UnitBoard({
		label:"English",
		position: {x:400,y:200},
		vgap: 16,
	})
	// add unit templates
	for (const u of units) {
		if (u.nat != 'en' || !u.template) continue
		ub.add(u)
		ub.text(u, u.type, `${u.tot}`)
	}
	ui.pushKeys({key:'p', fn:place})
	ui.board.add(ub.box)
	g.en.ub = ub
}

export function deployFrench() {
	const ub = new unit.UnitBoard({
		label:"French",
		position: {x:800,y:400},
		vgap: 16,
	})
	// add unit templates
	for (const u of units) {
		if (u.nat != 'fr' || !u.template) continue
		ub.add(u)
		ub.text(u, u.type, `${u.tot}`)
	}
	ui.pushKeys({key:'p', fn:place})
	ui.board.add(ub.box)
	g.fr.ub = ub
}

// called when 'p' (place) is pressed
function place(e) {
	const ub = g[g.nat].ub
	if (!ub.u) return			// no unit-type selected
	if (ub.u.cnt >= ub.u.tot) return
	const h = ui.selected.h
	const c = (g.nat == 'fr') ? 'a':'b'
	if (!h || !h.prop || !h.prop.includes(c)) {
		g.blockUI = true
		ui.pushKeys({key:'o'})
		box.choiceBox({
			text: "Outside deployment area",
			choices: ["OK"],
			keys: ['o'],
			mid: {x:0.4, y:0.2},
		}, ui.info, true).then(function(){
			ui.popKeys()
			g.blockUI = false
		})
		return
	}
	if (h.units && h.units.size > 1) {
		g.blockUI = true
		ui.pushKeys({key:'o'})
		box.choiceBox({
			text: "Over stacking",
			choices: ["OK"],
			keys: ['o'],
			mid: {x:0.4, y:0.2},
		}, ui.info, true).then(function(){
			ui.popKeys()
			g.blockUI = false
		})
		return
	}
	// find a unit of the selected type
	for (const u of units) {
		if (u.hex || u.template) continue
		if (u.nat == g.nat && u.type == ub.u.type) {
			ub.u.cnt++
			unit.place(u, h.hex)
			break
		}
	}
	ub.txt[ub.u.type].text(`${ub.u.tot-ub.u.cnt}`)
	if (ub.u.cnt >= ub.u.tot) {
		// all units of the type are placed. Gray-out the icon
		ub.u.ubImg.opacity(0.5)
		ub.unselect()
	}
}

// ----------------------------------------------------------------------
// Units

const nations = {
	fr: {color: 'lightblue'},
	en: {color: '#cc4444'},
}

const units = [
	{nat:'fr', type:'inf', stat: "4-4", sz:'II', template:true, tot:10},
	{nat:'fr', type:'inf', stat: "4-4", sz:'II', lbl:'1'},
	{nat:'fr', type:'inf', stat: "4-4", sz:'II', lbl:'2'},
	{nat:'fr', type:'inf', stat: "4-4", sz:'II', lbl:'3'},
	{nat:'fr', type:'inf', stat: "4-4", sz:'II', lbl:'4'},
	{nat:'fr', type:'inf', stat: "4-4", sz:'II', lbl:'5'},
	{nat:'fr', type:'inf', stat: "4-4", sz:'II', lbl:'6'},
	{nat:'fr', type:'inf', stat: "4-4", sz:'II', lbl:'7'},
	{nat:'fr', type:'inf', stat: "4-4", sz:'II', lbl:'8'},
	{nat:'fr', type:'inf', stat: "4-4", sz:'II', lbl:'9'},
	{nat:'fr', type:'inf', stat: "4-4", sz:'II', lbl:'10'},
	{nat:'fr', type:'cav', stat: "3-6", sz:'II', template:true, tot:5},
	{nat:'fr', type:'cav', stat: "3-6", sz:'II', lbl:'1'},
	{nat:'fr', type:'cav', stat: "3-6", sz:'II', lbl:'2'},
	{nat:'fr', type:'cav', stat: "3-6", sz:'II', lbl:'3'},
	{nat:'fr', type:'cav', stat: "3-6", sz:'II', lbl:'4'},
	{nat:'fr', type:'cav', stat: "3-6", sz:'II', lbl:'5'},
	{nat:'fr', type:'art', stat: "6-2", sz:'II', template:true, tot:2},
	{nat:'fr', type:'art', stat: "6-2", sz:'II', lbl:'1'},
	{nat:'fr', type:'art', stat: "6-2", sz:'II', lbl:'2'},
	{nat:'en', type:'inf', stat: "3-4", sz:'II', template:true, tot:10},
	{nat:'en', type:'inf', stat: "3-4", sz:'II', lbl:'1'},
	{nat:'en', type:'inf', stat: "3-4", sz:'II', lbl:'2'},
	{nat:'en', type:'inf', stat: "3-4", sz:'II', lbl:'3'},
	{nat:'en', type:'inf', stat: "3-4", sz:'II', lbl:'4'},
	{nat:'en', type:'inf', stat: "3-4", sz:'II', lbl:'5'},
	{nat:'en', type:'inf', stat: "3-4", sz:'II', lbl:'6'},
	{nat:'en', type:'inf', stat: "3-4", sz:'II', lbl:'7'},
	{nat:'en', type:'inf', stat: "3-4", sz:'II', lbl:'8'},
	{nat:'en', type:'inf', stat: "3-4", sz:'II', lbl:'9'},
	{nat:'en', type:'inf', stat: "3-4", sz:'II', lbl:'10'},
	{nat:'en', type:'cav', stat: "3-6", sz:'II', template:true, tot:2},
	{nat:'en', type:'cav', stat: "3-6", sz:'II', lbl:'1'},
	{nat:'en', type:'cav', stat: "3-6", sz:'II', lbl:'2'},
]
