import { createContext, useContext, useState, useSyncExternalStore, type ReactNode } from "react";
import { PlacementRule } from "@apriltag/placement_rules/PlacementRule";
import { CameraObject, FoundTagObject, TagObject } from "@apriltag/data/objects";

type SelectSource = 'list' | '3D';
type DeselectSource = SelectSource | 'delete';
export type Selectable = CameraObject | TagObject | FoundTagObject;
export type SelectEvent = { select: boolean, selected: Selectable, source: SelectSource | DeselectSource };
export type MyMouseEvent = PointerEvent | MouseEvent | React.MouseEvent<Element, MouseEvent>;

export class ObjectSelector {
	static #selected: Selectable = null;
	static #listeners = new Set<(s: SelectEvent) => void>();
	public static get Selected() { return ObjectSelector.#selected; }

	public static Select = (ev: MyMouseEvent, s: Selectable, source: SelectSource) => {
		if (PlacementRule.Opened?.OnSelect(ev, s)) return;

		if (s === this.#selected) return;
		// call deselect?

		this.#selected = s;
		this.#listeners.forEach(l => l({ select: true, selected: s, source }));
	}
	public static Deselect = (ev: MyMouseEvent, source: DeselectSource) => {
		
		this.#listeners.forEach(l => l({ select: false, selected: this.#selected, source }));
		this.#selected = null;
	}
	public static IsSelected = (s: Selectable) => s === ObjectSelector.#selected;

	public static Subscribe(listener: (s: SelectEvent) => void) {
		ObjectSelector.#listeners.add(listener);
		return () => ObjectSelector.#listeners.delete(listener);
	};

}


type SelectionContextType = {
	Selected: Selectable;
	Select: (ev: MyMouseEvent, s: Selectable, source: SelectSource) => void;
	Deselect: (ev: MyMouseEvent, source: DeselectSource) => void;
	IsSelected: (s: Selectable) => boolean;
}

const SelectionContext = createContext<SelectionContextType | null>(null);
export const useSelection = () => useContext(SelectionContext);

export function SelectionProvider({ children } : { children: ReactNode }) {
	const Selected = useSyncExternalStore(ObjectSelector.Subscribe, () => ObjectSelector.Selected);

	const IsSelected = (s: Selectable) => s === Selected;

	return (
		<SelectionContext.Provider value={{ Selected, Select: ObjectSelector.Select, Deselect: ObjectSelector.Deselect, IsSelected }}>
			{ children }
		</SelectionContext.Provider>
	);
};