import { Object3D, Matrix4, Vector3 } from 'three'
import type { TagIdent, CameraId, TagId, CamRecord, TagRecord, FoundTagRecord } from '@apriltag/data/network_objects'
// import { cams_obj, LoadCamModel, LoadTagModel } from '@apriltag/ui/models'
import { CreateMatrix, CorrectMatrix } from '@apriltag/util'
// import { PickHelper } from '@apriltag/PickHelper'
import { ObjectSelector } from '@apriltag/ui/ObjectSelector'

export class DisplayObject {
	obj: Object3D

	protected showing_preview: boolean = false;
	transform: Matrix4;

	set_transform(mat: Matrix4, preview: boolean = false, size: number = 1) {
		if (!preview) this.transform = mat;
		if (this.showing_preview && !preview) return;
		this.showing_preview = preview;
		this.obj.visible = mat != null;
		if (mat != null) {
			CorrectMatrix(mat).decompose(this.obj.position, this.obj.quaternion, new Vector3());
			this.obj.scale.setScalar(size);
			this.obj.updateMatrix();
		}
	}

	clear_preview() {
		this.showing_preview = false;
		this.set_transform(this.transform);
	}

	get_name() { throw new Error("Method not implemented."); }

}

export class CameraObject extends DisplayObject {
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
		// this.fetch_tags();
		// this.get_obj().then(() => this.set_transform(CreateMatrix(cam.transform)));
	}

	fetch_tags() {
		this.tags.known.clear();
		this.tags.found.clear();

		for (const [id, tag] of tag_list)
			if (tag.detections.has(this.id))
				this.tags.known.add(id)

		for (const [ident, tag] of found_tag_list)
			if (tag.detections.has(this.id))
				this.tags.found.add(ident)
	}

	async get_obj() {
		if (this.obj == null) {
			this.obj = await LoadCamModel();
			cams_obj.add(this.obj);
		}
		return this.obj;
	}

	remove() {
		if (this.obj) {
			this.obj.removeFromParent();
			PickHelper.removeListener(this.obj);
		}
		if (ObjectSelector.IsSelected(this)) ObjectSelector.Deselect(null, 'delete');
	}

	get_name() { return this.name; }
}

export class TagDetection {
	num: number
	trans: Matrix4
	v_pos: number
	v_mar: number
}
export class FoundTagDetection extends TagDetection {
	size: number
};

export class ATagObject extends DisplayObject {
	ident: TagIdent

	detections: Map<CameraId, any>

	size: number = 0.1;

	async get_obj() {
		if (this.obj == null) {
			this.obj = await LoadTagModel(this);
			cams_obj.add(this.obj);
		}
		return this.obj;
	}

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
			var det = new TagDetection();
			det.num = d.num;
			det.trans = CreateMatrix(d.trans);
			det.v_pos = d.v_pos;
			det.v_mar = d.v_mar;
			this.detections.set(id, det);
		}

		// this.get_obj().then(() => this.set_transform(CreateMatrix(d_tag.transform)));
	}

	remove() {
		if (this.obj) {
			this.obj.removeFromParent();
			PickHelper.removeListener(this.obj);
		}
		if (ObjectSelector.IsSelected(this)) ObjectSelector.Deselect(null, 'delete');
	}

	get_name() { return this.name; }
}

export class FoundTagObject extends ATagObject {
	detections: Map<CameraId, FoundTagDetection> = new Map()


	set(ident: string, d_tag: FoundTagRecord) {
		this.ident = ident;
		this.detections.clear();

		let sizes: Record<number, number> = {};

		for (const [id, d] of Object.entries(d_tag)) {
			var det = new FoundTagDetection();
			det.num = d.num;
			det.trans = CreateMatrix(d.trans);
			det.v_pos = d.v_pos;
			det.v_mar = d.v_mar;
			det.size = d.size;
			this.detections.set(id, det);
			sizes[d.size] = (sizes[d.size] || 0) + 1;
		}

		this.size = Number(Object.keys(sizes).reduce((a, b) => sizes[a] > sizes[b] ? a : b) || this.size);

		// this.get_obj().then(() => this.set_transform(null));
	}

	remove() {
		if (this.obj) {
			this.obj.removeFromParent();
			PickHelper.removeListener(this.obj);
		}
		if (ObjectSelector.IsSelected(this)) ObjectSelector.Deselect(null, 'delete');
	}

	get_name() { return this.ident; }
}