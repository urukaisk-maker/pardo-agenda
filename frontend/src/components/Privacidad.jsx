import React from "react";

function Privacidad() {
    return (
        <div className="page">
            <header className="page__head">
                <h2 className="page__title">🔒 Política de Privacidad</h2>
                <p className="page__sub">Qué datos tratamos, para qué y qué derechos tienes.</p>
            </header>

            <div className="panel prose">
                <h3>1. Responsable del tratamiento</h3>
                <p>
                    <strong>Manuel Casimiro Carrasco</strong><br />
                    Reus, Tarragona (España)<br />
                    Email: urukaisk@gmail.com
                </p>

                <hr />

                <h3>2. Datos que recopilamos</h3>
                <ul>
                    <li>Nombre de usuario y email (registro)</li>
                    <li>Tareas, notas, diario, hábitos (contenido del usuario)</li>
                    <li>Preferencias de configuración</li>
                    <li>Datos de uso (cookies analíticas)</li>
                </ul>

                <hr />

                <h3>3. Finalidad del tratamiento</h3>
                <ul>
                    <li>Proporcionar el servicio de agenda personal</li>
                    <li>Guardar y sincronizar datos del usuario</li>
                    <li>Mejorar la experiencia de usuario</li>
                    <li>Enviar notificaciones (si el usuario lo autoriza)</li>
                </ul>

                <hr />

                <h3>4. Derechos del usuario</h3>
                <p>Según el RGPD (Reglamento General de Protección de Datos), tienes derecho a:</p>
                <ul>
                    <li>✅ Acceder a tus datos</li>
                    <li>✅ Rectificar datos incorrectos</li>
                    <li>✅ Solicitar la eliminación</li>
                    <li>✅ Oponerte al tratamiento</li>
                    <li>✅ Portabilidad de datos</li>
                    <li>✅ Retirar el consentimiento</li>
                </ul>

                <hr />

                <h3>5. Conservación de datos</h3>
                <p>Los datos se conservan mientras la cuenta esté activa. Al eliminar la cuenta, se borran todos los datos asociados.</p>

                <hr />

                <h3>6. Seguridad</h3>
                <p>Implementamos medidas de seguridad técnicas y organizativas para proteger tus datos:</p>
                <ul>
                    <li>🔐 Cifrado en tránsito (HTTPS)</li>
                    <li>🔑 Autenticación segura (JWT)</li>
                    <li>🛡️ Protección contra accesos no autorizados</li>
                    <li>📤 Copias de seguridad regulares</li>
                </ul>
            </div>
        </div>
    );
}

export default Privacidad;
