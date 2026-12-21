import { useRules } from "@apriltag/data/RuleContext";
import { ButtonGroup, ButtonToolbar, ListGroup, ListGroupItem, Tooltip } from "react-bootstrap";
import { type PlacementRuleStatic } from "@apriltag/placement_rules/PlacementRule";
import { PlacementRule_Norm } from "@apriltag/placement_rules/PlacementRule_Norm";
import { useCard } from "@apriltag/ui/CardContext";

function RuleMaker({ ruleClass }: {ruleClass: PlacementRuleStatic}) {
	const { openCard } = useCard();

	const create_rule = () => {
		openCard(new ruleClass(), 'new');
	}

	return (
		<button id="tool-norm" type="button" className={`btn bi ${ruleClass.Icon}`}
			data-bs-toggle="tooltip" data-bs-title={ruleClass.Tooltip}
			onClick={create_rule}
		/>
	);
}

export function RuleMakerToolbar() {
	
	return (
		<ButtonToolbar className='border-bottom border-2'>
			<ButtonGroup>
				<RuleMaker ruleClass={PlacementRule_Norm} />
				<button id="tool-offset" type="button" className="btn bi bi-arrow-bar-up"
						data-bs-toggle="tooltip" data-bs-title="Offset"></button>
			</ButtonGroup>
			<div className="vr"></div>
			<ButtonGroup>
				<button id="tool-pin" type="button" className="btn bi bi-pin-angle"
						data-bs-toggle="tooltip" data-bs-title="Pin Found Tag"></button>
			</ButtonGroup>
		</ButtonToolbar>
	);
}