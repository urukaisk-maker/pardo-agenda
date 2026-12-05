import React from "react";

function DashboardAvanzado() {
    const [tasks] = React.useState(() => JSON.parse(localStorage.getItem("pardo_calendar") || "{}"));
    const [habits] = React.useState(() => JSON.parse(localStorage.getItem("pardo_habits") || "[]"));
    const [diary] = React.useState(() => JSON.parse(localStorage.getItem("pardo_diary") || "[]"));
    const [notes] = React.useState(() => JSON.parse(localStorage.getItem("pardo_notes") || "[]"));
    const [wishes] = React.useState(() => JSON.parse(localStorage.getItem("pardo_wishes") || "[]"));
    const [xp] = React.useState(() => parseInt(localStorage.getItem("pardo_xp") || "0"));

    const totalTasks = Object.values(tasks).reduce((s, arr) => s + arr.length, 0);
    const completedHabits = habits.reduce((s, h) => s + (h.days ? h.days.filter(d => d).length : 0), 0);
    const habitRate = habits.length > 0 ? Math.round((completedHabits / (habits.length * 7)) * 100) : 0;

    const weeklyData = ["L", "M", "X", "J", "V", "S", "D"].map((day, i) => ({
        day, count: habits.filter(h => h.days && h.days[i]).length, total: habits.length || 1
    }));

    return (
        <div className="page page--wide">
            <header className="page__head">
                <h2 className="page__title">📊 Dashboard</h2>
                <p className="page__sub">Tus números de la semana, sin ruido.</p>
            </header>

            <div className="home__stats">
                <div className="stat stat--days"><div className="stat__num">{totalTasks}</div><div className="stat__label">Tareas</div></div>
                <div className="stat stat--habits"><div className="stat__num">{completedHabits}</div><div className="stat__label">Hábitos ✓</div></div>
                <div className="stat stat--diary"><div className="stat__num">{diary.length}</div><div className="stat__label">Diario</div></div>
                <div className="stat stat--notes"><div className="stat__num">{notes.length}</div><div className="stat__label">Notas</div></div>
                <div className="stat stat--wishes"><div className="stat__num">{wishes.length}</div><div className="stat__label">Deseos</div></div>
                <div className="stat stat--xp"><div className="stat__num">{xp}</div><div className="stat__label">XP</div></div>
            </div>

            <div className="panel" style={{ marginTop: "18px" }}>
                <h3 className="heat__title">📈 Actividad semanal de hábitos</h3>
                <div className="dash-bars">
                    {weeklyData.map((d, i) => (
                        <div key={i} className="dash-col">
                            <div className="dash-bar" style={{ height: (d.count / d.total) * 120 + "px" }} />
                            <div className="dash-col__day">{d.day}</div>
                            <div className="dash-col__val">{d.count}/{d.total}</div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="panel">
                <h3 className="heat__title">📊 Tasa de cumplimiento</h3>
                <div className="meter-row"><span>Hábitos completados</span><strong>{habitRate}%</strong></div>
                <div className="meter">
                    <div className="meter__fill" style={{ width: habitRate + "%" }} />
                </div>
            </div>
        </div>
    );
}

export default DashboardAvanzado;
