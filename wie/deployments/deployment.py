#! /bin/env python
# SPDX-License-Identifier: CC0-1.0

import sys
import re
import json

p = re.compile('(^[a-z]+[0-9]*): *(.*)')
map = ''
depl = []
for line in sys.stdin:
    m = p.search(line)
    if not m:
        continue
    if m.group(1) == "map":
        map = m.group(2)
        continue
    utype = m.group(1)
    for hex in m.group(2).split(' '):
        if not hex:
            continue
        u = dict(ut=utype, hex=f'{map}:{hex[0:4]}')
        if hex[-1] == '-':
            u["flip"] = True
        depl.append(u)

print(json.dumps(depl))

