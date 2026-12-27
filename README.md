# Spielhalle

Eine begehbare 3D-Spielhalle im Browser mit zehn spielbaren Retro-Automaten.

| Automat | Im Stil von |
|---|---|
| Mampfer | Pac-Man |
| Alien-Angriff | Space Invaders |
| Asteroiden | Asteroids |
| Mauerbrecher | Breakout |
| Blockfall | Tetris |
| Schlange | Snake |
| Ping 72 | Pong |
| Froschsprung | Frogger |
| Fassalarm | Donkey Kong |
| Turbopiste | OutRun |

## Starten

`index.html` im Browser öffnen. Es gibt keinen Build-Schritt. Three.js und die Schriften werden aus dem Netz geladen, eine Internetverbindung ist also nötig.

## Steuerung

- **Laufen:** WASD oder Pfeiltasten, umsehen mit der Maus
- **Benutzen:** `E` (Automat, Musikbox, Brauseautomat)
- **Automat verlassen:** `Esc` oder `Q`
- **Pause:** `P`, **Ton:** `M`, **Liste aller Automaten:** `L`
- **Handy:** Joystick und Knöpfe auf dem Bildschirm, Automaten antippen

Die Tasten des jeweiligen Spiels stehen beim Spielen am unteren Rand. Rekorde werden nur im eigenen Browser gespeichert.

## Aufbau

- `js/engine.js`: Ton, Musik, Eingabe und Automatenlogik
- `js/spiele1.js`, `js/spiele2.js`: die zehn Spiele
- `js/halle.js`: Raum, Automaten und Deko in 3D
- `js/main.js`: Laufen, Kamera, Bedienung
- `stil.css`: Oberfläche
