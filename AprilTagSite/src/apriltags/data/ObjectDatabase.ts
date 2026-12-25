import { CameraObject, FoundTagObject, TagObject } from "@apriltag/data/objects";
import type { CameraId, CamRecord, FoundTagRecord, TagId, TagIdent, TagRecord } from "@apriltag/data/network_objects";
import { Toasts } from "@app/Toasts";


type Detector = { id: string, name: string };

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
	
	static FetchDetectors = (ctrl: AbortController = null) => {
		ctrl ??= new AbortController();
		fetch('detectors', { signal: ctrl.signal })
			.then(r => r.json())
			.then((d: Detector[]) => {
				this.Detectors = d;
				this.NotifyDetectors();
			});
		return () => ctrl.abort();
	};

	static FetchTags = (ctrl: AbortController = null) => {
		ctrl ??= new AbortController();
		fetch('tags', { signal: ctrl.signal })
			.then(r => r.json())
			.then((tags: Record<TagId, TagRecord>) => {
				for (var key of [...this.Tags.keys()].filter(key => !(key in tags))) {
					this.Tags.get(key).remove();
					this.Tags.delete(key);
				}
				Object.entries(tags)
					.forEach(([id, record]) => {
						var tag = this.Tags.get(id) ?? new TagObject();
						tag.set(id, record);
						this.Tags.set(id, tag);
					});
				this.NotifyTags();
			})
		return () => ctrl.abort();
	};

	static FetchFoundTags = (ctrl: AbortController = null) => {
		ctrl ??= new AbortController();
		fetch('tags/found', { signal: ctrl.signal })
			.then(r => r.json())
			.then((tags: Record<TagIdent, FoundTagRecord>) => {
				for (var key of [...this.FoundTags.keys()].filter(key => !(key in tags))) {
					this.FoundTags.get(key).remove();
					this.FoundTags.delete(key);
				}
				Object.entries(tags)
					.forEach(([ident, record]) => {
						var tag = this.FoundTags.get(ident) ?? new FoundTagObject();
						tag.set(ident, record);
						this.FoundTags.set(ident, tag);
					});
				this.NotifyFoundTags();
			})
		return () => ctrl.abort();
	};

	static FetchTagsAndFound = (ctrl: AbortController = null) => {
		ctrl ??= new AbortController();
		this.FetchTags(ctrl);
		this.FetchFoundTags(ctrl);
		return () => ctrl.abort();
	};

	static FetchCameras = (ctrl: AbortController = null) => {
		ctrl ??= new AbortController();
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