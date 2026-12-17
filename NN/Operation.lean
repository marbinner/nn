module

public import Mathlib.Analysis.Calculus.FDeriv.Basic
public import Mathlib.Analysis.Normed.Operator.NormedSpace

@[expose] public section

namespace NN

universe u

/-- A normed vector space over `ℝ` as one object: a type together with its norm structure.
A helper for `iterSpace`, where the type and its structure are built by the same recursion. -/
structure Space : Type (u + 1) where
  /-- The underlying type. -/
  carrier : Type u
  [group : NormedAddCommGroup carrier]
  [space : NormedSpace ℝ carrier]

attribute [instance] Space.group Space.space

variable (X Y : Type u) [NormedAddCommGroup X] [NormedSpace ℝ X]
  [NormedAddCommGroup Y] [NormedSpace ℝ Y]

/-- The iterated linear maps as a space, by recursion on `j`.
Order `0`: `Y`.
Order `j + 1`: the continuous linear maps from `X` to the space of order `j`. -/
noncomputable def iterSpace : ℕ → Space.{u}
  | 0 => ⟨Y⟩
  | j + 1 => ⟨X →L[ℝ] (iterSpace j).carrier⟩

/-- The iterated linear maps `L^j(X, Y)`. -/
abbrev IterL (j : ℕ) : Type u := (iterSpace X Y j).carrier

/-- An operation of order `k` from `X` to `Y`: for every `j` from `0` to `k`,
a map from `X` to `L^j(X, Y)`. -/
def Operation (k : ℕ) : Type u := (j : Fin (k + 1)) → X → IterL X Y j

namespace Operation

variable {X Y} {k : ℕ}

/-- The map of an operation: its entry `0`. -/
def map (op : Operation X Y k) : X → Y := op 0

/-- The linearization of order `j + 1` of an operation: its entry `j + 1`. -/
def linearization (op : Operation X Y k) (j : Fin k) : X → (X →L[ℝ] IterL X Y j) := op j.succ

/-- An operation is exact at `x` if, for every `j` below `k`, its entry `j` is differentiable
at `x` with derivative the value at `x` of its entry `j + 1`. -/
def ExactAt (op : Operation X Y k) (x : X) : Prop :=
  ∀ j : Fin k, HasFDerivAt (op j.castSucc) (op.linearization j x) x

end Operation

end NN
