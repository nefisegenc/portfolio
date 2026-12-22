// Mathrika: the app's robot mascot, Matik, waving from a podium under an arc of
// maths symbols, with a Mistake Monster hopping at its side.
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { Shape } from "three";
import { Ball, Box, Cyl, GlowMat, Mat, Shadowed } from "../parts";

const PURPLE = "#7C5CFF";
const PURPLE_DARK = "#5A3FD6";
const SCREEN = "#0B1020";
const NAVY = "#1E2642";
const CYAN = "#22D3EE";
const GOLD = "#FACC15";
const GREEN = "#2DD4A0";
const CORAL = "#FF7A59";
const PINK = "#FF5C8A";
const PINK_DARK = "#CC3A66";
const HEART = "#FF4D6D";

const roundedRect = (w, h, r) => {
    const s = new Shape();
    const x = w / 2 - r;
    const y = h / 2 - r;
    s.absarc(x, y, r, 0, Math.PI / 2);
    s.absarc(-x, y, r, Math.PI / 2, Math.PI);
    s.absarc(-x, -y, r, Math.PI, Math.PI * 1.5);
    s.absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2);
    return s;
};

const heartShape = () => {
    const s = new Shape();
    s.moveTo(0, -0.17);
    s.bezierCurveTo(-0.32, 0.06, -0.17, 0.27, 0, 0.1);
    s.bezierCurveTo(0.17, 0.27, 0.32, 0.06, 0, -0.17);
    return s;
};

// Symbols are built from straight strokes because the island's font has no
// maths glyphs. Each line is [x1, y1, x2, y2].
const PLUS = { lines: [[-0.26, 0, 0.26, 0], [0, -0.26, 0, 0.26]] };
const TIMES = { lines: [[-0.2, -0.2, 0.2, 0.2], [-0.2, 0.2, 0.2, -0.2]] };
const DIVIDE = { lines: [[-0.26, 0, 0.26, 0]], dots: [[0, 0.24], [0, -0.24]] };
const ROOT = { lines: [[-0.36, 0.02, -0.25, 0.06], [-0.25, 0.06, -0.1, -0.3], [-0.1, -0.3, 0.1, 0.3], [0.1, 0.3, 0.42, 0.3]] };
const PI = { lines: [[-0.32, 0.24, 0.32, 0.24], [-0.14, 0.24, -0.18, -0.28], [0.14, 0.24, 0.18, -0.28]] };
const SIGMA = { lines: [[0.24, 0.3, -0.24, 0.3], [-0.24, 0.3, 0.06, 0], [0.06, 0, -0.24, -0.3], [-0.24, -0.3, 0.24, -0.3]] };

const MathSymbol = ({ symbol, width = 0.15, children, ...props }) => (
    <group {...props}>
        {symbol.lines.map(([x1, y1, x2, y2], i) => (
            <Box
                key={i}
                args={[Math.hypot(x2 - x1, y2 - y1) + width, width, width]}
                position={[(x1 + x2) / 2, (y1 + y2) / 2, 0]}
                rotation-z={Math.atan2(y2 - y1, x2 - x1)}
            >
                {children}
            </Box>
        ))}
        {symbol.dots?.map(([x, y]) => (
            <Ball key={y} radius={width * 0.72} detail={2} position={[x, y, 0]}>
                {children}
            </Ball>
        ))}
    </group>
);

// [symbol, colour, x, y]
const ARC = [
    [PLUS, GOLD, -2.35, 2.5],
    [ROOT, GREEN, -1.95, 4.15],
    [DIVIDE, CORAL, -0.75, 5.35],
    [PI, CYAN, 0.8, 5.35],
    [TIMES, PINK, 2.05, 4.35],
];

const SymbolArc = () => {
    const ref = useRef();
    useFrame(({ clock }) => {
        const t = clock.elapsedTime;
        ref.current.children.forEach((g, i) => {
            g.position.y = ARC[i][3] + Math.sin(t * 1.4 + i * 1.3) * 0.14;
            g.rotation.y = Math.sin(t * 0.9 + i) * 0.55;
        });
    });
    return (
        <group ref={ref} position={[0, 0, -1]}>
            {ARC.map(([symbol, color, x, y], i) => (
                <MathSymbol key={i} symbol={symbol} position={[x, y, 0]} scale={1.15}>
                    <GlowMat color={color} strength={1.6} />
                </MathSymbol>
            ))}
        </group>
    );
};

const Eye = ({ x }) => (
    <group position={[x, 0.12, 0.05]}>
        <mesh scale={[1, 1, 0.35]}>
            <capsuleGeometry args={[0.17, 0.18, 6, 16]} />
            <GlowMat color={CYAN} strength={2.4} />
        </mesh>
        <mesh position={[0.06, 0.1, 0.065]}>
            <circleGeometry args={[0.055, 12]} />
            <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
        </mesh>
    </group>
);

const Face = () => {
    const eyes = useRef();
    const rim = useMemo(() => roundedRect(2.44, 1.76, 0.8), []);
    const screen = useMemo(() => roundedRect(2.22, 1.54, 0.7), []);
    useFrame(({ clock }) => {
        // A quick blink every few seconds.
        eyes.current.scale.y = clock.elapsedTime % 3.7 < 0.13 ? 0.12 : 1;
    });
    return (
        <group position={[0, 2.34, 0]}>
            <mesh position={[0, 0, 0.55]}>
                <extrudeGeometry args={[rim, { depth: 0.6, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 10 }]} />
                <meshStandardMaterial color={PURPLE_DARK} roughness={0.55} />
            </mesh>
            <mesh position={[0, 0, 0.7]}>
                <extrudeGeometry args={[screen, { depth: 0.54, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3, curveSegments: 10 }]} />
                <meshStandardMaterial color={SCREEN} roughness={0.3} metalness={0.2} />
            </mesh>
            <group position={[0, 0, 1.28]}>
                <group ref={eyes} position={[0, 0.12, 0]}>
                    <Eye x={-0.47} />
                    <Eye x={0.47} />
                </group>
                <mesh position={[0, -0.24, 0.03]} rotation-z={Math.PI * 1.12}>
                    <torusGeometry args={[0.24, 0.045, 8, 20, Math.PI * 0.76]} />
                    <GlowMat color={CYAN} strength={2.4} />
                </mesh>
                {[-0.82, 0.82].map((x) => (
                    <mesh key={x} position={[x, -0.3, 0.012]}>
                        <circleGeometry args={[0.15, 18]} />
                        <meshBasicMaterial color="#FF7AA8" transparent opacity={0.6} />
                    </mesh>
                ))}
            </group>
        </group>
    );
};

const Matik = () => {
    const body = useRef();
    const arm = useRef();
    useFrame(({ clock }) => {
        const t = clock.elapsedTime;
        body.current.position.y = 0.06 + Math.abs(Math.sin(t * 1.7)) * 0.12;
        body.current.rotation.z = Math.sin(t * 1.7) * 0.025;
        arm.current.rotation.z = -0.5 + Math.sin(t * 6) * 0.32;
    });
    return (
        <group ref={body}>
            <Shadowed>
                <mesh position={[0, 2, 0]} scale={[1, 1, 0.8]}>
                    <capsuleGeometry args={[1.5, 0.42, 12, 32]} />
                    <meshStandardMaterial color={PURPLE} roughness={0.5} />
                </mesh>
                <Face />
                {[-0.52, 0.52].map((x) => (
                    <RoundedBox key={x} args={[0.64, 0.5, 0.9]} radius={0.22} smoothness={4} position={[x, 0.24, 0.1]}>
                        <meshStandardMaterial color={PURPLE_DARK} roughness={0.55} />
                    </RoundedBox>
                ))}
                <mesh position={[-1.6, 1.5, 0.1]} rotation-z={-0.26} scale={[1, 1, 0.9]}>
                    <capsuleGeometry args={[0.27, 0.5, 6, 16]} />
                    <meshStandardMaterial color={PURPLE_DARK} roughness={0.55} />
                </mesh>
                <group ref={arm} position={[1.38, 2, 0.1]}>
                    <mesh position={[0.1, 0.55, 0]}>
                        <capsuleGeometry args={[0.27, 0.55, 6, 16]} />
                        <meshStandardMaterial color={PURPLE_DARK} roughness={0.55} />
                    </mesh>
                </group>
                <Cyl args={[0.07, 0.07, 0.55, 10]} position={[0, 3.92, 0]} color={PURPLE_DARK} />
            </Shadowed>
            <mesh position={[0, 4.28, 0]}>
                <sphereGeometry args={[0.2, 16, 12]} />
                <GlowMat color={CYAN} strength={3} />
            </mesh>
            <MathSymbol symbol={SIGMA} width={0.11} position={[0, 0.86, 1.03]} rotation-x={0.5} scale={0.8}>
                <meshStandardMaterial color="#FFFFFF" />
            </MathSymbol>
        </group>
    );
};

const Hearts = () => {
    const ref = useRef();
    const heart = useMemo(() => heartShape(), []);
    useFrame(({ clock }) => {
        ref.current.children.forEach((h, i) => {
            h.position.y = Math.sin(clock.elapsedTime * 2.2 + i * 0.9) * 0.05;
        });
    });
    return (
        <group ref={ref} position={[0, 1.95, 0]}>
            {[-0.42, 0, 0.42].map((x) => (
                <mesh key={x} position={[x, 0, 0]}>
                    <extrudeGeometry args={[heart, { depth: 0.08, bevelEnabled: false, curveSegments: 8 }]} />
                    <GlowMat color={HEART} strength={1.8} />
                </mesh>
            ))}
        </group>
    );
};

// Angry but small: it keeps coming back until the rule behind it is understood.
const MistakeMonster = (props) => {
    const ref = useRef();
    useFrame(({ clock }) => {
        const hop = Math.abs(Math.sin(clock.elapsedTime * 2.6));
        ref.current.position.y = hop * 0.22;
        ref.current.scale.set(1.06 - hop * 0.08, 0.92 + hop * 0.1, 1.06 - hop * 0.08);
    });
    return (
        <group {...props}>
            <group ref={ref}>
                <Shadowed>
                    <Ball radius={0.62} detail={1} position={[0, 0.66, 0]} color={PINK} />
                    {[-0.6, 0, 0.6].map((a) => (
                        <mesh key={a} position={[Math.sin(a) * 0.68, 0.68 + Math.cos(a) * 0.68, -0.05]} rotation-z={-a}>
                            <coneGeometry args={[0.13, 0.34, 6]} />
                            <Mat color={PINK_DARK} />
                        </mesh>
                    ))}
                    {[-0.27, 0.27].map((x) => (
                        <Box key={x} args={[0.26, 0.2, 0.36]} position={[x, 0.1, 0.08]} color={PINK_DARK} />
                    ))}
                    {[-0.23, 0.23].map((x) => (
                        <group key={x} position={[x, 0.78, 0.5]}>
                            <Ball radius={0.14} detail={2} color="#FFFFFF" />
                            <Ball radius={0.065} detail={1} position={[-x * 0.12, -0.02, 0.11]} color={SCREEN} />
                            <Box args={[0.32, 0.075, 0.08]} position={[0, 0.15, 0.08]} rotation-z={x > 0 ? 0.45 : -0.45} color={SCREEN} />
                        </group>
                    ))}
                    <Box args={[0.3, 0.06, 0.06]} position={[0, 0.48, 0.57]} color={SCREEN} />
                </Shadowed>
            </group>
            <Hearts />
        </group>
    );
};

export const MathBot = () => (
    <group>
        <Shadowed>
            <Cyl args={[1.95, 2.1, 0.35, 40]} position={[0, 0.175, -0.4]} color={NAVY} />
            <Cyl args={[1.6, 1.7, 0.14, 40]} position={[0, 0.42, -0.4]} color={PURPLE_DARK} />
        </Shadowed>
        <mesh position={[0, 0.36, -0.4]} rotation-x={-Math.PI / 2}>
            <ringGeometry args={[1.74, 1.88, 48]} />
            <GlowMat color={CYAN} strength={4} />
        </mesh>
        <group position={[0, 0.49, -0.4]}>
            <Matik />
        </group>
        <SymbolArc />
        <MistakeMonster position={[-2.7, 0, 1.2]} rotation-y={0.35} />
    </group>
);
