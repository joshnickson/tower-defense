# Tower Defense Game

A browser-based tower defense game with a retro pixel-art aesthetic.

Enemies march along a winding dirt path across a grassy field. Place castle towers on the grass to shoot them down before they reach the end. Each wave grows larger, and every kill earns gold to build more defenses.

<img width="1268" height="786" alt="image" src="https://github.com/user-attachments/assets/e2c24b54-da29-42e4-8d61-b8f535938488" />

## Gameplay

- **Click** on any grass cell to build a castle tower (costs $25)
- Towers automatically target and fire at enemies within range
- Enemies that reach the end deal damage to your base (20 HP total)
- Killing an enemy earns $10 bounty
- Waves arrive automatically with a short preparation window between them; each wave sends more enemies than the last
- Hover over a placed tower to see its attack radius
- Adjust the **PIXEL** slider (bottom-right) to change the retro pixel size

## Dev

```
npm install
npm run dev       # start dev server at localhost:5173
npm run build     # type-check + production build
npm run typecheck # type-check only
```
