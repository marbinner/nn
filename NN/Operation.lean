module

public import Mathlib.Analysis.Calculus.ContDiff.Defs

@[expose] public section

namespace NN

variable {X Y : Type*} [NormedAddCommGroup X] [NormedSpace ℝ X]
  [NormedAddCommGroup Y] [NormedSpace ℝ Y]

variable (X Y) in
/-- An operation from `X` to `Y`: at every point of `X` and for every order `j`,
a continuous `j`-linear map from `X` to `Y`. -/
def Operation : Type _ := X → FormalMultilinearSeries ℝ X Y

namespace Operation

/-- The map of an operation: its entry of order `0`, read as a point of `Y`. -/
def map (op : Operation X Y) (x : X) : Y := (op x 0).curry0

/-- The entry of order `j` of an operation. For `j ≥ 1` it is the linearization of order `j`. -/
def linearization (op : Operation X Y) (j : ℕ) (x : X) : X [×j]→L[ℝ] Y := op x j

/-- An operation is exact up to order `k` at `x` if, for every `j` below `k`, its entry of
order `j` is differentiable at `x` with derivative its entry of order `j + 1` at `x`. -/
def ExactAt (k : ℕ∞) (op : Operation X Y) (x : X) : Prop :=
  ∀ j : ℕ, (j : ℕ∞) < k →
    HasFDerivAt (op.linearization j) (op.linearization (j + 1) x).curryLeft x

end Operation

end NN
