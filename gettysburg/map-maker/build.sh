#! /bin/sh
gd=$dir/gettysburg
cp $gd/map.js $gd/gettysburg.png .
test -r $HOME/map-data.json || echo "[]" > $HOME/map-data.json
cp $HOME/map-data.json .
