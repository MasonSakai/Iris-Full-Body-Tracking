import { Object3D, Matrix4, Vector3 } from 'three'
import type { TagIdent, CameraId, TagId, CamRecord, TagRecord, FoundTagRecord } from '@apriltag/data/network_objects'
import { CreateMatrix, CorrectMatrix } from '@apriltag/util'
import { ObjectSelector, type Selectable } from '@apriltag/ui/ObjectSelector'
import type { ReactNode } from 'react'
import { CameraObject3d, TagObject3d, type DisplayObject3dProps } from '@apriltag/ui/DisplayObjects'
import { ObjectDatabase } from '@apriltag/data/ObjectDatabase'
import { Modals, type ModalResult } from '@app/Modals'

export abstract class ADisplayObject {

	protected showing_preview: boolean = false;
	transform: Matrix4;

	set_transform(mat: Matrix4, preview: boolean = false, size: number = 1) {
		if (!preview) this.transform = mat;
		if (this.showing_preview && !preview) return;
		this.showing_preview = preview;
	}

	public abstract Component3D: ({} : DisplayObject3dProps<any>) => ReactNode;
	public abstract OpenModal<T = unknown>(refresh?: boolean): Promise<ModalResult<T> | [ModalResult<T>, () => void]>;

	abstract get_name(): string;

	remove() {
		if (ObjectSelector.IsSelected(this as unknown as Selectable)) ObjectSelector.Deselect(null, 'delete');
	}
}

export class CameraObject extends ADisplayObject {
	public Component3D: ({} : DisplayObject3dProps<any>) => ReactNode = CameraObject3d;

	name: string
	id: CameraId

	active: string | false

	tags = {
		known: new Set<TagId>(),
		found: new Set<TagIdent>()
	}

	public set(cam: CamRecord) {
		this.name = cam.name;
		this.id = cam.id;
		this.active = cam.active;
		this.set_transform(CreateMatrix(cam.transform));
	}

	fetch_tags() {
		this.tags.known.clear();
		this.tags.found.clear();

		for (const [id, tag] of ObjectDatabase.Tags)
			if (tag.detections.has(this.id))
				this.tags.known.add(id)

		for (const [ident, tag] of ObjectDatabase.FoundTags)
			if (tag.detections.has(this.id))
				this.tags.found.add(ident)
	}
	
	public async OpenModal<T = unknown>(refresh: boolean = true) {
		var resp = await Modals.pushModal<T>({ type: "html", href: `/cameras/${this.id}` });
		return refresh ? [resp, ObjectDatabase.FetchCameras()] as [ModalResult<T>, () => void] : resp;
	}

	get_name() { return this.name; }
}

export type TagDetection = {
	num: number
	trans: Matrix4
	v_pos: number
	v_mar: number
}
export type FoundTagDetection = TagDetection & {
	size: number
};

export abstract class ATagObject extends ADisplayObject {
	public Component3D: ({} : DisplayObject3dProps<any>) => ReactNode = TagObject3d;

	ident: TagIdent

	detections: Map<CameraId, TagDetection | FoundTagDetection>

	size: number = 0.1;

	set_transform(mat: Matrix4, preview: boolean = false, size: number = this.size) {
		return super.set_transform(mat, preview, size);
	}
}

export class TagObject extends ATagObject {
	name: string
	id: TagId

	static: boolean

	detections: Map<CameraId, TagDetection> = new Map()

	set(id: string, d_tag: TagRecord) {
		this.id = id;

		this.name = d_tag.name;
		this.ident = d_tag.ident;
		this.size = d_tag.size;
		this.static = d_tag.static;
		this.detections.clear();

		for (const [id, d] of Object.entries(d_tag.detections)) {
			this.detections.set(id, {
				num: d.num,
				trans: CreateMatrix(d.trans),
				v_pos: d.v_pos,
				v_mar: d.v_mar
			});
		}

		this.set_transform(CreateMatrix(d_tag.transform));
	}

	get_name() { return this.name; }
	
	public async OpenModal<T = unknown>(refresh: boolean = true) {
		var resp = await Modals.pushModal<T>({ type: "html", href: `tags/${this.id}` });
		return refresh ? [resp, ObjectDatabase.FetchTags()] as [ModalResult<T>, () => void] : resp;
	}
}

export class FoundTagObject extends ATagObject {
	detections: Map<CameraId, FoundTagDetection> = new Map()

	set(ident: string, d_tag: FoundTagRecord) {
		this.ident = ident;
		this.detections.clear();

		let sizes: Record<number, number> = {};

		for (const [id, d] of Object.entries(d_tag)) {
			this.detections.set(id, {
				num: d.num,
				trans: CreateMatrix(d.trans),
				v_pos: d.v_pos,
				v_mar: d.v_mar,
				size: d.size
			});
			sizes[d.size] = (sizes[d.size] || 0) + 1;
		}

		this.size = Number(Object.keys(sizes).reduce((a, b) => sizes[a] > sizes[b] ? a : b) || this.size);

		this.set_transform(null);
	}
	
	public async OpenModal<T = unknown>(refresh: boolean = true) {
		var resp = await Modals.pushModal<T>({ type: "html", href: `tags/found/${this.ident}` });
		return refresh ? [resp, ObjectDatabase.FetchTagsAndFound()] as [ModalResult<T>, () => void] : resp;
	}

	get_name() { return this.ident; }
}