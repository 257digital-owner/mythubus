# MYTHUBUS Handoff

**Created by 257digital**  
© 2026 257digital. All rights reserved.

## Open and test

The browser build is served locally on port 5173. In this session, use the forwarded preview URL provided after starting the development server.

To run it again from the project directory:

```bash
npm install
npm run dev
```

## Current implementation

- Branded menu, loading, credits, settings, and pause views.
- Responsive dimension selector and six 3D scenes.
- Three.js movement, basic combat, simple enemy pursuit, a dialogue interaction, and a mechanism interaction.
- Six atmosphere presets, bundled backdrop images, configurable Three.js particle fields, and animated sprite-sheet effects.
- Original asset-pack files are preserved under `public/assets/`.

## Controls

- **WASD:** move
- **Space / F:** attack
- **E:** interact with nearby character
- **Escape:** pause
- **Touch:** on-screen direction pad and attack

## Build check

Run `npm run build` for a production build. The current build succeeds, with a Vite warning about the large bundled Three.js output.

## Next development

The current scenes are playable prototypes. Continue by implementing the officially defined opening, path-dependent trials, full six-path combat, persistent saves, faction and relationship state, boss phases, and ending requirements without changing the established lore.
