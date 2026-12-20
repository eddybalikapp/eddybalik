#!/bin/bash
# iPhone simülatöründe oyunu açıp ekran görüntüsü alır
set -ex; mkdir -p cikti; PKG=com.eddybalik.zombi
UD=$(xcrun simctl list devices available -j | python3 -c "
import json,sys
d=[x for v in json.load(sys.stdin)['devices'].values() for x in v if 'iPhone' in x['name'] and 'Pro Max' in x['name']]
print(d[-1]['udid'])")
xcrun simctl boot "$UD"; xcrun simctl bootstatus "$UD" -b
xcrun simctl install "$UD" "$1"
xcrun simctl launch "$UD" $PKG; sleep 15; xcrun simctl io "$UD" screenshot cikti/ios-menu.png
xcrun simctl spawn "$UD" defaults write $PKG CapacitorStorage.kayit -string '{"acik":12,"yildiz":{"1":3,"2":3,"3":2,"4":3,"5":1,"6":3,"7":2,"8":3,"9":3,"10":2,"11":1},"para":180,"gordu":true}'
xcrun simctl terminate "$UD" $PKG; xcrun simctl launch "$UD" $PKG; sleep 12
xcrun simctl io "$UD" screenshot cikti/ios-menu2.png
