import { useEffect, useRef } from "react";
import { OrbitControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import gsap from "gsap";
import { Vector3 } from "three";
import { arcPoint, FLIGHT_DURATION, MAX_DISTANCE, MIN_DISTANCE, PLANET_APPROACH_OFFSET } from "./camera";

export interface CameraRigHandle {
  flyTo: (target: [number, number, number], onArrive: () => void) => void;
  finishNow: () => void;
}

interface Props {
  flightRef: React.MutableRefObject<CameraRigHandle | null>;
  flying: boolean;
}

// Управляемая орбита вокруг ядра (один палец — вращение, щипок — зум в
// пределах) + перелёт к планете по дуге. Камера всегда смотрит на ядро,
// кроме короткого перелёта. Никакого свободного полёта/вида от первого
// лица (newlife-universe §Поведение).
export function CameraRig({ flightRef, flying }: Props) {
  const { camera } = useThree();
  const tweenRef = useRef<gsap.core.Tween | null>(null);

  useEffect(() => {
    flightRef.current = {
      flyTo: (target, onArrive) => {
        tweenRef.current?.kill();
        const start = camera.position.clone();
        const planetPos = new Vector3(...target);
        const outward = planetPos.clone().normalize().multiplyScalar(PLANET_APPROACH_OFFSET);
        const end = planetPos.clone().add(outward);
        const proxy = { t: 0 };
        tweenRef.current = gsap.to(proxy, {
          t: 1,
          duration: FLIGHT_DURATION,
          ease: "power2.inOut",
          onUpdate: () => {
            const p = arcPoint(start, end, proxy.t);
            camera.position.copy(p);
            camera.lookAt(new Vector3(...target));
          },
          onComplete: onArrive,
        });
      },
      finishNow: () => {
        tweenRef.current?.progress(1);
      },
    };
    return () => {
      tweenRef.current?.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camera]);

  return (
    <OrbitControls
      enablePan={false}
      enableZoom={!flying}
      enableRotate={!flying}
      minDistance={MIN_DISTANCE}
      maxDistance={MAX_DISTANCE}
      target={[0, 0, 0]}
      makeDefault
      enableDamping
      dampingFactor={0.1}
    />
  );
}
