# Neural Networks and Training Dynamics

A formal framework for proving and analysing things about neural networks and
their training. It is a website with two pages:

- [The framework](https://marbinner.github.io/nn/): the model as a graph,
  training as a random dynamical system, and analysis through summaries of the
  state.
- [The examples](https://marbinner.github.io/nn/examples.html): linear
  regression, a feed-forward network, a decoder-only transformer, and a worked
  reduction.

## Building

The two pages at the root, `index.html` and `examples.html`, are generated from
the sources in `site/`. Do not edit them by hand. With Node installed,

```sh
./preview.sh            # rebuild both pages and open the framework
./preview.sh examples   # rebuild both pages and open the examples
```

The first run installs KaTeX with `npm install` in `site/`. The pages are
self-contained, so GitHub Pages serves them from the root of `main` without a
build step: commit the regenerated pages together with the change to `site/`.

`AGENTS.md` describes how the sources are organised and the rules they follow.
