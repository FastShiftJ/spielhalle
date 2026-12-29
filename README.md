# Spielhalle

Eine begehbare 3D-Spielhalle im Browser mit elf eigenen Arcade-Spielen, einem Greifautomaten und einem Ticket-Schalter.

| Automat | Worum es geht |
|---|---|
| Mampfer | Ein Hamster plündert den Heckengarten, vier Mähroboter passen auf. Jeder Garten wächst neu. |
| Alien-Angriff | Weltraumquallen tanzen in Ringen, Bändern und Spiralen heran |
| Kristallsturm | Mit der Libelle Edelsteine zertrümmern (hieß vorher Asteroiden, die Rekorde gelten weiter) |
| Mauerbrecher | Ball gegen Ziegel, mit Extras |
| Blockfall | Bonbonsteine stapeln und Reihen räumen |
| Schlange | Fressen und wachsen |
| Ping 72 | Tennis mit zwei Strichen |
| Froschsprung | Durchs Beet und über den Gartenteich zu den Seerosen |
| Fassalarm | Eine Maus klettert auf einem schwankenden Schiff zur Glocke, eine Krake rollt Fässer |
| Turbopiste | Autorennen im Abendrot |
| Mondflipper | Flippertisch mit Multiball |

Für Punkte gibt es Tickets, am Automaten des Tages doppelt. Damit bezahlt man den Greifautomaten und kauft am Schalter Deko, die in der Halle stehen bleibt. Dazu kommen 17 Erfolge.

## Starten

`index.html` im Browser öffnen. Es gibt keinen Build-Schritt. Three.js und die Schriften werden aus dem Netz geladen, eine Internetverbindung ist also nötig.

## Steuerung

- **Laufen:** WASD oder Pfeiltasten, umsehen mit der Maus
- **Benutzen:** `E` (Automat, Greifer, Schalter, Musikbox, Brauseautomat)
- **Automat verlassen:** `Esc` oder `Q`
- **Pause:** `P`, **Ton:** `M`, **Liste aller Automaten:** `L`, **Tickets und Erfolge:** `T`
- **Handy:** Joystick und Knöpfe auf dem Bildschirm, Automaten antippen

Die Tasten des jeweiligen Spiels stehen beim Spielen am unteren Rand. Rekorde, Tickets und Preise werden nur im eigenen Browser gespeichert.

## Aufbau

- `js/engine.js`: Ton, Musik, Eingabe und Automatenlogik
- `js/profil.js`: Tickets, Erfolge, Automat des Tages
- `js/spiele1.js`, `js/spiele2.js`, `js/flipper.js`: die elf Spiele
- `js/modelle.js`: Kuscheltiere und Preise in 3D
- `js/greifer.js`: Greifautomat
- `js/halle.js`: Raum, Automaten und Deko in 3D
- `js/main.js`: Laufen, Kamera, Bedienung
- `stil.css`: Oberfläche
