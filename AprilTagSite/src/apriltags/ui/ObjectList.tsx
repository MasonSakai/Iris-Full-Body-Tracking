import { useEffect, useSyncExternalStore, type ReactNode } from "react"
import { Badge, Button, ButtonGroup, Col, ListGroup, ListGroupItem } from "react-bootstrap";
import type { Variant } from "react-bootstrap/esm/types";
import { useSelection } from "@apriltag/ui/ObjectSelector";
import { useModals } from "@app/Modals";
import { ObjectDatabase } from "@apriltag/data/ObjectDatabase";
import { CreateIdent } from "@apriltag/data/solver";
import { PlacementRuleList } from "@apriltag/placement_rules/PlacementRuleList";

function ObjectListItem({
	name, selected=false, count=null,
	countBg='text-bg-secondary',
	onClick, onContext
}: {
	name: string, selected?: boolean, count?: string | number, countBg?: Variant,
	onClick?: (e: React.MouseEvent<Element>) => void, onContext?: (e: React.MouseEvent<Element>) => void
}) {
	return (
		<ListGroupItem
			as='button' data-keepfocus
			onClick={onClick}
			onContextMenu={onContext}
			className={`d-flex justify-content-between align-items-center ${selected ? "active" : undefined}`}
		>
			{ name }
			{
				count !== null ?
				<Badge pill className="ms-3" bg={countBg}>{ count }</Badge>
				: null
			}
		</ListGroupItem>
	);
}

export function ObjectsList() {
	const { Select, IsSelected } = useSelection();
	const { Cameras, Tags, FoundTags, Detectors } = useObjects();
	const { pushModal } = useModals();

	const refresh = () => {
		ObjectDatabase.FetchCameras();
		ObjectDatabase.FetchDetectors();
		ObjectDatabase.FetchTags();
		ObjectDatabase.FetchFoundTags();
	};
	useEffect(refresh, []);

	const openDetector = (id: string) => {
		pushModal({ type: "html", href: `detectors/${id}` })
			.then(() => ObjectDatabase.FetchDetectors())
	};
	const newDetector = () => {
		pushModal({ type: 'html', href: '/apriltag/detectors/new'})
			.then(() => ObjectDatabase.FetchDetectors())
	};
	const newCam = () => {
		pushModal({ type: 'html', href: '/cameras/new'})
			.then(() => ObjectDatabase.FetchCameras())
	}

	return (
		<Col xs='auto' className='border-start border-2 tag-list d-flex flex-column'>
			<ListGroup variant='flush'>
				<ListGroupItem className="p-0">
					<ButtonGroup className="w-100">
						{/* @ts-expect-error TS2590 polymorphic union complexity */}
						<Button
							variant="outline-secondary"
							className="text-reset rounded-0 border-0 border-end"
							onClick={refresh}
						>Refresh</Button>
						<Button
							variant="outline-secondary"
							className="text-reset rounded-0 border-0 border-start"
							onClick={() => ObjectDatabase.Scan()}
						>Scan</Button>
					</ButtonGroup>
				</ListGroupItem>

				<ListGroupItem variant='light' className='d-flex justify-content-between align-items-center'>
						Detectors
						<button className="btn badge btn-outline-info rounded-pill ms-3" onClick={newDetector}>
							{ Detectors.length > 0 ? Detectors.length : '+' }
						</button>
				</ListGroupItem>
				{
					Detectors.map(d => (
							<ObjectListItem 
								key={d.id} name={d.name}
								onClick={() => openDetector(d.id)}
								onContext={(ev) => { ev.preventDefault(); openDetector(d.id); }}
							/>
						))
				}

				<ListGroupItem variant='light' className='d-flex justify-content-between align-items-center'>
						Known Tags
						<Badge pill>{ Tags.size }</Badge>
				</ListGroupItem>
				{
					[...Tags.entries()]
						.map(([id, tag]) => (
							<ObjectListItem 
								key={id} name={tag.get_name()} count={tag.detections.size}
								countBg={ tag.static ? 'warning' : 'secondary' }
								onClick={(ev) => Select(ev, tag, 'list')}
								onContext={(ev) => { ev.preventDefault(); tag.OpenModal(); }}
								selected={IsSelected(tag)}
							/>
						))
				}

				<ListGroupItem variant='light' className='d-flex justify-content-between align-items-center'>
						Found Tags
						<Badge pill>{ FoundTags.size }</Badge>
				</ListGroupItem>
				{
					[...FoundTags.entries()]
						.map(([ident, tag]) => (
							<ObjectListItem 
								key={ident} name={tag.get_name()} count={tag.detections.size}
								onClick={(ev) => Select(ev, tag, 'list')}
								onContext={(ev) => {
									ev.preventDefault();
									tag.OpenModal<{ success: boolean, id?: string }>()
										.then(d => {
											if (!Array.isArray(d)) return;
											const [resp, _] = d;
											if (resp.confirmed && resp.value?.success && resp.value.id)
												PlacementRuleList.ReplaceTarget(CreateIdent(tag), [resp.value.id, 'tag']);
										});
								}}
								selected={IsSelected(tag)}
							/>
						))
				}

				<ListGroupItem variant='light' className='d-flex justify-content-between align-items-center'>
						Cameras
						<button className="btn badge btn-outline-info rounded-pill ms-3" onClick={newCam}>
							{ Cameras.size ? Cameras.size : '+' }
						</button>
				</ListGroupItem>
				{
					[...Cameras.entries()]
						.map(([id, cam]) => {
							let count = cam.tags.known.size + cam.tags.found.size;
							return (
								<ObjectListItem 
									key={id} name={cam.get_name()}
									count={count > 0 ? count : (cam.active ? '\u00A0' : null)}
									countBg={ cam.active ? 'danger' : 'secondary' }
									onClick={(ev) => Select(ev, cam, 'list')}
									onContext={(ev) => { ev.preventDefault(); cam.OpenModal(); }}
									selected={IsSelected(cam)}
								/>
							)
						})
				}

				<ListGroupItem variant='light' className='p-0' />
			</ListGroup>
		</Col>
	)
}

export function useObjects() {
	const Cameras	= useSyncExternalStore(ObjectDatabase.SubscribeCameras,		() => ObjectDatabase.CamerasSnapshot);
	const Tags		= useSyncExternalStore(ObjectDatabase.SubscribeTags,		() => ObjectDatabase.TagsSnapshot);
	const FoundTags	= useSyncExternalStore(ObjectDatabase.SubscribeFoundTags,	() => ObjectDatabase.FoundTagsSnapshot);
	const Detectors	= useSyncExternalStore(ObjectDatabase.SubscribeDetectors,	() => ObjectDatabase.DetectorsSnapshot);

	return { Cameras, Tags, FoundTags, Detectors };
}