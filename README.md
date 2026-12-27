# Foundry Fixes

Small workarounds for bugs in other Foundry VTT modules. Requires libWrapper.

## Install

In Foundry's Setup screen: **Add-on Modules** > **Install Module**, and paste this into **Manifest URL**:

    https://github.com/DeadSith/Foundry-fixes/releases/latest/download/module.json

Updates then show up when you check for updates on that screen.

## Fixes

| Fix | Problem | Remove when |
|---|---|---|
| `fixes/vision-5e-recursion.mjs` | "too much recursion" on unlinked tokens that are dead, unconscious, etc. (Vision 5e 3.2.3) | [Vision 5e #196](https://github.com/dev7355608/vision-5e/issues/196) is fixed |
| `fixes/vision-5e-senses-without-vision.mjs` | midi-qol says a token with vision off can't see in the dark, because Vision 5e deletes its darkvision and other senses (Vision 5e 3.2.3, midi-qol 14.7.5). Needs midi-qol's *Force vision when checking* (Rules tab) | Vision 5e keeps the senses of tokens without vision, or midi-qol reads them from the actor |

## Adding a fix

1. Add one file to `fixes/`, with a comment on the cause and a link to the upstream issue. Return early if the patched module is not active.
2. List it in `esmodules` in `module.json`, and raise `version`.
3. Add a row to the table above.
4. Release it (below).

## Releasing

Commit, tag the commit with the version in `module.json`, and push both:

    git tag v1.0.2
    git push origin main v1.0.2

GitHub Actions checks the module and publishes the release. To run the same checks first: `node .github/check.mjs`.

Don't develop inside Foundry's `Data/modules`: an update deletes the module's folder, including `.git`. Keep the repository elsewhere and link it there.
