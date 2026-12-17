#! /bin/sh
cp $src/scenarios/* .
cp $src/figures/* .
rm sc-user.js sc-test.js solo-tables.js screenshot-* triangle-island.png
#ls -lhS # The broadside animation is 1.2M
opt="--loader:.mp3=dataurl"
