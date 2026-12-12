## Kokon 0.13.1

Graphics cards with 6 GB, one percentage per image, and the Spanish text reviewed by a native speaker. All three come from contributors: thank you!

- **Graphics cards with 6 GB** ([#66](https://github.com/GabrieleLozupone/kokon/pull/66)): Kokon already gave cards below 8 GB its lightest preset, and now it is tested there: an RTX 3050 6 GB ran text to image, the larger sizes and edits with no out-of-memory. On cards below 7 GB the image is now decoded in smaller pieces (384 px tiles) from the start, so the decode no longer fails first and has to retry. 8, 12 and 16 GB cards and Macs are unchanged. The 6–8 GB preset stays in beta; if you try it on another card (an RTX 2060, a laptop), tell us how it runs in an issue.
- **One percentage per image** ([#65](https://github.com/GabrieleLozupone/kokon/pull/65)): the large card and the thumbnail in the strip below could show different progress for the same image (20 % next to 90 %) when you opened another image and came back. They now share one clock, started when the image leaves the queue, so they always agree.
- **Spanish, reviewed** ([#63](https://github.com/GabrieleLozupone/kokon/pull/63)): a native speaker from Latin America went through the Spanish text of the app, choosing words that read well in Latin America and in Spain (Agregar, presiona, Enter…), and recorded the choices in the glossary for future text.

**Updating from 0.13.0**: the app updates itself; your images, settings and models are kept.

On macOS, if the first launch only says **The application "Kokon" can't be opened**, with just an OK button and no *Open Anyway* in System Settings, run `xattr -dr com.apple.quarantine /Applications/Kokon.app` in Terminal, then open Kokon. Details in the [README](https://github.com/GabrieleLozupone/kokon#macos-says-kokon-cannot-be-opened).

### Installing on Linux

```bash
sudo apt install ./Kokon_0.13.1_amd64.deb      # Ubuntu 22.04+, Debian 12+, Mint 21+
sudo dnf install ./Kokon-0.13.1-1.x86_64.rpm   # Fedora 40+
```

NVIDIA cards need the proprietary driver (the CUDA runtime comes with Kokon). AMD and Intel cards use Mesa's Vulkan driver.

### Known issue

AMD RX 6000 (RDNA2) cards: turn flash attention off in Settings → Performance (about 5x faster steps on an RX 6700 XT).

### Thanks

- @almirjakubaitis for the 6 GB work, measured on a 24 GB card with a 6 GB budget and then on a real RTX 3050 ([#66](https://github.com/GabrieleLozupone/kokon/pull/66)).
- @iamskeole for finding and fixing the two clocks ([#65](https://github.com/GabrieleLozupone/kokon/pull/65)).
- @acalexanderac for the native-speaker review of the Spanish text ([#63](https://github.com/GabrieleLozupone/kokon/pull/63)).

### Downloads

| File | SHA-256 |
|---|---|
| `Kokon_0.13.1_x64-setup.exe` (Windows) | `a00c78e8e23e6fcecdeb445606e907dab8ee8d25ab49ad61e832a50077504c9f` |
| `Kokon_0.13.1_aarch64.dmg` (Mac, macOS 15+) | `c4fa6aa8f61d8598cd4719595f0452d225b3403a7bc2ae7294a03d0fe428843d` |
| `Kokon_0.13.1_amd64.deb` (Ubuntu, Debian, Mint) | `862282dfa5677154c6bbd270c4183dce00fc95c618789659a56f47dc00124086` |
| `Kokon-0.13.1-1.x86_64.rpm` (Fedora) | `d86982507eb0c56dec6549a2be120c77602bd1f48392826e2f249f4379aea91f` |
