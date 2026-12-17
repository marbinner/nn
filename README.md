# Neural networks and training dynamics

## 1. Operations

Throughout, $X$ and $Y$ are normed vector spaces over $\mathbb{R}$, and $L(X, Y)$ is the space of continuous linear maps from $X$ to $Y$.

**Definition 1.1 (Operation of order $k$).** By recursion on $k$:

- an *operation of order $0$* from $X$ to $Y$ is a map $f \colon X \to Y$;
- an *operation of order $k + 1$* from $X$ to $Y$ is a pair $(f, A)$ of a map $f \colon X \to Y$ and an operation $A$ of order $k$ from $X$ to $L(X, Y)$.

The *map* of an operation is $f$. The *linearization* of an operation $(f, A)$ of order $k + 1$ is $A$.

Lean: `NN.Operation`, `NN.Operation.map`, `NN.Operation.linearization`.

**Definition 1.2 (Exact).** By recursion on $k$:

- an operation of order $0$ is *exact at* every $x \in X$;
- an operation $(f, A)$ of order $k + 1$ is *exact at* $x \in X$ if $f$ is differentiable at $x$ with derivative $a(x)$, where $a$ is the map of its linearization $A$, and $A$ is exact at $x$.

Lean: `NN.Operation.ExactAt`.
