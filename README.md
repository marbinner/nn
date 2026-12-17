# Neural networks and training dynamics

## 0. Notation

- $\mathbb{N}$: the natural numbers $0, 1, 2, \dots$
- $X$, $Y$: normed vector spaces over $\mathbb{R}$.
- $X \to Y$: the maps from $X$ to $Y$.
- $L(X, Y)$: the continuous linear maps from $X$ to $Y$, a normed vector space with the operator norm.
- $Df(x) = T$, for $f \colon X \to Y$, $x \in X$ and $T \in L(X, Y)$:

  $$\lim_{u \to 0} \frac{\lVert f(x + u) - f(x) - T u \rVert}{\lVert u \rVert} = 0.$$

## 1. Operations

**1.1 Operation of order $k$.** $\mathrm{Op}_k(X, Y)$, for $k \in \mathbb{N}$.

- $\mathrm{Op}_0(X, Y) := (X \to Y)$
- $\mathrm{Op}_{k+1}(X, Y) := (X \to Y) \times \mathrm{Op}_k(X, L(X, Y))$

**1.2 Map.** $\mathrm{map} \colon \mathrm{Op}_k(X, Y) \to (X \to Y)$.

- $\mathrm{map}(f) := f$, for $f \in \mathrm{Op}_0(X, Y)$
- $\mathrm{map}(f, A) := f$, for $(f, A) \in \mathrm{Op}_{k+1}(X, Y)$

**1.3 Linearization.** $\mathrm{lin} \colon \mathrm{Op}_{k+1}(X, Y) \to \mathrm{Op}_k(X, L(X, Y))$.

- $\mathrm{lin}(f, A) := A$

**1.4 Exact.** $\mathrm{Exact}(\mathit{op}, x)$, a statement, for $\mathit{op} \in \mathrm{Op}_k(X, Y)$ and $x \in X$.

- $\mathrm{Exact}(f, x) :\Leftrightarrow \text{true}$, for $f \in \mathrm{Op}_0(X, Y)$
- $\mathrm{Exact}((f, A), x) :\Leftrightarrow Df(x) = \mathrm{map}(A)(x) \text{ and } \mathrm{Exact}(A, x)$, for $(f, A) \in \mathrm{Op}_{k+1}(X, Y)$
