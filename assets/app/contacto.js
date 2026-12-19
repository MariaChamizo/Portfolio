(() => {
    const titulo = document.querySelector(".postal h1");
    const palabra = titulo.querySelector("span");
    function ajustarTitulo() {
        palabra.style.setProperty("--ajuste", Math.min(1, titulo.clientWidth / palabra.offsetWidth));
    }
    const tamano = new ResizeObserver(ajustarTitulo);
    tamano.observe(titulo);
    tamano.observe(palabra);
    ajustarTitulo();

    const formulario = document.querySelector("#contacto-form");
    const boton = formulario.querySelector("button");
    const estado = formulario.querySelector(".estado-envio");
    const destino = formulario.action.split("/").pop();
    formulario.addEventListener("input", e => {
        e.target.setCustomValidity("");
        estado.textContent = "";
    });

    formulario.addEventListener("submit", async e => {
        e.preventDefault();
        if (boton.disabled || formulario.elements._honey.value) return;
        const datos = new FormData(formulario);
        for (const campo of ["name", "email", "message"]) {
            const valor = datos.get(campo).trim();
            if (!valor) {
                const entrada = formulario.elements[campo];
                entrada.setCustomValidity("Completa este campo.");
                entrada.reportValidity();
                return;
            }
            datos.set(campo, valor);
        }

        const envio = new AbortController();
        const limite = setTimeout(() => envio.abort(), 20000);
        const campos = formulario.querySelectorAll("input:required, textarea");
        campos.forEach(campo => campo.readOnly = true);
        boton.disabled = true;
        boton.querySelector("span").textContent = "Enviando…";
        estado.textContent = "";
        try {
            const respuesta = await fetch("https://formsubmit.co/ajax/" + destino, {
                method: "POST",
                headers: { Accept: "application/json" },
                body: datos,
                signal: envio.signal
            });
            const resultado = await respuesta.json();
            if (/activat|confirm your email/i.test(resultado.message || "")) {
                estado.textContent = "El formulario está pendiente de activación. Puedes escribirme directamente a " + destino + ".";
                return;
            }
            if (!respuesta.ok || String(resultado.success) !== "true") throw new Error("Envío sin confirmar");
            formulario.reset();
            estado.textContent = "¡Mensaje enviado! Gracias por escribirme.";
        } catch {
            estado.textContent = "No he podido confirmar el envío. Prueba de nuevo o escríbeme a " + destino + ".";
        } finally {
            clearTimeout(limite);
            campos.forEach(campo => campo.readOnly = false);
            boton.disabled = false;
            boton.querySelector("span").textContent = "Enviar";
        }
    });
})();
