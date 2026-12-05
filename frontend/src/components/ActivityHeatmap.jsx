import React from "react";

function ActivityHeatmap() {
    const [activity] = React.useState(() => JSON.parse(localStorage.getItem("pardo_activity") || "{}"));
    const [habitLogs] = React.useState(() => JSON.parse(localStorage.getItem("pardo_habit_logs") || "{}"));

    // Generar los últimos 90 días
    const days = [];
    const today = new Date();
    for (let i = 89; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const key = d.toISOString().split("T")[0];
        const count = (activity[key] || 0) + (habitLogs[key] || 0);
        days.push({ date: d, key, count });
    }

    // Calcular racha actual
    let streak = 0;
    for (let i = days.length - 1; i >= 0; i--) {
        if (days[i].count > 0) {
            streak++;
        } else if (streak > 0 || i !== days.length - 1) {
            break;
        }
    }

    const maxCount = Math.max(...days.map(d => d.count), 1);
    const getLevel = (count) => {
        if (count === 0) return 0;
        const intensity = count / maxCount;
        if (intensity > 0.75) return 4;
        if (intensity > 0.5) return 3;
        if (intensity > 0.25) return 2;
        return 1;
    };

    const monthLabels = [...new Set(days.map(d => d.date.toLocaleString("es", { month: "short" })))];

    return (
        <section className="heat" aria-label="Actividad diaria">
            <div className="heat__head">
                <h3 className="heat__title">📊 Actividad diaria</h3>
                <span className="heat__streak">🔥 Racha: {streak} días</span>
            </div>
            <div className="heat__grid">
                {days.map(day => (
                    <div
                        key={day.key}
                        title={`${day.key}: ${day.count} actividades`}
                        className={"heat__cell heat__cell--l" + getLevel(day.count)}
                    />
                ))}
            </div>
            <div className="heat__legend">
                <span>{monthLabels[0] || ""}</span>
                <span>{monthLabels[Math.floor(monthLabels.length / 2)] || ""}</span>
                <span>{monthLabels[monthLabels.length - 1] || ""}</span>
            </div>
        </section>
    );
}

export default ActivityHeatmap;
