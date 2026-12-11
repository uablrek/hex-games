// SPDX-License-Identifier: CC-BY-4.0.
/*
  Scenario definitions for:
  https://github.com/uablrek/hex-games/tree/main/wie
*/

import {waypoint} from './main.js'
import {pos as mapPos} from './map.js'
import * as units from './units.js'
import poland from './poland.json'
import ww1939 from './ww1939.json'
import we1939 from './we1939.json'
import nu1939 from './nu1939.json'

function scBlank() {
}
function scPoland() {
	waypoint.z = mapPos.warsaw
	units.deploy(poland)
}
function scWw1939() {
	scPoland()
	units.deploy(ww1939)
	units.deploy(nu1939)
}
function scWie1939() {
	scWw1939()
	units.deploy(we1939)
}

export const scenario = {
	blank: scBlank,
	poland: scPoland,
	ww1939: scWw1939,
	wie1939: scWie1939,
}
