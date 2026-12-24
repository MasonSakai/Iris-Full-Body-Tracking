import React from "react";
import type { DisplayCardProps, IDisplayCard } from "@apriltag/ui/CardContext";
import type { Selectable, MyMouseEvent } from "@apriltag/ui/ObjectSelector";
// import { CreateIdent } from "@apriltag/data/solver";
import { CameraObject } from "@apriltag/data/objects";
import { CreateIdent } from "@apriltag/data/solver";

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
	#listeners = new Set<() => void>();

	get name() {
		return this.#name;
	}

	set name(value) {
		if (this.#name === value) return;
		this.#name = value;
		this.#listeners.forEach((listener) => listener());
	}

	subscribe = (listener: () => void) => {
		this.#listeners.add(listener);
		return () => this.#listeners.delete(listener);
	};

	public get Icon() { return this.constructor['Icon'] as string; }

	public target: Selectable;

	protected weight: number = 1.0;

	can_rename = false;

	public jsonify(): any {
		return { id: this.id, target: CreateIdent(this.target), weight: this.weight }
	}

	abstract readonly CardComponent: React.ComponentType<DisplayCardProps<any>>;
	public OnOpen(this: PlacementRule, source: any) { PlacementRule.#opened = this; } 
	public OnClose() { PlacementRule.#opened = null; }
}
