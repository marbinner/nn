module

public import NN.Operation
public import Mathlib.Analysis.Calculus.ContDiff.FaaDiBruno
import all Mathlib.Analysis.Calculus.ContDiff.FaaDiBruno

@[expose] public section

namespace NN

open Set Function OrderedFinpartition

variable {X Y Z : Type*} [NormedAddCommGroup X] [NormedSpace ℝ X]
  [NormedAddCommGroup Y] [NormedSpace ℝ Y] [NormedAddCommGroup Z] [NormedSpace ℝ Z]

namespace Operation

/-- The composite of two operations. Its entry of order `n` at `x` is the sum, over all ways
to split the `n` arguments into blocks, of an entry of `g` at the image of `x` applied to
the entries of `f` at `x` on the blocks. -/
noncomputable def comp (g : Operation Y Z) (f : Operation X Y) : Operation X Z :=
  fun x => (g (f.map x)).taylorComp (f x)

/-- The map of a composite is the composite of the maps. -/
theorem map_comp (g : Operation Y Z) (f : Operation X Y) (x : X) :
    (g.comp f).map x = g.map (f.map x) := by
  simp only [comp, map, FormalMultilinearSeries.taylorComp, ContinuousMultilinearMap.curry0]
  simp [default]
  exact congrArg (g ((f x 0) ![]) 0) (Subsingleton.elim _ _)

/-- If an operation is exact up to a positive order at `x`, its map is differentiable at `x`
with derivative its entry of order `1`, read as a linear map. -/
theorem ExactAt.hasFDerivAt_map {k : ℕ∞} {f : Operation X Y} {x : X} (hf : f.ExactAt k x)
    (hk : 0 < k) : HasFDerivAt f.map (continuousMultilinearCurryFin1 ℝ X Y (f x 1)) x := by
  have h0 := hf 0 (by exact_mod_cast hk)
  have h1 := HasFDerivAt.comp x
    (ContinuousLinearMap.hasFDerivAt
      (continuousMultilinearCurryFin0 ℝ X Y).toContinuousLinearEquiv.toContinuousLinearMap) h0
  convert h1 using 1
  · ext u
    simp only [continuousMultilinearCurryFin0, Function.comp_apply]
    exact congrArg (f u 0) (Subsingleton.elim _ _)
  · ext u
    simp only [continuousMultilinearCurryFin1_apply, ContinuousLinearMap.comp_apply]
    exact congrArg _ (by ext i; fin_cases i; rfl)

set_option backward.defeqAttrib.useBackward true in
set_option backward.isDefEq.respectTransparency false in
/-- The chain rule: if `f` is exact up to order `k` at `x` and `g` is exact up to order `k`
at the image of `x`, then the composite is exact up to order `k` at `x`.

The proof follows mathlib's `HasFTaylorSeriesUpToOn.comp`, at a single point and without
continuity, and uses two of its private lemmas. -/
theorem ExactAt.comp {k : ℕ∞} {g : Operation Y Z} {f : Operation X Y} {x : X}
    (hg : g.ExactAt k (f.map x)) (hf : f.ExactAt k x) : (g.comp f).ExactAt k x := by
  intro m hm
  have hk : 0 < k := lt_of_le_of_lt zero_le hm
  have A (c : OrderedFinpartition m) :
      HasFDerivWithinAt (fun y ↦ (g (f.map y)).compAlongOrderedFinpartition (f y) c)
        (∑ i : Option (Fin c.length),
          ((g (f.map x)).compAlongOrderedFinpartition (f x) (c.extend i)).curryLeft) univ x := by
    let B := c.compAlongOrderedFinpartitionL ℝ X Y Z
    change HasFDerivWithinAt (fun y ↦ B (g (f.map y) c.length) (fun i ↦ f y (c.partSize i)))
      (∑ i : Option (Fin c.length),
        ((g (f.map x)).compAlongOrderedFinpartition (f x) (c.extend i)).curryLeft) univ x
    have cm : (c.length : ℕ∞) ≤ m := mod_cast OrderedFinpartition.length_le c
    have cp i : (c.partSize i : ℕ∞) ≤ m := mod_cast OrderedFinpartition.partSize_le c i
    have I i : HasFDerivWithinAt (fun y ↦ f y (c.partSize i))
        (f x (c.partSize i).succ).curryLeft univ x :=
      (hf (c.partSize i) ((cp i).trans_lt hm)).hasFDerivWithinAt
    have J : HasFDerivWithinAt (fun y ↦ g y c.length) (g (f.map x) c.length.succ).curryLeft
        univ (f.map x) := (hg c.length (cm.trans_lt hm)).hasFDerivWithinAt
    have K : HasFDerivWithinAt f.map ((continuousMultilinearCurryFin1 ℝ X Y) (f x 1)) univ x :=
      (hf.hasFDerivAt_map hk).hasFDerivWithinAt
    convert! HasFDerivWithinAt.linear_multilinear_comp (J.comp x K (mapsTo_univ _ _)) I B
    simp only [B, Nat.succ_eq_add_one, Fintype.sum_option, comp_apply, faaDiBruno_aux1,
      faaDiBruno_aux2]
  have B : HasFDerivWithinAt (fun y ↦ (g (f.map y)).taylorComp (f y) m)
      (∑ c : OrderedFinpartition m, ∑ i : Option (Fin c.length),
        ((g (f.map x)).compAlongOrderedFinpartition (f x) (c.extend i)).curryLeft) univ x :=
    HasFDerivWithinAt.fun_sum (fun c _ ↦ A c)
  rw [← hasFDerivWithinAt_univ]
  suffices ∑ c : OrderedFinpartition m, ∑ i : Option (Fin c.length),
        ((g (f.map x)).compAlongOrderedFinpartition (f x) (c.extend i)) =
      (g (f.map x)).taylorComp (f x) (m + 1) by
    change HasFDerivWithinAt (fun y ↦ (g (f.map y)).taylorComp (f y) m)
      ((g (f.map x)).taylorComp (f x) (m + 1)).curryLeft univ x
    rw [← this]
    convert B
    ext v
    simp only [Nat.succ_eq_add_one, Fintype.sum_option, ContinuousMultilinearMap.curryLeft_apply,
      FormalMultilinearSeries.compAlongOrderedFinpartition_apply, sum_apply, add_apply]
  rw [Finset.sum_sigma']
  exact Fintype.sum_equiv (OrderedFinpartition.extendEquiv m) _ _ (fun p ↦ rfl)

end Operation

end NN
