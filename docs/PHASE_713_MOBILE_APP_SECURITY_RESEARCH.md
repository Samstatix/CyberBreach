# Phase 713 — Mobile Application Security Research

## Objective

Add a mobile security pathway covering Android and iOS using OWASP's mobile standards, maintained reference-app catalogue and open-source static/dynamic analysis tools.

## Public knowledge and training apps added

- **OWASP MASVS** — baseline mobile application security and privacy verification standard.
- **OWASP MASTG** — mobile application security testing guide and versioned test cases.
- **OWASP MASTG Reference Applications** — curated Android/iOS training app catalogue with current/deprecated status.
- **AndroGoat** and **DIVA Android** — intentionally vulnerable Android training applications.
- **DVIA-v2** and **iGoat-Swift** — iOS training applications.

## Tools added

- MobSF — mobile application static and dynamic analysis.
- Frida — dynamic instrumentation.
- JADX — Android DEX/APK decompilation.
- Apktool — Android APK resource and smali analysis.
- Objection — authorised runtime mobile exploration.
- Androguard — Android package and DEX reverse engineering.

## Learning pathway

**Assess an Android app with OWASP MASTG** covers app build provenance, isolated emulator setup, MASVS controls, static analysis, manifest and permission review, runtime observation, evidence capture and retesting.

The public reference catalogue also exposes iOS learning resources; a later iOS-specific practical pathway can build on the same MASVS/MASTG foundations.

## Safety and privacy

- Use only intentionally vulnerable reference apps or applications you own/are explicitly authorised to assess.
- Run APKs/IPAs in dedicated emulators or test devices, never on a personal device containing real accounts or private data.
- Do not upload private/proprietary apps to public scanning services.
- Dynamic instrumentation can alter runtime behaviour; record app build, emulator, tool version and test scope.
- Decompilation output and scanner findings require manual validation.
- Use synthetic accounts and data; do not target production mobile backends or third-party services.

## Official references

- OWASP Mobile Application Security: https://mas.owasp.org/
- OWASP MASTG reference apps: https://mas.owasp.org/MASTG/apps/
- OWASP MASTG tools: https://mas.owasp.org/MASTG/tools/
- AndroGoat: https://github.com/satishpatnayak/AndroGoat
- DIVA Android: https://github.com/payatu/diva-android
- DVIA-v2: https://github.com/prateek147/DVIA-v2
- iGoat-Swift: https://github.com/OWASP/iGoat-Swift
- MobSF: https://github.com/MobSF/Mobile-Security-Framework-MobSF
- Frida: https://frida.re/
- JADX: https://github.com/skylot/jadx
- Apktool: https://github.com/iBotPeaches/Apktool
- Androguard: https://github.com/androguard/androguard

## Verification

Regression tests check mobile resource IDs, tool IDs and the mobile assessment pathway. CI and security assurance workflows include this branch.
