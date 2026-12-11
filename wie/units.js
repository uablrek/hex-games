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
import {init as partInit} from './unit-part.js'
import {init as atInit} from './unit-at.js'
import {init as soldierInit} from './unit-soldier.js'
import {init as arrowInit} from './unit-arrow.js'
import {init as flakInit} from './unit-flak.js'
import {init as hexInit} from './unit-hex.js'
import {init as fgInit, img as planeImg} from './unit-fg.js'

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
	partInit()
	atInit()
	soldierInit()
	arrowInit()
	flakInit()
	hexInit()
	await fgInit('deepskyblue', ...mcolors)
	unit.addUnitGenerator("rr", ugenRR)
	unit.addUnitGenerator("suart", ugenSuart)
	unit.addUnitGenerator("arm", ugenArm)
	// Units may have 2 sides. First generate back sides
	for (const u of unitTypes) {
		if (!("sz" in u)) u.sz = "xx"	// Division is default size
		if (u.bs) {
			u.fs = u.stat
			u.fsz = u.sz
			u.stat = u.bs
			if (u.btype) {
				u.ftype = u.type
				u.type = u.btype
				u.sz = ''
			} else {
				if (u.type == "part")
					u.sz = "CDR"
				else
					u.sz = faction(u.nat) == "ax" ? "KG" : "BG"
			}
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
	await unit.toImages(function(u){
		return isMarker(u)
	})
	for (const u of unitTypes) u.fimg = u.img
	// The unit module uses it's stored unit array, but the one stored
	// now is the unit-class array. So...
	unit.setUnitArray(g.units)
}
function ugenRR(conf, u, side) {
	u.add(new Konva.Text({
		text: 'RR',
		fontSize: 15,
		x: side * 0.3,
		y: side * 0.23,
		fontStyle: "bold",
		fontFamily: 'sans-serif',
		fill: conf.stroke,
	}))
	return false
}
function ugenSuart(conf, u, side) {
	// SU artillery must have a smaller stat-font
	const c = unit.c
	u.add(new Konva.Path({
		data: unit.unitTypePath.res,
		x: c.rx,
		y: c.ry,
		stroke: conf.stroke,
	}))
	u.add(new Konva.Circle({
		fill: conf.stroke,
		x: c.rx + c.rw/2,
		y: c.ry+1 + c.rh/2,
		radius: c.rh/4,
	}))
	c.tz = side * 0.25
	c.ty = side * 0.66
	unit.addTxt(conf, u)
	c.tz = side * 0.38
	c.ty = side * 0.58
	return true
}
function ugenArm(conf, u, side) {
	u.add(new Konva.Text({
		text:'A',
		fontFamily: 'sans-serif',
		fontSize: 44,
		fill: conf.stroke,
		x: side*0.23,
		y: side*0.1,
	}))
	unit.addTxt(conf, u)
	return true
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
		for (const k of ["nat","type","stat","bs","fs","ll","lbl","sz","fill"])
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

function faction(nat) {
	if (["ge","ss", "it"].includes(nat)) return "ax"
	return "al"
}
export function place(u, hex) {
	// Create the hex object if it doesn't exist
	if (!map.getHex(hex)) map.createHex(hex.x, hex.y)
	unit.place(u, hex)
	//log("place", map.getHex(hex))
}
export function clearMoved() {
	for (const u of g.units) {
		unit.removeMark1(u)
		u.moved = false
	}
}
function dragend(e) {
	const hex = grid.pixelToHex(e.target.position())
	if (!map.getHex(hex)) map.createHex(hex.x, hex.y)
	unit.defaultDragend(e)
	const u = unit.fromImg(e.target)
	if (isMarker(u)) return
	u.moved = true
	unit.addMark1(u, 'red')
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
export function toggleMark2(u) {
	if (isMarker(u)) return
	// off->green->gold
	if (!("mark" in u)) u.mark = 0
	u.mark = (u.mark + 1) % 3
	if (u.mark == 0) {
		unit.removeMark2(u)
	} else {
		if (u.mark == 1)
			unit.addMark2(u, 'gold')
		else
			unit.addMark2(u, 'magenta')
	}
}

export function isMarker(u) {
	return ["arrow","flak","fg","hex"].includes(u.type)
}
const mcolors = [
	'','orange','green','blue','red',
	'yellow','magenta','lightgray','black','white',
]
export function modifyMarker(u, n) {
	if (!isMarker(u)) return
	if (u.type == "flak") {
		// alter the stat
		u.s = n
		const stat = u.img.findOne(".stat")
		stat.text(`(${n})`)
		return
	}
	if (u.type == "fg") {
		// The "fg" (plane) type uses images. We can't set 'fill', but
		// have to replace the whole image. This is awkward!
		// TODO: Find a better way to alter svg-units
		u.mcolor = n
		let color = mcolors[n]
		if (!color) {
			switch (u.nat) {
			case "ge": color = 'black'; break
			case "al": color = 'deepskyblue'; break
			case "su": color = 'white'; break
			}
		}
		const img = planeImg.get(color)
		const plane = u.img.findOne(".plane")
		plane.destroy()
		u.img.add(img.clone({
			name: "plane",
			x: unit.side * 0.16,
			y: unit.side * 0.2,
		}))
		return
	}
	// hex or arrow
	u.mcolor = n
	const citem = u.img.findOne(`.${u.type}`)
	//log("modifyMarker", u.type, n, mcolors[n], citem.fill())
	citem.fill(mcolors[n])
}
export function rotateArrow(u) {
	if (u.type != "arrow") return
	let rotation = u.rotation ? u.rotation : 0
	rotation += 60
	if (rotation >= 360) rotation = 0
	setArrowRotation(u, rotation)
}
export function setArrowRotation(u, rotation) {
	u.rotation = rotation
	const arrow = u.img.findOne(".arrow")
	if (arrow)
		arrow.rotation(u.rotation)
	else
		log("Arrow-unit: toImages or cached")
}

// ----------------------------------------------------------------------
// Data

// Unit Types
// WiE have about 1200 unit counters, so it is not feasible to define one
// units array. Instead we define unit types, and create unit objects on
// demand

const nations = {
	ge: {color:'gray',stroke:'black'},
	ss: {color:'black',stroke:'white'},
	po: {color:'#759D54',stroke:'black'},
	fr: {color:'#98C8D9',stroke:'black'},
	cw: {color:'#51A5C5', stroke:'white'},
	fi: {color:'#F49C4B', stroke:'black'},
	us: {color:'#94A951', stroke:'black'},
	ff: {color:'#A7C79A', stroke:'black'},
	su: {color:'#3C6962', stroke:'white'},
	al: {color:'#ddd', stroke:'deepskyblue'},
	fn: {color:'#CAD9CB', stroke:'#52816B'},
	uk: {color:'#94B8A6', stroke:'white'},
	hu: {color:'#936941', stroke:'#F49C4B'},
	ru: {color:'#9D9E94', stroke:'white'},
	bu: {color:'#F49C4B', stroke:'white'},
	be: {color:'#61B0CB', stroke:'black'},
	ne: {color:'#CCB048', stroke:'#573'},
	no: {color:'#DAE7CA', stroke:'#588'},
	yu: {color:'#D6C483', stroke:'black'},
}
// The 'id' field identifies the type. It is saved as 'ut' in unit objects.
// The format is "<nat><type><extra>"
const unitTypes = [
	{id:"geinf", nat:"ge", type:"inf", stat:"6-5", bs:"1-5", tot:252},
	{id:"gesec", nat:"ge", type:"inf", stat:"6-3", bs:"1-5", tot:18},
	{id:"gestat", nat:"ge", type:"inf", stat:"(5)1", bs:"1-5", tot:39},
	{id:"gecav", nat:"ge", type:"cav", stat:"2-3", tot:3},
	{id:"gepar", nat:"ge", type:"par", stat:"7-5", bs:"2-5", tot:6},
	{id:"gepar2", nat:"ge", type:"par", stat:"2-5", sz:"iii", tot:6},
	{id:"gemec", nat:"ge", type:"mec", stat:"8-8", bs:"2-8", tot:60},
	{id:"gepz", nat:"ge", type:"pz", stat:"10-8", bs:"2-8", tot:42},
	{id:"gepz3", nat:"ge", type:"pz", stat:"3-8", sz:"x", tot:12},
	{id:"ssmec", nat:"ss", type:"mec", stat:"11-8", bs:"3-8", lbl:"ss", tot:15},
	{id:"sspz", nat:"ss", type:"pz", stat:"13-8", bs:"3-8", lbl:"ss", tot:9},
	{id:"gesup", nat:"ge", type:"sup", stat:"(1)1", tot:15},
	{id:"gerr", nat:"ge", type:"rr", stat:"(1)5", sz:"RR", tot:15},
	{id:"geflak1", nat:"ge", type:"flak", stat:"(1)", sz:' ', tot:48},
	{id:"gearrow", nat:"ge", type:"arrow", sz:' ', tot:200},
	{id:"gehex", nat:"ge", type:"hex", sz:'GE', tot:200},
	{id:"gefg", nat:"ge", type:"fg", sz:' ', tot:200},
	{id:"fiinf", nat:"fi", type:"inf", stat:"2-4", tot:54},
	{id:"fiinf1", nat:"fi", type:"inf", stat:"1-4", tot:27},
	{id:"fiminf", nat:"fi", type:"inf", stat:"2-10", tot:3},
	{id:"fiminf1", nat:"fi", type:"inf", stat:"1-10", tot:3},
	{id:"fisup", nat:"fi", type:"sup", stat:"(1)1", sz:"sup", tot:6},
	{id:"fipz", nat:"fi", type:"pz", stat:"4-6", bs:"1-6", tot:3},
	{id:"fipz1", nat:"fi", type:"pz", stat:"1-6", sz:"x", tot:3},
	{id:"fimec", nat:"fi", type:"mec", stat:"3-6", tot:3},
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
	{id:"frrec", nat:"fr", type:"rec", stat:"2-8", tot:3},
	{id:"frmec", nat:"fr", type:"rec", stat:"3-6", tot:6},
	{id:"frrec1", nat:"fr", type:"rec", stat:"1-6", tot:3},
	{id:"cwinf", nat:"cw", type:"inf", stat:"8-10", bs:"2-10", tot:66},
	{id:"cwinf3", nat:"cw", type:"inf", stat:"3-10", sz:"x", tot:15},
	{id:"cwpz", nat:"cw", type:"pz", stat:"9-8", bs:"2-8", tot:15},
	{id:"cwpz3", nat:"cw", type:"pz", stat:"3-8", sz:"x", tot:18},
	{id:"cwinf1", nat:"cw", type:"inf", stat:"(1)0", sz:"x", tot:3},
	{id:"cwsup", nat:"cw", type:"sup", stat:"(1)1", sz:"sup", tot:6},
	{id:"cwpar", nat:"cw", type:"par", stat:"9-10", bs:"2-10", tot:3},
	{id:"usinf", nat:"us", type:"inf", stat:"8-10", bs:"2-10", tot:51},
	{id:"uspar", nat:"us", type:"par", stat:"9-10", bs:"2-10", tot:6},
	{id:"uspz", nat:"us", type:"pz", stat:"11-8", bs:"3-8", tot:3},
	{id:"uspz9", nat:"us", type:"pz", stat:"9-8", bs:"2-8", tot:15},
	{id:"ussup", nat:"us", type:"sup", stat:"(1)1", sz:"sup", tot:6},
	{id:"ffinf", nat:"ff", type:"inf", stat:"8-10", bs:"2-10", tot:12},
	{id:"ffpz", nat:"ff", type:"pz", stat:"9-8", bs:"2-8", tot:3},
	{id:"alpart", nat:"al", type:"part", stat:"(1)1", bs:"5(0)", total:21},
	{id:"alrr", nat:"al", type:"rr", stat:"(1)1", total:6},
	{id:"alarrow", nat:"al", type:"arrow", sz:' ', tot:200},
	{id:"alhex", nat:"al", type:"hex", sz:'AL', tot:200},
	{id:"alfg", nat:"al", type:"fg", sz:' ', tot:200},
	{id:"suinf", nat:"su", type:"inf", stat:"1-4", bs:"3(0)", btype:"frtf", tot:297},
	{id:"suinf4", nat:"su", type:"inf", stat:"4-4", bs:"1-4", sz:"xxx", tot:75},
	{id:"suinf5", nat:"su", type:"inf", stat:"5-5", bs:"1-5", sz:"xxx", tot:90},
	{id:"supar", nat:"su", type:"par", stat:"1-4", sz:"x", tot:3},
	{id:"sumec", nat:"su", type:"mec", stat:"9-6", bs:"2-6", sz:"xxx", tot:36},
	{id:"sumec3", nat:"su", type:"mec", stat:"3-6", sz:"x", tot:126},
	{id:"supz", nat:"su", type:"pz", stat:"8-6", bs:"1-6", sz:"xxx", tot:48},
	{id:"supz2", nat:"su", type:"pz", stat:"2-6", sz:"x", tot:75},
	{id:"sucav", nat:"su", type:"cav", stat:"2-3", bs:"1-3", sz:"xxx", tot:21},
	{id:"sucav1", nat:"su", type:"cav", stat:"1-3", tot:15},
	{id:"suart", nat:"su", type:"suart", stat:"10-1-10", tot:45},
	{id:"suat", nat:"su", type:"at", stat:"(1)10", sz:"x", tot:75},
	{id:"supart", nat:"su", type:"part", stat:"(1)1", bs:"(5)0", tot:36},
	{id:"susup", nat:"su", type:"sup", stat:"(1)1", sz:"sup", tot:15},
	{id:"surr", nat:"su", type:"rr", stat:"(1)1", tot:9},
	{id:"sutc", nat:"su", type:"soldier", stat:"(10)0", tot:21},
	{id:"suarm", nat:"su", type:"arm", sz:' ', tot:30},
	{id:"suarrow", nat:"su", type:"arrow", sz:' ', tot:200},
	{id:"suhex", nat:"su", type:"hex", sz:'SU', tot:200},
	{id:"sufg", nat:"su", type:"fg", sz:' ', tot:200},
	{id:"fninf", nat:"fn", type:"inf", stat:"4-5", bs:"1-5", tot:24},
	{id:"ukinf", nat:"uk", type:"inf", stat:"4-5", bs:"1-5", tot:9},
	{id:"huinf", nat:"hu", type:"inf", stat:"2-4", tot:21},
	{id:"huinf1", nat:"hu", type:"inf", stat:"1-10", sz:"x", tot:3},
	{id:"hucav", nat:"hu", type:"cav", stat:"1-3", sz:"x", tot:3},
	{id:"hupz", nat:"hu", type:"pz", stat:"1-6", sz:"x", tot:6},
	{id:"buinf", nat:"bu", type:"inf", stat:"2-4", tot:12},
	{id:"buinf1", nat:"bu", type:"inf", stat:"1-10", sz:"x", tot:3},
	{id:"bucav", nat:"bu", type:"cav", stat:"1-3", sz:"x", tot:3},
	{id:"ruinf", nat:"ru", type:"inf", stat:"2-4", tot:27},
	{id:"rucav", nat:"ru", type:"cav", stat:"1-3", sz:"x", tot:12},
	{id:"rupz", nat:"ru", type:"pz", stat:"1-6", sz:"x", tot:6},
	{id:"beinf", nat:"be", type:"inf", stat:"3-4", tot:18},
	{id:"beinf1", nat:"be", type:"inf", stat:"1-10", tot:3},
	{id:"becav", nat:"be", type:"cav", stat:"1-3", tot:3},
	{id:"neinf", nat:"ne", type:"inf", stat:"3-4", tot:9},
	{id:"neinf2", nat:"ne", type:"inf", stat:"2-4", tot:3},
	{id:"noinf", nat:"no", type:"inf", stat:"3-4", tot:6},
]

const utype = new Map()
export function initUnitTypes() {
	for (const ut of unitTypes) {
		utype.set(ut.id, ut)
		if (ut.type != "hex") ut.ll = ut.nat.toUpperCase()
		if (!ut.sz) ut.sz = "xx"
		ut.cnt = 0				// created units so far
	}
}

// ----------------------------------------------------------------------
// Unit deployment
// Don't use unit.UnitBox here since we deploy types.

export let selectedType

function typeClick(e) {
	let g = e.target.findAncestor('Group', true)
	const box = g.getParent()
	box.marker.position(g.position())
	box.marker.show()
	selectedType = g.id()
}
function mkDeployBox(filter) {
	const uts = new Set()
	for (const ut of unitTypes) if (filter(ut)) uts.add(ut)
	const cols = 10
	let rows = Math.floor(uts.size / cols)
	if (uts.size % cols) rows++
	const uside = unit.side * unit.scale
	const gap = 20
	const width =  cols * (uside + gap) + gap
	const height = rows * (uside + gap) + gap
	const box = new Konva.Group({
		draggable: true,
		x: 100,
		y: 100,
	})
	box.add(new Konva.Rect({
		fill: 'black',
		opacity: 0.5,
		cornerRadius: 20,
		width: width,
		height: height,
	}))
	// add unit images
	let x = 0, y = 0
	for (const ut of uts) {
		const img = ut.img.clone({
			x: gap + x * (uside + gap),
			y: gap + y * (uside + gap),
			offset: {x:0, y:0},
			id: ut.id,
		})
		img.on('click', typeClick)
		box.add(img)
		x++
		if (x >= cols) {
			y++
			x = 0
		}
	}
	// Add a marker
	box.marker = new Konva.Rect({
		height: uside + 8,
		width: uside + 8,
		offset: {x:4, y:4},
		stroke: 'gold',
		strokeWidth: 5,
	})
	box.marker.hide()
	box.add(box.marker)
	box.hide()
	ui.info.add(box)
	return box
}

let deploymentBox
let allTypesBox
export function toggleDeploymentBox() {
	if (!deploymentBox) {
		deploymentBox = mkDeployBox(function(ut) {
			const nats = ["ge","ss","fi","cw","us","ff","su","al"]
			if (nats.includes(ut.nat)) return true
			return false
		})
	}
	selectedType = ''
	deploymentBox.marker.hide()
	if (allTypesBox) {
		allTypesBox.hide()
		allTypesBox.marker.hide()
	}
	if (deploymentBox.visible())
		deploymentBox.hide()
	else
		deploymentBox.show()
}
export function toggleAllTypesBox() {
	if (!allTypesBox)
		allTypesBox = mkDeployBox(function(ut) { return true })
	selectedType = ''
	allTypesBox.marker.hide()
	if (deploymentBox) {
		deploymentBox.hide()
		deploymentBox.marker.hide()
	}
	if (allTypesBox.visible())
		allTypesBox.hide()
	else
		allTypesBox.show()
}
