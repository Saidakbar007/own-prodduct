#!/usr/bin/env bash
# Ставит приложение на эмулятор и проверяет, что первый экран открылся и ничего не упало.
set -euo pipefail
app=io.github.saidakbar007.newlife
adb install -r web/android/app/build/outputs/apk/debug/app-debug.apk
adb logcat -c
adb shell am start -W -n "$app/.MainActivity"
for _ in $(seq 1 20); do
  sleep 3
  # Медленный эмулятор теряет первый запуск и остаётся на своём экране: просим открыть ещё раз.
  adb shell am start -n "$app/.MainActivity" >/dev/null 2>&1 || true
  adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1 || continue
  if adb shell cat /sdcard/ui.xml | grep -qi 'Начать'; then
    sleep 3
    # Смотрим падения только нашего приложения: сам uiautomator на эмуляторе тоже иногда падает.
    if adb logcat -d | grep -E "E Capacitor/Console|AndroidRuntime: Process: $app|Fatal signal .*newlife"; then echo "Экран открылся, но в журнале ошибки"; exit 1; fi
    # Виджет «Следующее дело» должен быть в списке телефона.
    if ! adb shell dumpsys appwidget | grep -q NextDeedWidget; then echo "Виджета нет в списке"; exit 1; fi
    echo "Первый экран открылся"
    exit 0
  fi
done
echo "Первый экран не появился"
adb shell cat /sdcard/ui.xml || true
adb logcat -d | grep -E "Capacitor|AndroidRuntime|chromium" | tail -60
exit 1
