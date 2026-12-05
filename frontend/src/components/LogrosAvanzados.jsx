import React from "react";

function LogrosAvanzados() {
    const [xp] = React.useState(() => parseInt(localStorage.getItem("pardo_xp") || "0"));
    const [achievements, setAchievements] = React.useState(() => JSON.parse(localStorage.getItem("pardo_achievements") || "[]"));

    const niveles = [
        { nivel: 1, nombre: "Cachorro", minXP: 0, icon: "🐣" },
        { nivel: 2, nombre: "Aprendiz", minXP: 50, icon: "🐕" },
        { nivel: 3, nombre: "Compañero", minXP: 100, icon: "🦊" },
        { nivel: 4, nombre: "Guardián", minXP: 200, icon: "🦁" },
        { nivel: 5, nombre: "Héroe", minXP: 350, icon: "🐉" },
        { nivel: 6, nombre: "Maestro", minXP: 500, icon: "🌟" },
        { nivel: 7, nombre: "Leyenda", minXP: 750, icon: "👑" }
    ];

    const nivelActual = niveles.filter(n => xp >= n.minXP).pop() || niveles[0];
    const siguienteNivel = niveles.find(n => n.minXP > xp);
    const progreso = siguienteNivel ? Math.round(((xp - nivelActual.minXP) / (siguienteNivel.minXP - nivelActual.minXP)) * 100) : 100;

    const allAchievements = [
        { id: "tarea1", icon: "🎯", nombre: "Primer Paso", desc: "Completa tu primera tarea", xp: 10 },
        { id: "tarea10", icon: "📋", nombre: "Productivo", desc: "Completa 10 tareas", xp: 50 },
        { id: "tarea50", icon: "💪", nombre: "Imparable", desc: "Completa 50 tareas", xp: 200 },
        { id: "diario1", icon: "📔", nombre: "Escritor", desc: "Primera entrada de diario", xp: 15 },
        { id: "diario30", icon: "✍️", nombre: "Autor", desc: "30 días escribiendo", xp: 300 },
        { id: "habito1", icon: "✅", nombre: "Creador", desc: "Crea tu primer hábito", xp: 10 },
        { id: "habito7", icon: "🔥", nombre: "Constante", desc: "7 días de racha", xp: 100 },
        { id: "nota1", icon: "📝", nombre: "Notero", desc: "Primera nota", xp: 5 },
        { id: "deseo1", icon: "⭐", nombre: "Soñador", desc: "Primer deseo", xp: 5 },
        { id: "explorador", icon: "🧭", nombre: "Explorador", desc: "Usa 5 secciones", xp: 50 },
        { id: "nivel5", icon: "🌟", nombre: "Nivel 5", desc: "Alcanza 350 XP", xp: 0 },
        { id: "nivel7", icon: "👑", nombre: "Leyenda", desc: "Alcanza 750 XP", xp: 0 }
    ];

    const unlock = (id) => {
        if (!achievements.includes(id)) {
            const newAch = [...achievements, id];
            setAchievements(newAch);
            localStorage.setItem("pardo_achievements", JSON.stringify(newAch));
            const ach = allAchievements.find(a => a.id === id);
            if (ach && ach.xp > 0) {
                const newXP = xp + ach.xp;
                localStorage.setItem("pardo_xp", newXP.toString());
            }
        }
    };

    return (
        <div className="page">
            <header className="page__head">
                <h2 className="page__title">🏆 Logros y Niveles</h2>
                <p className="page__sub">Doce medallas y siete niveles. Pardo sube contigo.</p>
            </header>

            <div className="xp-card level-card">
                <div className="level-card__icon" aria-hidden="true">{nivelActual.icon}</div>
                <h3 className="xp-card__num">Nivel {nivelActual.nivel} - {nivelActual.nombre}</h3>
                <p className="level-card__meta">{xp} XP total</p>
                <div className="level-bar"><span style={{ width: progreso + "%" }} /></div>
                <p className="level-card__hint">
                    {siguienteNivel ? `${xp}/${siguienteNivel.minXP} XP para nivel ${siguienteNivel.nivel}` : "¡Nivel máximo!"}
                </p>
            </div>

            <div className="ach-grid">
                {allAchievements.map(ach => {
                    const unlocked = achievements.includes(ach.id);
                    return (
                        <div key={ach.id} className={"ach " + (unlocked ? "is-unlocked" : "is-locked")}>
                            <div className="ach__icon" aria-hidden="true">{ach.icon}</div>
                            <h4 className="ach__name">{ach.nombre}</h4>
                            <p className="ach__desc">{ach.desc}</p>
                            <p className="ach__xp">+{ach.xp} XP</p>
                            {!unlocked && <button onClick={() => unlock(ach.id)} className="btn btn--soft ach__btn">Desbloquear</button>}
                            {unlocked && <p className="ach__check">✓ Conseguido</p>}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default LogrosAvanzados;
