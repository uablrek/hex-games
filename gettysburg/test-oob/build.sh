s=$src/..
cp $s/gettysburg.png $s/map.js $s/units.js $s/map-data.json .
if test -r $HOME/oob.json; then
	cp $HOME/oob.json .
else
	echo "[]" > ./oob.json
fi
