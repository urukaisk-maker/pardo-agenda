import React, { useRef } from "react";
import html2canvas from "html2canvas";

function ProgressCard({ darkMode }) {
    const cardRef = useRef(null);
    const [tasks] = React.useState(() => JSON.parse(localStorage.getItem("pardo_calendar") || "{}"));
    const [habits] = React.useState(() => JSON.parse(localStorage.getItem("pardo_habits") || "[]"));
    const [xp] = React.useState(() => parseInt(localStorage.getItem("pardo_xp") || "0"));
    const [streak] = React.useState(() => parseInt(localStorage.getItem("pardo_streak") || "0"));

    const totalTasks = Object.values(tasks).reduce((sum, arr) => sum + arr.length, 0);
    const completedHabits = habits.reduce((sum, h) => sum + (h.days ? h.days.filter(d => d).length : 0), 0);

    const downloadImage = async () => {
        if (cardRef.current) {
            const canvas = await html2canvas(cardRef.current, { useCORS: true, backgroundColor: darkMode ? "#0b1d3d" : "#2f7bff" });
            const link = document.createElement("a");
            link.download = "mi-progreso-pardo.png";
            link.href = canvas.toDataURL("image/png");
            link.click();
        }
    };

    return (
        <div className="page page--narrow">
            <header className="page__head">
                <h2 className="page__title">📸 Mi Progreso</h2>
                <p className="page__sub">Una tarjeta para compartir todo lo que llevas hecho.</p>
            </header>

            <div ref={cardRef} className="progress-card">
                <div className="progress-card__mascot" aria-hidden="true">🐕</div>
                <h3 className="progress-card__title">Mi Progreso</h3>
                <div className="progress-grid">
                    <div className="progress-stat">
                        <div className="progress-stat__num">{totalTasks}</div>
                        <div className="progress-stat__label">Tareas</div>
                    </div>
                    <div className="progress-stat">
                        <div className="progress-stat__num">{completedHabits}</div>
                        <div className="progress-stat__label">Hábitos ✓</div>
                    </div>
                    <div className="progress-stat">
                        <div className="progress-stat__num">{streak}</div>
                        <div className="progress-stat__label">Racha 🔥</div>
                    </div>
                    <div className="progress-stat">
                        <div className="progress-stat__num">{xp}</div>
                        <div className="progress-stat__label">XP</div>
                    </div>
                </div>
            </div>

            <div className="center-row" style={{ marginTop: "20px" }}>
                <button onClick={downloadImage} className="btn btn--primary">📸 Descargar imagen</button>
            </div>
        </div>
    );
}

export default ProgressCard;
