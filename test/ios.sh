#!/bin/bash
# iPhone simülatöründe uygulamayı örnek kayıtlarla açıp ekran görüntüsü alır
set -ex; mkdir -p cikti; PKG=com.eddybalik.songun
UD=$(xcrun simctl list devices available -j | python3 -c "
import json,sys
d=[x for v in json.load(sys.stdin)['devices'].values() for x in v if 'iPhone' in x['name'] and 'Pro Max' in x['name']]
print(d[-1]['udid'])")
xcrun simctl boot "$UD"; xcrun simctl bootstatus "$UD" -b
xcrun simctl status_bar "$UD" override --time 9:41 --batteryState charged --batteryLevel 100
xcrun simctl install "$UD" "$1"
xcrun simctl launch "$UD" $PKG; sleep 15; xcrun simctl io "$UD" screenshot cikti/ios-bos.png
xcrun simctl terminate "$UD" $PKG
python3 - > /tmp/k.json <<'P'
import json,datetime as D
g=lambda n:(D.date.today()+D.timedelta(n))
o=[("Trafik sigortası",3,12,15,9800),("Elektrik faturası",6,1,3,640),("Dizi aboneliği",12,1,3,229.99),("Araç muayenesi",74,24,30,3288),("Çamaşır makinesi garantisi",140,0,30,0)]
print(json.dumps([dict(id=f"t{i}",ad=a,tarih=g(n).isoformat(),tekrar=t,once=u,tutar=p,**{"not":""},capa=g(n).day,bitti=False) for i,(a,n,t,u,p) in enumerate(o)],ensure_ascii=False),end="")
P
xcrun simctl spawn "$UD" defaults write $PKG CapacitorStorage.kayitlar -string "$(cat /tmp/k.json)"
xcrun simctl launch "$UD" $PKG; sleep 10; xcrun simctl io "$UD" screenshot cikti/ios-liste.png
xcrun simctl ui "$UD" appearance dark; sleep 3; xcrun simctl io "$UD" screenshot cikti/ios-koyu.png
