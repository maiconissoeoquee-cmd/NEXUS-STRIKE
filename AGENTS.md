# Project notes for coding agents

- Keep the game mobile-first and fully playable without external services.
- Preserve the GLB filenames and manifest paths unless the user asks to change them.
- Keep a fallback scene so missing or invalid GLBs never prevent startup.
- Run \`npm run build\` after code changes.
- Android is generated in CI with Capacitor; do not commit the generated android/ directory.
