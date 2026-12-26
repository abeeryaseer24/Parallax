# Parallax

Physics and chemistry in 3D, in your browser: 151 experiments.

Open it: https://abeeryaseer24.github.io/Parallax/

**The classics**, each shown in its ideal form: the pendulum, Newton's three laws, elastic and inelastic collisions, projectiles, circular motion, Young's double slit, lenses and mirrors, standing waves, the gas laws, Carnot's engine, Bernoulli, capacitors, induction, motors and transformers, the photoelectric effect, Bohr's atom, bonding, equilibrium, electrolysis and many more.

**The unusual ones**: bend light round a black hole, collide two galaxies, draw sound with sand, melt a crystal atom by atom, send a quantum wave through two slits, start a chain reaction, unzip DNA, break the sound barrier, make golden rain, build a buckyball.

The scene fills the page. Labels, the graph and the worked numbers can each be switched on or off, and the page remembers your choice.

You can change every number, with a slider or by typing your own. Whatever else is assumed is listed beside it. The formula under the scene is filled in with your values as it runs.

Everything is in English and Bangla.

## Run it

```
npm install
npm run dev
```

`npm test` runs the checks and `npm run build` makes a static site in `dist`.

The heavy sums are written in Rust, in `core/`, and compiled to WebAssembly: stars, atoms, water waves, air flow, reactions and Schrödinger's equation. The compiled file is included, so Rust is only needed to change it. Install Rust with the `wasm32-unknown-unknown` target, then `npm run core`.

## How it is checked

The heavy experiments are tested against known results, such as the beat of the whirls behind a post and the energy levels of hydrogen. The classics follow their laws exactly, with the simplifications written on the page.

## Adding an experiment

Each one is a single entry in `src/labs/`. `src/board.ts` has the arrows, labels, formula strip and graph. Open `/shots.html?ids=<id>&save` while the dev server runs to make its picture.
