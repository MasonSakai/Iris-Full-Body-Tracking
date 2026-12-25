import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useRef, useSyncExternalStore } from "react";
import { useObjects } from "@apriltag/ui/ObjectList";
import { useSelection, type Selectable } from "@apriltag/ui/ObjectSelector";
import { useModals } from "@app/Modals";
import { SolverResult } from "@apriltag/data/solver";
import { ObjectDatabase } from "@apriltag/data/ObjectDatabase";



export function ApriltagCanvas() {
    const result = useSyncExternalStore(SolverResult.Subscribe, () => SolverResult.LatestResult);

    const { Cameras, Tags, FoundTags } = useObjects()
    const { Selected, Select, Deselect, IsSelected, Hover, Unhover, IsHovered } = useSelection();
    const { pushModal } = useModals();

    let cRef = useRef<HTMLCanvasElement>(null);

    const openCam = (id: string) => {
        pushModal({ type: "html", href: `/cameras/${id}` })
            .then(() => ObjectDatabase.FetchCameras())
    };

    return (
        <Canvas
            ref={cRef} camera={{  }} tabIndex={-1}
            className='position-absolute' data-keepfocus
            onPointerMissed={(ev) => Deselect(ev, '3D')}
        >
            <PerspectiveCamera
                makeDefault
                position={[5, 5, 5]}
            />

            <OrbitControls
                makeDefault
                target={[0, 0, 0]}
            />

            <axesHelper raycast={() => null} scale={0.1}/>

            <group>
                {
                    [...Cameras.values(), ...Tags.values(), ...FoundTags.values()]
                        .map((t) => (
                            <t.Component3D
                                key={('id' in t ? t.id : t.ident)}
                                item={t}
                                name={t.get_name()}

                                onClick={(ev) => Select(ev, t, '3D')}
                                onContextMenu={() => t.OpenModal()}

                                onPointerEnter={(ev) => { ev.stopPropagation(); Hover(t); }}
                                onPointerLeave={(ev) => { ev.stopPropagation(); Unhover(t); }}

                                color={ IsSelected(t) ? (IsHovered(t) ? 0x60C0FF : 0x0D6EFD ) : IsHovered(t) ? 0xFFC000 : undefined }
                                // position={new Vector3(i * 0.2, 0, 0)}

                                preview={Selected}
                            />
                        ))
                }
            </group>

        </Canvas>
    );
}