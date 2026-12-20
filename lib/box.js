// SPDX-License-Identifier: CC-BY-4.0.
/*
  This shows an informational text-box for:
  https://github.com/uablrek/hex-games/
*/

import Konva from 'konva'

// A traditional "close" button
export const X = new Konva.Group({scale: {x:0.3,y:0.3}})
X.add(new Konva.Rect({
	x: 2,
	y: 2,
	width: 76,
	height: 76,
	strokeWidth: 4,
}))
X.add(new Konva.Path({
	data: "M 15 15 L 65 65 M 15 65 L 65 15",
	strokeWidth:10,
}))
export function setStrokeX(x, stroke) {
	for (const c of x.getChildren()) c.stroke(stroke)
}

let callback
export function destroyCallback(fn) {
	callback = fn
}

function moveToTop(e) {
	e.target.moveToTop()
}
function destroyParent(e) {
	// "e" is some node in a Konva.Group that represents a button. A
	// close button "X", in case of an infobox, or a labelled button
	// for a choicebox.
	let button = e.target.findAncestor('Group')
	let me = e.target.findAncestor('.infobox')
	if (me.callback) {
		if (me.keys) ui.removeKeys(me.keys)
		me.callback(button.name())
		
	} else if (callback) {
		// Return "true" prevents destroy. Return "false", or nothing
		// (undefined) destroys the box
		if (callback(me, button)) return
	}
	me.destroy()
}

// Return a text info-box (Konva.Group)
export function info(obj = {}) {
	let conf = {
		x: 400,
		y: 300,
		text: "",
		label: "Info",
		fontSize: 18,
		fontFamily: "sans-serif",
		fill: 'black',
		stroke: 'gold',
		lineHeight: 1.2,
		align: 'left',
		textColour: 'white',
		destroyable: true,
	}
	for (const prop in obj) conf[prop] = obj[prop]
	let textObj = new Konva.Text({
		x: 25,
		y: 45,
		fontSize: conf.fontSize,
		fontFamily: conf.fontFamily,
		lineHeight: conf.lineHeight,
		fill: conf.textColour,
		text: conf.text,
		align: conf.align,
		name: "text",
	})
	// Reserve a margin in the Box rectangle
	if (obj.width) textObj.width(obj.width - 50)
	const width = obj.width ? obj.width : textObj.width() + 50
	const height = obj.height ? obj.height : textObj.height() + 60
	let box = new Konva.Group({
		draggable: true,
		x: conf.x,
		y: conf.y,
		name: 'infobox',
	})
	if (conf.callback) box.callback = conf.callback
	box.on('dragstart', moveToTop)
	box.add(new Konva.Rect({
		x: 0,
		y: 0,
		width: width,
		height: height,
		fill: conf.fill,
		stroke: conf.stroke,
		strokeWidth: 4,
		cornerRadius: 20,
		name: "rect",
	}))
	if (conf.destroyable) {
		const close = X.clone({
			x: width - 40,
			y: 15,
			name: "X",
		})
		setStrokeX(close, conf.stroke)
		box.add(close)
		close.on('click', destroyParent)
	}
	box.add(new Konva.Text({
		x: 25,
		y: 15,
		fontSize: 20,
		fontFamily: "sans-serif",
		fill: conf.stroke,
		text: conf.label,
		name: "label"
	}))
	box.add(textObj)
	return box
}

export function update(box, txt, label) {
	let obj = box.findOne('.text')
	if (obj) obj.text(txt)
	if (label) {
		obj = box.findOne('.label')
		if (obj) obj.text(label)
	}
}

export function choice(obj = {}) {
	obj.destroyable = false
	const infobox = info(obj)
	const conf = {
		fill: 'white',
		choices: ['OK'],
		text: "Hello, world"
	}
	for (const prop in obj) conf[prop] = obj[prop]
	const buttons = choiceButtons(conf.choices, conf.fill)
	const bheight = buttons[0].findOne('.rect').height()
	const bwidth = buttons[0].findOne('.rect').width()
	// Enlarge the infobox to hold the row of buttons
	const r = infobox.findOne('.rect')
	const iheight = r.height()
	r.height(iheight + bheight + 16)
	const rowwidth = (bwidth+10)*buttons.length - 10
	if (r.width() < rowwidth) r.width(rowwidth)
	let x = (r.width() - rowwidth) / 2 + 4
	const y = iheight + 4
	for (const b of buttons) {
		b.x(x)
		b.y(y)
		infobox.add(b)
		x += (bwidth + 10)
	}
	return infobox
}
function choiceButtons(labels, fill) {
	if (labels.length == 0) return []
	const klabels = []			// Labels as Konva.Text objects
	for (const l of labels) {
		klabels.push(new Konva.Text({
			text: l,
			fontFamily: 'sans-serif',
			fontSize: 20,
			align: 'center',
			verticalAlign: 'middle',
			fill: fill,
		}))
	}
	const buttons = []
	let height = klabels[0].height() + 8
	let width = 0
	// Find the largest text-width
	for (const kl of klabels)
		if (kl.width() > width) width = kl.width()
	width += 16
	for (const kl of klabels) {
		const b = new Konva.Group({
			name: kl.text(),
		})
		b.add(new Konva.Rect({
			x:0,
			y:0,
			height: height,
			width: width,
			name: 'rect',
			stroke: fill,
			cornerRadius: 6,
		}))
		kl.height(height)
		kl.width(width)
		b.add(kl)
		b.on('click', destroyParent)
		buttons.push(b)
	}
	return buttons
}

import * as ui from './ui.js'
export async function choiceBox(obj, layer, _center) {
	const cbox = choice(obj)
	if (_center) cbox.position(ui.center(cbox, obj.mid))
	layer.add(cbox)
	cbox.callback = function(value) { cbox.resolve(value) }
	if (obj.keys) {
		cbox.choices = obj.choices
		for (const [i,k] of obj.keys.entries()) {
			if (!k) continue
			const cb = function() {
				cbox.callback(cbox.choices[i])
				cbox.destroy()
			}
			ui.setKeys([{key:k, fn: cb}]) // setKeys() is correct here!
		}
	}
	return new Promise(function(resolve) {cbox.resolve = resolve})
}
