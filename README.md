# Aura Link Arena

An original fighting card RPG with a progression campaign and a separate test profile. The game, fonts, portraits and movies are bundled in this folder. Keep them together.

## Launch the game

On Windows, extract the full archive and double-click **Play Arena.cmd**. The launcher uses Node.js, opens the local game and prints both addresses. Keep the console open while playing. Press Ctrl+C to stop it. No npm install is needed.

Launching again reopens a matching copy if it is already serving the game. If the port is occupied by a different service, the launcher tries the next 24 ports. It prints the actual links. Changing the port leaves previous browser saves at the old address.

| Where to play | Default address |
| --- | --- |
| Host PC | [Local game](http://127.0.0.1:18787/) |
| Device connected to your tailnet | Use the Tailscale link printed in the console |
| Test profile on this PC | [Sandbox](http://127.0.0.1:18787/index.html?test=1) |

You can also run `node server.mjs` from this folder. The server listens only on 127.0.0.1 and the detected Tailscale IPv4 address. Anyone who can reach the game through your tailnet can load the bundled files. There is no game login. The server has no save or upload endpoint.

- Run `node server.mjs --local-only` for loopback only.
- Run `node server.mjs --check` to test both addresses and all bundled files on the host. This check exits automatically. It cannot verify access from a second device.
- If the remote address fails, check whether Tailscale is connected on both devices and whether the tailnet policy and host firewall allow the printed TCP port. If no Tailscale address is detected, the launcher starts locally only. Restart after reconnecting Tailscale.
- Use the environment variable `ARENA_PORT` to select another port. Changing the port or address gives the browser a different storage location.

## Campaign and progression

The campaign opens by default and starts with six fighters. Story and Expeditions use no stamina. All rewards come from play. There are no real-money purchases.

- **Story** has 30 stages. Clear one to unlock the next. You earn 10 banner credits on each first clear and 2 per replay. Older campaign saves receive credit for their previous clears once.
- **Recruitment** tracks the nine story allies. Nara, Jin, Cleo, Roan, Sable, Basil, Iona, Neru and Aster join after stages 1, 3, 5, 8, 10, 15, 20, 25 and 30. Select them in Team to change your lineup.
- **Bonds** reward keeping a fighter on the team. Every five victories add 5% to that fighter's stats, up to 25% after 25 wins.
- **Mirror Rush** unlocks after stage 30. Defeat Zeph, Senna and Vex. The home screen tracks your fastest clear in turns without reviving.

## Expeditions

Start any route at any time. Each has three stages, its own progress, a combat rule and a collectible seal. First clears earn 20, 30 and 50 credits respectively. Replays earn 5. All victories also give XP, crystals and coins.

| Route | Battle rule | Permanent reward |
| --- | --- | --- |
| Foundry Run | Blaze orbs grant double energy to every fighter | Phoenix seal, +5% team ATK |
| Sunken Court | Link at least 5 orbs to recover an extra 6% HP | Leviathan seal, +5% team HP |
| Cloudbreak | Begin with 5 charge | Eagle seal, +5% team DEF |

Each seal applies to every team automatically. Completing the three routes earns 300 first-clear credits without advancing the main story.

## Summon banners

The six exclusive UR fighters are available only on their own banners using earned credits. One pull costs 10 credits and five cost 50. Neither ordinary gems nor the free test portal grant exclusive fighters.

| Banner | Exclusive pair |
| --- | --- |
| Fire & Flood | Rook and Maris |
| Stormwatch | Vesper and Talon |
| Midnight Frost | Eira and Cato |

Each banner has a separate counter that persists across sessions. A pull has a 20% chance to give a featured fighter. After four misses the next pull is guaranteed to give one. Featured pulls reset the counter and favor any member of the pair you still lack. A miss draws from the standard pool. Ten pulls on one banner guarantee both fighters.

## Battle controls

- Tap any orb on the glowing path for the full suggestion. Tap elsewhere for an automatic chain starting there. Drag for manual control and retrace one step to undo. Diagonals count. Rainbows match any type.
- Matching your fighter's type or collecting a rainbow gives double energy. At 7 energy you fire a Special. At 12 you fire an Ultimate. A chain of 6 or more heals 4% of team HP.
- Each chain of 4 or more builds the combo. A chain of 3 preserves it. Shorter chains break it. Damage increases by 10% per step after the first up to 50%. Every third step triggers a Link Burst with the next fighter against surviving enemies.
- Spend 5 charge on **Guard** to reduce incoming damage by 65% until the next enemy phase ends, or save 10 for your active skill. Watch for the red warning before a boss super attack.
- Tap an enemy portrait to target it. The first three fighters act on odd turns and the next three on even turns. **Auto** can choose paths, shield against boss supers and activate skills.

## Separate test profile

Open `/index.html?test=1` on the same host to use the previous sandbox save. A new test profile has 42 non-exclusive fighters, unrestricted Story stages and free standard summons, training and revives. Banner credits must still be earned. Campaign and sandbox progress are separate.


## Active skills

Each orb adds one point to a shared 10-point meter. When full, tap **Activate** before linking or save the charge for another fighter. Activating a skill leaves your attack available. Each fighter also has a passive and a leader skill. Open their card to see both.

| Type | Active | Effect |
| --- | --- | --- |
| Blaze | Solar Forge | Deal 60% more damage this attack |
| Tide | Moonwell | Restore 25% of team HP |
| Umbra | Event Horizon | Ignore defense and land a critical hit |
| Gale | Sky Spiral | Gain 6 energy this attack |
| Volt | Arc Relay | Change four center orbs into rainbows |

Leaders appear on first attempts at the opening stage and uncleared bosses, plus occasional battles. Kairo, Senna, Vex, Zeph, Lyra and Brakk have dedicated entrance movies. Specials and Ultimates combine fighter art with elemental attack footage. Turning off videos retains a brief illustrated cut-in. Tap a movie to skip it or turn off **Fighter videos** in Settings.

## Personal roster and saves

Use **Import roster** to create fighters from your own PNG, JPEG, WebP or GIF pictures. Select matching videos in the same file picker. For example, `Nova.png`, `Nova.special.mp4` and `Nova.ultimate.webm` create one fighter. Use distinct names up to 24 characters. Each new fighter starts at SSR. Select their card in Custom roster to edit the type, passive, moves or media.

Progress and personal media are stored per browser and address. Test and standard profiles use separate storage. Use **Settings → Backup** to transfer progress manually. Loading a backup replaces the current profile. Media must be added again on the receiving device. Private browsing and clearing site data can remove saves.

## Project files

- `index.html` contains the game. Opening it directly starts the standard campaign.
- Nine PNG sheets contain original art for 48 fighters, enemies, six regions and attack effects. The `clips` folder contains 17 movies for entrances, active skills, attacks and Link Bursts.
- Bangers and Nunito are bundled with their licenses. For an Android wrapper, copy the HTML, PNGs, WOFF2 fonts, font licenses and clips folder into the web directory.
- `server.mjs` serves only the game files and supports video range requests.
- Run `node combat.test.cjs` to check randomized orb paths, gravity and ability activation.
- Run `node server.test.mjs` to check duplicate launches and port conflicts.
- Run `node campaign.test.cjs` to check progression, save migration, routes and banner guarantees.
