# Neural networks and training dynamics

## 1. Operations

Throughout, $X$ and $Y$ are normed vector spaces over $\mathbb{R}$, and $L(X, Y)$ is the space of continuous linear maps from $X$ to $Y$.

**Definition 1.1 (Operation).** An *operation* from $X$ to $Y$ is a pair $(f, \partial f)$ of

- a map $f \colon X \to Y$;
- a map $\partial f \colon X \to L(X, Y)$, the *linearization*.

Lean: `NN.Operation`.

**Definition 1.2 (Exact).** An operation $(f, \partial f)$ is *exact at* $h \in X$ if

$$\lim_{u \to 0} \frac{\lVert f(h + u) - f(h) - \partial f(h)\,u \rVert}{\lVert u \rVert} = 0,$$

that is, if $f$ is differentiable at $h$ with derivative $\partial f(h)$.

Lean: `NN.Operation.ExactAt`.
