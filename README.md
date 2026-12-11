# BLOOD PHYSICS 3D (BETA)

A browser-based 3D ragdoll physics, gore, parkour, and multiplayer sandbox built with **Three.js**, **Web Audio**, and serverless **PeerJS WebRTC**.

## Beta Features
- **29 Animated Weapons & Tools**:
  - **12 Firearms**: 9mm Pistol, .357 Revolver, SMG, 12G Pump Shotgun, SPAS-12 Shotgun, Assault Rifle, AK-47 Rifle, Bolt-Action Sniper (with optical ADS scope), M79 Grenade Launcher, RPG, and more — featuring persistent physical shell casings, recoil patterns, and `[I]` / `[Tab]` Armory hotbar customization.
  - **8 Blades**: Katana, Combat Knife, Butterfly Knife, Tactical Tomahawk, Fire Axe, Machete, Cleaver, and Chainsaw.
  - **9 Props & Tools**: Gravity Grabber, Brass Knuckles, Cast Iron Pan, Baseball Bat, Crowbar, Sledgehammer, Frag Grenades, and more.
- **5 Playable Maps**: **Industrial Lab**, **Downtown City** (with moving traffic), **River Bridge**, **2-Story House** (with physics furniture & props), and **River Gorge** (with animated splashing water).
- **Parkour & Movement**: Sprinting, crouching, sliding, vaulting, wall-running, ledge climbing, fall damage with timed roll recovery, and ragdoll death cam.
- **Realistic Blood, Anatomy & Gore**: Limited dummy blood supply, arterial/organ hit detection, injury-specific stumbles and throat choking, dismemberment, curved body and wall blood decals, pooling, and dripping.
- **Clientside & Raytracing Settings (`[O]`)**: Toggleable Hybrid/Ultra RT reflections, raycast Global Illumination, soft shadows, dynamic eye adaptation, plus client-side spawn, blood scale, shell casing limit, FOV, and resolution scaling.
- **Serverless P2P Online Multiplayer**: PeerJS WebRTC rooms with 5-character room codes and one-click `?room=CODE` invite links.

## Controls
- **WASD**: Move · **Shift**: Sprint · **Space**: Jump / Wall-Run / Vault · **C / Ctrl**: Crouch / Slide / Roll (timed on landing)
- **LMB**: Fire / Slash / Punch / Grab & Launch · **RMB**: ADS / Heavy Attack / Drop
- **1–9** or **Mouse Wheel**: Switch hotbar weapons · **I / Tab**: Open Armory & Inventory
- **R**: Reload (or Respawn when dead) · **E**: Carry / Drop · **F**: Stash Prop · **G**: Inspect Weapon
- **Q**: Sandbox Spawner & Map Switcher · **O**: Clientside & Raytracing Settings · **T**: Bullet Time

## How to Play Locally
No Node.js or Python needed! Run the included Windows PowerShell static server from this folder:
```powershell
.\start-game.ps1
```
Then open **http://localhost:8080** in your browser.

## Coolify / Docker Deployment
This repo includes a lightweight Nginx container config (`Dockerfile` + `nginx.conf` on port `80`) ready for Coolify:
- Build pack: `dockerfile`
- Exposed port: `80`
- Healthcheck endpoint: `/health` (`200 ok`)
