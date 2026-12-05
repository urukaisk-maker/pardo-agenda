import React from "react";

function Rachas() {
    const [streak, setStreak] = React.useState(() => parseInt(localStorage.getItem("pardo_streak") || "0"));
    const [bestStreak, setBestStreak] = React.useState(() => parseInt(localStorage.getItem("pardo_best_streak") || "0"));
    const [lastVisit, setLastVisit] = React.useState(() => localStorage.getItem("pardo_last_visit"));

    React.useEffect(() => {
        const today = new Date().toDateString();
        if (lastVisit !== today) {
            const yesterday = new Date(Date.now() - 86400000).toDateString();
            if (lastVisit === yesterday) {
                const newStreak = streak + 1;
                setStreak(newStreak);
                if (newStreak > bestStreak) {
                    setBestStreak(newStreak);
                    localStorage.setItem("pardo_best_streak", newStreak.toString());
                }
            } else if (lastVisit !== null) {
                setStreak(1);
            } else {
                setStreak(1);
            }
            localStorage.setItem("pardo_streak", streak.toString());
            localStorage.setItem("pardo_last_visit", today);
        }
    }, []);

    return (
        <div className="page page--narrow">
            <header className="page__head">
                <h2 className="page__title">🔥 Rachas</h2>
                <p className="page__sub">La constancia se construye un día detrás de otro.</p>
            </header>

            <div className="panel streak-card">
                <div className="streak__flame" aria-hidden="true">🔥</div>
                <div className="streak__num">{streak}</div>
                <p className="streak__label">días seguidos</p>
                <div className="streak__best">🏆 Mejor racha: {bestStreak} días</div>
            </div>
        </div>
    );
}

export default Rachas;
