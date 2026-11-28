# Android Flavors and Signing (Day 14)

## Flavors

The file `android/app/build.gradle.kts.example` contains the flavor block to merge into the generated `android/app/build.gradle.kts` inside the existing `android {}` block. Do not replace the generated Gradle file wholesale.

After merging, run:

```bash
flutter pub get
flutter build apk --flavor development --release
flutter build apk --flavor production --release
```

The workflow currently builds the default release APK. Update its build command to `flutter build apk --flavor production --release` after you have merged the flavor configuration.

## Signing

Generate a private upload key locally (keep the file outside Git):

```bash
keytool -genkey -v -keystore ~/clinic-upload-key.jks -keyalg RSA -keysize 2048 -validity 10000 -alias clinic-upload
```

Create `android/key.properties` locally with `storePassword`, `keyPassword`, `keyAlias`, and `storeFile`. Add `key.properties` and `*.jks` to `.gitignore`. Configure Gradle release signing to read those values. Never paste passwords or keystore files into chat or commit them to GitHub. For CI, store them as GitHub Actions Secrets and decode the keystore from a base64 secret during the workflow.

A signed production artifact is not created until you personally configure a keystore and Gradle signing. The unsigned/debug-signed release build is for training preview only.
