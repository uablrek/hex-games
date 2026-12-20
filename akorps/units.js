// SPDX-License-Identifier: CC-BY-4.0.
/*
  Unit module for for:
  https://github.com/uablrek/hex-games/tree/main/akorps
*/

import Konva from 'konva'
import {unit, ui} from '@uablrek/hex-games'
import {g} from './game.js'
import {akToHex} from './map.js'
import {init as supInit} from './unit-sup.js'
import {unselect} from './main.js'
const log = console.log

export const ugroup = new Konva.Group()
export async function init() {
	// Custom units
	supInit()
	unit.addUnitGenerator("mrec", ugenMrec)
	unit.addUnitGenerator("min", ugenMin)
	unit.addUnitGenerator("rom", ugenRom)
	// use a smaller font for stats
	unit.c.tz = unit.side*0.32,
	unit.c.ty = unit.side*0.65,
	unit.init(units, nations, 0.9)
	await unit.toImages()
	unit.setUgroup(ugroup)
	ui.board.add(ugroup)
	g.units = units
	// Add fields m-movement,s-strength,a-attack
	for (const u of units) {
		const s = u.stat.split('-')
		u.a = Number(s[0])
		u.s = Number(s[1])
		u.m = Number(s[2])
	}
}

const allies = ['uk', 'fr', 'nz', 'au', 'ind', 'jw', 'pl', 'xx']
const axis = ['ge', 'it']
export function faction(u) {
	if (axis.includes(u.nat))
		return 'ax'
	else
		return 'al'
}
export function initialDeployment() {
	for (const u of units) {
		if (!('ih' in u)) continue
		let hex = akToHex(u.ih)
		unit.place(u, hex, true)
	}
}
export function move(u, hex) {
	if (!hex) return
	unselect()
	unit.moveTo(u, hex, true, true)
}
export function place(u, hex) {
	if (g.phase == "Movement") {
		u.shex = hex
		if (faction(u) == g.player)
			u.mp = {m:u.m, r:10}
		else
			u.mp = null
	}
	unit.place(u, hex, true)
}
export function isPlaced(u) {
	// REMEMBER: the unit may be in sea transfer!
	if (u.hex) return true
	const b = g[faction(u)].seabox
	if (b.units.has(u)) return true
	return false
}
export function mark(u, n) {
	u.mark = n
	if (n == 0) {
		unit.removeMark2(u)
		return
	}
	const colors = [
		'white','black','gold','red','blue','green','orange','gray','cyan']
	unit.addMark2(u, colors[n-1])
}

// ----------------------------------------------------------------------
// Unit-Boards

export const turnRepl = 23
const turnBG = 33

// Only one unit-board may be active at the time
export let uboard
export function deleteBox() {
	if (uboard) {
		uboard.destroy()
		uboard = null
	}
}
export function uboardGet() {
	if (!uboard || !uboard.u) return null
	const u = uboard.remove()
	// check if this is a reinforcements, if so, remove it from the pool
	const avail = g[g.player].available
	if (avail.has(u)) avail.delete(u)
	return u
}
export function cycleBox() {
	if (g.phase == "Reinforcements") {
		if (g.turn < turnRepl) {
			if (uboard) return	// don't delete the reinforcements box
			ubReinforcemments()
			return
		}
		// after turn 23 we *may* have both replacements and reinforcements
		if (g[g.player].available.size == 0) {
			// only replacements
			if (uboard) return	// don't delete the replacement box
			ubReplacements()
			return
		}
		// Ok, we have both, switch between them
		if (!uboard || uboard.id == "replacements") {
			deleteBox()
			ubReinforcemments()
		} else {
			deleteBox()
			ubReplacements()
		}
	} else {
		// Not in Reinforcements phase. Toggle the supply box
		if (uboard)
			deleteBox()
		else
			ubSupply()
	}
}

function ubSupply() {
	uboard = new unit.UnitBoard({
		position: {x:500, y:100},
		id: "supply",
		label: "Supply Units",
	})
	const ua = []
	for (const u of g.units) {
		if (u.type == "sup" && faction(u) == g.player && !isPlaced(u))
			ua.push(u)
	}
	uboard.add(...ua)
	ui.info.add(uboard.box)	
}
function ubReinforcemments() {
	uboard = new unit.UnitBoard({
		position: {x:500, y:100},
		id: "reinforcements",
		label: "Reinforcements",
	})
	uboard.add(...g[g.player].available)
	ui.info.add(uboard.box)
}
function ubReplacements() {
	// collect all deleted units
	const ua = []
	for (const u of g.units) {
		if (faction(u) != g.player) continue
		if (isPlaced(u)) continue
		if (u.t && u.t >= g.turn) continue
		if (u.type == "sup") continue
		if (u.sz == "[BG]" && g.turn < turnBG) continue
		ua.push(u)
	}
	uboard = new unit.UnitBoard({
		position: {x:500, y:100},
		id: "replacements",
		label: "Replacements",
	})
	uboard.add(...ua)
	ui.info.add(uboard.box)
}

// ----------------------------------------------------------------------
// Unit declaration and generators

const nations = {
	ge: {color: '#8ca095'},
	it: {color: '#26A761', stroke:'white'},
	uk: {color: '#bbae81'},
	fr: {color: '#E4463D', stroke:'white'},
	nz: {color: '#82A4BF'},
	au: {color: '#05487F', stroke:'white'},
	ind: {color: '#E49A3D'},
	jw: {color: '#3D9FE4'},
	pl: {color: '#DDDDDD', stroke:'red'},
	xx: {color: '#9BA133'},
}

const units = [
	// Allied Order Of Battle. 'ih' is initial hex, t:arrival turn
	{nat: "uk", type:"mec", sz:"ii", ll:"25G",lbl:'2', stat:"1-1-7", ih:"H2"},
	{nat: "uk", type:"inf", sz:"x", ll:"31",lbl:'7', stat:"2-2-6", ih:"H15"},
	{nat: "uk", type:"pz", sz:"x", ll:"3",lbl:'2', stat:"4-4-7", ih:"H15"},
	{nat: "uk", type:"inf", sz:"x", ll:"22GD", stat:"2-2-6", ih:"I33"},
	{nat: "au", type:"inf", sz:"x", ll:"20",lbl:'9', stat:"2-2-6", ih:"G25"},
	{nat: "uk", type:"sup", ll:"1", stat:"0-0-10", ih:"G25"},
	{nat: "au", type:"inf", sz:"x", ll:"1",lbl:'7', stat:"1-1-6", ih:"I48"},
	{nat: "au", type:"inf", sz:"x", ll:"2",lbl:'7', stat:"1-1-6", ih:"I48"},
	{nat: "ind", type:"inf", sz:"x", ll:"5",lbl:'4', stat:"1-1-6", ih:"L59"},
	{nat: "ind", type:"inf", sz:"x", ll:"7",lbl:'4', stat:"1-1-6", ih:"L59"},
	{nat: "ind", type:"inf", sz:"x", ll:"11",lbl:'4', stat:"1-1-6", ih:"L59"},
	{nat: "pl", type:"inf", sz:"x", ll:"Carpat", stat:"1-1-6", ih:"L59"},
	{nat: "uk", type:"pz", sz:"x", ll:"4",lbl:'7', stat:"4-4-7", t:5},
	{nat: "uk", type:"mec", sz:"ii", ll:"7SG",lbl:'7', stat:"1-1-7", t:5},
	{nat: "uk", type:"mec", sz:"x", ll:"7",lbl:'7', stat:"3-3-7", t:5},
	{nat: "uk", type:"min", sz:"iii", ll:"4SA",lbl:'7', stat:"1-1-6", t:5},
	{nat: "ind", type:"inf", sz:"x", ll:"23",lbl:'4', stat:"1-1-6", t:5},
	{nat: "uk", type:"inf", sz:"x", ll:"69",lbl:'50', stat:"1-1-6", t:7},
	{nat: "uk", type:"inf", sz:"x", ll:"150",lbl:'50', stat:"1-1-6", t:7},
	{nat: "uk", type:"inf", sz:"x", ll:"151",lbl:'50', stat:"1-1-6", t:7},
	{nat: "uk", type:"min", sz:"iii", ll:"6SA",lbl:'50', stat:"1-1-6", t:7},
	{nat: "xx", type:"inf", sz:"x", ll:"6",lbl:'2', stat:"1-1-6", t:7},
	{nat: "xx", type:"mrec", sz:"ii", ll:"7",lbl:'2', stat:"1-1-12", t:7},
	{nat: "xx", type:"inf", sz:"x", ll:"4",lbl:'2', stat:"1-1-6", t:7},
	{nat: "au", type:"inf", sz:"x", ll:"18",lbl:'9', stat:"2-2-6", t:7},
	{nat: "uk", type:"inf", sz:"x", ll:"23",lbl:'70', stat:"1-1-6", t:9},
	{nat: "ind", type:"inf", sz:"x", ll:"9",lbl:'5', stat:"1-1-6", t:9},
	{nat: "ind", type:"inf", sz:"x", ll:"10",lbl:'5', stat:"1-1-6", t:9},
	{nat: "ind", type:"inf", sz:"x", ll:"29",lbl:'5', stat:"1-1-6", t:9},
	{nat: "uk", type:"pz", sz:"x", ll:"2",lbl:'1', stat:"4-4-7", t:15},
	{nat: "uk", type:"pz", sz:"x", ll:"22",lbl:'1', stat:"4-4-7", t:15},
	{nat: "uk", type:"inf", sz:"x", ll:"201GD",lbl:'1', stat:"2-2-6", t:15},
	{nat: "uk", type:"pz", sz:"x", ll:"1",lbl:'1', stat:"2-2-7", t:15},
	{nat: "uk", type:"pz", sz:"x", ll:"32", stat:"2-2-7", t:15},
	{nat: "xx", type:"inf", sz:"x", ll:"1",lbl:'1', stat:"1-1-6", t:15},
	{nat: "xx", type:"inf", sz:"x", ll:"2",lbl:'1', stat:"1-1-6", t:15},
	{nat: "xx", type:"inf", sz:"x", ll:"3",lbl:'1', stat:"1-1-6", t:15},
	{nat: "xx", type:"inf", sz:"x", ll:"5",lbl:'1', stat:"1-1-6", t:15},
	{nat: "xx", type:"mrec", sz:"x", ll:"5",lbl:'1', stat:"1-1-12", t:15},
	{nat: "nz", type:"inf", sz:"x", ll:"4",lbl:'2', stat:"1-1-6", t:15},
	{nat: "nz", type:"inf", sz:"x", ll:"5",lbl:'2', stat:"1-1-6", t:15},
	{nat: "nz", type:"inf", sz:"x", ll:"6",lbl:'2', stat:"1-1-6", t:15},
	{nat: "ind", type:"inf", sz:"x", ll:"18",lbl:'8', stat:"1-1-6", t:27},
	{nat: "ind", type:"inf", sz:"x", ll:"21",lbl:'10', stat:"1-1-6", t:27},
	{nat: "ind", type:"inf", sz:"x", ll:"25",lbl:'10', stat:"1-1-6", t:27},
	{nat: "jw", type:"inf", sz:"x", ll:"Jews", stat:"1-1-6", t:27},
	{nat: "fr", type:"inf", sz:"x", ll:"1", stat:"1-1-6", t:27},
	{nat: "uk", type:"pz", sz:"x", ll:"8",lbl:'10', stat:"3-3-7", t:33},
	{nat: "uk", type:"pz", sz:"x", ll:"23",lbl:'10', stat:"3-3-7", t:33},
	{nat: "uk", type:"inf", sz:"x", ll:"61",lbl:'44', stat:"1-1-6", t:33},
	{nat: "uk", type:"inf", sz:"x", ll:"132",lbl:'44', stat:"1-1-6", t:33},
	{nat: "ind", type:"inf", sz:"x", ll:"161",lbl:'8', stat:"1-1-6", t:33},
	{nat: "au", type:"inf", sz:"x", ll:"24",lbl:'9', stat:"2-2-6", t:33},
	{nat: "uk", type:"inf", sz:"x", ll:"1",lbl:'51', stat:"1-1-6", t:37},
	{nat: "uk", type:"inf", sz:"x", ll:"2",lbl:'51', stat:"1-1-6", t:37},
	{nat: "nz", type:"inf", sz:"x", ll:"2", stat:"1-1-6", t:37},
	{nat: "uk", type:"sup", ll:"4", stat:"0-0-10"},
	{nat: "uk", type:"sup", ll:"3", stat:"0-0-10"},
	{nat: "uk", type:"sup", ll:"2", stat:"0-0-10"},
	{nat: "uk", type:"sup", ll:"3", stat:"0-0-10", fill:"#8ca095"},
	{nat: "uk", type:"sup", ll:"2", stat:"0-0-10", fill:"#8ca095"},
	{nat: "uk", type:"sup", ll:"1", stat:"0-0-10", fill:"#8ca095"},
	{nat: "uk", type:"pz", sz:"[BG]", ll:"1", stat:"4-4-10"},
	{nat: "uk", type:"pz", sz:"[BG]", ll:"2", stat:"4-4-10"},
	{nat: "uk", type:"inf", sz:"[BG]", ll:"3", stat:"3-3-7"},
	{nat: "uk", type:"inf", sz:"[BG]", ll:"4", stat:"3-3-7"},
	{nat: "uk", type:"inf", sz:"[BG]", ll:"5", stat:"3-3-7"},
	{nat: "uk", type:"inf", sz:"[BG]", ll:"6", stat:"3-3-7"},
	// Axis Order Of Battle. 'ih' is initial hex, t:arrival turn
	{nat: "ge", type:"rom", sz:"xxxxx", ll:"Rommel", stat:"0-0-12", ih:"W6"},
	{nat: "ge", type:"pz", sz:"iii", ll:"5",lbl:'21', stat:"7-7-10", ih:"W6"},
	{nat: "ge", type:"mec", sz:"iii", ll:"104",lbl:'21', stat:"3-3-10", ih:"W6"},
	{nat: "ge", type:"rec", sz:"ii", ll:"3",lbl:'21', stat:"2-2-12", ih:"W6"},
	{nat: "ge", type:"sup", ll:"1", stat:"0-0-10", ih:"W6"},
	{nat: "it", type:"pz", sz:"xx", ll:"Ariete", stat:"4-5-6", ih:"W6"},
	{nat: "it", type:"inf", sz:"xx", ll:"Trento", stat:"2-3-4", ih:"W6"},
	{nat: "it", type:"inf", sz:"xx", ll:"Brescia", stat:"2-3-4", ih:"W6"},
	{nat: "it", type:"inf", sz:"xx", ll:"Pavia", stat:"2-3-4", ih:"W6"},
	{nat: "it", type:"inf", sz:"xx", ll:"Bologna", stat:"2-2-4", ih:"W6"},
	{nat: "it", type:"inf", sz:"xx", ll:"Savena", stat:"2-2-4", ih:"W6"},
	{nat: "ge", type:"pz", sz:"iii", ll:"8",lbl:'15', stat:"7-7-10", t:3},
	{nat: "ge", type:"mec", sz:"iii", ll:"115",lbl:'15', stat:"3-3-10", t:3},
	{nat: "ge", type:"rec", sz:"ii", ll:"33",lbl:'15', stat:"2-2-12", t:3},
	{nat: "ge", type:"inf", sz:"iii", ll:"361",lbl:'90', stat:"3-3-7", t:15},
	{nat: "it", type:"mec", sz:"xx", ll:"Trieste", stat:"3-4-6", t:15},
	{nat: "it", type:"inf", sz:"xx", ll:"Fascista", stat:"2-3-4", t:15},
	{nat: "it", type:"inf", sz:"xx", ll:"Sabratha", stat:"2-2-4", t:15},
	{nat: "ge", type:"inf", sz:"iii", ll:"55",lbl:'90', stat:"2-2-7", t:21},
	{nat: "ge", type:"inf", sz:"iii", ll:"200",lbl:'90', stat:"2-2-7", t:21},
	{nat: "ge", type:"rec", sz:"ii", ll:"580",lbl:'90', stat:"2-2-12", t:21},
	{nat: "ge", type:"inf", sz:"iii", ll:"125",lbl:'164', stat:"2-2-7", t:29},
	{nat: "ge", type:"inf", sz:"iii", ll:"382",lbl:'164', stat:"2-2-7", t:29},
	{nat: "ge", type:"inf", sz:"iii", ll:"433",lbl:'164', stat:"2-2-7", t:29},
	{nat: "ge", type:"par", sz:"x", ll:"51", stat:"4-4-7", t:29},
	{nat: "it", type:"inf", sz:"xx", ll:"Pistolio", stat:"2-2-4", t:29},
	{nat: "it", type:"inf", sz:"xx", ll:"Centor", stat:"2-2-4", t:29},
	{nat: "it", type:"pz", sz:"xx", ll:"Littorio", stat:"4-5-6", t:33},
	{nat: "it", type:"par", sz:"iii", ll:"Folgoro", stat:"1-1-7", t:33},
	{nat: "ge", type:"sup", ll:"2", stat:"0-0-10"},
	{nat: "ge", type:"sup", ll:"3", stat:"0-0-10"},
	{nat: "ge", type:"sup", ll:"1", stat:"0-0-10", fill:"#bbae81"},
	{nat: "ge", type:"sup", ll:"2", stat:"0-0-10", fill:"#bbae81"},
	{nat: "ge", type:"sup", ll:"3", stat:"0-0-10", fill:"#bbae81"},
	{nat: "ge", type:"sup", ll:"4", stat:"0-0-10", fill:"#bbae81"},
]


const pathVl = `M${unit.c.rw/2},0v${unit.c.rh}`
function ugenMin(conf, u, side) {
	const p = unit.unitTypePath.inf + pathVl
	u.add(new Konva.Path({
		data: p,
		x: unit.c.rx,
		y: unit.c.ry,
		stroke: conf.stroke,
	}))
	unit.addTxt(conf, u)
	return true
}
function ugenMrec(conf, u, side) {
	const p = unit.unitTypePath.cav + pathVl
	u.add(new Konva.Path({
		data: p,
		x: unit.c.rx,
		y: unit.c.ry,
		stroke: conf.stroke,
	}))
	unit.addTxt(conf, u)
	return true
}
function ugenRom(conf, u, side) {
	const c = unit.c
	unit.config({
		tx: side * 0.54,
		tz: side * 0.28,
	})
	conf.type = "hq"
	return false
}

