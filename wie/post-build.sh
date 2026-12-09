cp $dir/wie/wie-map.jpg .
touch saveData.js
if test -n "$WIE_JSON" -a -r $WIE_JSON; then
	echo "const saveData = \`" > saveData.js
	cat "$WIE_JSON" >> saveData.js
	echo "\`" >> saveData.js
fi
