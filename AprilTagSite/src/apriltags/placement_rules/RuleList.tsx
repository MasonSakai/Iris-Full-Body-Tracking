import { PlacementRuleList } from "@apriltag/placement_rules/PlacementRuleList";
import { Button, ButtonGroup, ListGroup, ListGroupItem, OverlayTrigger, Tooltip } from "react-bootstrap";
import type { PlacementRule } from "@apriltag/placement_rules/PlacementRule";
import { useCard } from "@apriltag/ui/CardContext";
import { useMemo, useSyncExternalStore } from "react";
import { useObjects } from "@apriltag/ui/ObjectList";
import { ParseIdent } from "@apriltag/data/solver";


function RuleButton({ rule }: { rule: PlacementRule }) {
	const { openCard, card } = useCard();
	const name = useSyncExternalStore(rule.subscribeName, () => rule.Name);
	const target = useSyncExternalStore(rule.subscribeChange, () => rule.target);
	const { Cameras, Tags, FoundTags } = useObjects();

	const obj = useMemo(() => ParseIdent(target, Cameras, Tags, FoundTags), [target, Cameras, Tags, FoundTags]);

	return (
		<ListGroupItem className="p-0">
			<ButtonGroup className="w-100 d-flex">
				{/* @ts-expect-error TS2590 polymorphic union complexity */}
				<Button
					variant="outline-secondary"
					className={`rounded-0 border-0 border-end text-start ${obj ? 'text-body' : 'text-warning'}`}
					onClick={() => openCard(rule, 'list')}
					active={card?.CardId === rule.CardId}
				>
					{ !obj && <span className='bi bi-exclamation-triangle-fill me-2'/> }
					<span className={`bi ${rule.Icon} me-2`} />
					{name}
				</Button>
				<Button
					variant='outline-danger'
					className="bi bi-x-lg p-1 flex-grow-0 rounded-0 border-0 border-start"
					onClick={() => PlacementRuleList.Remove(rule.id)}
				/>
			</ButtonGroup>
		</ListGroupItem>
	);
}

export function RuleList() {
	const rules = useSyncExternalStore(PlacementRuleList.Subscribe, () => PlacementRuleList.Snapshot);
	
	return (
		<ListGroup variant='flush' className='flex-fill border-bottom border-2'>
			<OverlayTrigger
				trigger={["focus", "hover"]}
				placement="right"
				delay={{ show: 250, hide: 400 }}
				overlay={<Tooltip>The constraints used to place objects, applied in order where applicable</Tooltip>}
			>
				<ListGroupItem variant='light'>
					Placement Rules
				</ListGroupItem>
			</OverlayTrigger>

			{
				rules.map((rule, i) => <RuleButton key={i} rule={rule}/>)
			}
			<ListGroupItem className="p-0"/>
		</ListGroup>
	);
}