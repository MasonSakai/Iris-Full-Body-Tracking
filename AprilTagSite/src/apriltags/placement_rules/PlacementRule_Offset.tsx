import type { DisplayCardProps } from "@apriltag/ui/CardHandler";
import { FacingCorrection, PlacementRule } from "@apriltag/placement_rules/PlacementRule";
import { DisplayCard } from "@apriltag/ui/DisplayCard";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { ObjectSelector } from "@apriltag/ui/ObjectSelector";
import { FloatingLabel, Form, InputGroup } from "react-bootstrap";
import { PlacementRuleList } from "@apriltag/placement_rules/PlacementRuleList";
import { CreateIdent, ParseIdent } from "@apriltag/data/solver";
import { useObjects } from "@apriltag/ui/ObjectList";


type OffsetAxis = 'x' | 'y' | 'z' | 'normal';
function Display_PlacementRule_Offset({item, source}: DisplayCardProps<PlacementRule_Offset>) {
	const { Cameras, Tags, FoundTags } = useObjects();

	const [target, setTarget] = useState(item.target ?? CreateIdent(ObjectSelector.Selected));
	const [axis, setAxis] = useState(item.axis);
	const [distance, setDistance] = useState(item.distance);
	
	const selected = useMemo(() => ParseIdent(target, Cameras, Tags, FoundTags), [target, Cameras, Tags, FoundTags]);
	
	const name = useSyncExternalStore(item.subscribeName, () => item.RawName);
	const selectedRef = useRef<HTMLInputElement>(null);
	
	const onRename = (name: string) => {
		item.Name = name;
	}

	const onConfirm = () => {
		if (!selected) return false;

		item.target = CreateIdent(selected);
		item.axis = axis;
		item.distance = distance;
		item.NotifyChange();

		if (source === 'new') PlacementRuleList.Add(item);
		return true;
	};

	useEffect(() => {
		if (!selected) selectedRef.current?.focus();
	}, []);

	const onSelectedFocus = () => {
		item.OnSelect = (ev, obj) => {
			if (obj === null) {
				selectedRef.current?.blur();
				return true;
			}
			setTarget(CreateIdent(obj));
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
			title={name ?? item.DefaultName(target)} icon={item.Icon}
			onRename={onRename} onConfirm={onConfirm}
		>
			<FloatingLabel
				label="Select Target"
			>
				<Form.Control
					type='text' readOnly ref={selectedRef}
					value={selected?.get_name() ?? ''}
					onFocus={onSelectedFocus} onBlur={onSelectedBlur}
					isInvalid={target && !selected}
				/>
			</FloatingLabel>

			<hr/>

			<FloatingLabel
				label='Orientation Mode'
			>
				<Form.Select
					value={axis}
					onChange={e => setAxis(e.target.value as OffsetAxis)}
				>
					<option value='y'>Up</option>
					<option value='z'>Forward</option>
					<option value='x'>Left</option>
                    <option value='normal'>Facing</option>
				</Form.Select>
			</FloatingLabel>

            <InputGroup
                className="mt-3"
                size="sm"
            >
                <InputGroup.Text>Distance</InputGroup.Text>
                <Form.Control
                    type="number" step='any' required value={distance}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
						const val = e.target.valueAsNumber;
						setDistance(Number.isNaN(val) ? null : val);
					}}
					onBlur={(e: React.FocusEvent<HTMLInputElement>) => {
						if (e.target.reportValidity()) {
							setDistance(e.target.valueAsNumber);
							return true;
						}
						return false;
					}}
					onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
						if (e.key === 'Enter') {
						    e.currentTarget.blur();
						}
					}}
                />
            </InputGroup>
		</DisplayCard>
	)
}

export class PlacementRule_Offset extends PlacementRule {

	public axis: OffsetAxis = 'y';
	public distance: number = 0;

	static readonly Icon = 'bi-arrow-bar-up';
	static readonly Tooltip = "Offset: Set the position from the origin along an axis";
    
	public override CardComponent = Display_PlacementRule_Offset;

	public DefaultName(target = this.target): string {
		return target ? `Offset (${ParseIdent(target)?.get_name() ?? 'Missing'})` : 'Offset'
	}

	public jsonify() {
		let cor: number;
		switch (this.axis) {
			case 'y':
				cor = -1;
				break;
			case 'normal':
				cor = FacingCorrection(ParseIdent(this.target));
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
