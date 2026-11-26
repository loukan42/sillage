# Environnement de dev (fork perso)

Prérequis : Node 22.14+, pnpm 9 (`npm i -g pnpm@9.15.9`), Git for Windows, Visual Studio Build Tools (compilation de better-sqlite3).

```powershell
pnpm install          # une fois (puis, si Electron n'a pas son binaire : node apps/desktop/node_modules/electron/install.js)
pnpm dev:desktop      # serveur (7317) + UI Vite avec HMR (5317) + fenêtre Electron
pnpm dev              # idem sans fenêtre Electron, UI sur http://localhost:5317
```

- Les données de dev vivent dans `data/dev/` (ignoré par git), séparées d'un Sillage installé. Surcharge : `SILLAGE_DATA_DIR`.
- Premier lancement : la visite guidée crée le compte admin (le mode dev n'utilise pas le profil desktop sans mot de passe).
- UI : `apps/web/src` (rechargement à chaud). Serveur : `apps/server/src` (redémarrage auto via tsx watch).
- Fermer la fenêtre Electron arrête tout.
- Récupérer les évolutions de Nicolas : `git fetch upstream && git merge upstream/main`.
- Paquet desktop complet (installeur) : voir `docs/desktop.md` et `.github/workflows/desktop.yml`.
