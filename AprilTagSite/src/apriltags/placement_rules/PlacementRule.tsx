import React from "react";
import type { DisplayCardProps, IDisplayCard } from "@apriltag/ui/CardHandler";
import type { Selectable, MyMouseEvent } from "@apriltag/ui/ObjectSelector";
import { CameraObject } from "@apriltag/data/objects";
import { type SolverIdent } from "@apriltag/data/solver";

export function FacingCorrection(obj: Selectable) {
	return (obj instanceof CameraObject) ? 1 : -1;
}

export type PlacementRuleStatic = {
	Icon: string;
	Tooltip: string;
} & (new () => PlacementRule);

export abstract class PlacementRule implements IDisplayCard {

	public readonly id = crypto.randomUUID();
	public get CardId() { return this.id; }
	public static Icon: string = null;
	public static Tooltip: string = null;

	static #opened: PlacementRule = null;
	public static get Opened() { return this.#opened; }
	public OnSelect: (ev: MyMouseEvent, obj: Selectable) => boolean = () => false;

	#name: string = null;
	#nameListeners = new Set<() => void>();
	#changeListeners = new Set<() => void>();

	protected abstract DefaultName(target?: SolverIdent): string;

	get Name() {
		return this.#name ?? this.DefaultName();
	}
	get RawName() { return this.#name; }

	set Name(value) {
		if (!value) value = null;
		this.#name = value;
		this.#nameListeners.forEach((listener) => listener());
	}

	subscribeName = (listener: () => void) => {
		this.#nameListeners.add(listener);
		return () => this.#nameListeners.delete(listener);
	};
	subscribeChange = (listener: () => void) => {
		this.#changeListeners.add(listener);
		return () => this.#changeListeners.delete(listener);
	};
	NotifyChange() {
		this.#changeListeners.forEach(l => l());
	}

	public get Icon() { return this.constructor['Icon'] as string; }

	public target: SolverIdent;

	protected weight: number = 1.0;

	can_rename = false;

	public jsonify(): any {
		return { id: this.id, target: this.target, weight: this.weight }
	}

	abstract readonly CardComponent: React.ComponentType<DisplayCardProps<any>>;
	public OnOpen(this: PlacementRule, source: any) { PlacementRule.#opened = this; } 
	public OnClose() { PlacementRule.#opened = null; }
}
