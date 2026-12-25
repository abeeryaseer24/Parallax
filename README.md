# Parallax

Admission-style physics problems you can test. Work out the answer, type it in, then watch what really happens.

There are 28 problems on motion, forces, energy, waves, fluids and heat, electricity, light and atoms. Each has numbers you can change, a 3D scene, a live graph and the full working, in English and in Bangla (*parallax* is Bangla for "look").

In some problems your own answer is tried out. Start a block on a loop from too low and it falls off. Take a banked bend too fast and the car slides over the edge.

## Run it

```
npm install
npm run dev
```

`npm test` runs the checks and `npm run build` makes a static site in `dist`.

The simulations are written in Rust, in `core/`, and compiled to WebAssembly. The compiled file is included, so Rust is only needed to change it: install Rust with the `wasm32-unknown-unknown` target, then `npm run core`.

## How the answers are checked

The simulations never use the textbook formula. They step forces, fields, 3,000 bouncing gas atoms or refracted rays forward in time and measure the result. The tests run every problem with random numbers and compare that measurement with the formula. All but one agree closely. The gas can be up to about 2.5% out, because it has so few atoms.

The problems are written in the style of admission tests. None is copied from a real paper.
