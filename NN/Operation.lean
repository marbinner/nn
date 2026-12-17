module

public import Mathlib.Analysis.Calculus.FDeriv.Basic

@[expose] public section

namespace NN

/-- An operation from `X` to `Y`: a map together with a linearization at every point. -/
structure Operation (X Y : Type*) [NormedAddCommGroup X] [NormedSpace ℝ X]
    [NormedAddCommGroup Y] [NormedSpace ℝ Y] where
  /-- The map `f`. -/
  map : X → Y
  /-- The linearization `∂f`: at every point of `X`, a continuous linear map from `X` to `Y`. -/
  linearization : X → (X →L[ℝ] Y)

variable {X Y : Type*} [NormedAddCommGroup X] [NormedSpace ℝ X]
  [NormedAddCommGroup Y] [NormedSpace ℝ Y]

/-- An operation is exact at `h` if its map is differentiable at `h`
with derivative its linearization at `h`. -/
def Operation.ExactAt (op : Operation X Y) (h : X) : Prop :=
  HasFDerivAt op.map (op.linearization h) h


end NN
