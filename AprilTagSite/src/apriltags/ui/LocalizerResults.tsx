import { ConnectedComponent, OptimizationResult, SolverResult } from "@apriltag/data/solver";
import { useMemo, useSyncExternalStore } from "react";
import { Button, ButtonGroup, Dropdown, DropdownButton, ListGroup, ListGroupItem, OverlayTrigger, Tooltip } from "react-bootstrap";
import { useCard } from "@apriltag/ui/CardContext";
import { DisplayCard } from "@apriltag/ui/DisplayCard";
import type { DisplayCardProps } from "@apriltag/ui/CardHandler";

function ResultDisplay({ result } : { result: OptimizationResult }) {
	return <>
		<div>
			{ result.success ? 'Solved' : 'Failed' } in {(result.time * 1000).toPrecision(3)}ms
		</div>
		<div>Using {result.iterations} iterations</div>
	</>
}

export function ResultCard({ item: result } : DisplayCardProps<OptimizationResult>) {
	return <DisplayCard title='World Optimization Result'><ResultDisplay result={result}/></DisplayCard>
}

export function ComponentCard({ item: comp } : DisplayCardProps<ConnectedComponent>) {

	const constraint = useMemo(() => comp.result.world.constraint_analysis[comp.id], [comp]);
	const relative = useMemo(() => comp.relative_solved ? comp.result.relative[comp.id] : null, [comp]);

	return (
		<DisplayCard
			title={`Optimization Result - ${comp.Name}`}
		>
			<div>Total constraints: {constraint.total_rank}/6</div>
			<div>Translation: {constraint.translation_rank}/3</div>
			<div>Rotation: {constraint.rotation_rank}/3</div>
			<hr/>
			{
				relative ? 
				<ResultDisplay result={relative}/> :
				<i>No relative optimization</i>
			}
		</DisplayCard>
	)
}

function ComponentList({ results: comps } : { results: Record<number, ConnectedComponent>}) {
	const { openCard, card } = useCard()

	return (
		<Dropdown
			as={ListGroupItem}
			drop='end'
			autoClose='outside'
			className='p-0'
		>
			<Dropdown.Toggle
				variant="button"
				className='w-100 text-reset d-flex justify-content-between align-items-center list-group-item border-0 btn-outline-secondary'
			>Relative Optimization</Dropdown.Toggle>

			<Dropdown.Menu>
			{
				Object.entries(comps)
					.map(([key, comp]) => {
						return (
							<Dropdown.Item
								as="div" // Use a div instead of a button to safely nest an interactive toggle button
								role="button"
								key={key}
								active={card?.CardId === comp.CardId}
								className="d-flex align-items-center ps-1 pe-2 gap-2"
								onClick={() => openCard(comp, comp)}
								>
								<Button
									variant="outline-secondary"
									size="sm"
									className={`p-1 flex-shrink-0 border-0 text-reset bi ${false ? 'bi-eye-fill' : 'bi-eye-slash-fill'}`}
									onClick={(e) => {
										e.stopPropagation();
										// toggleVisibility(comp.CardId);
									}}
								/>
								<div className="flex-grow-1 text-truncate">
									{comp.Name}
								</div>
							</Dropdown.Item>
						)
					})
			}
			</Dropdown.Menu>
		</Dropdown>
	)
}

export function LocalizationResults() {
	const result = useSyncExternalStore(SolverResult.Subscribe, () => SolverResult.LatestResult);
	const { openCard, card } = useCard();

	const RequestLocalization = () => {
		SolverResult.RequestLocalization();
	}

	return (
		<ListGroup variant="flush">
			<OverlayTrigger
				trigger={["focus", "hover"]}
				placement="right"
				delay={{ show: 250, hide: 400 }}
				overlay={<Tooltip>Attempts to solve for tag and camera positions using detections and placement rules</Tooltip>}
			>
				<Button
					variant='secondary'
					className='list-group-item list-group-item-light'
					onClick={RequestLocalization}
				>Localize</Button>
			</OverlayTrigger>

			{
				result && <>
					<ComponentList results={result.traversal.components}/>
					{/* @ts-expect-error TS2590 polymorphic union complexity */}
					<Button
						variant="outline-secondary"
						className='list-group-item'
						active={card?.CardId === result.world.CardId}
						onClick={() => openCard(result.world, result.world)}
					>World Optimization</Button>
					<ListGroupItem className="p-0">
						<ButtonGroup size="sm" className="w-100">
							<Button
								variant='outline-success'
								style={{ borderRadius: 0 }}
								onClick={() => result.Apply()}
							>Apply</Button>
							<Button
								variant='outline-warning'
								style={{ borderRadius: 0 }}
								onClick={() => SolverResult.Clear()}
							>Clear</Button>
						</ButtonGroup>
					</ListGroupItem>
				</>
			}
		</ListGroup>
	)
}