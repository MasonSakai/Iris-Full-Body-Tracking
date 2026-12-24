// import { ObjectSelector, type Selectable } from "@apriltag/ui/object_selector";
import { Vector3 } from "three";
import { DEG_TO_RAD, yawPitchToOpenCVVector } from "@apriltag/util";
import { DisplayCard } from "@apriltag/ui/CardHandler";
import React, { useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { FloatingLabel, Form, FormControl, FormFloating, InputGroup } from "react-bootstrap";
import { useRules } from "@apriltag/data/RuleContext";
import type { DisplayCardProps, IDisplayCard } from "@apriltag/ui/CardContext";
import { FacingCorrection, PlacementRule } from "@apriltag/placement_rules/PlacementRule";
import InputGroupText from "react-bootstrap/esm/InputGroupText";
import type { Selectable } from "@apriltag/ui/ObjectSelector";
import { ObjectSelector } from "@apriltag/ui/ObjectSelector";
// import { CreateIdent } from "@apriltag/data/solver";
// import { CameraObject } from "@apriltag/data/objects";


type NormMode = 'axis' | 'angle';
type NormMode_Axis = '+x' | '-x' | '+y' | '-y' | '+z' | '-z';
function Display_PlacementRule_Norm({item, source}: DisplayCardProps<PlacementRule_Norm>) {
	const { addRule } = useRules();

	const [selected, setSelected] = useState<Selectable>(item.target ?? ObjectSelector.Selected);
	const [selMode, setSelMode] = useState(item.mode);
	const [selModeAxis, setSelModeAxis] = useState(item.axis_mode);
	const [pitch, setPitch] = useState(item.pitch);
	const [yaw, setYaw] = useState(item.yaw);
	
	const name = useSyncExternalStore(item.subscribe, () => item.name);
	const selectedRef = useRef<HTMLInputElement>(null);
	
	const onRename = (name: string) => {
		item.name = name;
	}

	const onConfirm = () => {
		if (!selected) return false;

			item.target = selected;
			item.mode = selMode;
			switch (item.mode) {
				case 'axis':
					item.axis_mode = selModeAxis;
					break;
				case 'angle':
					item.yaw = yaw;
					item.pitch = pitch;
					break;
			}

		if (source === 'new') addRule(item);
		return true;
	};

	useLayoutEffect(() => {
		if (item.name) return;
		item.name = selected ? `Facing (${selected.get_name()})` : 'Facing';
	}, [item, selected]);

	useEffect(() => {
		selectedRef.current?.focus();
	}, []);

	const onSelectedFocus = () => {
		item.OnSelect = (ev, obj) => {
			if (obj === null) {
				selectedRef.current?.blur();
				return true;
			}
			setSelected(obj);
			item.name = `Facing (${obj.get_name()})`;
			return true;
		}
	}
	const onSelectedBlur = (ev: React.FocusEvent<HTMLInputElement>) => {
		let related = ev.relatedTarget;
		if (related instanceof HTMLElement && related.closest('[data-keepfocus]') !== null) {
			ev.preventDefault();
			selectedRef.current?.focus();
			return;
		}
		item.OnSelect = () => false;
	}

	return (
		<DisplayCard
			title={name} icon={item.Icon}
			onRename={onRename} onConfirm={onConfirm}
		>
			<FloatingLabel
				label="Select Target"
			>
				<Form.Control
					type='text' readOnly placeholder=""
					value={selected?.get_name() ?? ''} ref={selectedRef}
					onFocus={onSelectedFocus} onBlur={onSelectedBlur}
				/>
			</FloatingLabel>

			<hr/>

			<FloatingLabel
				label='Orientation Mode'
			>
				<Form.Select
					value={selMode}
					onChange={e => setSelMode(e.target.value as NormMode)}
				>
					<option value='axis'>Simple</option>
					<option value='angle'>Angle</option>
				</Form.Select>
			</FloatingLabel>

			<FloatingLabel
				label='Facing Direction'
				className="mt-3"
				hidden={selMode !== 'axis'}
			>
				<Form.Select
					value={selModeAxis}
					onChange={e => setSelModeAxis(e.target.value as NormMode_Axis)}
				>
					<option value='-y'>Up</option>
					<option value='+y'>Down</option>
					<option value='+z'>Forward</option>
					<option value='-z'>Backward</option>
					<option value='-x'>Left</option>
					<option value='+x'>Right</option>
				</Form.Select>
			</FloatingLabel>

			<InputGroup size="sm" className="mt-3" hidden={selMode !== 'angle'}>
				<InputGroupText>Yaw</InputGroupText>
				<Form.Control
					type='number' step='any' required
					value={yaw} min={-180} max={180}
					onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
						const val = e.target.valueAsNumber;
						setYaw(Number.isNaN(val) ? null : val);
					}}
					onBlur={(e: React.FocusEvent<HTMLInputElement>) => {
						if (e.target.reportValidity()) {
							setYaw(e.target.valueAsNumber);
							return true;
						}
						return false;
					}}
					onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
						if (e.key === 'Enter') {
						e.currentTarget.blur();
						}
					}}
					style={{ flex: '0 1 75px' }}
				/>
				<InputGroupText>Pitch</InputGroupText>
				<Form.Control
					type='number' step='any' required
					value={pitch ?? ''} min={-90} max={90}
					onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
						const val = e.target.valueAsNumber;
						setPitch(Number.isNaN(val) ? null : val);
					}}
					onBlur={(e: React.FocusEvent<HTMLInputElement>) => {
						if (e.target.reportValidity()) {
							setPitch(e.target.valueAsNumber);
							return true;
						}
						return false;
					}}
					onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
						if (e.key === 'Enter') {
						e.currentTarget.blur();
						}
					}}
					style={{ flex: '0 1 75px' }}
				/>
				<InputGroupText style={{flex: '1 1 0%'}}/>
			</InputGroup>
		</DisplayCard>
	)
}

export class PlacementRule_Norm extends PlacementRule {

	public mode: NormMode = 'axis';
	public axis_mode: NormMode_Axis = '-y';
	public pitch: number = 0;
	public yaw: number = 0;

	static readonly Icon = 'bi-box-arrow-up-right';
	static readonly Tooltip = "Facing: Sets the forward direction of an object";

	public override CardComponent = Display_PlacementRule_Norm;

	private get_direction() {
		switch (this.mode) {
			case 'axis':
				switch (this.axis_mode) {
					case '+x':
						return new Vector3( 1, 0, 0);
					case '-x':
						return new Vector3(-1, 0, 0);
					case '+y':
						return new Vector3(0,  1, 0);
					case '-y':
						return new Vector3(0, -1, 0);
					case '+z':
						return new Vector3(0, 0,  1);
					case '-z':
						return new Vector3(0, 0, -1);
				}
			case 'angle':
				return yawPitchToOpenCVVector(this.yaw * DEG_TO_RAD, this.pitch * DEG_TO_RAD)
		}
	}

	public jsonify() {
		return {
			rule_type: 'facing',
			direction: this.get_direction().multiplyScalar(FacingCorrection(this.target)).toArray(),
			...super.jsonify()
		}
	}
}