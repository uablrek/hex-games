// SPDX-License-Identifier: CC-BY-4.0.
/*
  Handles units (chits, counters, etc) for:
  https://github.com/uablrek/hex-games/tree/main/rdtr
*/

import Konva from 'konva'
import {ui, grid, map, unit} from '@uablrek/hex-games'
import {center} from './map.js'
import {sc, selected} from './main.js'
import {init as navInit} from './unit-nav.js'
const log = console.log

// Prerequisite: main.sc is defined
export async function init() {
	// Define .stat from .s and .m
	for (const u of units) {
		if ('s' in u)
			u.stat = u.m ? `${u.s}-${u.m}` : `${u.s}`
	}
	navInit()
	unit.addUnitGenerator('ab', ugenAb)
	unit.addUnitGenerator('bh', ugenBh)
	await unit.init(units, nations, 0.88)
	// Mark initial-deployment units
	for (const au of sc.initialDeployment) {
		for (let i = 0; i < au.cnt; i++) {
			const u = fromStr(au.type, (u)=>u.selected)
			u.initial = true
			u.allowable = true
		}
	}	
	// Mark allowable units
	for (const au of sc.allowableBuilds[0].units) {
		for (let i = 0; i < au.cnt; i++) {
			const u = fromStr(au.type, (u)=>u.selected)
			u.allowable = true
		}
	}
	for (const u of units)
		if (u.type == "ab") u.initial = u.allowable = true
	unselectAll()
}
function ugenAb(conf, u, side) {
	u.add(new Konva.Circle({
		stroke: conf.stroke,
		radius: side*0.33,
		strokeWidth: 3,
		x: side/2,
		y: side/2,
	}))
	u.add(new Konva.Path({
		stroke: conf.stroke,
		data: unit.pathAirRaw,
		x: side*0.23,
		y: side*0.3,
	}))
	return true
}
function ugenBh(conf, u, side) {
	u.add(new Konva.Circle({
		stroke: conf.stroke,
		radius: side*0.33,
		strokeWidth: 3,
		x: side/2,
		y: side/2,
	}))
	u.add(new Konva.Text({
		fill: conf.stroke,
		text: "BH",
		fontStyle: 'bold',
		fontFamily: 'sans-serif',
		fontSize: side/3,
		x: side*0.26,
		y: side*0.32,
	}))
	return true
}

// ----------------------------------------------------------------------
// Utils


// For "generic" units, like "ge,air,5-4" where we want *any*
// unit that match, but NOT the same unit, do:
//   unselectAll()
//   u = fromStr("ge,air,5-4", (u)=>u.selected)
export function unselectAll() {
	for (const u of units) u.selected = false
}
export function fromStr(str, filterOut) {
	// By default no units are filtered. Useful filters may be:
	//   (u)=>u.selected   - exclude already selected
	//   (u)=>u.hex        - exclude placed units
	// return the first found unit that matches str
	let unit
	v = str.split(',')
	let len = v.length
	for (let i = v.length; i < 5; i++) v.push('')
	nat = v[0]
	type = v[1]
	for (const u of units) {
		const def = {
			nat: 'earth',
			type: 'res',
			stat: '',
			sz: '',
			lbl: '',
		}
		for (const prop in u) if (prop in def) def[prop] = u[prop]
		if (filterOut(u)) continue
		if (v[0] != def.nat) continue
		if (v[1] != def.type) continue
		if (v[2] && v[2] != def.stat) continue
		if (v[3] && v[3] != def.sz) continue
		if (v[4] && v[4] != def.lbl) continue
		unit = u
		break
	}
	if (unit) unit.selected = true
	return unit
}
export function placeUh(uh) {
	const u = fromStr(uh.u, (u)=>u.selected)
	unit.place(u, uh.hex)
}
export function deploy(nat, filterOut, hex) {
	const unitbox = new unit.UnitBox(unitBoxConf[nat].conf)
	if (!filterOut) filterOut = (u)=>false
	for (const u of units) {
		if (u.hex) continue
		if (u.nat != nat) continue
		if (filterOut(u)) continue 
		unitbox.addUnit(u)
	}
	if (!hex) hex = unitBoxConf[nat].hex
	unitbox.box.position(grid.hexToPixel(hex))
	ui.board.add(unitbox.box)
	// We want the unitbox to be visible, so the board is scrolled.
	center(hex)
	return unitbox
}

export function isMinorAlly(nat) {
	return ["fi","ru","hu","bu"].includes(nat)
}
export function isMajor(nat) {
	return ["ge","it","uk","fr","su","us"].includes(nat)
}
let splitBox
function openSplitBox() {
	// this = main.selected
	const u = this.u
	if (splitBox) return
	if (!u) return
	if (u.type != "air" && u.type != "nav") return
	if (!isMajor(u.nat)) return
	splitBox = new unit.UnitBox(splitBoxConf[u.type])
	const pos = grid.hexToPixel(u.hex)
	splitBox.box.position({x:pos.x - 50, y:pos.y - 200})
	splitBox.destroyCallback = function(){splitBox = null}
	ui.board.add(splitBox.box)
}
export function enableSplitBox() {
	selected.fn = openSplitBox.bind(selected)
}
export function disableSplitbox() {
	selected.fn = null
	if (splitBox) splitBox.destroy()
	splitBox = null
}

// ----------------------------------------------------------------------
// Data
export const units = [
	{type:"inf", nat: "fr", m:3, s:2, lbl:"Alp"},
	{type:"inf", nat: "fr", m:3, s:2, lbl:"Col"},
	{type:"inf", nat: "fr", m:3, s:2, lbl:"6"},
	{type:"inf", nat: "fr", m:3, s:2, lbl:"7"},
	{type:"inf", nat: "fr", m:3, s:2, lbl:"8"},
	{type:"inf", nat: "fr", m:3, s:2, lbl:"10"},
	{type:"inf", nat: "fr", m:3, s:2, lbl:"11"},
	{type:"inf", nat: "fr", m:3, s:2, lbl:"13"},
	{type:"inf", nat: "fr", m:3, s:2, lbl:"17"},
	{type:"inf", nat: "fr", m:3, s:2, lbl:"16"},
	{type:"inf", nat: "fr", m:3, s:2, lbl:"18"},
	{type:"inf", nat: "fr", m:3, s:2, lbl:"24"},
	{type:"inf", nat: "fr", m:3, s:2, lbl:"25"},
	{type:"inf", nat: "fr", m:3, s:2, lbl:"42"},
	{type:"inf", nat: "fr", m:3, s:2, lbl:"44"},
	{type:"inf", nat: "fr", m:3, s:2, lbl:"45"},
	{type:"pz",  nat: "fr", m:5, s:3, lbl:"1"},
	{type:"pz",  nat: "fr", m:5, s:3, lbl:"2GCM"},
	{type:"pz",  nat: "fr", m:5, s:3, lbl:"5GCM"},
	{type:"air", nat: "fr", m:4, s:5},
	{type:"air", nat: "fr", m:4, s:5},
	{type:"air", nat: "fr", m:4, s:5},
	{type:"air", nat: "fr", s:3, m:4},
	{type:"air", nat: "fr", s:3, m:4},
	{type:"air", nat: "fr", s:2, m:4},
	{type:"air", nat: "fr", s:1, m:4},
	{type:"air", nat: "fr", s:1, m:4},
	{type:"ab", nat: "fr"},
	{type:"ab", nat: "fr"},
	{type:"ab", nat: "fr"},
	{type:"res", nat: "fr", s:1},
	{type:"res", nat: "fr", s:1},
	{type:"res", nat: "fr", s:1},
	{type:"res", nat: "fr", s:1},
	{type:"nav", nat: "fr", s:9},
	{type:"nav", nat: "fr", s:9},
	{type:"nav", nat: "fr", s:9},
	{type:"nav", nat: "fr", s:8},
	{type:"nav", nat: "fr", s:8},
	{type:"nav", nat: "fr", s:6},
	{type:"nav", nat: "fr", s:6},
	{type:"nav", nat: "fr", s:4},
	{type:"nav", nat: "fr", s:4},
	{type:"nav", nat: "fr", s:2},
	{type:"nav", nat: "fr", s:2},
	{type:"nav", nat: "fr", s:1},
	{type:"nav", nat: "fr", s:1},
	{type:"inf", nat:"fr", s:1, m:3, lbl:"1 Alg"},
	{type:"inf", nat:"fr", s:1, m:3, lbl:"2 Alg"},
	{type:"inf", nat:"fr", s:1, m:3, lbl:"3 Alg"},
	{type:"inf", nat:"fr", s:1, m:3, lbl:"1 Mor"},
	{type:"inf", nat:"fr", s:1, m:3, lbl:"2 Mor"},
	{type:"inf", nat:"fr", s:1, m:3, lbl:"1 Tun"},
	{type:"pz", nat:"fr", s:3, m:5, lbl:"1 GCM"},
	{type:"pz", nat:"fr", s:3, m:5, lbl:"3 GCM"},
	{type:"pz", nat:"fr", s:3, m:5, lbl:"4 GCM"},
	{type:"inf", nat: "us", s:3, m:4, lbl:"2"},
	{type:"inf", nat: "us", s:3, m:4, lbl:"3"},
	{type:"inf", nat: "us", s:3, m:4, lbl:"4"},
	{type:"inf", nat: "us", s:3, m:4, lbl:"5"},
	{type:"inf", nat: "us", s:3, m:4, lbl:"6"},
	{type:"inf", nat: "us", s:3, m:4, lbl:"8"},
	{type:"inf", nat: "us", s:3, m:4, lbl:"10"},
	{type:"inf", nat: "us", s:3, m:4, lbl:"12"},
	{type:"inf", nat: "us", s:3, m:4, lbl:"19"},
	{type:"inf", nat: "us", s:3, m:4, lbl:"21"},
	{type:"inf", nat: "us", s:3, m:4, lbl:"22"},
	{type:"inf", nat: "us", s:3, m:4, lbl:"23"},
	{type:"inf", nat: "us", s:3, m:4, lbl:"25b"},
	{type:"inf", nat: "us", s:3, m:4, lbl:"26b"},
	{type:"inf", nat: "us", s:3, m:4, lbl:"27b"},
	{type:"par", nat: "us", s:3, m:3, lbl:"18AB"},
	{type:"pz", nat: "us", s:5, m:6, lbl:"1"},
	{type:"pz", nat: "us", s:5, m:6, lbl:"7"},
	{type:"pz", nat: "us", s:5, m:6, lbl:"13"},
	{type:"pz", nat: "us", s:5, m:6, lbl:"16"},
	{type:"pz", nat: "us", s:5, m:6, lbl:"20"},
	{type:"res", nat: "us", s:1},
	{type:"res", nat: "us", s:1},
	{type:"res", nat: "us", s:1},
	{type:"res", nat: "us", s:1},
	{type:"res", nat: "us", s:1},
	{type:"res", nat: "us", s:1},
	{type:"res", nat: "us", s:1},
	{type:"air", nat: "us", s:5, m:4},
	{type:"air", nat: "us", s:5, m:4},
	{type:"air", nat: "us", s:5, m:4},
	{type:"air", nat: "us", s:5, m:4},
	{type:"air", nat: "us", s:5, m:4},
	{type:"air", nat: "us", s:3, m:4},
	{type:"air", nat: "us", s:3, m:4},
	{type:"air", nat: "us", s:2, m:4},
	{type:"air", nat: "us", s:2, m:4},
	{type:"air", nat: "us", s:1, m:4},
	{type:"air", nat: "us", s:1, m:4},
	{type:"air", nat: "us", s:1, m:4},
	{type:"ab", nat: "us"},
	{type:"ab", nat: "us"},
	{type:"ab", nat: "us"},
	{type:"nav", nat: "us", s:9},
	{type:"nav", nat: "us", s:9},
	{type:"nav", nat: "us", s:9},
	{type:"nav", nat: "us", s:9},
	{type:"nav", nat: "us", s:9},
	{type:"nav", nat: "us", s:9},
	{type:"nav", nat: "us", s:9},
	{type:"nav", nat: "us", s:9},
	{type:"nav", nat: "us", s:9},
	{type:"nav", nat: "us", s:9},
	{type:"nav", nat: "us", s:9},
	{type:"nav", nat: "us", s:8},
	{type:"nav", nat: "us", s:8},
	{type:"nav", nat: "us", s:6},
	{type:"nav", nat: "us", s:6},
	{type:"nav", nat: "us", s:4},
	{type:"nav", nat: "us", s:4},
	{type:"nav", nat: "us", s:2},
	{type:"nav", nat: "us", s:2},
	{type:"nav", nat: "us", s:1},
	{type:"nav", nat: "us", s:1},
	{type:"inf", nat: "su", s:3, m:3, lbl:"2 Gds"},
	{type:"inf", nat: "su", s:3, m:3, lbl:"3 Gds"},
	{type:"inf", nat: "su", s:3, m:3, lbl:"5 Gds"},
	{type:"inf", nat: "su", s:3, m:3, lbl:"6 Gds"},
	{type:"inf", nat: "su", s:3, m:3, lbl:"7 Gds"},
	{type:"inf", nat: "su", s:3, m:3, lbl:"8 Gds"},
	{type:"inf", nat: "su", s:3, m:3, lbl:"11 Gds"},
	{type:"inf", nat: "su", s:3, m:3, lbl:"1 Shk"},
	{type:"inf", nat: "su", s:3, m:3, lbl:"2 Shk"},
	{type:"inf", nat: "su", s:3, m:3, lbl:"3 Shk"},
	{type:"inf", nat: "su", s:3, m:3, lbl:"5 Shk"},
	{type:"inf", nat: "su", s:3, m:3, lbl:"Nav"},
	{type:"inf", nat: "su", s:3, m:3, lbl:"53"},
	{type:"inf", nat: "su", s:3, m:3, lbl:"57"},
	{type:"inf", nat: "su", s:3, m:3, lbl:"60"},
	{type:"inf", nat: "su", s:3, m:3, lbl:"61"},
	{type:"inf", nat: "su", s:3, m:3, lbl:"62"},
	{type:"inf", nat: "su", s:3, m:3, lbl:"63"},
	{type:"inf", nat: "su", s:3, m:3, lbl:"64"},
	{type:"inf", nat: "su", s:3, m:3, lbl:"70"},
	{type:"par", nat: "su", s:2, m:3, lbl:"1 Pr"},
	{type:"par", nat: "su", s:2, m:3, lbl:"2 Pr"},
	{type:"inf", nat: "su", s:2, m:3, lbl:"3"},
	{type:"inf", nat: "su", s:2, m:3, lbl:"4"},
	{type:"inf", nat: "su", s:2, m:3, lbl:"5"},
	{type:"inf", nat: "su", s:2, m:3, lbl:"6"},
	{type:"inf", nat: "su", s:2, m:3, lbl:"7"},
	{type:"inf", nat: "su", s:2, m:3, lbl:"8"},
	{type:"inf", nat: "su", s:2, m:3, lbl:"9"},
	{type:"inf", nat: "su", s:2, m:3, lbl:"10"},
	{type:"inf", nat: "su", s:2, m:3, lbl:"11"},
	{type:"inf", nat: "su", s:2, m:3, lbl:"12"},
	{type:"inf", nat: "su", s:1, m:3, lbl:"13"},
	{type:"inf", nat: "su", s:1, m:3, lbl:"14"},
	{type:"inf", nat: "su", s:1, m:3, lbl:"16"},
	{type:"inf", nat: "su", s:1, m:3, lbl:"18"},
	{type:"inf", nat: "su", s:1, m:3, lbl:"19"},
	{type:"inf", nat: "su", s:1, m:3, lbl:"20"},
	{type:"inf", nat: "su", s:1, m:3, lbl:"21"},
	{type:"inf", nat: "su", s:1, m:3, lbl:"22"},
	{type:"inf", nat: "su", s:1, m:3, lbl:"23"},
	{type:"inf", nat: "su", s:1, m:3, lbl:"24"},
	{type:"inf", nat: "su", s:1, m:3, lbl:"26"},
	{type:"inf", nat: "su", s:1, m:3, lbl:"27"},
	{type:"inf", nat: "su", s:1, m:3, lbl:"28"},
	{type:"inf", nat: "su", s:1, m:3, lbl:"29"},
	{type:"inf", nat: "su", s:1, m:3, lbl:"30"},
	{type:"pz", nat: "su", s:3, m:5, lbl:"3 Me"},
	{type:"pz", nat: "su", s:3, m:5, lbl:"11 Tk"},
	{type:"pz", nat: "su", s:3, m:5, lbl:"13 Me"},
	{type:"pz", nat: "su", s:3, m:5, lbl:"15 Me"},
	{type:"pz", nat: "su", s:3, m:5, lbl:"19 Me"},
	{type:"pz", nat: "su", s:3, m:5, lbl:"22 Me"},
	{type:"pz", nat: "su", s:4, m:5, lbl:"1 Tk"},
	{type:"pz", nat: "su", s:4, m:5, lbl:"2 Tk"},
	{type:"pz", nat: "su", s:4, m:5, lbl:"3 Tk"},
	{type:"pz", nat: "su", s:4, m:5, lbl:"5 Tk"},
	{type:"air", nat: "su", s:5, m:4},
	{type:"air", nat: "su", s:5, m:4},
	{type:"air", nat: "su", s:5, m:4},
	{type:"air", nat: "su", s:3, m:4},
	{type:"air", nat: "su", s:3, m:4},
	{type:"air", nat: "su", s:2, m:4},
	{type:"air", nat: "su", s:2, m:4},
	{type:"air", nat: "su", s:1, m:4},
	{type:"air", nat: "su", s:1, m:4},
	{type:"ab", nat: "su"},
	{type:"ab", nat: "su"},
	{type:"ab", nat: "su"},
	{type:"nav", nat: "su", s:9},
	{type:"nav", nat: "su", s:9},
	{type:"nav", nat: "su", s:9},
	{type:"nav", nat: "su", s:8},
	{type:"nav", nat: "su", s:8},
	{type:"nav", nat: "su", s:6},
	{type:"nav", nat: "su", s:6},
	{type:"nav", nat: "su", s:4},
	{type:"nav", nat: "su", s:2},
	{type:"nav", nat: "su", s:2},
	{type:"nav", nat: "su", s:1},
	{type:"nav", nat: "su", s:1},
	{type:"mec", nat: "su", s:2, m:5, lbl:"3"},
	{type:"mec", nat: "su", s:2, m:5, lbl:"4"},
	{type:"mec", nat: "su", s:2, m:5, lbl:"5"},
	{type:"mec", nat: "su", s:2, m:5, lbl:"6"},
	{type:"mec", nat: "su", s:2, m:5, lbl:"7"},
	{type:"inf", nat: "su", s:2, m:4, lbl:"13"},
	{type:"inf", nat: "su", s:2, m:4, lbl:"14"},
	{type:"inf", nat: "su", s:2, m:4, lbl:"16"},
	{type:"inf", nat: "su", s:2, m:4, lbl:"18"},
	{type:"inf", nat: "su", s:2, m:4, lbl:"19"},
	{type:"inf", nat: "su", s:2, m:4, lbl:"20"},
	{type:"inf", nat: "su", s:2, m:4, lbl:"21"},
	{type:"inf", nat: "su", s:2, m:4, lbl:"22"},
	{type:"inf", nat: "su", s:2, m:4, lbl:"23"},
	{type:"inf", nat: "su", s:2, m:4, lbl:"24"},
	{type:"inf", nat: "su", s:2, m:4, lbl:"26"},
	{type:"inf", nat: "su", s:2, m:4, lbl:"27"},
	{type:"inf", nat: "su", s:2, m:4, lbl:"28"},
	{type:"inf", nat: "su", s:2, m:4, lbl:"29"},
	{type:"inf", nat: "su", s:2, m:4, lbl:"30"},
	{type:"pz", nat: "su", s:4, m:6, lbl:"1 Tk"},
	{type:"pz", nat: "su", s:4, m:6, lbl:"2 Tk"},
	{type:"pz", nat: "su", s:4, m:6, lbl:"3 Tk"},
	{type:"pz", nat: "su", s:4, m:6, lbl:"5 Tk"},
	{type:"inf", nat:"tu", s:2, m:3, lbl:"1"},
	{type:"inf", nat:"tu", s:2, m:3, lbl:"2"},
	{type:"inf", nat:"tu", s:2, m:3, lbl:"3"},
	{type:"inf", nat:"tu", s:2, m:3, lbl:"4"},
	{type:"inf", nat:"tu", s:2, m:3, lbl:"5"},
	{type:"inf", nat:"tu", s:2, m:3, lbl:"6"},
	{type:"inf", nat:"tu", s:2, m:3, lbl:"7"},	
	{type:"pz", nat:"tu", s:2, m:5, lbl:"1"},
	{type:"pz", nat:"tu", s:2, m:5, lbl:"2"},
	{type:"air", nat:"tu", s:2, m:4, lbl:"Turk"},
	{type:"air", nat:"tu", s:2, m:4, lbl:"Turk"},
	{type:"nav", nat:"tu", s:2},
	{type:"nav", nat:"tu", s:2},
	{type:"nav", nat:"tu", s:2},
	{type:"inf", nat:"sp", s:2, m:3, lbl:"Galicia"},
	{type:"inf", nat:"sp", s:2, m:3, lbl:"Castilla"},
	{type:"inf", nat:"sp", s:2, m:3, lbl:"Aragon"},
	{type:"inf", nat:"sp", s:2, m:3, lbl:"Navarr"},
	{type:"inf", nat:"sp", s:2, m:3, lbl:"Granad"},
	{type:"inf", nat:"sp", s:2, m:3, lbl:"Cordob"},
	{type:"inf", nat:"sp", s:2, m:3, lbl:"Andalu"},
	{type:"air", nat:"sp", s:2, m:4, lbl:"Sp"},
	{type:"air", nat:"sp", s:2, m:4, lbl:"Sp"},
	{type:"air", nat:"sp", s:2, m:4, lbl:"Sp"},
	{type:"nav", nat:"sp", s:2},
	{type:"nav", nat:"sp", s:2},
	{type:"nav", nat:"sp", s:2},
	{type:"nav", nat:"sp", s:2},
	{type:"pz", nat:"sp", s:2, m:5, lbl:"Madrid"},
	{type:"inf", nat:"nu", s:1, m:3}, // 15 x 1-3
	{type:"inf", nat:"nu", s:1, m:3},
	{type:"inf", nat:"nu", s:1, m:3},
	{type:"inf", nat:"nu", s:1, m:3},
	{type:"inf", nat:"nu", s:1, m:3},
	{type:"inf", nat:"nu", s:1, m:3},
	{type:"inf", nat:"nu", s:1, m:3},
	{type:"inf", nat:"nu", s:1, m:3},
	{type:"inf", nat:"nu", s:1, m:3},
	{type:"inf", nat:"nu", s:1, m:3},
	{type:"inf", nat:"nu", s:1, m:3},
	{type:"inf", nat:"nu", s:1, m:3},
	{type:"inf", nat:"nu", s:1, m:3},
	{type:"inf", nat:"nu", s:1, m:3},
	{type:"inf", nat:"nu", s:1, m:3},
	{type:"inf", nat:"nu", s:2, m:3}, // 24 x 2-3
	{type:"inf", nat:"nu", s:2, m:3},
	{type:"inf", nat:"nu", s:2, m:3},
	{type:"inf", nat:"nu", s:2, m:3},
	{type:"inf", nat:"nu", s:2, m:3},
	{type:"inf", nat:"nu", s:2, m:3},
	{type:"inf", nat:"nu", s:2, m:3},
	{type:"inf", nat:"nu", s:2, m:3},
	{type:"inf", nat:"nu", s:2, m:3},
	{type:"inf", nat:"nu", s:2, m:3},
	{type:"inf", nat:"nu", s:2, m:3},
	{type:"inf", nat:"nu", s:2, m:3},
	{type:"inf", nat:"nu", s:2, m:3},
	{type:"inf", nat:"nu", s:2, m:3},
	{type:"inf", nat:"nu", s:2, m:3},
	{type:"inf", nat:"nu", s:2, m:3},
	{type:"inf", nat:"nu", s:2, m:3},
	{type:"inf", nat:"nu", s:2, m:3},
	{type:"inf", nat:"nu", s:2, m:3},
	{type:"inf", nat:"nu", s:2, m:3},
	{type:"inf", nat:"nu", s:2, m:3},
	{type:"inf", nat:"nu", s:2, m:3},
	{type:"inf", nat:"nu", s:2, m:3},
	{type:"inf", nat:"nu", s:2, m:3},
	{type:"air", nat:"nu", s:1, m:4}, // 12 x 1-4
	{type:"air", nat:"nu", s:1, m:4},
	{type:"air", nat:"nu", s:1, m:4},
	{type:"air", nat:"nu", s:1, m:4},
	{type:"air", nat:"nu", s:1, m:4},
	{type:"air", nat:"nu", s:1, m:4},
	{type:"air", nat:"nu", s:1, m:4},
	{type:"air", nat:"nu", s:1, m:4},
	{type:"air", nat:"nu", s:1, m:4},
	{type:"air", nat:"nu", s:1, m:4},
	{type:"air", nat:"nu", s:1, m:4},
	{type:"air", nat:"nu", s:1, m:4},
	{type:"nav", nat:"nu", s:2},
	{type:"nav", nat:"nu", s:2},
	{type:"bh", nat:"al", color:'white', stroke:'black'},
	{type:"bh", nat:"al", color:'white', stroke:'black'},
	{type:"bh", nat:"al", color:'white', stroke:'black'},
	{type:"bh", nat:"al", color:'white', stroke:'black'},
	{type:"bh", nat:"al", color:'white', stroke:'black'},
	{type:"inf", nat:"iq", s:1, m:3, lbl:"1 Iraq"},
	{type:"inf", nat:"iq", s:1, m:3, lbl:"2 Iraq"},
	{type:"inf", nat:"iq", s:1, m:3, lbl:"3 Iraq"},
	{type:"inf", nat:"iq", s:1, m:3, lbl:"4 Iraq"},
	{type:"inf", nat:"iq", s:1, m:3, lbl:"5 Iraq"},
	{type:"air", nat:"iq", s:2, m:4, lbl:"5 Iraq"},
	{type:"inf", nat:"bu", s:1, m:3, lbl:"Bulg"},
	{type:"inf", nat:"bu", s:1, m:3, lbl:"Bulg"},
	{type:"inf", nat:"bu", s:1, m:3, lbl:"Bulg"},
	{type:"inf", nat:"bu", s:1, m:3, lbl:"Bulg"},
	{type:"air", nat:"bu", s:1, m:4, lbl:"Bulg"},
	{type:"inf", nat:"ru", s:2, m:3, lbl:"Rum"},
	{type:"inf", nat:"ru", s:2, m:3, lbl:"Rum"},
	{type:"inf", nat:"ru", s:1, m:3, lbl:"Rum"},
	{type:"inf", nat:"ru", s:1, m:3, lbl:"Rum"},
	{type:"inf", nat:"ru", s:1, m:3, lbl:"Rum"},
	{type:"inf", nat:"ru", s:1, m:3, lbl:"Rum"},
	{type:"inf", nat:"ru", s:1, m:3, lbl:"Rum"},
	{type:"inf", nat:"ru", s:1, m:3, lbl:"Rum"},
	{type:"air", nat:"ru", s:1, m:4, lbl:"Rum"},
	{type:"inf", nat:"hu", s:2, m:3, lbl:"Hun"},
	{type:"inf", nat:"hu", s:1, m:3, lbl:"Hun"},
	{type:"inf", nat:"hu", s:1, m:3, lbl:"Hun"},
	{type:"inf", nat:"hu", s:1, m:3, lbl:"Hun"},
	{type:"inf", nat:"hu", s:1, m:3, lbl:"Hun"},
	{type:"inf", nat:"hu", s:1, m:3, lbl:"Hun"},
	{type:"inf", nat:"hu", s:1, m:3, lbl:"Hun"},
	{type:"air", nat:"hu", s:1, m:4, lbl:"Hun"},
	{type:"air", nat:"fi", s:1, m:4, lbl:"Finn"},
	{type:"inf", nat:"fi", s:2, m:3, lbl:"Finn"},
	{type:"inf", nat:"fi", s:2, m:3, lbl:"Finn"},
	{type:"inf", nat:"fi", s:2, m:3, lbl:"Finn"},
	{type:"inf", nat:"fi", s:2, m:3, lbl:"Finn"},
	{type:"inf", nat:"fi", s:2, m:3, lbl:"Finn"},
	{type:"inf", nat:"it", s:2, m:3, lbl:"5"},
	{type:"inf", nat:"it", s:2, m:3, lbl:"8"},
	{type:"inf", nat:"it", s:2, m:3, lbl:"10"},
	{type:"inf", nat:"it", s:2, m:3, lbl:"12"},
	{type:"inf", nat:"it", s:2, m:3, lbl:"11"},
	{type:"inf", nat:"it", s:2, m:3, lbl:"CN"},
	{type:"inf", nat:"it", s:3, m:3, lbl:"Celere"},
	{type:"inf", nat:"it", s:1, m:3, lbl:"Libya"},
	{type:"inf", nat:"it", s:1, m:3, lbl:"14"},
	{type:"inf", nat:"it", s:1, m:3, lbl:"16"},
	{type:"inf", nat:"it", s:1, m:3, lbl:"17"},
	{type:"inf", nat:"it", s:1, m:3, lbl:"20"},
	{type:"inf", nat:"it", s:1, m:3, lbl:"35"},
	{type:"inf", nat:"it", s:3, m:3, lbl:"Alpini"},
	{type:"par", nat:"it", s:2, m:3, lbl:"Fologre"},
	{type:"res", nat:"it", s:1},
	{type:"res", nat:"it", s:1},
	{type:"res", nat:"it", s:1},
	{type:"res", nat:"it", s:1},
	{type:"res", nat:"it", s:1},
	{type:"res", nat:"it", s:1},
	{type:"pz", nat:"it", s:2, m:5, lbl:"1"},
	{type:"pz", nat:"it", s:2, m:5, lbl:"2"},
	{type:"pz", nat:"it", s:2, m:5, lbl:"21"},
	{type:"pz", nat:"it", s:2, m:5, lbl:"Celere"},
	{type:"air", nat:"it", s:5, m:4},
	{type:"air", nat:"it", s:5, m:4},
	{type:"air", nat:"it", s:5, m:4},
	{type:"air", nat:"it", s:3, m:4},
	{type:"air", nat:"it", s:3, m:4},
	{type:"air", nat:"it", s:2, m:4},
	{type:"air", nat:"it", s:2, m:4},
	{type:"air", nat:"it", s:1, m:4},
	{type:"ab", nat:"it"},
	{type:"ab", nat:"it"},
	{type:"ab", nat:"it"},
	{type:"nav", nat:"it", s:9},
	{type:"nav", nat:"it", s:9},
	{type:"nav", nat:"it", s:9},
	{type:"nav", nat:"it", s:9},
	{type:"nav", nat:"it", s:9},
	{type:"nav", nat:"it", s:9},
	{type:"nav", nat:"it", s:8},
	{type:"nav", nat:"it", s:8},
	{type:"nav", nat:"it", s:6},
	{type:"nav", nat:"it", s:6},
	{type:"nav", nat:"it", s:4},
	{type:"nav", nat:"it", s:4},
	{type:"nav", nat:"it", s:2},
	{type:"nav", nat:"it", s:2},
	{type:"nav", nat:"it", s:1},
	{type:"nav", nat:"it", s:1},
	{type:"pz", nat:"it", s:2, m:5, lbl:"Maletti"},
	{type:"inf", nat:"it", s:3, m:3, lbl:"Centauro"},
	{type:"inf", nat:"it", s:3, m:3, lbl:"Freccia"},
	{type:"inf", nat:"uk", s:3, m:4, lbl:"1 BEF"},
	{type:"inf", nat:"uk", s:3, m:4, lbl:"2 BEF"},
	{type:"inf", nat:"uk", s:3, m:4, lbl:"5"},
	{type:"inf", nat:"uk", s:3, m:4, lbl:"8"},
	{type:"inf", nat:"uk", s:3, m:4, lbl:"9"},
	{type:"inf", nat:"uk", s:3, m:4, lbl:"12"},
	{type:"inf", nat:"uk", s:3, m:4, lbl:"2 Can"},
	{type:"inf", nat:"uk", s:1, m:3, lbl:"Egypt"},
	{type:"inf", nat:"uk", s:1, m:3, lbl:"Palest"},
	{type:"inf", nat:"uk", s:1, m:3, lbl:"Malta"},
	{type:"pz", nat:"uk", s:4, m:5, lbl:"13"},
	{type:"pz", nat:"uk", s:4, m:5, lbl:"30"},
	{type:"pz", nat:"uk", s:4, m:5, lbl:"1 Can"},
	{type:"pz", nat:"uk", s:4, m:5, lbl:"Polish"},
	{type:"res", nat:"uk", s:1},
	{type:"res", nat:"uk", s:1},
	{type:"res", nat:"uk", s:1},
	{type:"res", nat:"uk", s:1},
	{type:"res", nat:"uk", s:1},
	{type:"res", nat:"uk", s:1},
	{type:"par", nat:"uk", s:3, m:3, lbl:"1 AB"},
	{type:"pz", nat:"uk", s:2, m:5, lbl:"WDF"},
	{type:"air", nat:"uk", s:5, m:4},
	{type:"air", nat:"uk", s:5, m:4},
	{type:"air", nat:"uk", s:5, m:4},
	{type:"air", nat:"uk", s:5, m:4},
	{type:"air", nat:"uk", s:3, m:4},
	{type:"air", nat:"uk", s:3, m:4},
	{type:"air", nat:"uk", s:3, m:4},
	{type:"air", nat:"uk", s:2, m:4},
	{type:"air", nat:"uk", s:2, m:4},
	{type:"air", nat:"uk", s:2, m:4},
	{type:"air", nat:"uk", s:1, m:4},
	{type:"air", nat:"uk", s:1, m:4},
	{type:"air", nat:"uk", s:1, m:4},
	{type:"air", nat:"uk", s:1, m:4},
	{type:"ab", nat:"uk"},
	{type:"ab", nat:"uk"},
	{type:"ab", nat:"uk"},
	{type:"nav", nat:"uk", s:9},
	{type:"nav", nat:"uk", s:9},
	{type:"nav", nat:"uk", s:9},
	{type:"nav", nat:"uk", s:9},
	{type:"nav", nat:"uk", s:9},
	{type:"nav", nat:"uk", s:9},
	{type:"nav", nat:"uk", s:9},
	{type:"nav", nat:"uk", s:9},
	{type:"nav", nat:"uk", s:9},
	{type:"nav", nat:"uk", s:9},
	{type:"nav", nat:"uk", s:8},
	{type:"nav", nat:"uk", s:8},
	{type:"nav", nat:"uk", s:8},
	{type:"nav", nat:"uk", s:8},
	{type:"nav", nat:"uk", s:6},
	{type:"nav", nat:"uk", s:6},
	{type:"nav", nat:"uk", s:6},
	{type:"nav", nat:"uk", s:4},
	{type:"nav", nat:"uk", s:4},
	{type:"nav", nat:"uk", s:4},
	{type:"nav", nat:"uk", s:2},
	{type:"nav", nat:"uk", s:2},
	{type:"nav", nat:"uk", s:2},
	{type:"nav", nat:"uk", s:1},
	{type:"nav", nat:"uk", s:1},
	{type:"nav", nat:"uk", s:1},
	{type:"nav", nat:"uk", s:1},
	{type:"mec", nat:"uk", s:2, m:5, lbl:"Egypt"},
	{type:"mec", nat:"uk", s:2, m:5, lbl:"Palest"},
	{type:"mec", nat:"uk", s:2, m:5, lbl:"Malta"},
	{type:"inf", nat:"uk", s:2, m:3, lbl:"Egypt"},
	{type:"inf", nat:"uk", s:2, m:3, lbl:"Palest"},
	{type:"inf", nat:"uk", s:2, m:3, lbl:"Malta"},
	{type:"inf", nat:"ge", s:3, m:3, lbl:"1"},
	{type:"inf", nat:"ge", s:3, m:3, lbl:"2"},
	{type:"inf", nat:"ge", s:3, m:3, lbl:"3"},
	{type:"inf", nat:"ge", s:3, m:3, lbl:"4"},
	{type:"inf", nat:"ge", s:3, m:3, lbl:"6"},
	{type:"inf", nat:"ge", s:3, m:3, lbl:"7"},
	{type:"inf", nat:"ge", s:3, m:3, lbl:"8"},
	{type:"inf", nat:"ge", s:3, m:3, lbl:"9"},
	{type:"inf", nat:"ge", s:3, m:3, lbl:"10"},
	{type:"inf", nat:"ge", s:3, m:3, lbl:"5 SS"},
	{type:"inf", nat:"ge", s:3, m:3, lbl:"13 SS"},
	{type:"inf", nat:"ge", s:3, m:3, lbl:"15"},
	{type:"inf", nat:"ge", s:3, m:3, lbl:"18"},
	{type:"inf", nat:"ge", s:3, m:3, lbl:"20"},
	{type:"inf", nat:"ge", s:3, m:3, lbl:"23"},
	{type:"inf", nat:"ge", s:3, m:3, lbl:"25"},
	{type:"inf", nat:"ge", s:3, m:3, lbl:"27"},
	{type:"inf", nat:"ge", s:3, m:3, lbl:"30"},
	{type:"inf", nat:"ge", s:3, m:3, lbl:"36"},
	{type:"inf", nat:"ge", s:3, m:3, lbl:"39"},
	{type:"inf", nat:"ge", s:3, m:3, lbl:"40"},
	{type:"inf", nat:"ge", s:3, m:3, lbl:"44"},
	{type:"inf", nat:"ge", s:3, m:3, lbl:"51"},
	{type:"inf", nat:"ge", s:3, m:3, lbl:"67"},
	{type:"inf", nat:"ge", s:3, m:3, lbl:"74"},
	{type:"inf", nat:"ge", s:3, m:3, lbl:"76"},
	{type:"inf", nat:"ge", s:3, m:3, lbl:"84"},
	{type:"inf", nat:"ge", s:3, m:3, lbl:"11"},
	{type:"inf", nat:"ge", s:3, m:3, lbl:"17"},
	{type:"inf", nat:"ge", s:3, m:3, lbl:"29"},
	{type:"inf", nat:"ge", s:3, m:3, lbl:"2 Fsjr"},
	{type:"inf", nat:"ge", s:1, m:3, lbl:"49"},
	{type:"inf", nat:"ge", s:1, m:3, lbl:"50"},
	{type:"inf", nat:"ge", s:1, m:3, lbl:"56"},
	{type:"inf", nat:"ge", s:1, m:3, lbl:"66"},
	{type:"inf", nat:"ge", s:1, m:3, lbl:"79"},
	{type:"inf", nat:"ge", s:1, m:3, lbl:"81"},
	{type:"par", nat:"ge", s:3, m:3, lbl:"1 Fsjr"},
	{type:"res", nat:"ge", s:1},
	{type:"res", nat:"ge", s:1},
	{type:"res", nat:"ge", s:1},
	{type:"res", nat:"ge", s:1},
	{type:"res", nat:"ge", s:1},
	{type:"res", nat:"ge", s:1},
	{type:"res", nat:"ge", s:1},
	{type:"res", nat:"ge", s:1},
	{type:"pz", nat:"ge", s:5, m:6, lbl:"1 SS"},
	{type:"pz", nat:"ge", s:5, m:6, lbl:"GDS"},
	{type:"pz", nat:"ge", s:4, m:6, lbl:"57"},
	{type:"pz", nat:"ge", s:4, m:6, lbl:"2 SS"},
	{type:"pz", nat:"ge", s:4, m:6, lbl:"14"},
	{type:"pz", nat:"ge", s:4, m:6, lbl:"19"},
	{type:"pz", nat:"ge", s:4, m:6, lbl:"24"},
	{type:"pz", nat:"ge", s:4, m:6, lbl:"41"},
	{type:"pz", nat:"ge", s:4, m:6, lbl:"46"},
	{type:"pz", nat:"ge", s:4, m:6, lbl:"47"},
	{type:"pz", nat:"ge", s:4, m:6, lbl:"48"},
	{type:"pz", nat:"ge", s:4, m:6, lbl:"56"},
	{type:"pz", nat:"ge", s:4, m:6, lbl:"39"},
	{type:"pz", nat:"ge", s:4, m:6, lbl:"DAK"},
	{type:"pz", nat:"ge", s:4, m:6, lbl:"9"},
	{type:"air", nat:"ge", s:5, m:4},
	{type:"air", nat:"ge", s:5, m:4},
	{type:"air", nat:"ge", s:5, m:4},
	{type:"air", nat:"ge", s:5, m:4},
	{type:"air", nat:"ge", s:5, m:4},
	{type:"air", nat:"ge", s:5, m:4},
	{type:"air", nat:"ge", s:3, m:4},
	{type:"air", nat:"ge", s:3, m:4},
	{type:"air", nat:"ge", s:3, m:4},
	{type:"air", nat:"ge", s:3, m:4},
	{type:"air", nat:"ge", s:2, m:4},
	{type:"air", nat:"ge", s:2, m:4},
	{type:"air", nat:"ge", s:2, m:4},
	{type:"air", nat:"ge", s:1, m:4},
	{type:"air", nat:"ge", s:1, m:4},
	{type:"air", nat:"ge", s:1, m:4},
	{type:"air", nat:"ge", s:1, m:4},
	{type:"ab", nat:"ge"},
	{type:"ab", nat:"ge"},
	{type:"ab", nat:"ge"},
	{type:"nav", nat:"ge", s:9},
	{type:"nav", nat:"ge", s:9},
	{type:"nav", nat:"ge", s:9},
	{type:"nav", nat:"ge", s:9},
	{type:"nav", nat:"ge", s:9},
	{type:"nav", nat:"ge", s:9},
	{type:"nav", nat:"ge", s:9},
	{type:"nav", nat:"ge", s:8},
	{type:"nav", nat:"ge", s:6},
	{type:"nav", nat:"ge", s:6},
	{type:"nav", nat:"ge", s:4},
	{type:"nav", nat:"ge", s:4},
	{type:"nav", nat:"ge", s:2},
	{type:"nav", nat:"ge", s:2},
	{type:"nav", nat:"ge", s:1},
	{type:"nav", nat:"ge", s:1},
	{type:"mec", nat:"ge", s:2, m:6, lbl:"49"},
	{type:"mec", nat:"ge", s:2, m:6, lbl:"50"},
	{type:"mec", nat:"ge", s:2, m:6, lbl:"56"},
	{type:"mec", nat:"ge", s:2, m:6, lbl:"66"},
	{type:"mec", nat:"ge", s:2, m:6, lbl:"79"},
	{type:"mec", nat:"ge", s:2, m:6, lbl:"81"},
	{type:"par", nat:"ge", s:3, m:3, lbl:"2 Fsjr"},
	{type:"inf", nat:"ge", s:3, m:3, lbl:"Sp SS"},
	{type:"inf", nat:"ge", s:3, m:3, lbl:"Tu SS"},
	{type:"inf", nat:"ge", s:1, m:3, lbl:"1 Fr SS"},
	{type:"inf", nat:"ge", s:1, m:3, lbl:"2 Fr SS"},
	{type:"inf", nat:"ge", s:1, m:3, lbl:"Croat SS"},
	{type:"bh", nat:"ge"},
	{type:"bh", nat:"ge"},
	{type:"bh", nat:"ge"},
]
const nations = {
	ge: {color:'black',stroke:'white'},
	uk: {color:'#FAD449',stroke:'black'},
	it: {color:'#C1C7B1',stroke:'black'},
	fr: {color:'#76BFCB',stroke:'black'},
	us: {color:'#9F8E29',stroke:'black'},
	su: {color:'#AE8C29',stroke:'black'},
	iq: {color:'#327844',stroke:'white'},
	sp: {color:'#AF8D54',stroke:'white'},
	tu: {color:'#D5C085',stroke:'white'},
	nu: {color:'#996E2B',stroke:'white'},
	fi: {color:'#CBCBCB',stroke:'black'},
	hu: {color:'#CBCBCB',stroke:'black'},
	ru: {color:'#CBCBCB',stroke:'black'},
	bu: {color:'#CBCBCB',stroke:'black'},
}
export const natName = {
	nu: "Neutrals",
	it: "Italy",
	fr: "France",
	uk: "Britain",
	su: "U.S.S.R",
	ge: "Germany",
	us: "United States",
	al: "Allies",
	ax: "Axis",
	po: "Poland",
	dk: "Denmark",
	sw: "Sweden",
	no: "Norway",
	be: "Belgium",
	nl: "Netherlands",
	fi: "Finland",
	bu: "Bulgaria",
	ru: "Rumania",
	hu: "Hungary",
	tu: "Turkey",
	sp: "Spain",
	pl: "Portugal",
	lx: "Luxenbourg",
	yu: "Yugoslavia",
	gr: "Greece",
	iq: "Iraq",
	pe: "Persia",
}
const unitBoxConf = {
	nu: {
		hex: {x:13,y:8},
		conf: {
			text: "Neutrals",
			unitTypes: [
				{type:'inf', stat: "2-3"},
				{type:'inf', stat: "1-3"},
				{type:'air', stat: "1-4"},
				{type:'nav', stat: "2"},
			],
			destroyable: false,
		},
	},
	it: {
		hex: {x:22,y:31},
		conf: {
 			text: "Italy",
			unitTypes: [
				{type:'inf', stat: "3-3"},
				{type:'inf', stat: "2-3"},
				{type:'inf', stat: "1-3"},
				{type:'pz',  stat: "2-5"},
				{type:'par', stat: "2-3"},
				{type:'res', stat: "1"},
				{type:'air', stat: "5-4"},
				{type:'nav', stat: "9"},
				{type:'ab'},
			],
			destroyable: false,
		},
	},
	fr: {
		hex: {x:8,y:9},
		conf: {
			text: "France",
			unitTypes: [
				{type:'inf', stat: "2-3"},
				{type:'pz',  stat: "3-5"},
				{type:'air', stat: "5-4"},
				{type:'res', stat: "1"},
				{type:'nav', stat: "9"},
				{type:'ab'},
			],
			destroyable: false,
		},
	},
	uk: {
		hex: {x:15,y:7},
		conf: {
			text: "Britain",
			unitTypes: [
				{type:'inf', stat: "3-4"},
				{type:'inf', stat: "1-3"},
				{type:'pz',  stat: "4-5"},
				{type:'pz',  stat: "2-5"},
				{type:'par', stat: "3-3"},
				{type:'res', stat: "1"},
				{type:'air', stat: "5-4"},
				{type:'air', stat: "1-4"},
				{type:'nav', stat: "9"},
				{type:'ab'},
			],
			destroyable: false,
		},
	},
	su: {
		hex: {x:37,y:5},
		conf: {
			text: "U.S.S.R",
			unitTypes: [
				{type:'inf', stat: "1-3"},
				{type:'inf', stat: "2-3"},
				{type:'inf', stat: "3-3"},
				{type:'pz',  stat: "3-5"},
				{type:'pz',  stat: "4-5"},
				{type:'par', stat: "2-3"},
				{type:'air', stat: "5-4"},
				{type:'nav', stat: "9"},
				{type:'ab'},
			],
			destroyable: false,
		},
	},
	ge: {
		hex: {x:22,y:6},
		conf: {
			text: "Germany",
			unitTypes: [
				{type:'inf', stat: "3-3"},
				{type:'inf', stat: "1-3"},
				{type:'pz',  stat: "4-6"},
				{type:'pz',  stat: "5-6"},
				{type:'res', stat: "1"},
				{type:'par', stat: "3-3"},
				{type:'air', stat: "5-4"},
				{type:'nav', stat: "9"},
				{type:'ab'},
			],
			destroyable: false,
		},
	},
	us: {
		hex: {x:5,y:7},
		conf: {
			text: "United States",
			unitTypes: [
				{type:'inf', stat: "3-4"},
				{type:'pz',  stat: "5-6"},
				{type:'par', stat: "3-3"},
				{type:'res', stat: "1"},
				{type:'air', stat: "5-4"},
				{type:'nav', stat: "9"},
				{type:'ab'},
			],
			destroyable: false,
		},
	},
	sp: {
		hex: {x:5,y:16},
		conf: {
			text: "Spain",
			unitTypes: [
				{type:'inf', stat: "2-3"},
				{type:'pz',  stat: "2-5"},
				{type:'air', stat: "2-4"},
				{type:'nav', stat: "2"},
			],
			destroyable: false,
		},
	},
	tu: {
		hex: {x:30,y:22},
		conf: {
			text: "Turkey",
			unitTypes: [
				{type:'inf', stat: "2-3"},
				{type:'pz',  stat: "2-5"},
				{type:'air', stat: "2-4"},
				{type:'nav', stat: "2"},
			],
			destroyable: false,
		},
	},
	fi: {
		hex: {x:24,y:2},
		conf: {
			text: "Finland",
			unitTypes: [
				{type:'inf', stat: "2-3"},
				{type:'air', stat: "1-4"},
			],
			destroyable: false,
		},
	},
	bu: {
		hex: {x:32,y:22},
		conf: {
			text: "Bulgaria",
			unitTypes: [
				{type:'inf', stat: "1-3"},
				{type:'air', stat: "1-4"},
			],
			destroyable: false,
		},
	},
	hu: {
		hex: {x:28,y:18},
		conf: {
			text: "Hungary",
			unitTypes: [
				{type:'inf', stat: "1-3"},
				{type:'inf', stat: "2-3"},
				{type:'air', stat: "1-4"},
			],
			destroyable: false,
		},
	},
	ru: {
		hex: {x:32,y:22},
		conf: {
			text: "Rumania",
			unitTypes: [
				{type:'inf', stat: "1-3"},
				{type:'inf', stat: "2-3"},
				{type:'air', stat: "1-4"},
			],
			destroyable: false,
		},
	},
}

const splitBoxConf = {
	air: {
		text: "Split/Combine",
		unitTypes: [
			{type:'air', stat: "5-4"},
			{type:'air', stat: "3-4"},
			{type:'air', stat: "2-4"},
			{type:'air', stat: "1-4"},
		],
		destroyable: true,
	},
	nav: {
		text: "Split/Combine",
		unitTypes: [
			{type:'nav', stat: "9"},
			{type:'nav', stat: "8"},
			{type:'nav', stat: "7"},
			{type:'nav', stat: "6"},
			{type:'nav', stat: "5"},
			{type:'nav', stat: "4"},
			{type:'nav', stat: "3"},
			{type:'nav', stat: "2"},
			{type:'nav', stat: "1"},
		],
		destroyable: true,
	},
}
