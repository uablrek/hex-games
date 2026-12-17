// SPDX-License-Identifier: CC-BY-4.0.
/*
  Uset Interface (UI) functions for:
  https://github.com/uablrek/hex-games/
 */

import Konva from 'konva'
export let board
export let map
export let stage
export let info

const conf = {
	container: 'container',
	width: window.innerWidth,
	height: window.innerHeight,
}

// (renamed from stage() in 5.x)
export function init(obj = {}) {
	for (let p in obj) conf[p] = obj[p]
	stage = new Konva.Stage(conf)
	board = new Konva.Layer({
		draggable: true,
		name: "board",
	})
	stage.add(board)
	info = new Konva.Layer()
	stage.add(info)
	// https://konvajs.org/docs/sandbox/Responsive_Canvas.html
	// This is magic! The board behaves *exactly* like you would want.
	// - If you resize the browser window the map shows more/less
	// - If you zoom out, you see more hexes, but the map size is the same
	// - If you zoom in, you see fewer hexes, but the map size is the same
	const observer = new ResizeObserver(() => {
		if (conf.resizeFn) {
			conf.resizeFn()
			return
		}
		stage.size({
			width: window.innerWidth,
			height: window.innerHeight,
		})
	})
	observer.observe(stage.container())

	// Kbd
	stage.container().tabIndex = 1
	stage.container().focus()
	stage.container().addEventListener("keydown", keydown)
	stage.container().addEventListener("keyup", keyup)
	return board
}

const keyDown = new Map()
const keyUp = new Map()

function keydown(e) {
	if (e.repeat) return
	const fn = keyDown.get(e.key)
	if (fn) fn(e)
}
function keyup(e) {
	if (e.repeat) return
	const fn = keyUp.get(e.key)
	if (fn) fn(e)
}
export function setKeys(keyDownFn, keyUpFn) {
	for (const kf of keyDownFn) keyDown.set(kf.key, kf.fn)
	if (!keyUpFn) return
	for (const kf of keyUpFn) keyUp.set(kf.key, kf.fn)
}
export function removeKeys(...keys) {
	for (const key of keys) {
		keyDown.delete(key)
		keyUp.delete(key)
	}
}
export function clearKeys() {
	keyDown.clear()
	keyUp.clear()
}
const keyStack = []
export function pushKeys(...keyDownFn) {
	const saveKeys = []
	for (const kf of keyDownFn) {
		saveKeys.push({key:kf.key, fn:keyDown.get(kf.key)})
		if (kf.fn)
			keyDown.set(kf.key, kf.fn)
		else
			keyDown.delete(kf.key)
	}
	keyStack.push(saveKeys)
}
export function popKeys() {
	if (keyStack.length == 0) return
	const saveKeys = keyStack.pop()
	for (const kf of saveKeys) {
		if (kf.fn)
			keyDown.set(kf.key, kf.fn)
		else
			keyDown.delete(kf.key)
	}
}

export async function imageFrom(data, conf = {}) {
	const img = new Image()
	img.src = data
	await new Promise(resolve => img.onload = resolve)
	conf.image = img
	return new Konva.Image(conf)
}

export async function mapImage(mapData) {
	map = await imageFrom(mapData)
	map.addName("map")
	// Pre-render the map-image - and drag seem more or less free
	map.cache()
	return map
}
// return the center position on screen. If 'shape' is given the
// position take the shape size into account.
// NOTE: the center of the *board* will differ!
export function center(shape, mid = {x:0.5, y:0.5}) {
	const pos = {x:stage.width() * mid.x, y:stage.height() * mid.y}
	if (shape) {
		pos.x -= shape.width()/2
		pos.y -= shape.height()/2
	}
	return pos
}

// Clicks (are these extra dependencies worth it?)
import {units, fromImg} from './unit.js'
import {pixelToHex} from './grid.js'
import {getHex} from './map.js'
export const selected = {
	u: null,
	h: null,
	hex: null,
	fn: null,
	unitClick: null,
	boardClick: null
}
// Call when the unit array is initialized
export function setClicks(uClick, bClick, fn) {
	board.on('click', boardClick)
	for (const u of units) {
		if (u.bimg) {
			// 2-sided unit counter
			u.fimg.on('click', unitClick)
			u.bimg.on('click', unitClick)
		} else
			u.img.on('click', unitClick)
	}
	if (uClick) selected.unitClick = uClick
	if (bClick) selected.boardClick = bClick
	if (fn) selected.fn = fn
}
export function unitClick(e) {
	selected.u = fromImg(e.target)
	selected.hex = selected.u.hex
	selected.h = getHex(selected.u.hex)
	// Prevent a unitClick to "bubble" up to a boardClick
	e.cancelBubble = true
	if (selected.fn) selected.fn(e)   // 'this' will be the 'selected' struct
	if (selected.unitClick) selected.unitClick(e)
}
function boardClick(e) {
	const pos = board.getRelativePointerPosition()
	selected.hex = pixelToHex(pos)
	selected.h = getHex(selected.hex)
	selected.u = null
	if (selected.fn) selected.fn(e)
	if (selected.boardClick) selected.boardClick(e)
}


// ----------------------------------------------------------------------
// Help text from file

// Format:
//
// |key|
// A potentially long help text
// ^This is on a new line
// |seq-name/step-name|
// A sequence step help text
// ...
//
// The file is imported and parsed:
// import helpTxt from './help.txt'
// ui.parseHelp(helpTxt)
const help = new Map()
export const env = new Map()
export function parseHelp(shelp) {
	shelp = shelp.replaceAll('\n', ' ')
	shelp = shelp.replaceAll('^', '\n')
	const items = shelp.split('|')
	for (let i = 1; i < items.length; i += 2) {
		help.set(items[i], items[i+1].trim())
	}
}
// Key may be any unique text, e.g. "seq-name/step-name"
// env is a Map() of words to substitute
export function getHelp(key, _env = env) {
	if (!help.has(key)) return ''
	let txt = help.get(key)
	for (const [k,v] of _env.entries()) txt = txt.replace(k,v)
	return txt
}
