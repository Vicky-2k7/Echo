set -euo pipefail
pkg=adventure.meridian.nativegame.preview17
adb install Echo-native.apk
adb logcat -c
trap 'adb logcat -d > android.log; grep -Ei "godot|fatal exception" android.log | tail -45 || true' EXIT
adb shell monkey -p "$pkg" -c android.intent.category.LAUNCHER 1
sleep 25
adb exec-out screencap -p > menu.png
adb logcat -d > android.log
grep ECHO_MENU_READY android.log
for y in 369 391 403 380 415 370 425 360 450; do
  adb logcat -d > android.log
  if grep -q ECHO_VOYAGE_STARTED android.log; then break; fi
  adb shell input tap 640 "$y"
  sleep 2
  adb logcat -d > android.log
  if grep -q ECHO_VOYAGE_STARTED android.log; then break; fi
done
grep ECHO_VOYAGE_STARTED android.log
adb shell input swipe 190 470 190 315 1600
adb shell input swipe 820 310 970 260 760
sleep 8
adb exec-out screencap -p > island.png
adb shell pidof "$pkg"
adb logcat -d > android.log
if grep -E 'SCRIPT ERROR|SHADER ERROR|Program linking failed|FATAL EXCEPTION' android.log; then exit 1; fi
