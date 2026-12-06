// SPDX-License-Identifier: CC-BY-4.0.
/*
  Units for turn-based games on hex grids.
  
  These are created as Korva.Group's, but may be converted to images
  to prevent frequent rendering.
 */
import Konva from 'konva'
import {unit, grid, box, ui} from '@uablrek/hex-games'


const nations = {
	ge: {color:'black', stroke:'white'},
	fr: {color:'lightblue'},
}
const units = [
	{nat:'ge' , type:'pz', stat:'4-6', lbl:'56'},
	{color:'olive', type:'inf', stat:'3-4', lbl:'3'},
	{color:'darkgreen', lbl:"default"},
	{color:'brown', type:'mec', stat:'2-5', lbl:'Col'},
	{color:'olive', type:'cav', stat:'5-6', sz:'xx', lbl:'Gdg 1234'},
	{color:'olive', type:'art', stat:'8-3', sz:'xx', lbl:'Nap'},
	{color:'olive', type:'air', stat:'5-4'},
	{type:'nav', stat:'9'},
	{nat:'ge', color:'brown', stroke:'white', type:'nav', stat:'9'},
	{nat:'fr', type:'gen', stat:'(10)6', lbl:'Napoleon'},
	{nat:'ge', type:'par', stat:'3-3', lbl:'1 Fsj'},
	{type:"fg", stat:"-5-", stroke:'gurka', lbl:"3"},
	{type:"fg", color:'black', stat:"1", stroke:'white', ll:"ge"},
	{type:"fg", color:'lightgray', stat:"3", stroke:'blue', ll:"amph"},
	{type:"alp", color:'orange', stat:"3-5", ll:"IT", lbl:"Alp"},
	{type:"frtf", color:'#98C8D9', stat:"(6) 0", ll:"FR"},
	{type:"frtf", color:'darkgreen', stroke:'white', stat:"(6) 0", ll:"SU"},
	{type:"sup", nat:"ge", stat:"0-10", sz:"supply"},
	{type:"supf", color:'darkblue', stroke:'white', stat:"0-10", sz:"supply"},
]
function placeUnits() {
	let x = 2
	let y = 2
	for (const u of units) {
		u.img.position(grid.hexToPixel({x:x, y:y}))
		u.img.draggable(true)
		u.img.on('dragend', unit.snapToHex)
		u.img.on('click', onclick)
		u.img.on('dragstart', (e)=>e.target.moveToTop())
		board.add(u.img)
		x += 2
		if (x > 10) {
			y += 2
			x = 2
		}
	}
}
let theBox = box.info({
	label: 'Clicked Unit', 
	width: 300,
	x: 800,
	y: 20,
	destroyable: false,
})
function onclick(e) {
	let u = unit.fromImg(e.target)
	box.update(theBox, unit.toStr(u))
	mark = u.img.findOne('.mark1')
	if (mark) {
		if (mark.fill() == 'gold') {
			unit.addMark1(u, 'red')
			unit.addMark2(u, 'green')
		} else {
			unit.removeMark1(u)
			unit.removeMark2(u)
		}
	} else
		unit.addMark1(u, 'gold')
}
import {ugenSup} from './unit-sup.js'
export function ugenSupf(conf, u, side) {
	return ugenSup(conf, u, side, 'orange')
}

import {init as genInit} from './unit-gen.js'
import {init as fgInit} from './unit-fg.js'
import {init as navInit} from './unit-nav.js'
import {init as alpInit} from './unit-alp.js'
import {init as frtfInit} from './unit-frtf.js'
import {init as supInit} from './unit-sup.js'
let board
;(async () => {
	ui.init()
	board = ui.board
	await genInit()			// define the "gen" unit type
	await fgInit("white", "blue") // define the "fg" unit type
	navInit()				// define the "nav" unit type
	alpInit()
	frtfInit()
	supInit()
	unit.addUnitGenerator("supf", ugenSupf)
	//unit.addUnitGenerator('ab', unit.ugenAb)
	await unit.init(units, nations, 1.2, false)

	grid.configure(80)
	let pattern = new Image()
	pattern.src = grid.patternSvg()
	await new Promise(resolve => pattern.onload = resolve)
	const hexGrid = new Konva.Rect({
		width: window.innerWidth,
		height: window.innerHeight,
		stroke: 'black',
		fillPatternImage: pattern,
		fillPatternScale: grid.patternScale(),
	})
	board.add(hexGrid)
	board.add(theBox)
	placeUnits()
})()
