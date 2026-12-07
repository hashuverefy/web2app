# Web2App (Android app ekakin APK hadana system eka)

Phone eke app ekak: Website link + name + logo (+ package name) dunnama signed APK ekak hadala denawa.
Website / server ona naha. Okkoma wada karanne GitHub Actions walin.

## Setup

1. GitHub eke PUBLIC repo ekak hadanna, me folder eke okkoma files upload karanna (.github folder eka ekka).
   Repo Settings > Actions > General > Workflow permissions = "Read and write"

2. Upload karapu gaman "Build Generator App" workflow eka auto run wenawa (Actions tab eke balanna).
   Iwara unama repo eke Releases walin **Web2App.apk** download karala phone ekata install karanna.
   (Phone eke "Install unknown apps" allow karanna ona wenawa.)

3. GitHub token ekak hadanna (Settings > Developer settings > Fine-grained tokens):
   - Me repo eka withrak select karanna
   - Permissions: Contents = Read and write, Actions = Read and write

4. Web2App app eka open karala Settings tab eke danna:
   GitHub username, repo name, branch (main), token. "Test connection" click karanna.

5. Create tab eke link, name, logo dala **Generate App**. My apps tab eke 4-6 min wala APK eka ready wenawa, Download click karanna.

## APK signing (optional, hodai)
Ekkapara keystore ekak hadala repo secrets wala danna (hodata save karaganna):

    keytool -genkeypair -v -keystore release.keystore -alias web2app -keyalg RSA -keysize 2048 -validity 10000

Base64:
- Linux/Termux: base64 -w0 release.keystore
- Mac:          base64 -i release.keystore
- Windows PS:   [Convert]::ToBase64String([IO.File]::ReadAllBytes("release.keystore"))

Repo Settings > Secrets and variables > Actions:
    KEYSTORE_BASE64   = base64 output eka
    KEYSTORE_PASSWORD = password eka
    KEY_ALIAS         = web2app
    KEY_PASSWORD      = (optional)

Secrets nathnam APK eka temporary key ekakin sign wenawa (wada, hari aluth version eka paranata uda install karanna ba).

## Hadana apps wala features
- Offline page, splash screen (logo eken), loading bar
- Back button handling (double back to exit), external links phone eke browser/app ekakin open
- Custom package name

## Notes
- Token eka phone eke app eke witharai thiyenne. Wena kenekta denna epa.
- Download links GitHub Releases walin enawa. Parana releases delete karanna.
- jobs/ folder eke logo files gevenawa, kalin kalata delete karanna puluwan.
