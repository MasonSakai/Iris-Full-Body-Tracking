import { createContext, useContext, useState, useSyncExternalStore, type ReactNode } from "react";
import { PlacementRule } from "@apriltag/placement_rules/PlacementRule";
import { ADisplayObject, CameraObject, FoundTagObject, TagObject } from "@apriltag/data/objects";
import type { ThreeEvent } from "@react-three/fiber";

type SelectSource = 'list' | '3D';
type DeselectSource = SelectSource | 'delete';
export type Selectable = CameraObject | TagObject | FoundTagObject;
export type SelectEvent = { select: boolean, selected: Selectable, source: SelectSource | DeselectSource };
export type MyMouseEvent = MouseEvent | ThreeEvent<MouseEvent> | React.MouseEvent<Element, MouseEvent>;

// Also make hover?
// make clicks elsewhere register here too

export class ObjectSelector {

	static #selected: Selectable = null;
	static #hovered = new Set<ADisplayObject>();
	public static get Selected() { return ObjectSelector.#selected; }
	public static get Hovered() { return ObjectSelector.#hovered; }

	public static Select = (ev: MyMouseEvent, s: Selectable, source: SelectSource) => {
		if (PlacementRule.Opened?.OnSelect(ev, s)) return;

		if (s === this.#selected) return;
		// call deselect?

		this.#selected = s;
		this.#selectListeners.forEach(l => l({ select: true, selected: s, source }));
	}
	public static Deselect = (ev: MyMouseEvent, source: DeselectSource) => {
		if (source === '3D' && PlacementRule.Opened?.OnSelect(ev, null)) return;

		this.#selected = null;
		this.#selectListeners.forEach(l => l({ select: false, selected: this.#selected, source }));
	}
	public static IsSelected = (s: Selectable) => s === ObjectSelector.#selected;

	public static Hover = (obj: ADisplayObject) => {
		this.#hovered.add(obj);
		this.NotifyHovered();
	}
	public static Unhover = (obj: ADisplayObject) => {
		this.#hovered.delete(obj);
		this.NotifyHovered();
	}
	public static IsHovered = (obj: ADisplayObject) => this.#hovered.has(obj);

	static #selectListeners  = new Set<(s: SelectEvent) => void>();
	static #hoverListeners = new Set<() => void>();

	static #hoveredSnapshot = this.#hovered;
	public static get HoveredSnapshot() { return ObjectSelector.#hoveredSnapshot }
	public static NotifyHovered() {
		this.#hoveredSnapshot = new Set(this.#hovered);
		this.#hoverListeners.forEach(l => l());
	}

	public static SubscribeSelected(listener: (s: SelectEvent) => void) {
		ObjectSelector.#selectListeners.add(listener);
		return () => ObjectSelector.#selectListeners.delete(listener);
	};
	public static SubscribeHovered(listener: () => void) {
		ObjectSelector.#hoverListeners.add(listener);
		return () => ObjectSelector.#hoverListeners.delete(listener);
	};

}

export function useSelection() {
	const Selected = useSyncExternalStore(ObjectSelector.SubscribeSelected, () => ObjectSelector.Selected);
	const Hovered = useSyncExternalStore(ObjectSelector.SubscribeHovered, () => ObjectSelector.HoveredSnapshot);

	const IsSelected = (s: Selectable) => s === Selected;
	const IsHovered = (obj: ADisplayObject) => Hovered.has(obj);

	return {
		Selected, Select: ObjectSelector.Select, Deselect: ObjectSelector.Deselect, IsSelected,
		Hovered, Hover: ObjectSelector.Hover, Unhover: ObjectSelector.Unhover, IsHovered
	};
};