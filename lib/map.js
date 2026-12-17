// SPDX-License-Identifier: CC-BY-4.0.
/*
  This is the map module for:
  https://github.com/uablrek/hex-games/

  Mandatory map-hex attributes:
   hex
   ax
 */

import Konva from 'konva'
import {hexToAxial, hexToPixel, hmask} from './grid.js'
import {board} from './ui.js'
export const hexMap = new Map()
export const axMap = new Map()
export const allHexes = new Set()
export let width = 0
export let height = 0

export function createHex(x, y) {
	let hex, ax, h, key
	hex = {x:x,y:y}
	ax = hexToAxial(hex)
	h = {hex:hex, ax:ax}
	key = x + 1000*y
	hexMap.set(key, h)
	key = ax.q + 1000*ax.r
	axMap.set(key, h)
	allHexes.add(h)
	return h
}

export function init(obj) {
	if ('width' in obj) width = obj.width
	let mapHeight = 0
	if ('height' in obj) height = obj.height
	// The "map" is sparse, meaning that many hex'es are
	// "undefined". For the movementAxial() function to work, we must
	// define all used hexes, and they must have a .ax field. Further,
	// we want to allow lookup with both offset and axial coordinates
	// so two Map's must be defined
	for (let x = 0; x < width; x++) {
		for (let y = 0; y < height; y++) {
			createHex(x, y)
		}
	}
	if (!obj.mapProperties) return

	// Add information from "map"
	let maxWidth = 0
	let maxHeight = 0
	for (const hp of obj.mapProperties) {
		let h = getHex(hp.hex)
		if (hp.hex.x > maxWidth) maxWidth = hp.hex.x
		if (hp.hex.y > maxHeight) maxHeight = hp.hex.y
		if (!h) h = createHex(hp.hex.x, hp.hex.y)
		for (k in hp) h[k] = hp[k]
	}
	if (maxWidth > width) width = maxWidth
	if (maxHeight > height) height = maxHeight
}

export function getHex(hex) {
	const k = hex.x + hex.y * 1000
	return hexMap.get(k)
}
export function getAxial(ax) {
	const k = ax.q + 1000*ax.r
	return axMap.get(k)
}
export function removeUnit(u) {
	if (!u.hex) return
	let h = getHex(u.hex)
	u.hex = null
	if (h.units) h.units.delete(u)
}
export function addUnit(u, hex) {
	let h = getHex(hex)
	if (!h) return				// (off map?)
	u.hex = hex
	if (!h.units) h.units = new Set()
	h.units.add(u)
}
// Return a transparent hex-mask as a Konva.Group
export function mask(hexes) {
	const mask = new Konva.Group()
	for (const h of hexes) {
		mask.add(hmask.clone({
			fill: 'black',
			opacity: 0.3,
			position: hexToPixel(h.hex),
		}))
	}
	return mask
}
export function scroll(e, lr) {
	const ul = {x:-board.x(),y:-board.y()} // upper left
	const margin = 100
	switch (e.key) {
	case 'ArrowUp':
		ul.y -= board.height() - margin
		break
	case 'ArrowDown':
		ul.y += board.height() - margin
		break
	case 'ArrowLeft':
		ul.x -= board.width() - margin
		break
	case 'ArrowRight':
		ul.x += board.width() - margin
		break
	}
	if (lr) clamp(ul, lr)
	new Konva.Tween({
		node: board,
		x: -ul.x,
		y: -ul.y,
		duration: 0.5,
		easing: Konva.Easings.EaseInOut,
	}).play()
}
function clamp(pos, lr) {
	if (pos.x < 0) pos.x = 0
	if (pos.y < 0) pos.y = 0
	const xmax = lr.x - board.width()
	if (pos.x > xmax) pos.x = xmax
	const ymax = lr.y - board.height()
	if (pos.y > ymax) pos.y = ymax
}

// Center the map-view a position by scrolling the board
export function center(pos, lr) {
	const ul = {x:pos.x-board.width()/2, y:pos.y-board.height()/2}
	if (lr) clamp(ul, lr)
	new Konva.Tween({
		node: board,
		x: -ul.x,
		y: -ul.y,
		duration: 0.5,
		easing: Konva.Easings.EaseInOut,
	}).play()	
}
