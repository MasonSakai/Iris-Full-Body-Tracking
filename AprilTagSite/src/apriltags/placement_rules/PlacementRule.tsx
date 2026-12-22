import React from "react";
import type { DisplayCardProps, IDisplayCard } from "@apriltag/ui/CardContext";
import type { Selectable } from "@apriltag/ui/object_selector";
// import { CreateIdent } from "@apriltag/data/solver";
// import { CameraObject } from "@apriltag/data/objects";

export function FacingCorrection(obj: Selectable) {
	return (obj instanceof CameraObject) ? 1 : -1;
}

export type PlacementRuleStatic = {
	Icon: string;
	Tooltip: string;
} & (new () => PlacementRule);

export abstract class PlacementRule implements IDisplayCard {

	public readonly id = crypto.randomUUID();
	public static Icon: string = null;
	public static Tooltip: string = null;

	static #opened: PlacementRule = null;
	public static get Opened() { return this.#opened; }
	public OnSelect: (ev: PointerEvent | MouseEvent, obj: Selectable) => boolean = () => false;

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
		return { target: CreateIdent(this.target), weight: this.weight }
	}

	abstract readonly CardComponent: React.ComponentType<DisplayCardProps<any>>;
	public OnOpen(this: PlacementRule, source: any) { PlacementRule.#opened = this; } 
	public OnClose() { PlacementRule.#opened = null; }
}

type OffsetAxis = 'x' | 'y' | 'z' | 'normal';

export class PlacementRule_Offset extends PlacementRule {

	private axis: OffsetAxis;
	private distance: number = 0;

	static Icon = 'bi-arrow-bar-up';

	write_card(card_overlay: HTMLElement, { ...kwargs }: { [key: string]: any } = {}) {
		let selected: Selectable;

		switch (kwargs['source']) {
			case 'new':
				selected = ObjectSelector.get_selected();
				if (selected) this.name = `Offset (${selected.get_name()})`;
				else this.name = 'Offset';
				break;
			default:
				selected = this.target;
				break;
		}

		{
			let div_target = document.createElement('div');
			div_target.className = 'form-floating';

			let txt_target = document.createElement('input');
			txt_target.className = 'form-control';
			txt_target.readOnly = true;
			txt_target.type = 'text';
			txt_target.id = 'norm-target';
			txt_target.placeholder = '';

			if (selected) txt_target.value = selected.get_name();

			txt_target.addEventListener('focus', () => {
				this.on_select = (ev, obj) => {
					selected = obj;
					txt_target.value = selected.get_name();
					this.name = `Offset (${selected.get_name()})`;
					return true;
				}
			});
			txt_target.addEventListener('blur', (ev) => {
				let related = ev.relatedTarget;
				if (related instanceof HTMLElement && related.hasAttribute('keepfocus')) {
					ev.preventDefault();
					txt_target.focus();
					return;
				}
				this.on_select = () => false;
			});

			let lbl_target = document.createElement('label');
			lbl_target.htmlFor = 'norm-target';
			lbl_target.innerText = 'Select Target';

			div_target.appendChild(txt_target);
			div_target.appendChild(lbl_target);
			card_overlay.appendChild(div_target);

			if (!selected) txt_target.focus();
		}

		card_overlay.appendChild(document.createElement('hr'));

		let sel_axis: HTMLSelectElement;
		{
			let div_axis = document.createElement('div');
			div_axis.className = 'form-floating mt-3';

			sel_axis = document.createElement('select');
			sel_axis.className = 'form-select';
			sel_axis.id = 'offset-axis';

			{
				let option_up = document.createElement('option');
				option_up.value = 'y';
				option_up.text = 'Up';
				option_up.selected = this.axis == 'y';
				sel_axis.appendChild(option_up);

				let option_forward = document.createElement('option');
				option_forward.value = 'z';
				option_forward.text = 'Forward';
				option_forward.selected = this.axis == 'z';
				sel_axis.appendChild(option_forward);

				let option_left = document.createElement('option');
				option_left.value = 'x';
				option_left.text = 'Left';
				option_left.selected = this.axis == 'x';
				sel_axis.appendChild(option_left);

				let option_facing = document.createElement('option');
				option_facing.value = 'normal';
				option_facing.text = 'Facing';
				option_facing.selected = this.axis == 'normal';
				sel_axis.appendChild(option_facing);
			}

			let lbl_axis = document.createElement('label');
			lbl_axis.htmlFor = 'offset-dist';
			lbl_axis.innerText = 'Offset Direction';

			div_axis.appendChild(sel_axis);
			div_axis.appendChild(lbl_axis);
			card_overlay.appendChild(div_axis);
		}

		let num_dist: HTMLInputElement;
		{
			let div_dist = document.createElement('div');
			div_dist.className = 'form-floating mt-3';

			num_dist = document.createElement('input');
			num_dist.className = 'form-control';
			num_dist.id = 'offset-dist';
			num_dist.type = 'number';
			num_dist.valueAsNumber = this.distance;
			num_dist.step = 'any';

			let lbl_dist = document.createElement('label');
			lbl_dist.htmlFor = 'offset-dist';
			lbl_dist.innerText = 'Distance';

			div_dist.appendChild(num_dist);
			div_dist.appendChild(lbl_dist);
			card_overlay.appendChild(div_dist);
		}

		let confirm = () => {
			if (!selected) {
				return false;
			}

			this.target = selected;
			this.axis = sel_axis.value as OffsetAxis;
			this.distance = num_dist.valueAsNumber;

			// add to placement rules if new
			if (kwargs['source'] == 'new') {
				// RuleHandler.add_rule(this);
			}

			// RuleHandler.notify();
			return true;
		}
	}

	public jsonify() {
		let cor: number;
		switch (this.axis) {
			case 'y':
				cor = -1;
				break;
			case 'normal':
				cor = FacingCorrection(this.target);
				break;
			default:
				cor = 1;
		}
		return {
			rule_type: 'offset',
			axis: this.axis,
			distance: this.distance * cor,
			...super.jsonify()
		}
	}
}
