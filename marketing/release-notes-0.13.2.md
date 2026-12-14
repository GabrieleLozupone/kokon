## Kokon 0.13.2

The app is now in Simplified and Traditional Chinese, translated by a contributor: thank you!

- **Simplified and Traditional Chinese** ([#68](https://github.com/GabrieleLozupone/kokon/pull/68)): every text of the app, in two versions: 简体中文 (Simplified, for mainland China and Singapore) and 繁體中文 (Traditional, written for Taiwan). Kokon follows your computer's language: Chinese set to Taiwan, Hong Kong or Macau, or to Traditional script, opens in Traditional; any other Chinese opens in Simplified. To change it: Settings → General → Language. Each version has its own glossary in `src/locales/`, so future text stays consistent.

**Updating from 0.13.1 or 0.13.0**: the app updates itself; your images, settings and models are kept. The What's new screen also repeats the two 0.13.1 items (6 GB cards, one percentage per image), for anyone coming straight from 0.13.0.

On macOS, if the first launch only says **The application "Kokon" can't be opened**, with just an OK button and no *Open Anyway* in System Settings, run `xattr -dr com.apple.quarantine /Applications/Kokon.app` in Terminal, then open Kokon. Details in the [README](https://github.com/GabrieleLozupone/kokon#macos-says-kokon-cannot-be-opened).

### Installing on Linux

```bash
sudo apt install ./Kokon_0.13.2_amd64.deb      # Ubuntu 22.04+, Debian 12+, Mint 21+
sudo dnf install ./Kokon-0.13.2-1.x86_64.rpm   # Fedora 40+
```

NVIDIA cards need the proprietary driver (the CUDA runtime comes with Kokon). AMD and Intel cards use Mesa's Vulkan driver.

### Known issue

AMD RX 6000 (RDNA2) cards: turn flash attention off in Settings → Performance (about 5x faster steps on an RX 6700 XT).

### Thanks

- @cgpiece for both Chinese translations, the glossaries, and the language detection by script and region ([#68](https://github.com/GabrieleLozupone/kokon/pull/68)).

### Downloads

| File | SHA-256 |
|---|---|
| `Kokon_0.13.2_x64-setup.exe` (Windows) | `673937072dc2b07087c828d1c0d60ef0f26c94c6a3daa5c7eab40ea01d228e6f` |
| `Kokon_0.13.2_aarch64.dmg` (Mac, macOS 15+) | `544b07a0615669e129a95fc8aea10c4a43bce5639966e9b9e570047f8bcab052` |
| `Kokon_0.13.2_amd64.deb` (Ubuntu, Debian, Mint) | `cf34fef68ef43a2baa7e5b48e27c40bec527538c225c16e9a42b5ecfc4443ecc` |
| `Kokon-0.13.2-1.x86_64.rpm` (Fedora) | `d64a7dd6a2e5ef1c6d90e4b5ef16629b326632cfda6b6caf00f8a7faa9649584` |
