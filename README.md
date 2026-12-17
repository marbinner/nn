# Neural networks and training dynamics

## 0. Notation

Assumed known: sets, maps, the real numbers $\mathbb{R}$, vector spaces over $\mathbb{R}$, norms, linear and multilinear maps, continuity and limits.

- $a := b$: $a$ is defined as $b$.
- $P :\Leftrightarrow Q$: the statement $P$ is defined to hold exactly when the statement $Q$ holds. A statement is something that is true or false.
- $a \in S$: $a$ is an element of the set $S$.
- $S \to T$: the set of maps from the set $S$ to the set $T$.
- $f \colon S \to T$: $f \in (S \to T)$.
- $f(a)$: the value of the map $f \colon S \to T$ at $a \in S$.
- $a \mapsto b$: the map that sends $a$ to $b$.
- $\mathbb{N}$: the set of natural numbers $0, 1, 2, \dots$
- $\mathbb{N}_\infty$: the set $\mathbb{N}$ with one more element $\infty$, where $j < \infty$ for every $j \in \mathbb{N}$.
- $(a_1, \dots, a_j)$: the tuple with the $j$ entries $a_1$ to $a_j$. For $j = 0$ it is the empty tuple $()$.
- $S^j$: the set of tuples with $j$ entries in the set $S$.
- $(a_0, a_1, a_2, \dots)$: the sequence with one entry $a_j$ for every $j \in \mathbb{N}$.
- $X$, $Y$, $Z$: normed vector spaces over $\mathbb{R}$.
- $\lVert x \rVert$: the norm of $x \in X$.
- $L(X, Y)$: the set of continuous linear maps from $X$ to $Y$. It is a normed vector space over $\mathbb{R}$, with the norm $\lVert T \rVert := \sup \lbrace \lVert T u \rVert : u \in X, \lVert u \rVert \le 1 \rbrace$.
- $T u$: the value of $T \in L(X, Y)$ at $u \in X$.
- $Df(x) = T$, for $f \colon X \to Z$, $x \in X$ and $T \in L(X, Z)$:

  $$\lim_{u \to 0} \frac{\lVert f(x + u) - f(x) - T u \rVert}{\lVert u \rVert} = 0.$$

## 1. Operations

**1.1 Multilinear maps.** $M^j(X, Y)$, for $j \in \mathbb{N}$: the set of continuous maps $X^j \to Y$ that are linear in each of the $j$ entries. It is a normed vector space over $\mathbb{R}$, with the norm $\lVert B \rVert := \sup \lbrace \lVert B(u_1, \dots, u_j) \rVert : u_1, \dots, u_j \in X, \lVert u_1 \rVert \le 1, \dots, \lVert u_j \rVert \le 1 \rbrace$. An element of $M^0(X, Y)$ has the single value $B()$.

**1.2 First entry.** $\bar{B} \in L(X, M^j(X, Y))$, for $B \in M^{j+1}(X, Y)$: $B$ read as a linear map of its first entry.

- $\bar{B} u_0 := \big( (u_1, \dots, u_j) \mapsto B(u_0, u_1, \dots, u_j) \big)$

**1.3 Operation.** $\mathrm{Op}(X, Y)$, a set: an operation from $X$ to $Y$ gives, at every point of $X$ and for every $j \in \mathbb{N}$, a $j$-linear map.

- $\mathrm{Op}(X, Y) :=$ the set of sequences $(A_0, A_1, A_2, \dots)$ with $A_j \colon X \to M^j(X, Y)$ for every $j \in \mathbb{N}$

**1.4 Map.** $\mathrm{map} \colon \mathrm{Op}(X, Y) \to (X \to Y)$: the entry $0$ of an operation, read as a map into $Y$.

- $\mathrm{map}(A_0, A_1, A_2, \dots) := \big( x \mapsto A_0(x)() \big)$

**1.5 Linearization of order $j$.** $\mathrm{lin}_j \colon \mathrm{Op}(X, Y) \to (X \to M^j(X, Y))$, for $j \in \mathbb{N}$ with $j \ge 1$: the entry $j$ of an operation.

- $\mathrm{lin}_j(A_0, A_1, A_2, \dots) := A_j$

**1.6 Exact up to order $k$.** $\mathrm{Exact}_k(\mathit{op}, x)$, a statement, for $k \in \mathbb{N}_\infty$, $\mathit{op} \in \mathrm{Op}(X, Y)$ and $x \in X$: at $x$, the derivative of each entry of $\mathit{op}$ below $k$ is the value of the next entry.

- $\mathrm{Exact}_k((A_0, A_1, A_2, \dots), x) :\Leftrightarrow DA_j(x) = \overline{A_{j+1}(x)}$ for every $j \in \mathbb{N}$ with $j < k$
