import React from "react";
import { fondoAnimadoActivo, onFondoAnimadoCambia } from "../utils/fondo";

/* ============================================================================
   Fondo animado de anime (azul noche)

   Capas, todas CSS y sólo con transform/opacity para que no cueste FPS:
     1. cielo    degradados que respiran
     2. aurora   tres manchas de luz que flotan
     3. estrellas campo de estrellas con parpadeo
     4. luna     disco con halo, balanceo lento
     5. fugaz    estrella que cruza cada tanto
     6. pétalos  sakura cayendo
     7. chispas  motas de luz ascendentes
     8. viñeta   oscurecido en los bordes (da profundidad)

   Se desactiva con el interruptor de Temas, con prefers-reduced-motion y se
   pausa cuando la pestaña no está visible.
   ========================================================================== */

function azar(indice, sal) {
    const x = Math.sin(indice * 12.9898 + sal * 78.233) * 43758.5453;
    return x - Math.floor(x);
}

function crearPetalos(cantidad) {
    return Array.from({ length: cantidad }, (_, i) => {
        const izquierda = Math.round(azar(i, 1) * 100);
        const duracion = 15 + Math.round(azar(i, 2) * 12);       // 15-27 s
        const retraso = -Math.round(azar(i, 3) * duracion);      // ya repartidos
        const escala = (0.55 + azar(i, 4) * 0.8).toFixed(2);
        const deriva = Math.round((azar(i, 5) - 0.5) * 260);     // px de lado
        const opacidad = (0.35 + azar(i, 6) * 0.45).toFixed(2);
        const giro = Math.round(azar(i, 7) * 360);
        return { izquierda, duracion, retraso, escala, deriva, opacidad, giro };
    });
}

function crearChispas(cantidad) {
    return Array.from({ length: cantidad }, (_, i) => {
        const izquierda = Math.round(azar(i, 11) * 100);
        const duracion = 12 + Math.round(azar(i, 12) * 14);
        const retraso = -Math.round(azar(i, 13) * duracion);
        const tamano = (2 + azar(i, 14) * 3).toFixed(1);
        const deriva = Math.round((azar(i, 15) - 0.5) * 120);
        return { izquierda, duracion, retraso, tamano, deriva };
    });
}

function FondoAnime() {
    const [activo, setActivo] = React.useState(fondoAnimadoActivo);
    const [visible, setVisible] = React.useState(true);

    React.useEffect(() => onFondoAnimadoCambia(() => setActivo(fondoAnimadoActivo())), []);

    React.useEffect(() => {
        const alCambiar = () => setVisible(!document.hidden);
        document.addEventListener("visibilitychange", alCambiar);
        return () => document.removeEventListener("visibilitychange", alCambiar);
    }, []);

    const petalos = React.useMemo(() => crearPetalos(16), []);
    const chispas = React.useMemo(() => crearChispas(12), []);

    if (!activo) return null;

    return (
        <div
            className={"fondo-anime" + (visible ? "" : " fondo-anime--pausa")}
            aria-hidden="true"
        >
            <div className="fa__cielo" />
            <div className="fa__aurora">
                <span className="fa__blob fa__blob--1" />
                <span className="fa__blob fa__blob--2" />
                <span className="fa__blob fa__blob--3" />
            </div>
            <div className="fa__estrellas fa__estrellas--a" />
            <div className="fa__estrellas fa__estrellas--b" />
            <div className="fa__luna" />
            <div className="fa__fugaz" />

            <div className="fa__petalos">
                {petalos.map((p, i) => (
                    <span
                        key={"p" + i}
                        className="fa__petalo"
                        style={{
                            left: p.izquierda + "%",
                            "--d": p.duracion + "s",
                            "--ret": p.retraso + "s",
                            "--s": p.escala,
                            "--dx": p.deriva + "px",
                            "--o": p.opacidad,
                            "--giro": p.giro + "deg"
                        }}
                    />
                ))}
            </div>

            <div className="fa__chispas">
                {chispas.map((c, i) => (
                    <span
                        key={"c" + i}
                        className="fa__chispa"
                        style={{
                            left: c.izquierda + "%",
                            width: c.tamano + "px",
                            height: c.tamano + "px",
                            "--d": c.duracion + "s",
                            "--ret": c.retraso + "s",
                            "--dx": c.deriva + "px"
                        }}
                    />
                ))}
            </div>

            <div className="fa__vineta" />
        </div>
    );
}

export default FondoAnime;
