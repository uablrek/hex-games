#! /bin/env python
# SPDX-License-Identifier: CC0-1.0

import sys
import re
p = re.compile('(^[a-z]+[0-9]*): *(.*)')
map = ''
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
        if hex[-1] == '-':
            print(f'\t\t\t{{ut:"{utype}", hex:"{map}:{hex[0:4]}", flip:true}},')
        else:
            print(f'\t\t\t{{ut:"{utype}", hex:"{map}:{hex}"}},')
