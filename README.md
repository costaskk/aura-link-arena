# Aura Link Arena

An original fighting card RPG with a free test mode and a separate standard campaign. The game, fonts, portraits and movies are bundled in this folder. Keep them together.

## Launch the test server

On Windows, extract the full archive and double-click **Play Arena.cmd**. The launcher uses Node.js, opens the local game and prints both addresses. Keep the console open while playing. Press Ctrl+C to stop it. No npm install is needed.

Launching again reopens a matching copy if it is already serving the game. If the port is occupied by a different service, the launcher tries the next 24 ports. It prints the actual links. Changing the port leaves previous browser saves at the old address.

| Where to play | Default address |
| --- | --- |
| Host PC | [Local game](http://127.0.0.1:18787/) |
| Device connected to your tailnet | Use the Tailscale link printed in the console |
| Standard campaign on this PC | [Standard mode](http://127.0.0.1:18787/index.html) |

You can also run `node server.mjs` from this folder. The server listens only on 127.0.0.1 and the detected Tailscale IPv4 address. Anyone who can reach the game through your tailnet can load the bundled files. There is no game login. The server has no save or upload endpoint.

- Run `node server.mjs --local-only` for loopback only.
- Run `node server.mjs --check` to test both addresses and all bundled files on the host. This check exits automatically. It cannot verify access from a second device.
- If the remote address fails, check whether Tailscale is connected on both devices and whether the tailnet policy and host firewall allow the printed TCP port. If no Tailscale address is detected, the launcher starts locally only. Restart after reconnecting Tailscale.
- Use the environment variable `ARENA_PORT` to select another port. Changing the port or address gives the browser a different storage location.

## Play

A fresh test profile has all 33 fighters and 30 story stages unlocked. Summons, revives, training, awakening and stage entry cost nothing. You still need to reach a fighter's current level cap to awaken them. Standard mode uses earned resources. Neither mode uses real money.

**Mirror Rush** pits your team against Zeph, Senna and Vex. The home screen tracks your fastest clear in turns without reviving.

- Tap any orb on the glowing path to take the whole suggestion. Tap elsewhere for an automatic chain starting there. Drag for manual control and retrace one step to undo. Diagonals count. Rainbow orbs match any type.
- Matching your fighter's type or collecting a rainbow gives double energy. At 7 energy you fire a Special. At 12 you fire an Ultimate. A chain of 6 or more heals 4% of team HP.
- Each consecutive chain of at least 4 adds 10% damage after the first, up to 50%. Shorter chains break the streak. Remaining orbs fall into the spaces you clear.
- Select an enemy by tapping its portrait. The first three fighters act on odd turns and the next three on even turns. Tap **Auto** to let the game choose paths and activate charged skills.

## Active skills

Each orb adds one point to a shared 10-point meter. When full, tap **Activate** before linking or save the charge for another fighter. Activating a skill leaves your attack available. Each fighter also has a passive and a leader skill. Open their card to see both.

| Type | Active | Effect |
| --- | --- | --- |
| Blaze | Solar Forge | Deal 60% more damage this attack |
| Tide | Moonwell | Restore 25% of team HP |
| Umbra | Event Horizon | Ignore defense and land a critical hit |
| Gale | Sky Spiral | Gain 6 energy this attack |
| Volt | Arc Relay | Change four center orbs into rainbows |

Lead with Kairo, Senna, Vex, Zeph, Lyra or Brakk to see their entrance. Each active has an elemental movie. Tap a movie to skip it or turn off **Fighter videos** in Settings.

## Personal roster and saves

Use **Import roster** to create fighters from your own PNG, JPEG, WebP or GIF pictures. Select matching videos in the same file picker. For example, `Nova.png`, `Nova.special.mp4` and `Nova.ultimate.webm` create one fighter. Use distinct names up to 24 characters. Each new fighter starts at SSR. Select their card in Custom roster to edit the type, passive, moves or media.

Progress and personal media are stored per browser and address. Test and standard profiles use separate storage. Use **Settings → Backup** to transfer progress manually. Loading a backup replaces the current profile. Media must be added again on the receiving device. Private browsing and clearing site data can remove saves.

## Project files

- `index.html` contains the game. Opening it directly starts the standard campaign.
- The five PNG sheets contain the original fighter and enemy art. The `clips` folder contains six entrance videos and five active effects.
- Bangers and Nunito are bundled with their licenses. For an Android wrapper, copy the HTML, PNGs, WOFF2 fonts, font licenses and clips folder into the web directory.
- `server.mjs` serves only the game files and supports video range requests.
- Run `node combat.test.cjs` to check randomized orb paths, gravity and ability activation.
- Run `node server.test.mjs` to check duplicate launches and port conflicts.
