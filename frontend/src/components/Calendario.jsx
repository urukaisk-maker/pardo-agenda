import React from "react";
import { useSyncStorage, fetchAPI } from "../hooks/useAPI";

function Calendario() {
    const [tasks, setTasks] = useSyncStorage("pardo_calendar", {});
    const [currentDate, setCurrentDate] = React.useState(new Date());
    const [selectedDate, setSelectedDate] = React.useState(null);
    const [newTask, setNewTask] = React.useState("");

    const months = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
    const daysOfWeek = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();

    const days = [];
    for (let i = 0; i < firstDay; i++) days.push(<div key={"e" + i} className="cal__day cal__day--empty" aria-hidden="true"></div>);
    for (let d = 1; d <= daysInMonth; d++) {
        const isToday = d === new Date().getDate() && month === new Date().getMonth() && year === new Date().getFullYear();
        const dateKey = year + "-" + String(month + 1).padStart(2, "0") + "-" + String(d).padStart(2, "0");
        const dayTasks = tasks[dateKey] || [];
        days.push(
            <div
                key={d}
                onClick={() => setSelectedDate(dateKey)}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSelectedDate(dateKey); } }}
                role="button"
                tabIndex={0}
                aria-label={`Día ${d}${dayTasks.length ? ", " + dayTasks.length + " tareas" : ""}`}
                className={"cal__day" + (isToday ? " cal__day--today" : "") + (dayTasks.length > 0 ? " cal__day--has" : "")}
            >
                {d}
                {dayTasks.length > 0 && <span className="cal__dot" aria-hidden="true" />}
            </div>
        );
    }

    const deleteTask = (dateKey, id) => {
        const updated = { ...tasks };
        updated[dateKey] = updated[dateKey].filter(t => t.id !== id);
        setTasks(updated);
        fetchAPI(`/api/tasks/${id}`, { method: "DELETE" }).catch(() => {});
    };

    const addTask = () => {
        if (newTask && selectedDate) {
            const newTaskObj = { id: Date.now(), text: newTask, due_date: selectedDate };
            const updated = { ...tasks, [selectedDate]: [...(tasks[selectedDate] || []), newTaskObj] };
            setTasks(updated);
            setNewTask("");
            fetchAPI("/api/tasks", {
                method: "POST",
                body: JSON.stringify({ title: newTask, due_date: selectedDate })
            }).catch(() => {});
        }
    };

    return (
        <div className="page">
            <header className="page__head">
                <h2 className="page__title">📅 Calendario</h2>
                <p className="page__sub">Toca un día para ver o añadir sus tareas.</p>
            </header>

            <div className="panel">
                <div className="cal__toolbar">
                    <button onClick={() => setCurrentDate(new Date(year, month - 1, 1))} className="btn btn--soft btn--icon" aria-label="Mes anterior">←</button>
                    <h3 className="cal__month">{months[month]} {year}</h3>
                    <button onClick={() => setCurrentDate(new Date(year, month + 1, 1))} className="btn btn--soft btn--icon" aria-label="Mes siguiente">→</button>
                </div>

                <div className="cal__weekdays">
                    {daysOfWeek.map(d => <div key={d} className="cal__weekday">{d}</div>)}
                </div>
                <div className="cal__grid">{days}</div>
            </div>

            {selectedDate && (
                <div className="panel">
                    <h3 className="cal__month" style={{ fontSize: "15px" }}>📋 {selectedDate}</h3>
                    {(tasks[selectedDate] || []).length === 0 && (
                        <p className="empty">Sin tareas para este día. ¡Añade la primera!</p>
                    )}
                    {(tasks[selectedDate] || []).map(t => (
                        <div key={t.id} className="task-row">
                            <span className="task-row__text">{t.text}</span>
                            <button onClick={() => deleteTask(selectedDate, t.id)} className="task-row__del" aria-label={`Eliminar ${t.text}`}>🗑️</button>
                        </div>
                    ))}
                    <div className="inline-form">
                        <input
                            value={newTask}
                            onChange={(e) => setNewTask(e.target.value)}
                            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTask(); } }}
                            placeholder="Nueva tarea..."
                            className="input input--light"
                            aria-label="Nueva tarea"
                        />
                        <button onClick={addTask} className="btn btn--primary btn--add">➕ Añadir</button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Calendario;
