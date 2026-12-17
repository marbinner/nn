# Framework source and summary

The framework is a website with two pages. Its single source is three files:

- `site/content.html`: the framework itself. It becomes `index.html`.
- `site/examples.html`: the examples (linear regression, a feed-forward
  network and a decoder-only transformer). It becomes `examples.html`.
- `site/notation.mjs`: the notation shared by both pages. One entry per symbol,
  with its macros and its exact meaning.

Math is written in LaTeX between `\( \)` and `\[ \]`. `index.html` and
`examples.html` are generated; do not edit them by hand. The pages are declared
at the top of `site/build.mjs`.

The repository is `github.com/marbinner/nn`, and GitHub Pages serves the two
generated pages from the root of `main`. So the generated pages are committed:
rebuild before every commit that touches `site/`, and commit `index.html` and
`examples.html` together with the source change that produced them. Commit
and push every change to `main` as soon as it is ready: the build passes and
the change has been checked. Do not leave finished work unpushed.

Keep a concise “Framework at a glance” as the first section of the framework
page, directly below the title. Whenever the formalization changes, update the
summary in the same edit. Use the same notation as the body, distinguish
defaults from the general rules, and link to the relevant sections. Keep
derivations and worked examples off the framework page: they belong on the
examples page, which opens with its own comparison of the experiments.

Below the summary, the framework page is a numbered list of definitions,
built up step by step from the start and written the way a mathematician
would write it: precise, concise, rigorous, in standard language and
notation. Say "a finite directed acyclic graph", "in topological order",
"adjoint", "Fréchet derivative", "scalar", and write the type of a map as
`f : X ⟶ Y`. Do not spell out in words what a standard term or a formula says.

- One object per item, written `<div class="def" id="..." data-title="...">`.
  The item gives the defining formula, with the type of every map and the
  space of every element, and as few words as exactness allows. No paragraphs
  of prose, and no paragraph of conventions.
- Every object and every symbol is defined in an item before it is used. The
  background has items of its own: shapes, tensors, the inner product, the
  adjoint, the derivative and the gradient.
- A textbook notion (a directed acyclic graph, the Fréchet derivative, a
  standard Borel space) is named, given its symbol and its type, and explained
  in a hover card (`[[key|shown text]]`), not in the text.
- Items come in the order in which they are needed, grouped under short
  `<h3>` headings. Definitions and propositions are numbered together within
  a section.
- A result is a numbered proposition with its hypotheses stated in full and a
  folded proof. A textbook fact (the states form a Markov chain) is one
  sentence in a remark, without a proof.
- Text outside an item is at most a short `<p class="remark">` that states
  one mathematical fact, or one line of standing assumptions at the head of a
  group of items.
- An item that defines an object with several parts lists the parts, each
  with its type, in the item itself. Do not define an object by referring to
  the items that follow it.

Both sections are in this form.

# Design

Keep the framework super clean. It has two parts and nothing else:

1. The model is a graph: values flow forwards through the nodes, signals flow
   backwards through the transposed derivatives.
2. Training is a dynamical system on the tensors of the graph. Every tensor
   has a time index. The state at a step is the values and the signals at
   all nodes, together with a memory. A batch kernel and a step map give the
   transition kernel of a Markov chain of states.

A third part, the analysis of training through summaries of the state (closed
summaries, the comparison with a reference, and a worked reduction on the
examples page), has been taken out and is to be designed anew. Its last
version is in the git history, at commit `c8c6a00`. Do not add it back, or
anything that prepares for it, unless asked.

The loss is part of the model. The graph has exactly one sink, the loss `o`,
and it holds a number. So a model is one real-valued function of the values
at its sources, every node has a path to the loss, and the signals need no
choice of an objective. The loss reads whatever values of the graph it wants.
No other node is privileged: there is no symbol for a prediction or an
output, and each example states which values its loss reads. Nothing is lost
by this, because a node of empty shape together with its ancestors is again a
model.

No source is privileged either. The model has sources and nothing more: the
division into parameter sources and data sources is not part of the graph. An
experiment names the parameter sources (the sources that training moves), and
the other sources carry the batch. So the section on the model never speaks of data
or of parameters, and the same graph serves when the input is what is trained.

Time is an index of the tensors, not a second structure beside the graph.
The state `S_t = (h_{V,t}, δ_{V,t}, M_t)` holds what the graph holds at step
`t`: the values of the forward pass, the signals of the backward pass, and a
memory `M_t` for what an experiment remembers besides the parameters (the
running averages of an optimizer, the record of the unused examples of an
epoch). The memory is a tensor or a family of tensors, like everything else.
There is no abstract state space and there are no noise variables: an
experiment is an initial law, a batch kernel `Batch_t` (the law of the batch
given the parameters and the memory) and a step map `Step_t` (the next
parameters and memory as a function of the state). All the randomness of a
step enters through the batch. The transition kernel `κ_t` of the states is
derived from the two.

Nothing is assumed about the data. A step supplies a batch `b` of any form to
the sources, and the batch objective `F_b(θ)` is the value of the loss node. The
loss decides which parts of the data it reads. A per-example loss (a batch
that is a list of examples `z` drawn from `Q`, with the loss the mean of
`ℓ(θ; z)`) is the usual case and part of the default experiment, not an
assumption of the framework. An input with a label is one case of an example:
the examples that have one write `z = (x, y)`, and `x` and `y` do not appear
on the framework page.

Every value is a tensor of real numbers: an array with a fixed shape, where a
single number has order zero. There are no tuples and no discrete values.
Several things are several nodes, and a token or a class is a one-hot vector.
So every node, the data sources included, receives a signal with the shape of
its value, and the transpose in the backward rule is taken for the entrywise
inner product. We want signals at the data sources wherever possible: do not
introduce a kind of value that cannot receive one.

Nodes are differentiable maps. A model may come with replacements for the
derivative along an edge (the rectifier at zero, stop-gradient). They are the
third part of the definition of a model, after the shapes and the maps, and
the derivative along an edge is the replacement where the model has one.
That is all the machinery there is. Say "replacement" and "replace", not
"state": the state is the state of an experiment. So the signals are always
defined, and the default experiment steps along the signal, whether or not
it is a gradient. There is no word for a model whose
maps are all differentiable. The proposition on backpropagation states the
hypothesis once ("let every map be differentiable at the values it reads,
and let the model have no replacement there"), and a later result refers to
it at the values in question. So a network with rectifiers is covered away from
its kinks. Blocks are a remark too. A per-example loss is given by
the model of one example: the model of a batch is `m` copies that share the
parameter sources, with the mean of their losses as its loss. The examples draw
the model of one example. Proofs are folded with `<details class="proof">`.
Before adding a concept, a symbol or a section, check that a result on the
page needs it.

# Notation

Every symbol has one meaning, and every decoration has one meaning, across
both pages.

- Typeset a symbol only through its macro from `site/notation.mjs`. To introduce
  a symbol, add an entry there first: its macros, a short name, an exact meaning
  and the section that introduces it (`id` on the framework page,
  `examples#id` on the examples page).
- Never give a letter a second meaning. Choose another letter or an operator name.
- Write the structure of the graph with the edge arrow: `v → v′` means that
  `v′` reads the value of `v`. "Parent" and "child" are words defined from it,
  not symbols, and `h_{→v}` is the list of values that arrive at `v`. The
  arrows of the diagrams are these edges.
- Write an edge as `v → v′`, with the child primed. Reach the parents of `v`
  only through the subscript `→v`, the set of the parents of `v`, so that no
  formula needs a letter for a parent.
- A node without parents is a "source", and a node without children is a
  "sink". Do not say "root" or "leaf": they point in opposite directions in
  graph theory and in automatic differentiation.
- The short arrow `→` is only ever an edge. The type of a map is written with
  the long arrow, `f : X ⟶ Y` (the macro `\maps`).
- A set of nodes as a subscript forms a family: `h_U = (h_v)_{v ∈ U}`, in the
  product space `ℝ^{n_U}`. The sources are `I` and the parameter sources
  `P ⊆ I`, so `θ = h_P` and `b = h_{I∖P}`. The loss is the node `o`.
- A calligraphic letter is the space of the values of the quantity written
  with the same letter: `b ∈ ℬ`, `z ∈ 𝒵`, `S_t ∈ 𝒮`, `M_t ∈ ℳ`. The parameters
  live in `Θ`.
- An "objective" is a function of the parameters: the batch objective `F_b`,
  the expected batch objective `H_t` and the training objective `F_Q`. A
  "loss" is the node `o`, or the per-example loss `ℓ`.
- A step is the second subscript of a tensor of the graph: `h_{v,t}` and
  `δ_{v,t}` are the value and the signal at the node `v` at step `t`, so
  `θ_t = h_{P,t}`, `b_t = h_{I∖P,t}` and `g_t = δ_{P,t}`.
- An experiment has an "initial law", a "batch kernel" `Batch_t` and a "step
  map" `Step_t`. A "run" is the sequence of random states they produce, and
  `κ_t` is its "transition kernel". The law that a kernel assigns to a point
  is written like the value of a map, `Batch_t(θ, M)`, and "has the law" is
  written `∼`.
- The build fails if a formula contains a symbol without an entry, or if a
  symbol or a term is declared and never used. Fix the cause; do not bypass
  the check.
- Mark a defined term used outside its defining section with `[[key]]`, and
  declare it under `terms` in `site/notation.mjs`.
- Refer to a numbered item with `<a data-ref="id"></a>`, and to an item on the
  other page with `<a data-ref="index#id"></a>` or `<a data-ref="examples#id"></a>`.

In the examples, vectors are columns, sizes are the letter N with a label,
weight matrices are the letter W, and bias terms are omitted.

Every example has the same shape: its graph (a diagram, then
`<dl class="spec">` with the data sources, the parameter sources, the operations,
and the loss with the values it reads), then training (a `<dl class="spec">`
with the memory, the initial law, the batch kernel and the step map, then the
formula of one step), then remarks in the terms of the framework.

Every example draws its graph with `<figure class="dag">`, so that all
diagrams share one visual language: values flow downwards, parameters enter
from the left, data sits at the top and on the right, the loss is the box with
the heavy border, and a dashed frame is a chain of copies. The figure holds one
item per line (a node, an edge `a -> b`, or a frame); the format is described
at the top of `site/examples.html`, and the drawing is done in
`site/build.mjs`. The diagram must show exactly the nodes and edges that the
spec below it lists. Whenever the formalization changes,
rewrite the examples in the same edit so that they use the new form
throughout, not only enough to pass the build.

# Preview

After every edit under `site/`, run `./preview.sh` from the project root to
rebuild both pages and open the framework page in the user's browser. Run
`./preview.sh examples` to open the examples page instead. The first run
installs KaTeX with `npm install` in `site/`.
