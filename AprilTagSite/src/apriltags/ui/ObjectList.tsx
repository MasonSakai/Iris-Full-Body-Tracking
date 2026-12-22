import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react"
import { Badge, Button, Col, ListGroup, ListGroupItem } from "react-bootstrap";
import { CameraObject, FoundTagObject, TagObject } from "@apriltag/data/objects";
import type { CameraId, CamRecord, FoundTagRecord, TagId, TagIdent, TagRecord } from "@apriltag/data/network_objects";
import type { Variant } from "react-bootstrap/esm/types";
import { useSelection } from "@apriltag/ui/ObjectSelector";
import { useModals } from "@app/Modals";
import { Toasts } from "@app/Toasts";

type Detector = { id: string, name: string };
type ObjectsContextType = {
	Cameras:	ReadonlyMap<CameraId, CameraObject>;
	Tags:		ReadonlyMap<TagId, TagObject>;
	FoundTags:	ReadonlyMap<TagIdent, FoundTagObject>;
	Detectors:	Detector[];
}

const ObjectsContext = createContext<ObjectsContextType | null>(null);
export const useObjects = () => useContext(ObjectsContext);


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

	const openDetector = (id: string) => {
		pushModal({ type: "html", href: `detectors/${id}` })
			.then(() => ObjectDatabase.FetchDetectors())
	};
	const newDetector = () => {
		pushModal({ type: 'html', href: '/apriltag/detectors/new'})
			.then(() => ObjectDatabase.FetchDetectors())
	}

	const openTag = (id: string) => {
		pushModal({ type: "html", href: `tags/${id}` })
			.then(() => ObjectDatabase.FetchTags())
	};

	const openFoundTag = (id: string) => {
		pushModal({ type: "html", href: `tags/found/${id}` })
			.then(() => { ObjectDatabase.FetchFoundTags(); ObjectDatabase.FetchTags(); })
	};

	const openCam = (id: string) => {
		pushModal({ type: "html", href: `/cameras/${id}` })
			.then(() => ObjectDatabase.FetchCameras())
	};
	const newCam = () => {
		pushModal({ type: 'html', href: '/cameras/new'})
			.then(() => ObjectDatabase.FetchCameras())
	}

	return (
		<Col xs='auto' className='border-start border-2 tag-list d-flex flex-column'>
			<ListGroup variant='flush'>
				<Button variant='outline-secondary' className='list-group-item' onClick={() => ObjectDatabase.Scan()}>Refresh</Button>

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
								onContext={(ev) => { ev.preventDefault(); openTag(id); }}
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
								onContext={(ev) => { ev.preventDefault(); openFoundTag(ident); }}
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
									onContext={(ev) => { ev.preventDefault(); openCam(id); }}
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

export class ObjectDatabase {
	public static readonly Cameras		= new Map<CameraId,	CameraObject>();
	public static readonly Tags			= new Map<TagId,	TagObject>();
	public static readonly FoundTags	= new Map<TagIdent,	FoundTagObject>();
	public static Detectors: Detector[] = [];

	static #camListeners	= new Set<() => void>();
	static #tagListeners	= new Set<() => void>();
	static #fTagListeners	= new Set<() => void>();
	static #detListeners	= new Set<() => void>();

	static SubscribeCameras(listener: () => void) {
		ObjectDatabase.#camListeners.add(listener);
		return () => ObjectDatabase.#camListeners.delete(listener);
	}
	static SubscribeTags(listener: () => void) {
		ObjectDatabase.#tagListeners.add(listener);
		return () => ObjectDatabase.#tagListeners.delete(listener);
	}
	static SubscribeFoundTags(listener: () => void) {
		ObjectDatabase.#fTagListeners.add(listener);
		return () => ObjectDatabase.#fTagListeners.delete(listener);
	}
	static SubscribeDetectors(listener: () => void) {
		ObjectDatabase.#detListeners.add(listener);
		return () => ObjectDatabase.#detListeners.delete(listener);
	}
	
	static #camSnapshot:	ReadonlyMap<CameraId,	CameraObject>	= ObjectDatabase.Cameras;
	static #tagSnapshot:	ReadonlyMap<TagId,		TagObject>		= ObjectDatabase.Tags;
	static #fTagSnapshot:	ReadonlyMap<TagIdent,	FoundTagObject>	= ObjectDatabase.FoundTags;
	static #detSnapshot:	Detector[]								= ObjectDatabase.Detectors;

	static get CamerasSnapshot()	{ return ObjectDatabase.#camSnapshot;  }
	static get TagsSnapshot()		{ return ObjectDatabase.#tagSnapshot;  }
	static get FoundTagsSnapshot()	{ return ObjectDatabase.#fTagSnapshot; }
	static get DetectorsSnapshot()	{ return ObjectDatabase.#detSnapshot;  }

	static NotifyCameras() {
    	ObjectDatabase.#camSnapshot = new Map(ObjectDatabase.Cameras);
		ObjectDatabase.#camListeners.forEach(l => l());
	}
	static NotifyTags() {
    	ObjectDatabase.#tagSnapshot = new Map(ObjectDatabase.Tags);
		ObjectDatabase.#tagListeners.forEach(l => l());
	}
	static NotifyFoundTags() {
    	ObjectDatabase.#fTagSnapshot = new Map(ObjectDatabase.FoundTags);
		ObjectDatabase.#fTagListeners.forEach(l => l());
	}
	static NotifyDetectors() {
    	ObjectDatabase.#detSnapshot = [...ObjectDatabase.Detectors];
		ObjectDatabase.#detListeners.forEach(l => l());
	}
	
	static FetchDetectors = () => {
		const ctrl = new AbortController();
		fetch('detectors', { signal: ctrl.signal })
			.then(r => r.json())
			.then((d: Detector[]) => {
				this.Detectors = d;
				this.NotifyDetectors();
			});
		return () => ctrl.abort();
	};

	static FetchTags = () => {
		const ctrl = new AbortController();
		fetch('tags', { signal: ctrl.signal })
			.then(r => r.json())
			.then((tags: Record<TagId, TagRecord>) => {
				for (var key of [...this.Tags.keys()].filter(key => !(key in tags))) {
					this.Tags.get(key).remove();
					this.Tags.delete(key);
				}
				Object.entries(tags)
					.forEach(([id, record]) => {
						var tag = this.Tags.get(id)! ?? new TagObject();
						tag.set(id, record);
						this.Tags.set(id, tag);
					});
				this.NotifyTags();
			})
		return () => ctrl.abort();
	};

	static FetchFoundTags = () => {
		const ctrl = new AbortController();
		fetch('tags/found', { signal: ctrl.signal })
			.then(r => r.json())
			.then((tags: Record<TagIdent, FoundTagRecord>) => {
				for (var key of [...this.FoundTags.keys()].filter(key => !(key in tags))) {
					this.FoundTags.get(key).remove();
					this.FoundTags.delete(key);
				}
				Object.entries(tags)
					.forEach(([ident, record]) => {
						var tag = this.FoundTags.get(ident)! ?? new FoundTagObject();
						tag.set(ident, record);
						this.FoundTags.set(ident, tag);
					});
				this.NotifyFoundTags();
			})
		return () => ctrl.abort();
	};

	static FetchCameras = () => {
		const ctrl = new AbortController();
		fetch('/cameras/list', { signal: ctrl.signal })
			.then(r => r.json())
			.then((cams: CamRecord[]) => {
				const toRemove = new Set(this.Cameras.keys());
				for (var record of cams) {
					var cam = this.Cameras.get(record.id) ?? new CameraObject();
					cam.set(record);
					this.Cameras.set(record.id, cam);
					toRemove.delete(record.id)
				}
				for (var key of toRemove) {
					this.Cameras.get(key).remove();
					this.Cameras.delete(key);
				}
				this.NotifyCameras();
			})
		return () => ctrl.abort();
	};

	static Scan = () => {
		var id = Toasts.addToast({ msg: 'Running Scan...', title: 'Scanning', hide: false });
		fetch('tags/scan?noreturn').then(() => {
			Toasts.replaceToast(id, { msg: 'Scan Complete!', hide: true });

			ObjectDatabase.FetchTags();
			ObjectDatabase.FetchFoundTags();
		}).catch(() => { });
	};
}

export function ObjectsProvider({ children }: { children: ReactNode }) {
	const Cameras	= useSyncExternalStore(ObjectDatabase.SubscribeCameras,		() => ObjectDatabase.CamerasSnapshot);
	const Tags		= useSyncExternalStore(ObjectDatabase.SubscribeTags,		() => ObjectDatabase.TagsSnapshot);
	const FoundTags	= useSyncExternalStore(ObjectDatabase.SubscribeFoundTags,	() => ObjectDatabase.FoundTagsSnapshot);
	const Detectors	= useSyncExternalStore(ObjectDatabase.SubscribeDetectors,	() => ObjectDatabase.DetectorsSnapshot);

	useEffect(() => {
		ObjectDatabase.FetchCameras();
		ObjectDatabase.FetchDetectors();
		ObjectDatabase.FetchTags();
		ObjectDatabase.FetchFoundTags();
		ObjectDatabase.Scan();
	}, []);

	return (
		<ObjectsContext.Provider value={{ Cameras, Tags, FoundTags, Detectors }}>
			{ children }
		</ObjectsContext.Provider>
	);
}