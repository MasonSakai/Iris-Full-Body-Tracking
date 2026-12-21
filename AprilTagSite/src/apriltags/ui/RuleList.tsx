import { useRules } from "@apriltag/data/RuleContext";
import { ListGroup, ListGroupItem, Tooltip } from "react-bootstrap";
import type { PlacementRule } from "@apriltag/placement_rules/PlacementRule";
import { useCard } from "@apriltag/ui/CardContext";
import { useSyncExternalStore } from "react";


function RuleButton({ rule }: { rule: PlacementRule }) {
    const { openCard } = useCard();
    const name = useSyncExternalStore(rule.subscribe, () => rule.name);

    return (
        <button
            className="btn btn-outline-secondary list-group-item text-start"
            onClick={() => openCard(rule, 'list')}
        >
            <span className={`bi ${rule.Icon} me-2`} />
            {name}
        </button>
    );
}

export function RuleList() {
    const { rules } = useRules();
    
    return (
        <ListGroup variant='flush' className='flex-fill border-bottom border-2'>
            <ListGroupItem variant='light'>
                    Placement Rules
                <Tooltip title='The constraints used to place objects, applied in order where applicable'>
                </Tooltip>
            </ListGroupItem>

            {
                rules.map((rule, i) => <RuleButton key={i} rule={rule}/>)
            }
        </ListGroup>
    );
}