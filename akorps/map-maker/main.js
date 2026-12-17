// SPDX-License-Identifier: CC-BY-4.0.
/*
  This is the main module for:
  https://github.com/uablrek/hex-games/tree/main/map-maker
 */

import Konva from 'konva'
import {ui, grid, box, lsave} from '@uablrek/hex-games'
import mapData from './akorps-map.png'
import mapProperties from './map-data.json'

let board

const keyFn = [
	{key: 'j', fn: function (e) {
		lsave.saveJSON(mapProperties, 'map-data.json')
	}},
	{key: '?', fn: createHelpBox},
	{key: '.', fn:setEdge},
	{key: ' ', fn:setEdge},
	{key: 'r', fn:setEdge},
	{key: 'x', fn:setEdge},

	{key: 'd', fn:setFunc},
	{key: 'D', fn:setFunc},
	{key: 'h', fn:setFunc},
	{key: 'H', fn:setFunc},
	{key: 'm', fn:setFunc},
	{key: 'M', fn:setFunc},
	{key: 't', fn:setFunc},
	{key: 'T', fn:setFunc},
	{key: 'f', fn:setFunc},
	{key: 'F', fn:setFunc},
	{key: 'a', fn:setFunc},
	{key: 'A', fn:setFunc},
	{key: 'k', fn:setFunc},
	{key: 'K', fn:setFunc},
	{key: 'e', fn:setFunc},
	{key: 'E', fn:setFunc},
	{key: '-', fn:setFunc},
	{key: 'p', fn:function (e) {if (propMarkFn) propMarkFn()}},
	{key: 'h', fn:toggleGrid}
]
function setFunc(e) {
	discardEdge()
	func = e.key
	updateFunc()
	updateHexInfo()
}
ui.setKeys(keyFn)

// {hex: {x:0,y:0}, edges:"...uu." prop:"f"},
// Properties:
//   d - Desert
//   e - En...
//   t - Town
//   f - Fort
// Edges:
//   r - road
//   x - forbidden

const marker = new Konva.Circle({
	radius: 10,
    fill: "red",
    stroke: 'black',
    stroke_width: 1
})

let func = '-'
let funcText = "Examine hexes"
let funcFn
let propMarkFn
let propMarkers
// ----------------------------------------------------------------------
// Functions

function setProp(hex) {
	let h = getHex(hex)			// (will be created if needed)
	if (!h.prop) {
		h.prop = func
		return
	}
	if (h.prop.includes(func)) return
	h.prop += func
}
function clearProp(hex) {
	let h = getHex(hex, false)	// don't create
	if (!h) return
	if (!h.prop) return
	let p = func.toLowerCase()
	if (!h.prop.includes(p)) return
	h.prop = h.prop.replace(p, '')
}

function markProp() {
	let p = func.toLowerCase()
	if (propMarkers) propMarkers.destroy()
	if (marker.getParent()) marker.remove()
	propMarkers = new Konva.Group()
	const txt = new Konva.Text({
		fontStyle: 'bold',
		fontSize: 20,
		fill: 'red',
		text: p,
	})
	const offset = 9
	for (const h of mapProperties) {
		if (!h.prop) continue
		if (!h.prop.includes(p)) continue
		const pos = grid.hexToPixel(h.hex)
		propMarkers.add(txt.clone({
			x: pos.x - offset,
			y: pos.y - offset,
		}))
	}	
	board.add(propMarkers)
}
function moveMarker(h) {
	let pos = grid.hexToPixel(h)
	marker.position(pos)
	if (!marker.getParent()) {
		board.add(marker)
	}
}
function hexEqual(h1, h2) {
	if (h1.x != h2.x) return false
	if (h1.y != h2.y) return false
	return true
}
// Get a defined hex object, or create a new one
function getHex(hex, create=true) {
	for (const h of mapProperties) {
		if (hexEqual(hex, h.hex)) return h
	}
	if (!create) return undefined
	let h = {hex:hex}
	mapProperties.push(h)
	return h
}

const helpTxt =
	  '? - This help\n' +
	  'j - Save map data\n' +
	  'p - Show properties or edges\n' +
	  '- - Examine hexes\n' +
	  'd,D - Desert set/delete\n' +
	  't,T - Town set/delete\n' +
	  'f,F - Fortified town set/delete\n' +
	  'm,M - Escarpment set/delete\n' +
	  'a,A - Allied base set/delete\n' +
	  'k,K - Axis base set/delete\n' +
	  'x,X - Forbidden set/delete\n' +
	  'h,H - Harbour set/delete\n' +
	  'e,E - Edge set/delete\n' +
	  'r,x,.,sp - Edge definition\n' +
	  ''

function updateFunc() {
	switch (func) {
	case 'x':
		funcText = "Set Forbidden"
		funcFn = setProp
		propMarkFn = markProp
		break
	case 'X':
		funcText = "Clear Forbidden"
		propMarkFn = markProp
		funcFn = clearProp
		break
	case 'd':
		funcText = "Set Desert"
		funcFn = setProp
		propMarkFn = markProp
		break
	case 'D':
		funcText = "Clear Desert"
		propMarkFn = markProp
		funcFn = clearProp
		break
	case 'm':
		funcText = "Set Escarpment"
		propMarkFn = markProp
		funcFn = setProp
		break
	case 'M':
		funcText = "Clear Escarpment"
		propMarkFn = markProp
		funcFn = clearProp
		break
	case 't':
		funcText = "Set Town"
		propMarkFn = markProp
		funcFn = setProp
		break
	case 'T':
		funcText = "Clear Town"
		propMarkFn = markProp
		funcFn = clearProp
		break
	case 'a':
		funcText = "Set Allied base"
		propMarkFn = markProp
		funcFn = setProp
		break
	case 'A':
		funcText = "Clear Allied base"
		propMarkFn = markProp
		funcFn = clearProp
		break
	case 'k':
		funcText = "Set Axis base"
		propMarkFn = markProp
		funcFn = setProp
		break
	case 'K':
		funcText = "Clear Axis base"
		propMarkFn = markProp
		funcFn = clearProp
		break
	case 'f':
		funcText = "Set Fort"
		propMarkFn = markProp
		funcFn = setProp
		break
	case 'F':
		funcText = "Clear Fort"
		propMarkFn = markProp
		funcFn = clearProp
		break
	case 'h':
		funcText = "Set Harbour"
		propMarkFn = markProp
		funcFn = setProp
		break
	case 'H':
		funcText = "Clear Harbour"
		propMarkFn = markProp
		funcFn = clearProp
		break
	case 'e':
		funcText = "Set Edges"
		funcFn = selectEdgeHex
		propMarkFn = markEdge
		break
	case 'E':
		funcText = "Clear Edges"
		funcFn = clearEdge
		propMarkFn = markEdge
		break
	default:
		func = '-'
		funcText = "Examine hexes"
		funcFn = undefined
		propMarkFn = undefined
	}
}

function boardOnClick(e) {
	if (propMarkers) {
		propMarkers.destroy()
		propMarkers = undefined
	}
	let pos = board.getRelativePointerPosition()
	let hex = grid.pixelToHex(pos)
	let h = getHex(hex, false)	// don't create just yet
	if (funcFn) {
		funcFn(hex)
		h = getHex(hex, false)	// It may have been defined by funcFn(hex)
	}
	updateHexInfo(h, hex)
	if (funcFn == selectEdgeHex)
		marker.remove()			// we have an arrow
	else
		moveMarker(hex)
}

// ----------------------------------------------------------------------
// Boxes

function boxDestroy(box) {
	if (box == theHelpBox) {
		theHelpBox = null
		return
	}
}
box.destroyCallback(boxDestroy)

let theHelpBox
function createHelpBox() {
	if (theHelpBox) return
	theHelpBox = box.info({
		x: 400,
		y: 200,
		label: "Help",
		text: helpTxt,
	})
	board.add(theHelpBox)
}

let hexInfoBox
function createHexInfoBox() {
	hexInfoBox = box.info({
		fontFamily: 'monospace',
		lineHeight: 1.6,
		width: 650,
		height: 120,
		x: 800,
		y: 20,
		label: "Hex Information",
		destroyable: false,
	})
	ui.info.add(hexInfoBox)
}

function updateHexInfo(h, hex) {
	let txt = `Function: ${funcText}\n`
	if (h) {
		let ak = hexToAk(h.hex)
		let h2 = akToHex(ak)
		txt += `Hex: ${h.hex.x},${h.hex.y} (${ak},${h2.x},${h2.y})`
		if (h.prop) txt += `, prop: "${h.prop}"`
		if (h.edges) txt += `, edges: "${h.edges}"`
	} else {
		if (hex) txt += `Hex: ${hex.x},${hex.y}, undefined`
	}
	box.update(hexInfoBox, txt)
}

// ----------------------------------------------------------------------
// Edges

var edgeHex = null
var edgeNo = 0
const edgeArrowTemplate = new Konva.Path({
	fill: 'green',
	stroke: 'black',
	strokeWidth: 3,
	data: "m 10 0 l 5 0 l -15 -20 l -15 20 l 5 0 l 0 20 l 20 0 l z",
})
let edgeArrow = null
function discardEdge() {
	if (!edgeHex) return
	delete edgeHex.edges
	if (edgeArrow) edgeArrow.destroy()
	edgeArrow = null
	edgeHex = null
	edgeNo = 0
}
function markEdge() {
	if (propMarkers) propMarkers.destroy()
	if (marker.getParent()) marker.remove()
	propMarkers = new Konva.Group()
	const txt = new Konva.Text({
		fontStyle: 'bold',
		fontSize: 20,
		fill: 'red',
		text: 'E',
	})
	const offset = 9
	for (const h of mapProperties) {
		if (!h.edges) continue
		const pos = grid.hexToPixel(h.hex)
		propMarkers.add(txt.clone({
			x: pos.x - offset,
			y: pos.y - offset,
		}))
	}
	board.add(propMarkers)
}
function clearEdge(hex) {
	let h = getHex(hex, false)	// don't create
	if (!h) return
	if (!h.edges) return
	delete h.edges
}
function selectEdgeHex(hex) {
	let h = getHex(hex)			// created if needed
	if (edgeHex == h) return
	if (edgeHex) {
		if (edgeNo == 0) {
			// No updates, restore the arrow
			edgeArrow.destroy()
			edgeArrow = null
		} else {
			alert("Define all edges first")
			return
		}
	}
	edgeArrow = edgeArrowTemplate.clone()
	edgeHex = h
	edgeNo = 0
	let pos = grid.hexToPixel(h.hex)
	edgeArrow.position(pos)
	edgeArrow.rotate(30)
	board.add(edgeArrow)
	updateHexInfo(edgeHex)
}
function setEdge(e) {
	if (!edgeHex) return
	c = e.key
	if (c == ' ') c = '.'
	if (edgeNo == 0) edgeHex.edges=''
	edgeHex.edges += c
	updateHexInfo(edgeHex)
	edgeNo = edgeNo + 1
	if (edgeNo > 5) {
		edgeArrow.remove()
		edgeHex = null
		edgeNo = 0
		edgeArrow.rotate(30)
	} else {
		edgeArrow.rotate(60)
	}
}

// ----------------------------------------------------------------------
// Coordinates
// The akorp coordinates starts at weird places
const xStart = {
	B: 10,
	C: 9,
	D: 9,
	E: 8,
	F: 8,
	G: 7,
	H: 7,
	I: 6,
	J: 6,
	K: 5,
	L: 5,
	M: 4,
	N: 4,
	O: 3,
	P: 3,
	Q: 2,
	R: 2,
	S: 1,
	T: 1,
	U: 0,
	V: 0,
	W: -1,
	X: -1,
}
function hexToAk(hex) {
	let r = String.fromCharCode(hex.y + 64)
	let x = hex.x
	x -= xStart[r]
	return r + x.toString()
}
function akToHex(ak) {
	let y = ak.charCodeAt(0) - 64
	let r = ak.charAt(0)
	let x = parseInt(ak.substring(1)) + xStart[r]
	return {x:x,y:y}
}

let hexGrid
function toggleGrid() {
	if (hexGrid.visible())
		hexGrid.hide()
	else
		hexGrid.show()	
}
async function createGrid() {
	const o = {x:50, y:17}
	const lr = grid.hexToPixel({x:70, y:24})
    const pattern = new Image()
    pattern.src = grid.patternSvg("yellow")
    await new Promise(resolve => pattern.onload = resolve)
	hexGrid = new Konva.Rect({
		width: lr.x,
		height: lr.y,
        fillPatternImage: pattern,
        fillPatternRepeat: 'repeat',
        fillPatternScale: grid.patternScale(),
        offset: o,
	})
    hexGrid.cache()
    hexGrid.hide()
    ui.board.add(hexGrid)
}
// ----------------------------------------------------------------------
// Main
;(async () => {
	board = ui.init()
	const map = await ui.mapImage(mapData)
	grid.configure(64.52, 1.0, {x:50, y:17})
	board.add(map)
	//createHelpBox()
	await createGrid()
	createHexInfoBox()
	updateHexInfo()
	board.on('click', boardOnClick)
})()
