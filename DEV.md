# Environnement de dev (fork perso)

Prérequis : Node 22.14+, pnpm 9 (`npm i -g pnpm@9.15.9`), Git for Windows, Visual Studio Build Tools (compilation de better-sqlite3).

```powershell
pnpm install          # une fois (puis, si Electron n'a pas son binaire : node apps/desktop/node_modules/electron/install.js)
pnpm dev:desktop      # serveur desktop sans login (7317) + UI Vite avec HMR (5317) + fenêtre Electron
pnpm dev              # idem sans fenêtre Electron, UI sur http://localhost:5317
```

- Les données de dev vivent dans `data/dev/` (ignoré par git), séparées d'un Sillage installé. Surcharge : `SILLAGE_DATA_DIR`.
- `pnpm dev:desktop` lance l'API en profil desktop (sans mot de passe, comme le vrai Sillage Desktop) : la fenêtre Electron est connectée d'office. Le serveur n'est pas surveillé : relancer la commande après un changement dans `apps/server` (l'UI se recharge seule).
- `pnpm dev` garde la page de connexion habituelle (création du compte par la visite guidée) et surveille le serveur.
- UI : `apps/web/src` (rechargement à chaud). Serveur : `apps/server/src` (redémarrage auto via tsx watch).
- Fermer la fenêtre Electron arrête tout.
- Récupérer les évolutions de Nicolas : `git fetch upstream && git merge upstream/main`.
- Paquet desktop complet (installeur) : voir `docs/desktop.md` et `.github/workflows/desktop.yml`.
