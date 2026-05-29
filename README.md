# Parasite Garden

Roguelite Engine-Builder-Prototyp im Browser.

## Start

```bash
npm install
npm run dev
```

## Ablauf

1. Titelbildschirm → Hauptmenü
2. **Shop** — Organismen kaufen (Hand unten immer sichtbar)
3. **Garten** — aus der Hand auf das 5×5-Grid platzieren
4. **Growth** — 10 Ticks, Effekte im Run-Log
5. **Ernte** — Ziel-Biomass prüfen → nächste Runde oder Menü

## Hand-System

- Jeder **Run** startet mit **2 zufälligen Common-Items** in der Hand.
- Standard-Handgröße: **8 Slots** (Anzeige `x/8`).
- Gekaufte Organismen bleiben **über Runden** in der Hand, sofern sie nicht vernichtet werden.
- Nach einer Runde kehren platzierte Items vom Grid zurück in die Hand.
- Effekte wie Meat Vine / Tiny Maw können Items **dauerhaft zerstören** (kommen nicht zurück).
- Im Shop: **Garden Pouch** (Upgrade) erhöht die Handgröße dauerhaft um +1 (ohne Hand-Slot).

## Einstellungen

Über das **Zahnrad** (Titel, Menü, alle Spielphasen) als Overlay — ohne den Run zu verlassen:

- Vollbild
- Musik- und SFX-Lautstärke
- Growth-Tempo (400 / 800 / 1200 ms)

Werte werden in `localStorage` gespeichert.

## Shop-Kacheln

Zeigen **Typ** (Pflanze, Parasit, …) und **Effektbeschreibung** direkt auf der Karte.

## Struktur

- `src/App.jsx` — Routing, Settings-Overlay
- `src/screens/` — Shop, Garten, Growth, Ernte
- `src/components/HandBar.jsx` — persistente Hand-Anzeige
- `src/game/` — Items, Engine, Balancing
