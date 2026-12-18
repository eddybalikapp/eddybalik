"""Sanal telefonda düğmelere basar, ekran görüntüsü alır."""
import re, subprocess as sp, sys, time
P = "com.balikciyolu.app.deneme"
def adb(*a): return sp.run(["adb", *a], capture_output=True).stdout
def resim(ad): open(f"cikti/{ad}.png", "wb").write(adb("exec-out", "screencap", "-p"))
def dok():
    for _ in range(5):
        adb("shell", "uiautomator", "dump", "/sdcard/u.xml"); s = adb("exec-out", "cat", "/sdcard/u.xml").decode()
        if "<node" in s: return s
        time.sleep(1)
    return ""
def bas(yazi, son=False):
    for _ in range(8):
        m = re.findall(r'text="%s"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' % re.escape(yazi), dok())
        if m:
            x1, y1, x2, y2 = map(int, m[-1 if son else 0]); adb("shell", "input", "tap", str((x1+x2)//2), str((y1+y2)//2)); time.sleep(2); return
        if "isn't responding" in dok(): print("sanal telefon takildi:", re.findall(r'text="([^"]*responding)"', dok())); adb("shell", "input", "keyevent", "KEYCODE_UNKNOWN"); w = re.findall(r'text="Wait"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', dok()); w and adb("shell", "input", "tap", w[0][0], str((int(w[0][1]) + int(w[0][3])) // 2)); time.sleep(3)
        time.sleep(1)
    resim("hata"); sys.exit(f"bulunamadi: {yazi}")
def var(y): assert y in dok(), y; print("tamam:", y)
adb("shell", "am", "start", "-W", "-n", P + "/com.balikciyolu.app.MainActivity"); time.sleep(4)
bas("Eve git"); var("Evinin adresi")
bas("Adres: sokak, numara, ilçe, il"); adb("shell", "input", "text", "Ankara%sKalesi"); time.sleep(1)
bas("Kaydet") if "Kaydet" in dok() else bas("KAYDET"); time.sleep(3); var("Ankara Kalesi"); resim("ekran-1-yol")
bas("Meralar"); time.sleep(12); var("Balık meraları"); resim("ekran-7-mera")
adb("shell", "input", "tap", "300", "1000"); time.sleep(3); resim("ekran-8-ekle")
d = dok(); print("harita penceresi:", "meralarıma ekle" in d or "Yol tarifi" in d)
adb("shell", "input", "swipe", "540", "2000", "540", "900", "400"); time.sleep(2); resim("ekran-9-liste")
isim = "Anadolu Kavağı" if 'text="Anadolu Kavağı"' in dok() else re.findall(r'text="(\d+  [^"]+)"', dok())[0]
bas(isim); time.sleep(2); resim("ekran-13-pro-kilit"); var("Balıkçı Yolu Pro")
d = dok(); bas("Pro'yu al" if "Pro'yu al" in d else "PRO'YU AL"); time.sleep(3); resim("ekran-14-pro-al"); print("pro al sonrasi acik:", "Balık meraları" in dok())
adb("shell", "am", "force-stop", P); time.sleep(1)
sp.run(["adb", "shell", "run-as %s sh -c 'cat > shared_prefs/pro.xml'" % P], input=b"<?xml version='1.0' encoding='utf-8' standalone='yes' ?><map><boolean name=\"acik\" value=\"true\" /></map>")
adb("shell", "am", "start", "-W", "-n", P + "/com.balikciyolu.app.MainActivity"); time.sleep(4)
adb("shell", "input", "swipe", "540", "1900", "540", "300", "300"); adb("shell", "input", "swipe", "540", "1900", "540", "300", "300"); time.sleep(2); var("Pro açık"); resim("ekran-15-pro-acik")
bas("Meralar"); time.sleep(10); adb("shell", "input", "swipe", "540", "2000", "540", "900", "400"); time.sleep(2)
bas("Anadolu Kavağı" if 'text="Anadolu Kavağı"' in dok() else re.findall(r'text="(\d+  [^"]+)"', dok())[0]); [time.sleep(3) for _ in range(18) if "Hava durumu alınıyor" in dok()]; time.sleep(1); resim("ekran-10-hava"); print("hava kaydi:", adb("shell", "logcat", "-d", "-s", "HAVA:W").decode()[-600:]); print("hava:", re.findall(r'text="(Hava uygun[^"]*|Dikkatli ol|Gitme[^"]*|Hava durumu[^"]*)"', dok()))
d = dok(); bas("Kapat" if 'text="Kapat"' in d else "KAPAT")
bas("Yol tarifi", True); time.sleep(6); o = adb("shell", "dumpsys", "activity", "activities").decode()
print([l.strip() for l in o.splitlines() if "ResumedActivity" in l][:1]); resim("mera-harita")
adb("shell", "am", "start", "-W", "-n", P + "/com.balikciyolu.app.MainActivity"); time.sleep(3)
adb("shell", "am", "start", "-W", "-a", "android.intent.action.SEND", "-t", "text/plain", "--es", "android.intent.extra.TEXT", "Galata", "-n", P + "/com.balikciyolu.app.MainActivity"); time.sleep(3); var('text="Galata"')
bas("Çevir"); var("Arabam ne diyor?"); resim("ekran-2-cevir")
bas("Işıklar"); resim("ekran-3-isiklar"); bas("Yağ basıncı"); var("HEMEN DUR"); resim("ekran-4-isik")
d = dok(); bas("Anladım" if "Anladım" in d else "ANLADIM")
bas("Söyle"); resim("ekran-5-soyle"); bas("Çekici lazım."); var("Abschleppwagen"); resim("ekran-6-cumle")
d = dok(); bas("Kapat" if "Kapat" in d else "KAPAT"); bas("Yol")
bas("Eve git"); time.sleep(5); o = adb("shell", "dumpsys", "activity", "activities").decode()
print([l.strip() for l in o.splitlines() if "ResumedActivity" in l][:2]); resim("harita")
adb("shell", "am", "start", "-W", "-n", P + "/com.balikciyolu.app.MainActivity"); time.sleep(3)
d = dok(); bas("Yol"); adb("shell", "input", "swipe", "540", "1900", "540", "300", "300"); adb("shell", "input", "swipe", "540", "1900", "540", "300", "300"); time.sleep(2); var("Geri yükle"); resim("ekran-11-yedek")
bas("Yedekle"); time.sleep(4); print("yedek penceresi:", "balikci-yolu-yedek.json" in dok())
adb("shell", "input", "keyevent", "KEYCODE_HOME"); time.sleep(2); adb("shell", "input", "swipe", "540", "1900", "540", "400", "250"); time.sleep(4); resim("ekran-12-simge"); print("simge adi:", "Balıkçı Yolu" in dok())
