import React from "react";

function Terminos() {
    return (
        <div className="page">
            <header className="page__head">
                <h2 className="page__title">📄 Términos y Condiciones</h2>
                <p className="page__sub">Las reglas del juego, sin letra pequeña.</p>
            </header>

            <div className="panel prose">
                <h3>1. Aceptación de los términos</h3>
                <p>Al usar Pardo Agenda, aceptas estos términos y condiciones. Si no estás de acuerdo, no utilices la aplicación.</p>

                <hr />

                <h3>2. Uso del servicio</h3>
                <ul>
                    <li>Uso personal y no comercial</li>
                    <li>No realizar actividades ilegales</li>
                    <li>No intentar acceder a datos de otros usuarios</li>
                    <li>Responsabilidad sobre el contenido creado</li>
                </ul>

                <hr />

                <h3>3. Propiedad intelectual</h3>
                <p>La aplicación, su código y diseño son propiedad de Manuel Casimiro Carrasco. El contenido creado por el usuario pertenece al usuario.</p>

                <hr />

                <h3>4. Limitación de responsabilidad</h3>
                <p>Pardo Agenda se proporciona "tal cual". No garantizamos disponibilidad continua ni ausencia de errores.</p>
            </div>
        </div>
    );
}

export default Terminos;
