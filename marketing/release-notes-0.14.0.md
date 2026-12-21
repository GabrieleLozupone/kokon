## Kokon 0.14.0

Kokon now runs on the latest stable-diffusion.cpp. Upstream changed the engine's API, so 0.14 comes with an engine of its own: it is downloaded once when you update, and that step can't be skipped.

- **New engine** ([kokon014-1268-aa5920d](https://github.com/GabrieleLozupone/stable-diffusion.cpp/releases/tag/kokon014-1268-aa5920d)): upstream stable-diffusion.cpp plus Kokon's text generation for Prompt+. On our test machine (RTX 5070 Ti) edits are about 6 % faster, brushed edits about 20 % and Quality text-to-image about 13 %. Prompt+ writes at the same speed.
- **Russian** ([#75](https://github.com/GabrieleLozupone/kokon/pull/75)): the whole app, translated by a contributor. To change language: Settings → General → Language.
- **Layers and Select use less memory** ([#72](https://github.com/GabrieleLozupone/kokon/issues/72)): the selection model is loaded once and freed when you leave, full-size canvases are freed right away. Long sessions on Linux could reach 19 GB and freeze.
- **Intel graphics on Linux** ([#62](https://github.com/GabrieleLozupone/kokon/discussions/62)): Intel GPUs are detected, setup picks the Vulkan engine, and a missing NVIDIA driver is reported as such instead of "model file could not be opened". Not tested on Intel hardware yet: reports welcome.

**Updating from 0.13**: the app updates itself; images, settings and models are kept. At the first start the What's new screen downloads the new engine (Windows/Linux with NVIDIA: about 1 GB with its CUDA runtime; Vulkan and Mac: 30-45 MB). The 0.13 engine stays where it was, so reinstalling 0.13.2 still works if something goes wrong.

Tested in the app on Windows with an NVIDIA card. Macs, Linux, AMD/Intel (Vulkan) and 6-8 GB NVIDIA cards passed the engine's build checks but not a full run in the app: if something breaks, open an issue with the log from Settings → Diagnostics.

On macOS, if the first launch only says **The application "Kokon" can't be opened**, with just an OK button and no *Open Anyway* in System Settings, run `xattr -dr com.apple.quarantine /Applications/Kokon.app` in Terminal, then open Kokon. Details in the [README](https://github.com/GabrieleLozupone/kokon#macos-says-kokon-cannot-be-opened).

### Installing on Linux

```bash
sudo apt install ./Kokon_0.14.0_amd64.deb      # Ubuntu 22.04+, Debian 12+, Mint 21+
sudo dnf install ./Kokon-0.14.0-1.x86_64.rpm   # Fedora 40+
```

NVIDIA cards need the proprietary driver (the CUDA runtime comes with Kokon). AMD and Intel cards use Mesa's Vulkan driver.

### Known issue

AMD RX 6000 (RDNA2) cards: turn flash attention off in Settings → Performance (about 5x faster steps on an RX 6700 XT).

### Thanks

- @VladislavShy26 for the Russian translation ([#75](https://github.com/GabrieleLozupone/kokon/pull/75)).
- @yoannad for the memory report with numbers ([#72](https://github.com/GabrieleLozupone/kokon/issues/72)).
- Marc (@digicrea) for the Intel Arc report ([#62](https://github.com/GabrieleLozupone/kokon/discussions/62)).
- @iwr-redmond for pushing the engine update ([#70](https://github.com/GabrieleLozupone/kokon/discussions/70)).

### Downloads

| File | SHA-256 |
|---|---|
| `Kokon_0.14.0_x64-setup.exe` (Windows) | `2b54fdbd9a084e4f5d25755ffa538a66cafa4ceb00689a018f6096f443fda62d` |
| `Kokon_0.14.0_aarch64.dmg` (Mac, macOS 15+) | `8995de1b9b550f56de88fda717874c4052f47f78a3135ff7095f4d148cd89227` |
| `Kokon_0.14.0_amd64.deb` (Ubuntu, Debian, Mint) | `14da0591df0278cd7530b71ce82d9f73b2c62b76aba0bb99def8359bddf7895d` |
| `Kokon-0.14.0-1.x86_64.rpm` (Fedora) | `0d23431ca23b2ca97b23a5e4ce872d92f3a41da14a7dc1a53ab25636473cc8b7` |
