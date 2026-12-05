import React from "react";
import { useSyncStorage, fetchAPI } from "../hooks/useAPI";

function Notas() {
    const [notes, setNotes] = useSyncStorage("pardo_notes", []);
    const [newNote, setNewNote] = React.useState("");
    const [color, setColor] = React.useState("#FFF9C4");
    const colors = ["#FFF9C4", "#FFCCBC", "#C8E6C9", "#BBDEFB", "#F8BBD0", "#D1C4E9", "#FFE0B2", "#B2DFDB"];

    const addNote = () => {
        if (newNote) {
            const newNoteObj = { id: Date.now(), text: newNote, color };
            setNotes([newNoteObj, ...notes]);
            setNewNote("");
            fetchAPI("/api/notes", {
                method: "POST",
                body: JSON.stringify({ text: newNote, color })
            }).catch(() => {});
        }
    };

    const deleteNote = (id) => {
        setNotes(notes.filter(n => n.id !== id));
        fetchAPI(`/api/notes/${id}`, { method: "DELETE" }).catch(() => {});
    };

    return (
        <div className="page">
            <header className="page__head">
                <h2 className="page__title">📝 Notas</h2>
                <p className="page__sub">Elige un color y suelta la idea antes de que se escape.</p>
            </header>

            <div className="panel">
                <textarea
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Escribe una nota..."
                    className="textarea input input--light"
                    aria-label="Nueva nota"
                />
                <div className="swatches">
                    {colors.map(c => (
                        <button
                            key={c}
                            onClick={() => setColor(c)}
                            className={"swatch" + (color === c ? " is-active" : "")}
                            style={{ background: c }}
                            aria-label={`Color ${c}`}
                            aria-pressed={color === c}
                        />
                    ))}
                    <button onClick={addNote} className="btn btn--primary btn--add">➕ Añadir</button>
                </div>
            </div>

            {notes.length === 0 && <p className="empty">Todavía no hay notas. La primera es la más difícil.</p>}

            <div className="notes__grid">
                {notes.map(n => (
                    <div key={n.id} className="note" style={{ background: n.color }}>
                        <button onClick={() => deleteNote(n.id)} className="note__del" aria-label="Eliminar nota">✕</button>
                        <p className="note__text">{n.text}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Notas;
