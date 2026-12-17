module

public import Mathlib.Analysis.Calculus.FDeriv.Basic
public import Mathlib.Analysis.Normed.Operator.NormedSpace

@[expose] public section

namespace NN

universe u

/-- An operation of order `k` from `X` to `Y`, by recursion on `k`.
Order `0`: a map from `X` to `Y`.
Order `k + 1`: a map from `X` to `Y` together with an operation of order `k`
from `X` to the continuous linear maps from `X` to `Y`. -/
def Operation (X : Type u) [NormedAddCommGroup X] [NormedSpace ℝ X] :
    (k : ℕ) → (Y : Type u) → [NormedAddCommGroup Y] → [NormedSpace ℝ Y] → Type u
  | 0, Y, _, _ => X → Y
  | k + 1, Y, _, _ => (X → Y) × Operation X k (X →L[ℝ] Y)

variable {X : Type u} [NormedAddCommGroup X] [NormedSpace ℝ X]

/-- The map of an operation. -/
def Operation.map : {k : ℕ} → {Y : Type u} → [NormedAddCommGroup Y] → [NormedSpace ℝ Y] →
    Operation X k Y → X → Y
  | 0, _, _, _, op => op
  | _ + 1, _, _, _, op => op.1

/-- An operation is exact at `x`, by recursion on the order.
Order `0`: always.
Order `k + 1`: the map is differentiable at `x` with derivative the value at `x` of the map
of the remaining operation, and the remaining operation is exact at `x`. -/
def Operation.ExactAt : {k : ℕ} → {Y : Type u} → [NormedAddCommGroup Y] → [NormedSpace ℝ Y] →
    Operation X k Y → X → Prop
  | 0, _, _, _, _, _ => True
  | _ + 1, _, _, _, op, x => HasFDerivAt op.1 (Operation.map op.2 x) x ∧ Operation.ExactAt op.2 x

end NN
