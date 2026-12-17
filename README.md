# Neural networks and training dynamics

## 0. Notation

Assumed known: sets, maps, the real numbers $\mathbb{R}$, vector spaces over $\mathbb{R}$, norms, linear maps, continuity and limits.

- $a := b$: $a$ is defined as $b$.
- $P :\Leftrightarrow Q$: the statement $P$ is defined to hold exactly when the statement $Q$ holds. A statement is something that is true or false.
- $a \in S$: $a$ is an element of the set $S$.
- $(a_0, \dots, a_k)$: the tuple with the entries $a_0$ to $a_k$.
- $S \to T$: the set of maps from the set $S$ to the set $T$.
- $f \colon S \to T$: $f \in (S \to T)$.
- $f(a)$: the value of the map $f \colon S \to T$ at $a \in S$.
- $\mathbb{N}$: the set of natural numbers $0, 1, 2, \dots$
- $X$, $Y$, $Z$: normed vector spaces over $\mathbb{R}$.
- $\lVert x \rVert$: the norm of $x \in X$.
- $L(X, Y)$: the set of continuous linear maps from $X$ to $Y$. It is a normed vector space over $\mathbb{R}$, with the norm $\lVert T \rVert := \sup \lbrace \lVert T u \rVert : u \in X, \lVert u \rVert \le 1 \rbrace$.
- $T u$: the value of $T \in L(X, Y)$ at $u \in X$.
- $Df(x) = T$, for $f \colon X \to Z$, $x \in X$ and $T \in L(X, Z)$:

  $$\lim_{u \to 0} \frac{\lVert f(x + u) - f(x) - T u \rVert}{\lVert u \rVert} = 0.$$

## 1. Operations

**1.1 Iterated linear maps.** $L^j(X, Y)$, a normed vector space over $\mathbb{R}$, for $j \in \mathbb{N}$: linear maps whose values are linear maps, nested $j$ times.

- $L^0(X, Y) := Y$
- $L^{j+1}(X, Y) := L(X, L^j(X, Y))$

**1.2 Operation of order $k$.** $\mathrm{Op}_k(X, Y)$, a set, for $k \in \mathbb{N}$: an operation of order $k$ from $X$ to $Y$ is a map together with $k$ linearizations.

- $\mathrm{Op}_k(X, Y) :=$ the set of tuples $(A_0, \dots, A_k)$ with $A_j \colon X \to L^j(X, Y)$ for $j = 0, \dots, k$

**1.3 Map.** $\mathrm{map} \colon \mathrm{Op}_k(X, Y) \to (X \to Y)$: the first entry of an operation.

- $\mathrm{map}(A_0, \dots, A_k) := A_0$

**1.4 Linearization of order $j$.** $\mathrm{lin}_j \colon \mathrm{Op}_k(X, Y) \to (X \to L^j(X, Y))$, for $j = 1, \dots, k$: the entry $j$ of an operation.

- $\mathrm{lin}_j(A_0, \dots, A_k) := A_j$

**1.5 Exact.** $\mathrm{Exact}(\mathit{op}, x)$, a statement, for $\mathit{op} \in \mathrm{Op}_k(X, Y)$ and $x \in X$: at $x$, the derivative of each entry of $\mathit{op}$ is the value of the next entry.

- $\mathrm{Exact}((A_0, \dots, A_k), x) :\Leftrightarrow DA_j(x) = A_{j+1}(x)$ for $j = 0, \dots, k - 1$
