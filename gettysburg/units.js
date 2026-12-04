// SPDX-License-Identifier: CC-BY-4.0.
/*
  Unit module for:
  https://github.com/uablrek/hex-games/tree/main/gettysburg
*/

import Konva from 'konva'
import {unit, map, ui, grid} from '@uablrek/hex-games'
import {g} from './game.js'
import {gbToHex, clearMoves} from './map.js'
const log = console.log
const scale = 1.4
export const ugroup = new Konva.Group()

// Initialize
export async function init(images = true) {
	unit.setUgroup(ugroup)
	unit.setDragstart(dragstart)
	unit.c.llz = unit.side * 0.14
	unit.c.llx = unit.side * 0.02
	unit.c.cornerRadius = unit.side * 0.09
	unit.addUnitGenerator("blanc", ugenBlanc)
	unit.addUnitGenerator("cmd", ugenCmd)
	unit.addUnitGenerator("hart", ugenHart)
	// Back images
	for (const u of units) {
		if (u.bs)
			u.stat = u.bs
		else {
			u.ftype = u.type
			u.type = "blanc"
		}
	}
	unit.init(units, nations.back, scale)
	if (images) await unit.toImages()
	for (const u of units) {
		u.bimg = u.img
		if (u.ftype) u.type = u.ftype
	}
	// Front images
	for (const u of units) u.stat = u.fs
	unit.init(units, nations.front, scale)
	if (images) await unit.toImages()
	for (const u of units) {
		u.fimg = u.img
		u.flipped = false
		u.m = Number(u.stat.split('-')[1])
	}
	// Leave default img to front (non-flipped)
	ui.board.add(ugroup)
}
function ugenBlanc(conf, u, side) {
	return true
}
function ugenCmd(conf, u, side) {
	const c = unit.c
	const y = c.ry + 0.12 * side
	u.add(new Konva.Line({
		stroke: conf.stroke,
		points: [c.rx, y, c.rx+c.rw, y],
	}))
	return false
}
function ugenHart(conf, u, side) {
	const c = unit.c
	u.add(new Konva.Path({
		data: unit.unitTypePath['cav'],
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
}
// ----------------------------------------------------------------------
// Utilities

export function flip(u) {
	u.img.remove()
	if (u.img == u.fimg) {
		u.stat = u.bs
		u.img = u.bimg
		u.flipped = true
	} else {
		u.stat = u.fs
		u.img = u.fimg
		u.flipped = false
	}
	// It should be possible to flip a non-placed unit e.g on deployment
	if (u.hex) unit.place(u, u.hex)
}
export function deleteUnit(u) {
	u.eliminated = true
	unit.remove(u)
}
// Deploy reinforcements or initial deployment.
// Returns the number of units deployed
export function deploy(nat, initial) {
	let cnt = 0
	for (const u of unit.units) {
		if (u.nat != nat || u.t !== g.turn) continue
		// Reinforcement may arrive on the start-turn, so handle
		// at-start differently
		if (initial && !u.atstart) continue
		if (!initial && u.atstart) continue
		cnt++
		// mark reinforcements
		if (!initial) unit.addMark1(u, 'yellow')
		unit.place(u, gbToHex(u.ih))
	}
	//log("deploy", nat, g.turn, cnt)
	return cnt
}
import {unselectUnit} from './main.js'
function dragstart(e) {
	e.target.moveToTop()
	const u = unit.fromImg(e.target)
	unit.removeMark1(u)
	clearMoves()
	unselectUnit()
}
	
// ----------------------------------------------------------------------
// Data
const nations = {
	front: {
		un: {color:'#002664', stroke:'white'},
		cf: {color:'#91A3B0'},
	},
	back: {
		un:{color:'#8093B2', stroke:'white'},
		cf:{color:'#C8D1D8'},
	}
}

const units = [
	{nat:"un", type:"inf", fs:"2-5", bs:"1-5", sz:"xx", lbl:"1", ll:"Robinson"},
	{nat:"un", type:"inf", fs:"3-5", bs:"2-5", sz:"xx", lbl:"1", ll:"Doubleday"},
	{nat:"un", type:"inf", fs:"3-5", bs:"1-5", sz:"xx", lbl:"2", ll:"Caldwell"},
	{nat:"un", type:"inf", fs:"3-5", bs:"2-5", sz:"xx", lbl:"12", ll:"Williams"},
	{nat:"un", type:"inf", fs:"3-5", bs:"2-5", sz:"xx", lbl:"6", ll:"Newton"},
	{nat:"un", type:"inf", fs:"3-5", bs:"2-5", sz:"xx", lbl:"6", ll:"Howe"},
	{nat:"un", type:"inf", fs:"3-5", bs:"2-5", sz:"xx", lbl:"1", ll:"Wadsworth"},
	{nat:"un", type:"inf", fs:"4-5", bs:"2-5", sz:"xx", lbl:"3", ll:"Humphreys"},
	{nat:"un", type:"inf", fs:"2-5", bs:"1-5", sz:"xx", lbl:"11", ll:"Steinwehr"},
	{nat:"un", type:"inf", fs:"2-5", bs:"1-5", sz:"xx", lbl:"5", ll:"Barnes"},
	{nat:"un", type:"inf", fs:"3-5", bs:"2-5", sz:"xx", lbl:"2", ll:"Gibbon"},
	{nat:"un", type:"inf", fs:"2-5", bs:"1-5", sz:"xx", lbl:"5", ll:"Crawford"},
	{nat:"un", type:"inf", fs:"4-5", bs:"2-5", sz:"xx", lbl:"3", ll:"Birney"},
	{nat:"un", type:"inf", fs:"3-5", bs:"1-5", sz:"xx", lbl:"5", ll:"Ayres"},
	{nat:"un", type:"inf", fs:"2-5", bs:"1-5", sz:"xx", lbl:"11", ll:"Schurz"},
	{nat:"un", type:"inf", fs:"3-5", bs:"2-5", sz:"xx", lbl:"2", ll:"Hays"},
	{nat:"un", type:"inf", fs:"3-5", bs:"2-5", sz:"xx", lbl:"12", ll:"Geary"},
	{nat:"un", type:"inf", fs:"2-5", bs:"1-5", sz:"xx", lbl:"11", ll:"Barlow"},
	{nat:"un", type:"inf", fs:"4-5", bs:"2-5", sz:"xx", lbl:"6", ll:"Wright"},
	{nat:"un", type:"cav", fs:"1-7", sz:"x", lbl:"2C", ll:"Huey"},
	{nat:"un", type:"cav", fs:"1-7", sz:"x", lbl:"1C", ll:"Devlin"},
	{nat:"un", type:"cav", fs:"1-7", bs:"1-7", sz:"x", lbl:"2C", ll:"Gregg"},
	{nat:"un", type:"cav", fs:"1-7", bs:"1-7", sz:"x", lbl:"3C", ll:"Farnsworth"},
	{nat:"un", type:"cav", fs:"1-7", bs:"1-7", sz:"x", lbl:"1C", ll:"Merritt"},
	{nat:"un", type:"cav", fs:"1-7", bs:"1-7", sz:"x", lbl:"2C", ll:"McIntosh"},
	{nat:"un", type:"cav", fs:"1-7", bs:"1-7", sz:"x", lbl:"1C", ll:"Gamble"},
	{nat:"un", type:"cav", fs:"2-7", bs:"1-7", sz:"x", lbl:"3C", ll:"Custer"},
	{nat:"un", type:"art", fs:"1-5", bs:"1-5", sz:"x", lbl:"1", ll:"Wainwright"},
	{nat:"un", type:"art", fs:"2-5", bs:"1-5", sz:"x", lbl:"6", ll:"Tompkins"},
	{nat:"un", type:"hart",fs:"2-7", bs:"1-7", sz:"II", lbl:"C", ll:"Robertson"},
	{nat:"un", type:"art", fs:"1-5", bs:"1-5", sz:"x", lbl:"AR", ll:"Fitzhugh"},
	{nat:"un", type:"art", fs:"1-5", bs:"1-5", sz:"x", lbl:"5", ll:"Margin"},
	{nat:"un", type:"art", fs:"1-5", sz:"x", lbl:"12", ll:"Muhlenburg"},
	{nat:"un", type:"hart",fs:"1-7", sz:"II", lbl:"C", ll:"Tidball"},
	{nat:"un", type:"art", fs:"1-5", sz:"x", lbl:"AR", ll:"McGilvery"},
	{nat:"un", type:"art", fs:"1-5", sz:"x", lbl:"AR", ll:"Ransom"},
	{nat:"un", type:"art", fs:"1-5", sz:"x", lbl:"AR", ll:"Huntington"},
	{nat:"un", type:"art", fs:"1-5", sz:"x", lbl:"AR", ll:"Taft"},
	{nat:"un", type:"art", fs:"1-5", bs:"1-5", sz:"x", lbl:"3", ll:"Randolph"},
	{nat:"un", type:"art", fs:"1-5", bs:"1-5", sz:"x", lbl:"2", ll:"Hazard"},
	{nat:"un", type:"art", fs:"1-5", bs:"1-5", sz:"x", lbl:"11", ll:"Osborne"},
	{nat:"un", type:"cmd", fs:"*-10", sz:"xxx", lbl:"3", ll:"Sickles"},
	{nat:"un", type:"cmd", fs:"*-10", sz:"xxxx", lbl:"AP", ll:"Meade"},
	{nat:"un", type:"cmd", fs:"*-10", sz:"xxx", lbl:"C", ll:"Pleasonton"},
	{nat:"un", type:"cmd", fs:"*-10", sz:"xxx", lbl:"12", ll:"Slocum"},
	{nat:"un", type:"cmd", fs:"*-10", sz:"xxx", lbl:"AR", ll:"Tyler"},
	{nat:"un", type:"cmd", fs:"*-10", sz:"xxx", lbl:"11", ll:"Howard"},
	{nat:"un", type:"cmd", fs:"*-10", sz:"xx", lbl:"1C", ll:"Buford"},
	{nat:"un", type:"cmd", fs:"*-10", sz:"xx", lbl:"2C", ll:"Gregg"},
	{nat:"un", type:"cmd", fs:"*-10", sz:"xxx", lbl:"6", ll:"Sedgewick"},
	{nat:"un", type:"cmd", fs:"*-10", sz:"xx", lbl:"3C", ll:"Kilpatrick"},
	{nat:"un", type:"cmd", fs:"*-10", sz:"xxx", lbl:"2", ll:"Hancock"},
	{nat:"un", type:"cmd", fs:"*-10", sz:"xxx", lbl:"1", ll:"Reynolds"},
	{nat:"un", type:"cmd", fs:"*-10", sz:"xxx", lbl:"5", ll:"Sykes"},
	{nat:"un", type:"cmd", fs:"*-10", sz:"xxx", lbl:"1", ll:"Newton"},
	{nat:"cf", type:"inf", fs:"6-5", bs:"3-5", sz:"xx", lbl:"2", ll:"Rodes"},
	{nat:"cf", type:"inf", fs:"5-5", bs:"3-5", sz:"xx", lbl:"3", ll:"Heth"},
	{nat:"cf", type:"inf", fs:"6-5", bs:"3-5", sz:"xx", lbl:"1", ll:"Hood"},
	{nat:"cf", type:"inf", fs:"4-5", bs:"2-5", sz:"xx", lbl:"2", ll:"Johnson"},
	{nat:"cf", type:"inf", fs:"5-5", bs:"3-5", sz:"xx", lbl:"3", ll:"Anderson"},
	{nat:"cf", type:"inf", fs:"5-5", bs:"3-5", sz:"xx", lbl:"2", ll:"Early"},
	{nat:"cf", type:"inf", fs:"5-5", bs:"3-5", sz:"xx", lbl:"1", ll:"McLaws"},
	{nat:"cf", type:"inf", fs:"4-5", bs:"2-5", sz:"xx", lbl:"1", ll:"Pickett"},
	{nat:"cf", type:"inf", fs:"4-5", bs:"2-5", sz:"xx", lbl:"3", ll:"Pender"},
	{nat:"cf", type:"cav", fs:"1-7", bs:"1-7", sz:"x", lbl:"C", ll:"Imboden"},
	{nat:"cf", type:"cav", fs:"1-7", bs:"1-7", sz:"x", lbl:"C", ll:"Chambliss"},
	{nat:"cf", type:"cav", fs:"1-7", bs:"1-7", sz:"x", lbl:"C", ll:"Jones"},
	{nat:"cf", type:"cav", fs:"1-7", sz:"x", lbl:"C", ll:"Robertson"},
	{nat:"cf", type:"cav", fs:"1-7", bs:"1-7", sz:"x", lbl:"C", ll:"Jenkins"},
	{nat:"cf", type:"cav", fs:"1-7", bs:"1-7", sz:"x", lbl:"C", ll:"F.Lee"},
	{nat:"cf", type:"cav", fs:"1-7", bs:"1-7", sz:"x", lbl:"C", ll:"Hampton"},
	{nat:"cf", type:"hart",fs:"1-7", bs:"1-7", sz:"II", lbl:"C", ll:"Beckham"},
	{nat:"cf", type:"art" ,fs:"1-5", bs:"1-5", sz:"x", lbl:"2", ll:"Nelson"},
	{nat:"cf", type:"art" ,fs:"2-5", bs:"1-5", sz:"x", lbl:"3", ll:"Pegram"},
	{nat:"cf", type:"art" ,fs:"2-5", bs:"1-5", sz:"x", lbl:"1", ll:"Alexander"},
	{nat:"cf", type:"art" ,fs:"2-5", bs:"1-5", sz:"x", lbl:"3", ll:"McIntosh"},
	{nat:"cf", type:"art" ,fs:"2-5", bs:"1-5", sz:"x", lbl:"1", ll:"Eshleman"},
	{nat:"cf", type:"art" ,fs:"2-5", bs:"1-5", sz:"x", lbl:"2", ll:"Dance"},
	{nat:"cf", type:"cmd", fs:"*-10", sz:"xxxx", lbl:"NV", ll:"R.E.Lee"},
	{nat:"cf", type:"cmd", fs:"*-10", sz:"xx", lbl:"C", ll:"Stuart"},
	{nat:"cf", type:"cmd", fs:"*-10", sz:"xxx", lbl:"3", ll:"Hill"},
	{nat:"cf", type:"cmd", fs:"*-10", sz:"xxx", lbl:"2", ll:"Ewell"},
	{nat:"cf", type:"cmd", fs:"*-10", sz:"xxx", lbl:"1", ll:"Longstreet"},
	{nat:"un", type:"cmd", fs:"*-10", sz:"xxx", lbl:"3", ll:"Birney"},
]
