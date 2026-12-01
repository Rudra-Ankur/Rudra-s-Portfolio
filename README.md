# Portfolio v2: the crane

Click a container (or use the buttons under the scene). The crane drives over, lowers its hook, lifts the
container, carries it to the dock, and the door rolls up. The info appears underneath.

## Put it on your site
1. Keep your own `src/data/profile.js` and `src/data/projects.js` if you edited them (LinkedIn, K-Map link).
2. Replace your `src` folder with this one, then put your two data files back.
3. `npm run dev` and check it. Then `git add .`, `git commit -m "Crane portfolio"`, `git push`.
4. Optional: `npm uninstall react-router-dom` (this version does not use it).

## Where things are
| File | What it does |
|---|---|
| `src/crane/craneMath.js` | Positions, cable lengths and the step-by-step plan. No React. Tested with node. |
| `src/components/PortScene.jsx` | The scene and the state machine that runs the crane |
| `src/components/Box.jsx` | One container, with its rolling door |
| `src/components/InfoPanel.jsx` | What each container shows |
| `src/data/about.js` | Your "About me" text |
| `src/index.css` | Colours (top of file) and all styling |

## Easy changes
- Container names, colours and positions: `CONTAINERS` and `SLOTS` in `craneMath.js`.
- Crane speed: the two numbers in `moveMs` and `lowerMs` in `craneMath.js`.
- About text: `src/data/about.js`.
