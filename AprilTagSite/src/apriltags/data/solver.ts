import { clamp } from 'three/src/math/MathUtils.js';
import { type CameraId } from '@apriltag/data/network_objects';
import { CameraObject, type TagDetection, TagObject, FoundTagObject } from '@apriltag/data/objects';
import { jsonifyMatrix } from '@apriltag/util';
import { type Selectable } from '@apriltag/ui/ObjectSelector';
import { ObjectDatabase } from '@apriltag/data/ObjectDatabase';
import { Toasts } from "@app/Toasts";
import type { Matrix4 } from "three";
import { CreateMatrix } from "@apriltag/util";
import { ComponentCard, ResultCard } from '@apriltag/ui/LocalizerResults';
import { CardHandler, type IDisplayCard } from '@apriltag/ui/CardHandler';
import { PlacementRuleList } from '@apriltag/placement_rules/PlacementRuleList';

export type SolverIdent = [string, 'camera' | 'tag' | 'found']; // | 'pinned'];

export type SolverObject = { ident: SolverIdent, previous_pose: number[][] | null, static: boolean };

export function CreateIdent(obj: Selectable): SolverIdent {
	switch (true) {
		case obj instanceof CameraObject:
			return [obj.id, 'camera'];
		case obj instanceof TagObject:
			return [obj.id, 'tag'];
		case obj instanceof FoundTagObject:
			return [obj.ident, 'found'];
		default:
			obj satisfies never;
	}
}
export function ParseIdent(
	ident: SolverIdent,
	cameras = ObjectDatabase.CamerasSnapshot,
	tags = ObjectDatabase.TagsSnapshot,
	foundTags = ObjectDatabase.FoundTagsSnapshot
): Selectable {
	if (!ident) return null;
	switch (ident[1]) {
		case 'camera':	return cameras.get(ident[0]) ?? null;
		case 'tag':		return tags.get(ident[0]) ?? null;
		case 'found':	return foundTags.get(ident[0]) ?? null;
		default:		ident[1] satisfies never;
	}
}
export function EquateIdent(a: SolverIdent, b: SolverIdent) { return a[0] === b[0] && a[1] === b[1] }

function jsonify_SolverObject(obj: Selectable) {

	let ret: SolverObject = {
		ident: CreateIdent(obj),
		previous_pose: null,
		static: false
	};

	switch (true) {
		case obj instanceof CameraObject:
			ret.previous_pose = jsonifyMatrix(obj.transform);
			break;
		case obj instanceof TagObject:
			ret.previous_pose = jsonifyMatrix(obj.transform);
			ret.static = obj.static;
			break;
		case obj instanceof FoundTagObject:
			break;
		default:
			obj satisfies never;
	}

	return ret;
}

type Detection = { tag: SolverIdent, camera: SolverIdent, transform: number[][], weight: number };
let weight_k = 1;

function jsonify_Detection(tag: SolverIdent, cam: CameraId, det: TagDetection): Detection {
	return {
		tag: tag,
		camera: [cam, 'camera'],
		transform: jsonifyMatrix(det.trans), // Camera -> Tag
		weight: det.num * clamp(det.v_mar / 100.0, 0.1, 1.0) / (1.0 + weight_k * det.v_pos) // Quality
	}
}

type resp_ConnectedComponent = {
	id: number,
	members: number[],
	root: number,
	has_detection: boolean,
	has_rules: boolean,
	relative_solved: boolean
}

type ConstraintAnalysis = {
	component_id: number,
	total_rank: number,
	translation_rank: number,
	rotation_rank: number,
}

type resp_OptimizationResult = {
	success: boolean,
	iterations: number,
	time: number,
	initial_cost: number,
	final_cost: number,
	initial_residual_norm: number,
	final_residual_norm: number,
	constraint_analysis: Record<number, ConstraintAnalysis>
}

type resp_SolverResponse = {
	objects: Record<number, SolverIdent>,
	graph: Record<number, number[]>,
	traversal: {
		roots: number[],
		components: Record<number, resp_ConnectedComponent>,
		path_costs: Record<number, number>
	},
	relative: Record<number, resp_OptimizationResult>,
	world: resp_OptimizationResult,
	poses: Record<number, number[][]>,
	time: number
}


class SolverMap<T> {
	private internalMap: Map<string, T>;

	private toKey(ident: SolverIdent): string {
		return JSON.stringify(ident); // Bulletproof serialization for simple values
	}

	private fromKey(str: string): SolverIdent {
		return JSON.parse(str);
	}

	constructor(entries?: readonly (readonly [SolverIdent, T])[] | null) {
		this.internalMap = new Map<string, T>(entries.map(([k, v]) => [this.toKey(k), v]));
	}

	set(key: SolverIdent, value: T): this {
		this.internalMap.set(this.toKey(key), value);
		return this;
	}

	get(key: SolverIdent): T | undefined {
		return this.internalMap.get(this.toKey(key));
	}

	has(key: SolverIdent): boolean {
		return this.internalMap.has(this.toKey(key));
	}

	forEach(callbackfn: (value: T, key: SolverIdent) => void, thisArg?: any) {
		return this.internalMap.forEach((v, k) => callbackfn(v, this.fromKey(k)), thisArg);
	}
}

class SolverSet {
	private internalSet: Set<string>;

	private toKey(ident: SolverIdent): string {
		return JSON.stringify(ident); // Bulletproof serialization for simple values
	}

	private fromKey(str: string): SolverIdent {
		return JSON.parse(str);
	}

	constructor(entries?: readonly SolverIdent[] | null) {
		this.internalSet = new Set<string>(entries.map((k) => this.toKey(k)));
	}

	add(key: SolverIdent): this {
		this.internalSet.add(this.toKey(key));
		return this;
	}

	has(key: SolverIdent): boolean {
		return this.internalSet.has(this.toKey(key));
	}

	size() {
		return this.internalSet.size;
	}
}


export class ConnectedComponent implements IDisplayCard {
	result: SolverResult

	id: number
	members: SolverSet
	root: SolverIdent
	has_detection: boolean
	has_rules: boolean
	relative_solved: boolean

	constructor(result: SolverResult, data: resp_ConnectedComponent, idents: Record<number, SolverIdent>) {
		this.result = result;

		this.id = data.id;
		this.members = new SolverSet(data.members.map((i) => idents[i]));
		this.root = idents[data.root];
		this.has_detection = data.has_detection;
		this.has_rules = data.has_rules;
		this.relative_solved = data.relative_solved;
	}
	dispose() { CardHandler.CloseCard(this.CardId); }

	public readonly CardComponent = ComponentCard;
	public readonly CardId = crypto.randomUUID();
	public get Name() {
		let root = ParseIdent(this.root);
		let n_members = this.members.size() - 1;
		return root.get_name() + (n_members ? ` (+${n_members})` : '');
	}
}

export class OptimizationResult implements IDisplayCard {
	result: SolverResult;

	success: boolean
	iterations: number
	time: number
	initial_cost: number
	final_cost: number
	initial_residual_norm: number
	final_residual_norm: number
	constraint_analysis: Record<number, ConstraintAnalysis>

	public readonly CardComponent = ResultCard;
	public readonly CardId = crypto.randomUUID();

	constructor(result: SolverResult, data: resp_OptimizationResult) {
		this.result = result;

		this.success = data.success;
		this.iterations = data.iterations;
		this.time = data.time;
		this.initial_cost = data.initial_cost;
		this.final_cost = data.final_cost;
		this.initial_residual_norm = data.initial_residual_norm;
		this.final_residual_norm = data.final_residual_norm;
		this.constraint_analysis = data.constraint_analysis;
	}
	dispose() { CardHandler.CloseCard(this.CardId); }
}


export class SolverResult {

	graph: SolverMap<SolverIdent[]>
	traversal: {
		roots: SolverIdent[],
		components: Record<number, ConnectedComponent>,
		path_costs: SolverMap<number>
	}
	relative: Record<number, OptimizationResult>
	world: OptimizationResult
	poses: SolverMap<Matrix4>
	time: number

	constructor(data: resp_SolverResponse) {

		this.graph = new SolverMap(Object.entries(data.graph).map(([k, v]) => [data.objects[k], v.map((i) => data.objects[i])]));

		this.traversal = {
			roots: data.traversal.roots.map((i) => data.objects[i]),
			components: Object.values(data.traversal.components)
				.map((conn) => new ConnectedComponent(this, conn, data.objects)),
			path_costs: new SolverMap(
				Object.entries(data.traversal.path_costs)
					.map(([key, value]) => [data.objects[key], value])
			)
		};

		this.relative = Object.values(data.relative)
			.map((resp) => new OptimizationResult(this, resp));

		this.world = new OptimizationResult(this, data.world);

		this.poses = new SolverMap(
			Object.entries(data.poses)
				.map(([key, value]) => [data.objects[key], CreateMatrix(value)])
		);

		this.time = data.time;
	}

	Apply() {

	}

	dispose() {
		this.world.dispose();
		Object.values(this.traversal.components).forEach(comp => comp.dispose());
	}


	public static LatestResult: SolverResult = null;
	static #listeners = new Set<() => void>();
	public static NotifyChange() { this.#listeners.forEach(l => l()); }
	public static Subscribe(listener: () => void) {
		SolverResult.#listeners.add(listener);
		return () => SolverResult.#listeners.delete(listener);
	}
	static Clear() {
		SolverResult.LatestResult?.dispose();
		SolverResult.LatestResult = null;
		SolverResult.NotifyChange();
	}
	static async RequestLocalization(setLatest = true) {
		const toast = Toasts.addToast({
			msg: 'Requesting Localization...',
			title: 'Localization Solver',
			hide: false
		});
		
		let brokenRules = PlacementRuleList.Rules.filter(r => !ParseIdent(r.target));
		if (brokenRules.length > 0) {
			Toasts.replaceToast(toast, {
				msg: `Cannot complete localization, ${brokenRules.length} broken rules`,
				hide: true,
			});
			return false;
		}

		let detections: Detection[] = [];
		let objects: SolverObject[] = [];

		objects.push(...Array.from(ObjectDatabase.Cameras.values(), jsonify_SolverObject));

		ObjectDatabase.Tags.forEach((tag) => {
			objects.push(jsonify_SolverObject(tag));
			detections.push(...Array.from(tag.detections.entries(), ([cam, det]) => jsonify_Detection([tag.id, 'tag'], cam, det)))
		});

		ObjectDatabase.FoundTags.forEach((tag) => {
			objects.push(jsonify_SolverObject(tag));
			detections.push(...Array.from(tag.detections.entries(), ([cam, det]) => jsonify_Detection([tag.ident, 'found'], cam, det)))
		});

		let rules = PlacementRuleList.Rules.map(rule => rule.jsonify());

		let resp = new SolverResult(await (await fetch('localizer', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ detections: detections, objects: objects, rules: rules })
		})).json());

		Toasts.replaceToast(toast, {
			msg: `Localization Completed in ${(resp.time * 1000).toPrecision(3)}ms`,
			hide: true
		});

		if (setLatest) {
			this.LatestResult?.dispose();
			this.LatestResult = resp;
			this.NotifyChange();
		}

		return resp;
	}
}