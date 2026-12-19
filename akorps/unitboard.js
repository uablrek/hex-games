// SPDX-License-Identifier: CC-BY-4.0.
/*
  UnitBoard for for:
  https://github.com/uablrek/hex-games/

  An alternative to the unit.UnitBox (which I am not happy with).
*/

import Konva from 'konva'
import {unit} from '@uablrek/hex-games'
const log = console.log

export function create(obj = {}) {
	const b = {
		box: new Konva.Group({
			draggable: true,
		}),
		cols: 10,
		col: 0,
		pos: {x:0, y:0},
		row: 0,
		top: 0,
		hgap: unit.side * 0.14,
		vgap: unit.side * 0.14,
		side: unit.side,
		units: new Set(),
		// methods without class :-)
		add: function(...ua) { add(this, ...ua) },
		cr: function() { cr(this) },
		clear: function() { clear(this) },
		unselect: function() { unselect(this) },
		remove: function() { return remove(this) },
	}
	for (const [k,v] of Object.entries(obj)) {
		if (["position","name","label","cols","selectFn"].includes(k))
			b[k] = v
	}
	let width = b.side + b.hgap * 2
	let height = width
	if (obj.label) {
		b.label = new Konva.Text({
			text: obj.label,
			fontFamily: "sans-serif",
			fontStyle: 'bold',
			fontSize: 18,
			fill: 'white',
			x: 10,
			y: 8,
		})
		b.top = b.label.height() + 6
		height += b.top
		b.minwidth = b.label.width() + 40
		if (width < b.minwidth) width = b.minwidth
		b.box.add(b.label)
	}
	b.rect = new Konva.Rect({
		fill: 'black',
		opacity: 0.6,
		cornerRadius: 14,
		width: width,
		height: height,
	})
	b.box.add(b.rect)
	b.marker = new Konva.Rect({
		stroke: 'gold',
		strokeWidth: 2,
		height: b.side + 4,
		width: b.side + 4,
		offset: {x:b.side/2+2, y:b.side/2+2}
	})
	b.marker.hide()
	b.box.add(b.marker)
	if (b.label) b.label.moveToTop()
	if (obj.position) b.box.position(obj.position)
	return b
}
function onClick(e) {
	const b = this
	e.cancelBubble = true
	const u = unit.fromImg(e.target)
	// The selectFn let the user take control of howto handle a click
	if (b.selectFn && !b.selectFn(b,u)) return
	if (u == b.u) {
		b.u = null
		b.marker.hide()
		return
	}
	b.u = u						// selected unit
	b.marker.position(u.ubImg.position())
	if (!b.marker.visible()) b.marker.show()
}
// returns the position in the board for a coordinate
function bpos(b) {
	// The unit image has an offset of b.side/2
	const x = b.pos.x*(b.side+b.hgap) + b.hgap + b.side/2
	const y = b.pos.y*(b.side+b.vgap) + b.vgap + b.side/2 + b.top
	return {x:x, y:y}
}
// export this to let the user set a size easily
export function adjustSize(b, pos, hard) {
	let width = (pos.x + 1) * (b.side + b.hgap) + b.hgap
	if (width < b.minwidth) width = b.minwidth
	const height = (pos.y + 1) * (b.side + b.hgap) + b.hgap + b.top
	if (hard) {
		b.rect.width(width)
		b.rect.height(height)
	} else {
		if (width > b.rect.width()) b.rect.width(width)
		if (height > b.rect.height()) b.rect.height(height)
	}
	if (b.label) b.label.moveToTop()
}
export function cr(b) {
	b.col = 0
	b.row++
	b.pos.x = 0
	b.pos.y++
}
export function add(b, ...units) {
	for (const u of units) {
		// remove "decorations"
		unit.removeMark1(u)
		unit.removeMark2(u)
		const base = u.img.findOne(".base")
		base.shadowEnabled(false)
		u.img.draggable(false)
		// now, add an image clone
		u.ubImg = u.img.clone({
			position: bpos(b),
			id: `uboxi${u.i}`,
		})
		adjustSize(b, b.pos)
		b.box.add(u.ubImg)
		b.units.add(u)
		u.ubImg.off('click')
		u.ubImg.on('click', onClick.bind(b))
		b.pos.x++
		if (b.pos.x >= b.cols) cr(b)
	}
}
export function unselect(b) {
	b.u = null
	b.marker.hide()
}
export function remove(b) {
	if (!b.u) return null
	const u = b.u
	b.u = null
	b.units.delete(u)
	u.ubImg.destroy()
	u.ubImg = null
	b.marker.hide()
	return u
}
export function clear(b) {
	b.marker.hide()
	b.u = null
	b.pos = {x:0, y:0}
	b.row = 0
	b.col = 0
	for (const u of b.units) {
		u.ubImg.destroy()
		u.ubImg = null
	}
	b.units.clear()
}
