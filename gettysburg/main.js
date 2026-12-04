// SPDX-License-Identifier: CC-BY-4.0.
/*
  This is the main module for:
  https://github.com/uablrek/hex-games/tree/main/gettysburg

  UI, like keyboard and clicks, are also handled here.
*/

import Konva from 'konva'
import {ui, box, sequence, unit, grid, map, die} from '@uablrek/hex-games'
import shelp from './help.txt'
import {g} from './game.js'
const release = {version:"5.0.0-rc5", date:"2026-12-04"}
const log = console.log

// Keyboard
ui.setKeys([
	{key:'Enter', fn:kbdEnter},
	{key:' ', fn:rotate},
	{key:'i', fn:toggleFastMode},
	{key:'u', fn:toggleUnits},
	{key:'Escape', fn:unselectUnit},
])
function kbdEnter(e) {
	sequence.nextStep()
}
function rotate(e) {
	let pos = ui.board.getRelativePointerPosition()
	let hex = grid.pixelToHex(pos)
	unit.rotateStack(hex)	
}
function toggleFastMode() {
	g.fast = !g.fast
	setFastMode()
}
// (called on restore)
export function setFastMode() {
	if (g.fast) {
		infoBox.hide()
		miniBox.show()
	} else {
		infoBox.show()
		miniBox.hide()
	}
}
import {ugroup} from './units.js'
function toggleUnits() {
	if (ugroup.visible())
		ugroup.hide()
	else
		ugroup.show()
}

export let infoBox
export function updateInfo(key) {
	if (!infoBox) {
		infoBox = box.info({
			x: window.innerWidth - 430,
			y: 30,
			width: 400,
			height: 800,
			destroyable: false,
		})
		ui.info.add(infoBox)
	}
	updateMini(key)
	let txt = ui.getHelp(key)
	if (!txt) txt = "Nope, nothing..."
	box.update(infoBox, txt, key)
}
import flagCfData from './flag-conf.svg'
import flagUnData from './flag-union.svg'
let miniBox
const flags = {}
let miniTxt
async function createMini() {
	if (miniBox) return
	// Load flag images
	flags.cf = await ui.imageFrom(flagCfData, {
		scale: {x:0.07, y:0.07},
		x: 20,
		y: 12,
	})
	flags.un = await ui.imageFrom(flagUnData, {
		scale: {x:0.06, y:0.06},
		x: 20,
		y: 12,
	})
	// Create miniBox
	const width = 600
	miniBox = new Konva.Group({
		x: ui.board.width() / 2 - width/2,
		y: 10,
	})
	miniBox.add(new Konva.Rect({
		cornerRadius: 20,
		width: width,
		height: 70,
		fill: 'black',
		stroke: 'gold',
		strokeWidth: 4,
	}))
	miniTxt = new Konva.Text({
		x: 120,
		y: 20,
		fill: 'gold',
		fontFamily: "sans-serif",
		fontSize: 24,
		text: "Welcome"
	})
	miniBox.add(miniTxt)
	miniBox.hide()
	ui.info.add(miniBox)
	ui.env.set("REINFORCEMENTS", "0")
}
function updateMini(key) {
	if (g.active == "Union") {
		flags.cf.remove()
		miniBox.add(flags.un)
	} else {
		flags.un.remove()
		miniBox.add(flags.cf)
	}
	const k = key + "-mini"
	let txt = ui.getHelp(key + "-mini")
	if (txt) miniTxt.text(txt)
}

// Clicks
function setClicks() {
	ui.setClicks()
	ui.selected.marker = grid.hmask.clone({
		stroke: 'red',
		strokeWidth: 4,
		listening: false,		// let events "bubble" to the unit
	})
}
export function selectUnit(e) {
	const u = ui.selected.u
	//log("selectUnit", u)
	ui.selected.marker.remove()
	ui.selected.unit = u
	ui.selected.marker.position(grid.hexToPixel(u.hex))
	ui.board.add(ui.selected.marker)
}
import {clearMoves} from './map.js'
export function unselectUnit() {
	//log("unselectUnit", ui.selected.unit)
	clearMoves()
	ui.selected.unit = null
	ui.selected.marker.remove()
}

// CRT & die
import crtData from './crt.png'
export let crt
async function createCrt() {
	if (crt) return
	crt = new Konva.Group()
	crt.add(new Konva.Rect({
		width: 360,
		height: 160,
		fill: 'black',
		stroke: 'gold',
	}))
	const crtImg = await ui.imageFrom(crtData, {
		x:4, y:3
	})
	crt.add(crtImg)
	crt.dieText = new Konva.Text({
		x: 6,
		y: 125,
		width: 350,
		height: 40,
		font: 'sans-serif',
		fontSize: 22,
		fill: 'gold',
		text: "Click to roll dice",
		align: 'center',
	})
	crt.add(crt.dieText)
	crt.draggable(true)
	crt.on('click', dieRoll)
	crt.hide()
	ui.info.add(crt)
}
function dieRoll() {
	const d1 = die.roll("1d10")
	const d2 = die.roll("1d10")
	crt.dieText.text(`${d1}, ${d2}`)
}

// ----------------------------------------------------------------------
// Main
import {init as unitsInit} from './units.js'
import {init as mapInit} from './map.js'
import './server.js'
;(async () => {
	ui.init()
	await mapInit()
	await unitsInit(false)
	g.units = unit.units
	setClicks()				// after unit.init!
	ui.parseHelp(shelp)
	ui.env.set("VERSION", `${release.version} ${release.date}`)
	await createCrt()
	await createMini()
	sequence.nextStep()
})()
