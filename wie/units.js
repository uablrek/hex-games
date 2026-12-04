// SPDX-License-Identifier: CC-BY-4.0.
/*
  This is the units module for:
  https://github.com/uablrek/hex-games/tree/main/wie
*/

import Konva from 'konva'
import {unit, ui, map, grid} from '@uablrek/hex-games'
import {g} from './game.js'
import {init as alpInit} from './unit-alp.js'

import {wieToHex} from './map.js'
const log = console.log

export const ugroup = new Konva.Group()

export async function init() {
	unit.setDragend(dragend)
	ui.board.add(ugroup)
	unit.setUgroup(ugroup)
	alpInit()
	// Units may have 2 sides. First generate back sides
	for (const u of unitTypes) {
		if (u.bs) {
			u.fs = u.stat
			u.fsz = u.sz
			u.stat = u.bs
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
		for (const k of ["nat","type","stat","bs","ll","lbl","sz"])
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
	u.img = u.img == u.bimg ? u.fimg : u.bimg
	if (hex) unit.place(u, hex)
}

export function deploy(deployment) {
	for (const uh of deployment) {
		const i = g.units.length
		add(uh.ut)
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
}
// The 'id' field identifies the type. It is saved as 'ut' in unit objects.
// The format is "<nat><type><extra>"
const unitTypes = [
	{id:"geinf", nat:"ge", type:"inf", stat:"6-5", bs:"1-5", sz:"xx", tot:252},
	{id:"gesec", nat:"ge", type:"inf", stat:"6-3", bs:"1-5", sz:"xx", tot:18},
	{id:"gepz", nat:"ge", type:"pz", stat:"10-8", bs:"2-8", sz:"xx", tot:42},
	{id:"gepz3", nat:"ge", type:"pz", stat:"3-8", sz:"x", tot:12},
	{id:"gemec", nat:"ge", type:"mec", stat:"8-8", bs:"2-8", sz:"xx", tot:60},
	{id:"poinf", nat:"po", type:"inf", stat:"4-4", bs:"1-4", sz:"xx", tot:30},
	{id:"poinf2", nat:"po", type:"inf", stat:"2-4", sz:"xx", tot:15},
	{id:"pocav", nat:"po", type:"cav", stat:"1-3", sz:"xx", tot:12},
	{id:"popz", nat:"po", type:"pz", stat:"1-6", sz:"x", tot:3},
	{id:"poalp", nat:"po", type:"alp", stat:"3-5", sz:"xx", tot:3},	
]

const utype = new Map()
export function initUnitTypes() {
	for (const ut of unitTypes) {
		utype.set(ut.id, ut)
		ut.ll = ut.nat.toUpperCase()
		ut.cnt = 0				// created units so far
	}
}

// ----------------------------------------------------------------------
// UnitBox configs

export const ubconf = {
	ge: {
		text: "Germany",
		unitTypes: [
			{type:'inf', stat: "6-5"},
			{type:'inf', stat: "6-3"},
			{type:'pz', stat: "10-8"},
			{type:'pz', stat: "3-8"},
			{type:'mec', stat: "8-8"},
		],
		destroyable: false,
	},
	po: {
		text: "Poland",
		unitTypes: [
			{type:'inf', stat: "4-4"},
			{type:'inf', stat: "2-4"},
			{type:'pz', stat: "1-6"},
			{type:'cav', stat: "1-3"},
			{type:'alp', stat: "3-5"},
		],
		destroyable: false,
	}
}
