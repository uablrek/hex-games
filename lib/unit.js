// SPDX-License-Identifier: CC-BY-4.0.
/*
  Units for turn-based games on hex grids.

  A unit object may have these fields:
  {nat:'', type:'', stat:'', sz:'', lbl:'', ll:'', color:'', stroke:''}

  All are optional. Color will be precedence over nat+scheme.
  The .hex field is the hex where a unit is placed.

  The img's may be converted to images to prevent frequent rendering.

  Some other attributes of a unit:
  i - index in the "units" array
  img - Image (Konva.Group)
  hex - Hex of a placed unit (dynamic)
  ohex - Old hex of a moved unit (dynamic)
  s - strength (optional)
  m - movement (optional)
 */
import Konva from 'konva'
import {grid, box, map, ui} from './index.js'
const log = console.log

// Path for half circle
// Source - https://stackoverflow.com/a/18473154
// Posted by opsb, modified by community. See post 'Timeline' for change history
// Retrieved 2026-01-26, License - CC BY-SA 3.0
function polarToCartesian(centerX, centerY, radius, angleInDegrees) {
	const angleInRadians = (angleInDegrees-90) * Math.PI / 180.0
	return {
		x: centerX + (radius * Math.cos(angleInRadians)),
		y: centerY + (radius * Math.sin(angleInRadians))
	}
}
function describeArc(x, y, radius, startAngle, endAngle){
	const start = polarToCartesian(x, y, radius, endAngle)
	const end = polarToCartesian(x, y, radius, startAngle)
	const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
	const d = [
		"M", start.x, start.y,
		"A", radius, radius, 0, largeArcFlag, 0, end.x, end.y
	].join(" ")
	return d	
}

export let scale = 1
export let units = []
let nations = {}
export const side = 55
export const c = {
	// Rectangle
	rx: side * 0.2,
	ry: side * 0.18,
	rw: side * 0.55,
	rh: side * 0.35,
	// Stat
	tx: side * 0.48,
	ty: side * 0.58,
	tz: side * 0.38,
	// Lbl/ll
	lx: side * 0.78,
	ly: side * 0.4,
	lz: side * 0.18,
	llx: side * 0,
	// sz
	szx: side * 0.5,
	szy: side * 0.0,
	szz: side * 0.18,
	fontFamily: 'sans-serif',
	fontStyle: 'bold',
	cornerRadius: side*0.12,
}
let savedc
export function config(obj) {
	savedc = {}
	for (const p in obj) {
		if (p in c) {
			savedc[p] = c[p]
			c[p] = obj[p]
		}
	}
}
function restorec() {
	if (savedc) {
		for (const p in savedc) c[p] = savedc[p]
		savedc = null
	}
	
}
const unitBase = new Konva.Rect({
	height: side,
	width: side,
})

const pathSq = `M0,1h${c.rw}v${c.rh}h${-c.rw}v${-c.rh-1}`
const pathX = `M0,1l${c.rw},${c.rh}M0,${c.rh}l${c.rw},${-c.rh+2}`
const pathHq = `M0,${c.rh*0.35}h${c.rw}`
const pathPz = `M${c.rw*0.3},${c.rh*0.3}` +
	  describeArc(side*0.18, side/5, 5, 180, 360) +
	  describeArc(side*0.38, side/5, 5, 0, 180) +
	  `h${-side*0.2-1}m0,10h${side*0.2+2}`
const pathCav = `M0,${c.rh+1}L${c.rw},1`
export const pathAirRaw = describeArc(side*0.14, side/5, 3, 175, 365) +
	  describeArc(side*0.40, side/5, 3, 0, 185) +
	  `l${-side*0.26}},6m0,-6l${side*0.26},6`
const pathAir = `M${c.rw*0.3},${c.rh*0.3}` + pathAirRaw
const paraPath = `M${c.rw*0.25},${c.rh*0.93}q${c.rw*0.18},${-c.rh*0.3},${c.rw*0.25},0` +
	  `q${c.rw*0.07},${-c.rh*0.3},${c.rw*0.25},0`
export const unitTypePath = {
	res: pathSq,
	inf: pathSq + pathX,
	hq: pathSq + pathHq,
	pz: pathSq + pathPz,
	mec: pathSq + pathX + pathPz,
	cav: pathSq + pathCav,
	air: pathSq + pathAir,
	par: pathSq + pathX + paraPath,
	rec: pathSq + pathCav + pathPz,
}

// Returns a Konva.Group
function createImg(obj = {}) {
	const conf = {
		color: 'olive',
		stroke: 'black',
		type: 'res',
		stat: '',
		sz: '',
		lbl: '',
		ll:'',
	}
	for (const prop in obj) {
		if (prop in conf) conf[prop] = obj[prop]
	}
	conf.u = obj				// let unit generators get access to the unit
	if ('nat' in obj && obj.nat in nations) {
		if (!('color' in obj)) {
			conf.color = nations[obj.nat].color
			if ('stroke' in nations[obj.nat])
				conf.stroke = nations[obj.nat].stroke
		}
	}

	let u = new Konva.Group({
		offset: {x:side/2, y:side/2},
	})
	u.add(unitBase.clone({
		fill: conf.color,
		name: "base",
	}))
	// Special unit type?
	if (conf.type in unitGenerators) {
		if (unitGenerators[conf.type](conf, u, side)) {
			if (scale != 1) u.scale({x:scale,y:scale})
			restorec()
			return u			// Full custom
		}
	}
	let upath = pathSq
	if (conf.type in unitTypePath) upath = unitTypePath[conf.type]
	u.add(new Konva.Path({
		data: upath,
		x: c.rx,
		y: c.ry,
		stroke: conf.stroke,
	}))
	addTxt(conf, u)
	restorec()
	return u
}
export function addTxt(conf, u) {
	if (conf.stat) {
 		let txt = new Konva.Text({
			text: conf.stat,
			x: c.tx,
			y: c.ty,
			fontSize: c.tz,
			fontStyle: c.fontStyle,
			fontFamily: c.fontFamily,
			fill: conf.stroke,
			name: "stat",
		})
		txt.offsetX(txt.width()/2)
		u.add(txt)
	}
	if (conf.sz) {
 		let stxt = new Konva.Text({
			text: conf.sz,
			fontSize: c.szz,
			fontFamily: c.fontFamily,
			fill: conf.stroke,
		})
		stxt.offsetX(stxt.width()/2)
		stxt.position({x:c.szx,y:c.szy})
		u.add(stxt)		
	}
	if (conf.lbl) {
 		let txt = new Konva.Text({
			text: conf.lbl,
			fontSize: c.lz,
			fontFamily: c.fontFamily,
			fill: conf.stroke,
		})
		// for long labels we must push this down
		if (txt.width() < c.rw)
			txt.offsetX(txt.width()/2)
		else
			txt.offsetX(txt.width() - c.rw/2)
		txt.position({x:c.lx,y:c.ly})
		txt.rotate(-90)
		u.add(txt)
	}
	// Left label
	if (conf.ll) {
 		let txt = new Konva.Text({
			text: conf.ll,
			fontSize: c.llz ? c.llz : c.lz,
			fontFamily: c.fontFamily,
			fill: conf.stroke,
		})
		// for long labels we must push this down
		if (txt.width() < c.rw)
			txt.offsetX(txt.width()/2)
		else
			txt.offsetX(txt.width() - c.rw/2)
		txt.position({x:c.llx,y:c.ly})
		txt.rotate(-90)
		u.add(txt)
	}
	if (scale != 1) u.scale({x:scale,y:scale})
	return u
}

// ----------------------------------------------------------------------
// Additional units
const unitGenerators = {
	art: ugenArt,
}
export function addUnitGenerator(type, fn) {
	unitGenerators[type] = fn
}
function ugenArt(conf, u) {
	// Can't create a filled circle with an svg path
	u.add(new Konva.Circle({
		fill: conf.stroke,
		x: c.rx + c.rw/2,
		y: c.ry+1 + c.rh/2,
		radius: c.rh/4,
	}))
	return false				// (add text items)
}

// ----------------------------------------------------------------------
// Utils

export function setUnitArray(ua) {
	units = ua
}

// Unit images may be in a Konva.Group, i.e to allow show/hide
let ugroup
export function setUgroup(ug) {
	ugroup = ug
}

export function fromImg(img) {
	// Since u.img is a Konva.Group, the clicked item may be anything in it
	const g = img.findAncestor('Group', true)
	i = Number(g.id().substring(5))
    return units[i]
}
export function toStr(u) {
	const def = {
		nat: 'earth',
		type: 'res',
		stat: '',
		sz: '',
		lbl: '',
	}
	for (const prop in u) if (prop in def) def[prop] = u[prop]
	return `${def.nat},${def.type},${def.stat},${def.sz},${def.lbl}`
}
// This function should be called after the user has placed a unit,
// for instance from 'dragend'
export function snapToHex(e) {
	const u = fromImg(e.target)
	const hex = grid.pixelToHex(e.target.position())
	u.hex = hex
	let pos = grid.hexToPixel(hex)
	e.target.position(pos)
}
export function place(u, hex, draggable=true) {
	if (u.hex) remove(u)		// flip?
	map.addUnit(u, hex)
	u.img.position(grid.hexToPixel(hex))
	// We must remove events here since place may be called multiple
	// times, and then event will accumulate
	u.img.off('dragstart')
	u.img.off('dragend')
	u.img.draggable(draggable)
	if (draggable) {
		u.img.on('dragstart', dragstart)
		u.img.on('dragend', dragend)
	}
	if (ugroup)
		ugroup.add(u.img)
	else
		ui.board.add(u.img)
	updateShadow(hex)
}
// In a stack, all units base-shapes shall have a shadow
function updateShadow(hex) {
	if (!hex) return
	let h = map.getHex(hex)
	if (!h || !h.units) return
	if (h.units.size > 1) {
		for (const u of h.units.values()) {
			let base = u.img.findOne(".base")
			base.shadowEnabled(true)
			base.shadowColor('gray')
			base.shadowBlur(10)
			base.shadowOffset({x:4,y:4})
		}
	} else {
		for (const u of h.units) {
			let base = u.img.findOne(".base")
			base.shadowEnabled(false)
		}
	}
}
export function moveTo(u, hex, tween=true, mark=true) {
	if (!hex) return
	u.ohex = u.hex				// (may be 'undefined')
	map.removeUnit(u)
	map.addUnit(u, hex)
	updateShadow(u.ohex)
	let pos = grid.hexToPixel(hex)
	if (tween && u.ohex) {
		if (mark) addMark1(u, 'red')
		const tween = new Konva.Tween({
			node: u.img,
			x: pos.x,
			y: pos.y,
			duration: 0.5,
			easing: Konva.Easings.EaseInOut,
			onFinish: () => tween.destroy(),
		})
		tween.play()		
	} else
		u.img.position(pos)		// (snapToHex)
	updateShadow(hex)
}
export function regretMove(u) {
	if (!u || !u.ohex) return
	moveTo(u, u.ohex)
	u.ohex = null
	removeMark1(u)
}
export function remove(u) {
	if (!u || !u.hex) return
	const hex = u.hex
	map.removeUnit(u)
	u.img.remove()
	updateShadow(hex)
}
export function rotateStack(hex) {
	let h = map.getHex(hex)
	if (!h) return
	if (h.units && h.units.size > 1) {
		let bottomUnit, z = 1000000
		for (const u of h.units) {
			if (u.img.zIndex() < z) {
				z = u.img.zIndex()
				bottomUnit = u
			}
		}
		bottomUnit.img.moveToTop()
		return bottomUnit
	}
	return null
}

// Unit drag functions
// These are used in the place() function (and indirectly in UnitBox'es)
// 'dragend' when a unit is dragged on the map
// 'dragstart' when a unit is dragged on the map
let dragend = defaultDragend
export function setDragend(fn) {
	dragend = fn
}
export function defaultDragend(e) {
	const u = fromImg(e.target)
	delete u.ohex
	const ohex = u.hex
	const hex = grid.pixelToHex(e.target.position())
	moveTo(u, hex, tween=false)
	if (!u.hex) {
		// Can't move here! Probably off-map. Move the unit back
		moveTo(u, ohex, tween=false)
	}
}
let dragstart = function(e) {e.target.moveToTop()}
export function setDragstart(fn) {
	dragstart = fn
}


// Returns an array of all units with .hex defined.
// The array contains stringified units and offset coordinates.
// The array is sorted so more generic units comes last,
// e.g. "ge,inf,3-3,,Alp" comes before "ge,inf,3-3,,"
export function getDeplyment(units) {
	let ua = []
	for (const u of units) {
		if (!u.hex) continue
		ua.push({u: unit.toStr(u), hex: u.hex, i:u.i})
	}
	// TODO: check that a string-sort is enough. It probably isn't,
	//  but the developer should choose sensible units
	function cmp(a, b) {
		if (a.u == b.u) return 0
		if (a.u < b.u) return 1
		return -1
	}
	return ua.sort(cmp)
}

// ----------------------------------------------------------------------
// Marks
// It is often useful to mark units, e.g. "has moved". Two rectangular
// marks on the left side of the unit is supported. No text.

const markTemplate = new Konva.Rect({
	width: side/6,
	height: side/6,
})

export function addMark1(u, fill) {
	let mark = u.img.findOne('.mark1')
	if (mark) {
		// Convert to update
		mark.fill(fill)
		return
	}
	mark = markTemplate.clone({
		x: 0,
		y: side/10,
		fill: fill,
		name: 'mark1',
	})
	u.img.add(mark)
}
export function removeMark1(u) {
	let mark = u.img.findOne('.mark1')
	if (mark) mark.destroy()
}
export function addMark2(u, fill) {
	let mark = u.img.findOne('.mark2')
	if (mark) {
		// Convert to update
		mark.fill(fill)
		return
	}
	mark = markTemplate.clone({
		x: 0,
		y: side/3,
		fill: fill,
		name: 'mark2',
	})
	u.img.add(mark)
}
export function removeMark2(u) {
	let mark = u.img.findOne('.mark2')
	if (mark) mark.destroy()
}


// ----------------------------------------------------------------------
// UnitBoard
// Is intended to replace UnitBox, which is a cludge.
//
// The UnitBoard displays indivdual unitts, or unit types. In comments
// below "unit" means a unit *or* a unit type.
//
// The board is divided into slots where a unit image, and an optional
// text, is displayed. The position of the slot (x,y) is called board
// coordinate. When units are added, the board may change size (grow).
//
// To place units from the box, first select it, then select a hex,
// and press the place-key (usually 'p'). As opposed to the UnitBox
// this allows the user to reject a placement.

export class UnitBoard {
	#box = new Konva.Group({
		draggable: true,
	})
	#units = new Set()
	#marker
	#rect
	#txt = {}
	cols = 10					// Max slot columns
	pos = {x:0, y:0}			// board coordinate of the next added unit
	top = 10					// Top margin
	hgap = 10					// Horizontal gap between slots
	vgap = 10					// Vertical gap between slots
	side = side*scale			// Side of a unit image
	static #params =
		["position","id","cols","selectFn","destructor","hgap","vgap"]

	get box() { return this.#box }
	get units() { return this.#units }
	get txt() { return this.#txt }
	get width() { return this.#rect.width() }
	get height() { return this.#rect.height() }
	
	constructor(obj = {}) {
		for (const [k,v] of Object.entries(obj))
			if (UnitBoard.#params.includes(k)) this[k] = v

		this.minwidth = this.side + 2 * this.hgap
		this.minheight = this.side + 2 * this.vgap
		if (obj.label) {
			this.label = new Konva.Text({
				text: obj.label,
				fontFamily: "sans-serif",
				fontStyle: 'bold',
				fontSize: 18,
				fill: 'white',
				x: 10,
				y: 8,
			})
			this.top = this.label.height() + 16
			this.minheight += this.top
			this.minwidth += (this.label.width() + 10)
			this.#box.add(this.label)
		}
		this.#rect = new Konva.Rect({
			fill: 'black',
			opacity: 0.6,
			cornerRadius: 14,
			width: this.minwidth,
			height: this.minheight,
		})
		this.#box.add(this.#rect)
		this.#marker = new Konva.Rect({
			stroke: 'gold',
			strokeWidth: 2,
			height: this.side + 4,
			width: this.side + 4,
			offset: {x:this.side/2+2, y:this.side/2+2}
		})
		this.#marker.hide()
		this.#box.add(this.#marker)
		if (this.label) this.label.moveToTop()
		if (obj.position) this.#box.position(obj.position)
	}
	// returns the real position in the board-coordinate
	#bpos() {
		// The unit image has an offset of this.side/2
		const x = this.pos.x*(this.side+this.hgap) + this.side/2 + this.hgap
		const y = this.pos.y*(this.side+this.vgap) + this.side/2 + this.top
		return {x:x, y:y}
	}
	// The size is never reduced, unless hard=true
	adjustSize(pos, hard) {
		let width = (pos.x + 1) * (this.side + this.hgap) + this.hgap
		if (width < this.minwidth) width = this.minwidth
		const height = (pos.y + 1) * (this.side + this.vgap) + this.top
		if (hard) {
			this.#rect.width(width)
			this.#rect.height(height)
		} else {
			if (width > this.#rect.width()) this.#rect.width(width)
			if (height > this.#rect.height()) this.#rect.height(height)
		}
		if (this.label) this.label.moveToTop()
	}
	cr() {
		this.pos.x = 0
		this.pos.y++
	}
	add(...units) {
		for (const u of units) {
			// remove "decorations"
			removeMark1(u)
			removeMark2(u)
			const base = u.img.findOne(".base")
			base.shadowEnabled(false)
			u.img.draggable(false)
			// now, add an image clone
			u.ubImg = u.img.clone({
				position: this.#bpos(),
				id: `uboxi${u.i}`,
			})
			this.adjustSize(this.pos)
			this.#box.add(u.ubImg)
			this.#units.add(u)
			u.ubImg.off('click')
			u.ubImg.on('click', UnitBoard.#onClick.bind(this))
			this.pos.x++
			if (this.pos.x >= this.cols) this.cr()
		}
	}
	static #onClick(e) {
		e.cancelBubble = true
		const u = fromImg(e.target)
		// The selectFn let the user take control of howto handle a click
		if (this.selectFn && !this.selectFn(this,u)) return
		if (u == this.u) {
			this.u = null
			this.#marker.hide()
			return
		}
		this.u = u						// selected unit
		this.#marker.position(u.ubImg.position())
		if (!this.#marker.visible()) this.#marker.show()
	}
	text(u, key, itext='') {
		if (!this.#units.has(u)) return
		const tpos = u.ubImg.position()
		tpos.y += (this.side/2 + 5)
		tpos.x -= this.side/2
		const txt = new Konva.Text({
			text: itext,
			position: tpos,
			width: this.side,
			align: 'center',
			fill: 'white',
			fontFamily: "sans-serif",
			fontSize: 16,
		})
		this.#box.add(txt)
		this.#txt[key] = txt
	}
	
	unselect() {
		this.u = null
		this.#marker.hide()
	}
	remove() {
		if (!this.u) return null
		const u = this.u
		this.u = null
		this.#units.delete(u)
		u.ubImg.destroy()
		u.ubImg = null
		this.#marker.hide()
		return u
	}
	clear() {
		this.#marker.hide()
		this.u = null
		this.pos = {x:0, y:0}
		this.row = 0
		this.col = 0
		for (const u of this.#units) {
			u.ubImg.destroy()
			u.ubImg = null
		}
		this.units.clear()
	}
	destroy() {
		for (const u of this.#units) {
			u.ubImg.destroy()
			u.ubImg = null
		}
		for (const t of Object.values(this.#txt)) t.destroy()
		this.#marker.destroy()
		this.#box.destroy()
		this.#units = null
		if (this.destructor) this.destructor(this)
	}
}

// ----------------------------------------------------------------------
// UnitBox - DEPRECATED. Will be replaced by UnitBoard

// The UnitBox holds one row of units to deploy, a label, and an
// optional info-text. If unitTypes are provided, an unit image is
// drawn in the unit squares


let unitBoxCnt = 0
let unitBoxes = new Map()		// key is the KonvaGroup (box) id()

// Init these *after* scale is set
let unitSquareSide
let unitSquareTemplate

export class UnitBox {
	cols = 4
	text = "Units"
	box
	destroyCallback
	unitTypes = []
	userRef
	mustBeEmpty = false
	destroyable = true
	#sizeC = unitSquareSide + 6
	#offsetX = 10
	#offsetY = 50
	#units = new Set()
	#colCnt = []
	constructor(obj = {}) {
		for (const prop in obj) {
			if (obj.hasOwnProperty(prop)) {
				this[prop] = obj[prop];
			}
		}
		if (this.unitTypes.length > 0) this.cols = this.unitTypes.length
		for (let c = 0; c < this.cols; c++) this.#colCnt.push(0)
		unitBoxCnt++
		this.box = new Konva.Group({
			name: 'unitbox',
			id: `unitbox${unitBoxCnt}`,
			draggable: true,
		})
		unitBoxes.set(this.box.id(), this)
		this.box.on('dragstart', (e)=>e.target.moveToTop())
		let width = this.cols * this.#sizeC + this.#offsetX*2
		let height = side * scale + 100
		this.box.add(new Konva.Rect({
			x: 0,
			y: 0,
			width: width,
			height: height,
			fill: 'gray',
			opacity: 0.75,
			cornerRadius: 20,
		}))
		if (this.destroyable) {
			let close = box.X.clone({
				x: width - 40,
				y: 15,
			})
			box.setStrokeX(close, 'white')
			this.box.add(close)
			close.on('click', UnitBox.#destroy)
		}
		this.box.add(new Konva.Text({
			x: 25,
			y: 15,
			fontSize: 22,
			fill: 'white',
			text: this.text,
			name: "txt"
		}))
		for (let c = 0; c < this.cols; c++) this.#addUnitSquare(c)
	}
	#addUnitSquare(col) {
		this.box.add(unitSquareTemplate.clone({
			x: col * this.#sizeC + this.#offsetX,
			y: this.#offsetY,
		}))
		this.box.add(new Konva.Text({
			text: '0',
			fill: 'white',
			x: col * this.#sizeC + 3 + this.#sizeC/2,
			y: this.#offsetY + this.#sizeC,
			align: 'center',
			name: `ctxt${col}`,
			fontStyle: c.fontStyle,
			fontSize: 16,
			fontFamily: c.fontFamily,
		}))
		if (this.unitTypes.length == 0) return
		for (const [c, t] of this.unitTypes.entries()) {
			const img = createImg({
				color: 'gray',
				stroke: '#bbbbbb',
				type: t.type,
				stat: t.stat,
			})
			img.position({
				x: c * this.#sizeC + this.#sizeC/2 + this.#offsetX - 3,
				y: this.#offsetY + this.#sizeC * 0.5 -3 ,
			})
			img.opacity(0.6)
			this.box.add(img)
		}
	}
	updateUnitSquare() {
		for (let c = 0; c < this.cols; c++) {
			let name = `.ctxt${c}`
			let cnt = this.#colCnt[c]
			this.box.findOne(name).text(`${cnt}`)
		}
	}
	updateText(txt) {
		this.box.findOne('txt').text(txt)
	}
	empty() {
		return this.#units.size == 0
	}
	destroy() {
		if (this.mustBeEmpty && this.#units.size > 0) {
			alert("Please, place all units")
			return
		}
		unitBoxes.delete(this.box.id())

		// Hide the group object
		this.box.hide()
		// remove all remaining unit images from the group
		for (const u of this.#units) {
			u.img.remove()
			u.img.off('dragend')
			u.img.off('dragstart')
			delete u.col
		}
		this.#units.clear()	  // (prevent memory leak)
		// then destroy the group (and all remaining childs)
		// It is assumed that all eventHandlers are deleted too
		this.box.destroy()
		if (this.destroyCallback) this.destroyCallback(this)
	}
	// Find this object from a child, e.g. on click
	static #me(e) {
		let box = e.target.findAncestor('.unitbox')
		return unitBoxes.get(box.id())
	}
	// This is a 'click' event callback
	static #destroy(e) {
		UnitBox.#me(e).destroy()
	}
	// dragstart for units in the box
	static #dragstart(e) {
		UnitBox.#me(e).place(e)
	}
	// dragend for units in the box
	static #dragend(e) {
		let u = fromImg(e.target)
		let hex = grid.pixelToHex(e.target.position())
		place(u, hex)
	}
	place(e) {
		// e.target is a unit.img
		e.target.moveTo(this.box.getParent())
		e.target.moveToTop()
		let u = fromImg(e.target)
		this.#colCnt[u.col]--
		this.updateUnitSquare()
		delete u.col
		this.#units.delete(u)
	}
	addUnit(u, col) {
		if (this.#units.has(u)) return // already added
		if (typeof(col) == 'undefined') {
			col = this.#findCol(u)
			if (col < 0) {
				alert("BUG: adding unknown unit to UnitBox")
				return
			}
		}
		this.#units.add(u)
		u.col = col
		this.#colCnt[col]++
		this.updateUnitSquare()
		u.img.draggable(true)
		u.img.on('dragstart', UnitBox.#dragstart)
		u.img.on('dragend', UnitBox.#dragend)
		// The unit images have it's origin in the center, while the
		// unitSquares have top-left. Complensate.
		let x = col * this.#sizeC + this.#offsetX + (side*scale/2) + 3
		let y = this.#offsetY + (side*scale/2) + 3
		u.img.x(x)
		u.img.y(y)
		this.box.add(u.img)
	}
	#findCol(u) {
		for (const [i, t] of this.unitTypes.entries()) {
			if (u.type == t.type) {
				if (u.type == 'gen' || u.type == 'ab')
					return i
				if (u.stat == t.stat) return i
			}
		}
		return -1
	}
}

// Convert unit shapes to images
export async function toImages(filterOut) {
	if (!filterOut) filterOut = ()=>false
	function cImage(img) {
		const u = this
		u.img.destroy()			// free memory
		u.img = new Konva.Group({
			offset: {x:side/2*scale, y:side/2*scale},
			id: `iunit${u.i}`,
		})
		u.img.add(new Konva.Image({
			image: img,
			name: "base",
		}))
	}
	// there may be hundreds of units, so make this parallel
	const p = []
	for (const u of units) {
		if (filterOut(u)) continue
		p.push(u.img.toImage({
			callback: cImage.bind(u),
		}))
	}
	return Promise.all(p)
}

// ----------------------------------------------------------------------

export function init(_units, _nations={}, _scale=1.0) {
	scale = _scale
	units = _units
	nations = _nations
	unitBase.cornerRadius(c.cornerRadius)
	for (const [i, u] of units.entries()) {
		u.i = i
		u.img = createImg(u)
		u.img.id(`hunit${i}`)
		// The user may cache unit images, but then additional items,
		// such as marks and shadows, will not work without a re-cache
		//u.img.cache()  // No-no-no
	}
	// For UnitBox:
	unitSquareSide = side * scale + 6
	unitSquareTemplate = new Konva.Rect({
		width: unitSquareSide,
		height: unitSquareSide,
		stroke: '#bbbbbb'
	})
}
