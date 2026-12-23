# Android acceptance checklist

## Android Emulator · Spark35

Use the dedicated Android 15 Google Play x86_64 virtual device on this Windows workstation. The Google Android Emulator and SDK sit under the ignored `.venv/android` directory. This is emulator testing. The commands assume the existing local AVD and a project environment with Playwright installed. From the repository root in PowerShell, start the emulator in one terminal.

```powershell
$env:ANDROID_HOME = (Resolve-Path .venv/android).Path
$env:ANDROID_AVD_HOME = "$env:ANDROID_HOME\avd"
$env:ANDROID_EMULATOR_HOME = "$env:ANDROID_HOME\user"
& "$env:ANDROID_HOME\emulator\emulator.exe" -avd Spark35 -port 5576 -no-snapshot -no-metrics -gpu swiftshader -feature -Vulkan
```

Once booted, use another PowerShell terminal to open the public app. Select Chrome without an account if prompted. Keep only the test page in the foreground.

```powershell
$adb = (Resolve-Path .venv/android/platform-tools/adb.exe).Path
& $adb -s emulator-5576 shell am start -a android.intent.action.VIEW -d https://studyspark-ai-y5dl.onrender.com/ -p com.android.chrome
```

For a separate file-picker check, run `& $adb -s emulator-5576 push Kesar.pdf /sdcard/Download/Kesar.pdf`. Tap Upload PDF, Import a PDF, Downloads and Kesar.pdf. Verify the trees and water tanks in the draft. Close without saving.

The automated replay uses real public AI requests and consumes quota. The optional reset flag erases this origin's StudySpark notes and progress in the dedicated emulator before replay. Use it only for disposable data. The script sends touch events and supplies PDF bytes to the file input. It writes native screen captures under `screenshots/android-*`. Shut down the AVD after review.

```powershell
.venv\Scripts\python -X utf8 -u kesar_test.py --live --android --reset-emulator-test
& $adb -s emulator-5576 emu kill
```

## Optional physical device checklist

Use a physical Android phone with current Chrome. Record model, OS, Chrome version, time and connection. Use a dedicated regular browser profile so existing study history stays untouched. Do not use incognito for the restart check.

## Connect a phone to this Windows computer

1. Use your own unlocked Android phone and a USB cable that supports data. Open Settings, then About phone. Tap Build number seven times and enter the phone PIN on the phone if asked. On Samsung look inside Software information. Search Settings for Developer options if the menu differs.
2. Open Developer options, often under System. Enable USB debugging. Connect to the PC directly and keep the display unlocked. If necessary select File transfer in USB preferences.
3. Open Chrome on the phone. On this computer open PowerShell and run the following from the project directory. The local copy of Google's [Platform Tools](https://developer.android.com/tools/releases/platform-tools) is excluded from Git.

```powershell
Set-Location -LiteralPath 'D:\StudySpark AI'
& .\.venv\android\platform-tools\adb.exe devices
```

4. Accept the debugging fingerprint on the phone only if you trust this PC. Run the command again. A row ending in `device` means ready. For `unauthorized`, unlock and approve the prompt. For an empty list try another data cable or USB port and check the [manufacturer's Windows USB driver](https://developer.android.com/studio/run/oem-usb). Keep serial numbers and authorization details private.
5. Open the [live website](https://studyspark-ai-y5dl.onrender.com/) in Chrome on your phone. In desktop Chrome open `chrome://inspect/#devices`, enable Discover USB devices, and look for the StudySpark tab. Inspection is optional. For assisted testing, reply **connected** with the phone unlocked and that tab open.
6. After the checks below, disconnect and turn USB debugging off. Revoke USB debugging authorizations if this computer should no longer have access.

## Run these tests

1. Download [Kesar.pdf](https://github.com/nainmanoj713-cyber/StudySpark-AI/raw/refs/heads/main/Kesar.pdf) to Downloads. Open [StudySpark](https://studyspark-ai-y5dl.onrender.com/). Time first dashboard visibility and a reload separately.
2. In portrait, open the menu and visit each of the eight views. Verify back navigation through the menu, both themes and both languages. Check Water Cycle changes to जल चक्र. Rotate to landscape, increase Chrome text size to 150%, and check for cut-off buttons and horizontal scrolling.
3. Choose Add notes, import Kesar.pdf through Files and inspect both pages. Expect 12 April 2025, Mira, 37 mango and 14 lemon trees, six blue tanks, 250 litres each and Friday water levels. Save. Repeat separately with a scan containing only an image. Expect a readable-text warning.
4. Generate the English guide. Open a source for each section. Switch to Hindi before generating its guide. Expect no stale English summary. Compare the Hindi numbers and names to the original English. Switch back twice and confirm saved guides appear without regeneration.
5. Ask how many mango trees were planted (37, page 1) and जल स्तर किस दिन मापा गया? (Friday, page 2). Open each source. Ask the budget in both languages. Expect no amount or source. Check the on-screen keyboard does not cover Send.
6. Generate Medium, five questions. Check against the document. Miss one deliberately. Check four out of five, 80%, then Smart Revision. Expand the single missed topic in the personalized plan. Retry just that concept correctly.
7. Reload. Confirm no outstanding topic, 80% first attempt, 83.33% overall with 5/6, and 90% average attempt. Close Chrome fully and reopen the same URL. Confirm the note, guides and both attempts persist.
8. Test a slow connection. Double tap Generate and verify only one loading state. Switch off connectivity before sending a new question, check the recovery message and saved data, reconnect and retry. Do not force a quota error on the public service.
9. Enable TalkBack. Check menu labels, language, upload, disclosure controls, answer choices, busy and error announcements. Report each step as passed, failed or skipped with screenshots and no personal notes.
