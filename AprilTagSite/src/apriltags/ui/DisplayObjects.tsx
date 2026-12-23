import * as THREE from 'three'
import { ATagObject, CameraObject, type ADisplayObject, type TagObject, type FoundTagObject, type TagDetection, type FoundTagDetection } from "@apriltag/data/objects";
import { type ThreeElements } from '@react-three/fiber';
import { useEffect, useMemo, useState } from 'react';
import { CorrectMatrix, CreateMatrix, formatMetric } from '@apriltag/util';
import { useSelection } from '@apriltag/ui/ObjectSelector';
import { Html } from '@react-three/drei';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';

THREE.Cache.enabled = true;
let texLoader = new THREE.TextureLoader()

type DisplayObject = CameraObject | TagObject | FoundTagObject;

function ObjectHover({ item, detection, detObject } : { item: DisplayObject, detection: TagDetection | FoundTagDetection, detObject: DisplayObject }) {
	const { IsHovered } = useSelection();

	const distance = useMemo(() => {
		if (!detection?.trans) return;
		var p = new THREE.Vector3();
		var q = new THREE.Quaternion();
		var s = new THREE.Vector3();
		detection.trans.decompose(p, q, s);
		return p.length();
	}, [detection?.trans])

	return (
		<Html center style={{ pointerEvents: 'none' }}>
			<OverlayTrigger
				show={IsHovered(item)}
				placement='top'
				overlay={<Tooltip style={{ pointerEvents: 'none' }} id={`3d-tooltip-${'id' in item ? item.id : item.ident}`}>
					{item.get_name()}
					{
						detection ? <>
						<br/>
						{ formatMetric(distance) } from { detObject.get_name() }
						</> : null
					}
				</Tooltip>}
			>
				<div style={{ width: '40px', height: '40px', pointerEvents: 'none' }} />
			</OverlayTrigger>
		</Html>
	);
}

export type DisplayObject3dProps<T extends ADisplayObject = ADisplayObject> = {
	item: T;
	color: number;
	preview: DisplayObject;
} & ThreeElements['mesh'];


export function CameraObject3d({ item: cam, color=0xFF0000, preview, ...props} : DisplayObject3dProps<CameraObject>) {
	const [det, detTag] = useMemo(() => (
		preview instanceof ATagObject && preview.detections.has(cam.id) ?
		[preview.detections.get(cam.id), preview] :
		[null, null]
	), [preview]);
	
	const detTrans = useMemo(() => {
		if (!det) return null;
		return (detTag.transform ?? new THREE.Matrix4().identity()).multiply(det.trans.invert());
	}, [det, detTag?.transform])

	const trans = useMemo(() => (
		CorrectMatrix(
			detTrans ??
			cam.transform ??
			new THREE.Matrix4().identity()
		)
	), [detTrans, cam.transform]);

	const isVisible = useMemo(() => Boolean(det || cam.transform || preview === cam), [det, cam.transform, preview])

	return (
		<mesh
			visible={isVisible}
			raycast={isVisible ? THREE.Mesh.prototype.raycast : () => null}
			matrix={trans}
			matrixAutoUpdate={false}
			{ ...props }
		>
			<boxGeometry args={[0.1, 0.1, 0.05]} />
			<meshBasicMaterial color={color}/>

			<axesHelper raycast={() => null} scale={[-0.15, -0.15, 0.15]}/>

			<ObjectHover item={cam} detection={det} detObject={detTag} />
		</mesh>
	)
}

export function TagObject3d({ item: tag, color=0xFFFFFF, preview, ...props} : DisplayObject3dProps<TagObject | FoundTagObject>) {
	var tex = useMemo(() => {
		var tex = texLoader.load(`tags/image/${tag.ident}.png`);
		tex.magFilter = THREE.NearestFilter;
		tex.flipY = false;
		return tex;
	}, [tag.ident])

	const [det, detCam] = useMemo(() => (
		preview instanceof CameraObject && tag.detections.has(preview.id) ?
		[tag.detections.get(preview.id), preview] :
		[null, null]
	), [preview]);

	const size = useMemo(() => det && 'size' in det ? det.size as number : tag.size, [det, tag.size]);
	
	const detTrans = useMemo(() => {
		if (!det) return null;
		return (detCam.transform ?? new THREE.Matrix4().identity()).multiply(det.trans);
	}, [det, detCam?.transform])

	const trans = useMemo(() => (
		CorrectMatrix(
			detTrans ??
			tag.transform ??
			new THREE.Matrix4().identity()
		)?.scale(new THREE.Vector3().setScalar(size))
	), [detTrans, tag.transform, size]);

	const isVisible = useMemo(() => Boolean(det || tag.transform || preview === tag), [det, tag.transform, preview])

	return (
		<mesh
			visible={isVisible}
			raycast={isVisible ? THREE.Mesh.prototype.raycast : () => null}
			matrix={trans}
			matrixAutoUpdate={false}
			{ ...props }
		>
			<planeGeometry args={[1]}/>
			<meshBasicMaterial map={tex} color={color} side={THREE.DoubleSide}/>

			<axesHelper raycast={() => null} scale={[-1, -1, 1]} />
				
			<ObjectHover item={tag} detection={det} detObject={detCam} />
		</mesh>
	)
}