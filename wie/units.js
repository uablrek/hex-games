// SPDX-License-Identifier: CC-BY-4.0.
/*
  This is the units module for:
  https://github.com/uablrek/hex-games/tree/main/wie
*/

import Konva from 'konva'
import {unit, ui, map, grid} from '@uablrek/hex-games'
import {g} from './game.js'
import {init as alpInit} from './unit-alp.js'
import {init as frtfInit} from './unit-frtf.js'
import {init as supInit} from './unit-sup.js'

import {wieToHex} from './map.js'
const log = console.log

export const ugroup = new Konva.Group()

export async function init() {
	unit.setDragend(dragend)
	ui.board.add(ugroup)
	unit.setUgroup(ugroup)
	alpInit()
	frtfInit()
	supInit()
	// Units may have 2 sides. First generate back sides
	for (const u of unitTypes) {
		if (!u.sz) u.sz = "xx"	// Division is default size
		if (u.bs) {
			u.fs = u.stat
			u.fsz = u.sz
			u.stat = u.bs
			if (u.btype) {
				u.ftype = u.type
				u.type = u.btype
				u.sz = ''
			} else
				u.sz = faction(u.nat) == "ax" ? "KG" : "BG"
		}
	}
	initUnitTypes()
	await unit.init(unitTypes, nations, 0.8)
	await unit.toImages()
	// Ok, back sides generated. Restore stat's and save the back-image
	for (const u of unitTypes) {
		if (u.bs) {
			u.stat = u.fs
			u.sz = u.fsz
			u.bimg = u.img
			if (u.btype) u.type = u.ftype
		}
	}
	// Now, generate front sides, and save the front-image
	await unit.init(unitTypes, nations, 0.8)
	await unit.toImages()
	for (const u of unitTypes) u.fimg = u.img
	// The unit module uses it's stored unit array, but the one stored
	// now is the unit-class array. So...
	unit.setUnitArray(g.units)
}

// Add units of the specified class to the unit array
// Returns: number of units NOT created. I.e. 0 if ok
export function add(typeId, n = 1) {
	const ut = utype.get(typeId)
	if (!ut) {
		log("unknown unit type", typeId)
		return n
	}
	while (n > 0) {
		if (ut.cnt >= ut.tot) break	// max allowed units reached
		ut.cnt++
		const u = {ut:ut, num:ut.cnt}
		for (const k of ["nat","type","stat","bs","fs","ll","lbl","sz"])
			if (k in ut) u[k] = ut[k]
		u.i = g.units.length
		u.img = ut.img.clone()
		u.img.on('click', ui.unitClick)
		u.img.id(`funit${u.i}`)	// fromImg doesn't care about the first 5 chars
		if (ut.bs) {
			// we have a back side
			u.bimg = ut.bimg.clone()
			u.bimg.id(`bunit${u.i}`)
			u.bimg.on('click', ui.unitClick)
			u.fimg = u.img
		}
		g.units.push(u)
		n--
	}
	return n
}

export function faction(nat) {
	if (["ge","ss", "it"].includes(nat)) return "ax"
	return "al"
}
export function place(u, hex) {
	// Create the hex object if it doesn't exist
	if (!map.getHex(hex)) map.createHex(hex.x, hex.y)
	unit.place(u, hex)
	//log("place", map.getHex(hex))
}
let markMove = true
export function toggleMarkMoved() {
	markMove = !markMove
	if (!markMove) {
		for (const u of g.units) {
			unit.removeMark1(u)
			u.moved = false
		}
	}
}
export function clearMoved() {
	for (const u of g.units) unit.removeMark1(u)
}
function dragend(e) {
	const hex = grid.pixelToHex(e.target.position())
	if (!map.getHex(hex)) map.createHex(hex.x, hex.y)
	unit.defaultDragend(e)
	if (markMove) {
		const u = unit.fromImg(e.target)
		u.moved = true
		unit.addMark1(u, '#ffa000')
	}
}


// ----------------------------------------------------------------------
// Utils

export function flip(u) {
	if (!u.bs) return
	const hex = u.hex
	if (hex) unit.remove(u)
	unit.removeMark1(u)
	unit.removeMark2(u)
	u.img = (u.img == u.bimg) ? u.fimg : u.bimg
	u.stat = (u.stat == u.fs) ? u.bs : u.fs
	if (hex) unit.place(u, hex)
}

export function deploy(deployment) {
	for (const uh of deployment) {
		const i = g.units.length
		if (add(uh.ut) != 0) {
			log("Could not create unit:", uh.ut)
			continue
		}
		const u = g.units[i]
		if (uh.flip) flip(u)
		place(u, wieToHex(uh.hex))
	}
}

export function toggleMark1(u, fill='red') {
	if (u.img.findOne('.mark1'))
		unit.removeMark1(u)
	else
		unit.addMark1(u, fill)
}
export function toggleMark2(u, fill='gold') {
	if (u.img.findOne('.mark2'))
		unit.removeMark2(u)
	else
		unit.addMark2(u, fill)
}

// ----------------------------------------------------------------------
// Data

// Unit Types
// WiE have about 1200 unit counters, so it is not feasible to define one
// units array. Instead we define unit classes and create unit items on
// demand

const nations = {
	ge: {color:'gray',stroke:'black'},
	po: {color:'#759D54',stroke:'black'},
	fr: {color:'#98C8D9',stroke:'black'},
	cw: {color:'#51A5C5', stroke:'white'},
	fi: {color:'#F49C4B', stroke:'black'},
}
// The 'id' field identifies the type. It is saved as 'ut' in unit objects.
// The format is "<nat><type><extra>"
const unitTypes = [
	{id:"geinf", nat:"ge", type:"inf", stat:"6-5", bs:"1-5", tot:252},
	{id:"gesec", nat:"ge", type:"inf", stat:"6-3", bs:"1-5", tot:18},
	{id:"gepz", nat:"ge", type:"pz", stat:"10-8", bs:"2-8", tot:42},
	{id:"gepz3", nat:"ge", type:"pz", stat:"3-8", sz:"x", tot:12},
	{id:"gemec", nat:"ge", type:"mec", stat:"8-8", bs:"2-8", tot:60},
	{id:"poinf", nat:"po", type:"inf", stat:"4-4", bs:"1-4", tot:30},
	{id:"poinf2", nat:"po", type:"inf", stat:"2-4", tot:15},
	{id:"pocav", nat:"po", type:"cav", stat:"1-3", tot:12},
	{id:"popz", nat:"po", type:"pz", stat:"1-6", sz:"x", tot:3},
	{id:"poalp", nat:"po", type:"alp", stat:"3-5", tot:3},
	{id:"frinf", nat:"fr", type:"inf", stat:"3-4", bs:"(6)0", btype:"frtf", tot:87},
	{id:"frminf", nat:"fr", type:"inf", stat:"3-10", tot:9},
	{id:"fralp", nat:"fr", type:"alp", stat:"2-4", tot:6},
	{id:"frcav", nat:"fr", type:"cav", stat:"1-3", tot:6},
	{id:"frmcav", nat:"fr", type:"rec", stat:"2-4", tot:3},
	{id:"frmcav1", nat:"fr", type:"rec", stat:"1-4", tot:3},
	{id:"frmec", nat:"fr", type:"mec", stat:"3-6", tot:6},
	{id:"frpz", nat:"fr", type:"pz", stat:"6-6", bs:"1-6", tot:6},
	{id:"frinf1", nat:"fr", type:"inf", stat:"1-4", tot:9},
	{id:"cwinf", nat:"cw", type:"inf", stat:"8-10", bs:"2-10", tot:66},
	{id:"cwpz", nat:"cw", type:"pz", stat:"9-8", bs:"2-8", tot:15},
	{id:"cwpz3", nat:"cw", type:"pz", stat:"3-8", sz:"x", tot:18},
	{id:"cwinf1", nat:"cw", type:"inf", stat:"(1)0", sz:"x", tot:3},
	{id:"fiinf", nat:"fi", type:"inf", stat:"2-4", tot:54},
	{id:"fiinf1", nat:"fi", type:"inf", stat:"1-4", tot:27},
	{id:"fiminf", nat:"fi", type:"inf", stat:"2-10", tot:3},
	{id:"fiminf1", nat:"fi", type:"inf", stat:"1-10", tot:3},
	{id:"fisup", nat:"fi", type:"sup", stat:"(1)1", sz:"sup", tot:6},
	{id:"fipz", nat:"fi", type:"pz", stat:"4-6", bs:"1-6", tot:3},
	{id:"fipz1", nat:"fi", type:"pz", stat:"1-6", sz:"x", tot:3},
	{id:"fimec", nat:"fi", type:"mec", stat:"3-6", tot:3},
]

const utype = new Map()
export function initUnitTypes() {
	for (const ut of unitTypes) {
		utype.set(ut.id, ut)
		ut.ll = ut.nat.toUpperCase()
		if (!ut.sz) ut.sz = "xx"
		ut.cnt = 0				// created units so far
	}
}
