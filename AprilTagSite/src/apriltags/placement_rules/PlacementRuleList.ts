import { EquateIdent, type SolverIdent } from "@apriltag/data/solver";
import type { PlacementRule } from "@apriltag/placement_rules/PlacementRule";


export class PlacementRuleList {

	public static Rules: PlacementRule[] = [];
	static #listeners = new Set<() => void>();
	static #snapshot = this.Rules;
	public static get Snapshot() { return PlacementRuleList.#snapshot; }
	public static Subscribe(listener: () => void) {
		PlacementRuleList.#listeners.add(listener);
		return () => PlacementRuleList.#listeners.delete(listener);
	}
	public static Notify() {
		this.#snapshot = [...this.Rules];
		this.#listeners.forEach(l => l());
	}

	public static Add(rule: PlacementRule) {
		this.Rules.push(rule);
		this.Notify();
	}
	static Remove(id: string) {
		const i = this.Rules.findIndex(r => r.id === id);
		this.Rules.splice(i, 1);
		this.Notify();
	}
	static ReplaceTarget(oldTarget: SolverIdent, newTarget: SolverIdent) {
		this.Rules.forEach((r, i) => { if (EquateIdent(r.target, oldTarget)) this.Rules[i].target = newTarget; });
		console.log(this.Rules);
		this.Notify();
	}

}