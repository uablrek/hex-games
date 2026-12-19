// SPDX-License-Identifier: CC-BY-4.0.
/*
  Test and demo of units for:
  https://github.com/uablrek/hex-games/tree/main/wie

  Customized Units:
  Customizer units register a "generate" function for it's type.
  This function should be named "ugenSometype()". The signature is:

    ugenTyps(conf, img, side)

  The conf holds the pre-defined config items:

    {nat:'', type:'', stat:'', sz:'', lbl:'', ll:'', color:'', stroke:''}

  and conf.u which is the unit object.
*/
import Konva from 'konva'
import {unit, grid, box, ui} from '@uablrek/hex-games'


const nations = {
	ge: {color:'black', stroke:'white'},
	fr: {color:'lightblue'},
	su: {color:'#3C6962', stroke:'white'},
}
const units = [
	{type:'pz', nat:'ge', stat:'4-6', lbl:'56'},
	{type:'inf', color:'olive', stat:'3-4', lbl:'3'},
	{type:'recf', nat:"ge", stat:'2-6', sz:'x', fill:'orange'},
	{color:'darkgreen', lbl:"default"},
	{type:'mec', color:'brown', stat:'2-5', lbl:'Col'},
	{type:'cav', color:'olive', stat:'5-6', sz:'xx', lbl:'Gdg 1234'},
	{type:'art', color:'olive', stat:'8-3', sz:'xx', lbl:'Nap'},
	{type:'air', color:'olive', stat:'5-4'},
	{type:'nav', stat:'9'},
	{type:'nav', nat:'ge', color:'brown', stroke:'white', stat:'9'},
	{type:'gen', nat:'fr', stat:'(10)6', lbl:'Napoleon'},
	{type:'gen', color:'darkred', stroke:"white", stat:'(10)6',lbl:'Karl VII'},
	{type:'par', nat:'ge', stat:'3-3', lbl:'1 Fsj'},
	{type:"fg", stat:"-5-", stroke:'gurka', lbl:"3"},
	{type:"fg", color:'black', stat:"1", stroke:'white', ll:"ge"},
	{type:"fg", color:'lightgray', stat:"3", stroke:'blue', ll:"amph"},
	{type:"alp", color:'orange', stat:"3-5", ll:"IT", lbl:"Alp"},
	{type:"frtf", color:'#98C8D9', stat:"(6) 0", ll:"FR"},
	{type:"frtf", color:'darkgreen', stroke:'white', stat:"(6) 0", ll:"SU"},
	{type:"sup", nat:"ge", stat:"0-10", sz:"supply"},
	{type:"sup", color:'darkblue', stroke:'white', stat:"0-10", sz:"supply", fill:"orange"},
	{type:"ab", nat:"ge"},
	{type:"ab", color:'#464', stroke:'white', sz:"ARN", fill:'lightgray'},
	{type:"part", color:'#5aa', stat:"(5)0", sz:"CDR", fill:"orange"},
	{type:"at", nat:"su", stat:"(1)10", sz:"x"},
	{type:"soldier", nat:"su", stat:"(10)0", ll:"SU"},
	{type:"arrow", nat:"fr", ll:"UP", fill:'orange'},
	{type:"arrow", nat:"ge", lbl:"Left", rotation:-90, fill:'gray'},
	{type:"flak", nat:"ge", ll:"GE", stat:"(6)"},
	{type:"hex", color:'darkred', stroke:"white", stat:"(2)", lbl:"mark", fill:'orange'},
	{type:"hex", nat:"fr", sz:"mark", fill:'orange', rotation:30},
	{type:"hex", nat:"su", ll:"SU", fill:'gray'},
	{type:"hq", nat:"ge", ll:"Rommel", stat:"0-10"},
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
		if (x > 20) {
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

import {init as genInit} from './unit-gen.js'
import {init as fgInit} from './unit-fg.js'
import {init as navInit} from './unit-nav.js'
import {init as alpInit} from './unit-alp.js'
import {init as frtfInit} from './unit-frtf.js'
import {init as atInit} from './unit-at.js'
import {init as soldierInit} from './unit-soldier.js'
import {init as abInit} from './unit-ab.js'
import {init as partInit} from './unit-part.js'
import {init as supInit} from './unit-sup.js'
import {ugenFilled} from './unit-filled.js'
import {init as arrowInit} from './unit-arrow.js'
import {init as flakInit} from './unit-flak.js'
import {init as hexInit} from './unit-hex.js'

// tweaked units
function ugenRecf(conf, u, side) {
	return ugenFilled(conf, u, side, 'rec')
}

let board
;(async () => {
	ui.init()
	board = ui.board
	await genInit("white")		// define "gen" with colours
	await fgInit("white", "blue") // define "fg" (fighter) with colours
	navInit()
	alpInit()
	atInit()
	frtfInit()
	supInit()
	abInit()
	partInit()
	soldierInit()
	arrowInit()
	flakInit()
	hexInit()
	unit.addUnitGenerator("recf", ugenRecf)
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
