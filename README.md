# Neural networks and training dynamics

## 0. Notation

Assumed known: sets, maps, the real numbers $\mathbb{R}$, vector spaces over $\mathbb{R}$, norms, linear maps, continuity and limits.

- $a := b$: $a$ is defined as $b$.
- $P :\Leftrightarrow Q$: the statement $P$ is defined to hold exactly when the statement $Q$ holds. A statement is something that is true or false.
- $a \in S$: $a$ is an element of the set $S$.
- $(a, b)$: the pair with first part $a$ and second part $b$.
- $S \times T$: the set of pairs $(a, b)$ with $a \in S$ and $b \in T$.
- $S \to T$: the set of maps from the set $S$ to the set $T$.
- $f \colon S \to T$: $f \in (S \to T)$.
- $f(a)$: the value of the map $f \colon S \to T$ at $a \in S$.
- $\mathbb{N}$: the set of natural numbers $0, 1, 2, \dots$
- $X$, $Y$: normed vector spaces over $\mathbb{R}$.
- $\lVert x \rVert$: the norm of $x \in X$.
- $L(X, Y)$: the set of continuous linear maps from $X$ to $Y$. It is a normed vector space over $\mathbb{R}$, with the norm $\lVert T \rVert := \sup \lbrace \lVert T u \rVert : u \in X, \lVert u \rVert \le 1 \rbrace$.
- $T u$: the value of $T \in L(X, Y)$ at $u \in X$.
- $Df(x) = T$, for $f \colon X \to Y$, $x \in X$ and $T \in L(X, Y)$:

  $$\lim_{u \to 0} \frac{\lVert f(x + u) - f(x) - T u \rVert}{\lVert u \rVert} = 0.$$

## 1. Operations

**1.1 Operation of order $k$.** $\mathrm{Op}_k(X, Y)$, for $k \in \mathbb{N}$: the set of operations of order $k$ from $X$ to $Y$. An operation of order $0$ is a map. An operation of order $k + 1$ is a map together with an operation of order $k$ whose values are linear maps.

- $\mathrm{Op}_0(X, Y) := (X \to Y)$
- $\mathrm{Op}_{k+1}(X, Y) := (X \to Y) \times \mathrm{Op}_k(X, L(X, Y))$

**1.2 Map.** $\mathrm{map} \colon \mathrm{Op}_k(X, Y) \to (X \to Y)$: the first part of an operation.

- $\mathrm{map}(f) := f$, for $f \in \mathrm{Op}_0(X, Y)$
- $\mathrm{map}(f, A) := f$, for $(f, A) \in \mathrm{Op}_{k+1}(X, Y)$

**1.3 Linearization.** $\mathrm{lin} \colon \mathrm{Op}_{k+1}(X, Y) \to \mathrm{Op}_k(X, L(X, Y))$: the second part of an operation of order $k + 1$.

- $\mathrm{lin}(f, A) := A$

**1.4 Exact.** $\mathrm{Exact}(\mathit{op}, x)$, a statement, for $\mathit{op} \in \mathrm{Op}_k(X, Y)$ and $x \in X$: at $x$, the derivative of each map in $\mathit{op}$ is the value of the next one.

- $\mathrm{Exact}(f, x)$ is true, for $f \in \mathrm{Op}_0(X, Y)$
- $\mathrm{Exact}((f, A), x) :\Leftrightarrow Df(x) = \mathrm{map}(A)(x) \text{ and } \mathrm{Exact}(A, x)$, for $(f, A) \in \mathrm{Op}_{k+1}(X, Y)$
