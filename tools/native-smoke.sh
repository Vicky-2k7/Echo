set -euo pipefail
pkg=adventure.meridian.nativegame.preview18
adb install Echo-native.apk
adb logcat -c
trap 'adb logcat -d > android.log; grep -Ei "godot|fatal exception" android.log | tail -45 || true' EXIT
adb shell monkey -p "$pkg" -c android.intent.category.LAUNCHER 1
sleep 25
adb exec-out screencap -p > menu.png
adb logcat -d > android.log
grep ECHO_MENU_READY android.log
button() {
  local tag="$1" coords
  for n in {1..12}; do
    adb logcat -d > android.log
    coords=$(awk -v tag="$tag" '$0 ~ ("ECHO_BUTTON " tag " ") {pair=$(NF-1)" "$NF} END {print pair}' android.log)
    if [[ -n "$coords" ]]; then
      adb shell input tap $coords
      sleep 3
      return
    fi
    sleep 1
  done
  echo "No control $tag"
  exit 1
}
button NEW
adb logcat -d > android.log
grep ECHO_VOYAGE_STARTED android.log
sleep 9
adb shell input tap 640 330
sleep 2
adb shell input swipe 190 470 190 315 1600
adb shell input swipe 820 310 970 260 760
sleep 8
adb exec-out screencap -p > island.png
tap() { adb shell input tap "$1" "$2"; sleep 2; }
tap 1216 59
button HOME
sleep 2
button PRACTICE
button FIRST
for n in {0..9}; do
  sleep 3
  adb exec-out screencap -p > "practice-$n.png"
  adb logcat -d > android.log
  grep "ECHO_REHEARSE $n" android.log
  if (( n < 9 )); then tap 1216 59; button NEXT; fi
done
tap 1216 59
button SETTINGS
adb exec-out screencap -p > settings.png
button BACK
adb shell pidof "$pkg"
adb logcat -d > android.log
if grep -E 'SCRIPT ERROR|SHADER ERROR|Program linking failed|FATAL EXCEPTION' android.log; then exit 1; fi
