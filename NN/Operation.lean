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
def Operation (X Y : Type u) [NormedAddCommGroup X] [NormedSpace ℝ X]
    [NormedAddCommGroup Y] [NormedSpace ℝ Y] : ℕ → Type u
  | 0 => X → Y
  | k + 1 => (X → Y) × Operation X (X →L[ℝ] Y) k

namespace Operation

variable {X Y : Type u} [NormedAddCommGroup X] [NormedSpace ℝ X]
  [NormedAddCommGroup Y] [NormedSpace ℝ Y]

/-- The map of an operation. -/
def map : {k : ℕ} → Operation X Y k → X → Y
  | 0, f => f
  | _ + 1, op => op.1

/-- The linearization of an operation of order `k + 1`: the operation of order `k` it contains. -/
def linearization {k : ℕ} (op : Operation X Y (k + 1)) : Operation X (X →L[ℝ] Y) k :=
  op.2

/-- An operation is exact at `x`, by recursion on the order.
Order `0`: always.
Order `k + 1`: the map is differentiable at `x` with derivative the value at `x` of the map
of the linearization, and the linearization is exact at `x`. -/
def ExactAt {Y : Type u} [NormedAddCommGroup Y] [NormedSpace ℝ Y] :
    {k : ℕ} → Operation X Y k → X → Prop
  | 0, _, _ => True
  | _ + 1, op, x => HasFDerivAt op.map (op.linearization.map x) x ∧ op.linearization.ExactAt x

end Operation

end NN
