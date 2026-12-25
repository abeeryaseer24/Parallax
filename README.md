# Parallax

Physics and chemistry in 3D, in your browser: 40 experiments and 28 problems.

**Experiments** are things to play with. Bend light round a black hole, collide two galaxies, draw sound with sand, melt a crystal atom by atom, send a quantum wave through two slits, start a chain reaction, titrate an acid, unzip DNA.

**Problems** are written in the style of university admission tests. Work out the answer, type it in, then watch what really happens. In some of them your own answer is tried out: start a block on a loop from too low and it falls off.

Everything is in English and Bangla.

## Run it

```
npm install
npm run dev
```

`npm test` runs the checks and `npm run build` makes a static site in `dist`.

The heavy sums are written in Rust, in `core/`, and compiled to WebAssembly: stars, atoms, water waves, air flow, reactions and Schrödinger's equation. The compiled file is included, so Rust is only needed to change it. Install Rust with the `wasm32-unknown-unknown` target, then `npm run core`.

## How it is checked

The problem simulations never use the textbook formula. They step forces, fields, gas atoms or light rays forward in time and measure the result. The tests run every problem with random numbers and compare the two. All but one agree closely. The gas can be up to about 2.5% out, because it has only 3,000 atoms.

The experiments are tested against known results too, such as the beat of the whirls behind a post and the energy levels of hydrogen. Each page says at the bottom what it leaves out.

## Adding an experiment

Each one is a single entry in `src/labs/`. Add its notes in `src/labs/notes.ts`, then open `/shots.html?ids=<id>&save` while the dev server runs to make its picture.
