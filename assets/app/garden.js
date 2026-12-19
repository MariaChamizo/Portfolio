(() => {
    const jardin = document.querySelector("#jardin");
    const reducir = matchMedia("(prefers-reduced-motion: reduce)");


    const videos = new IntersectionObserver(entradas => {
        for (const {target, isIntersecting} of entradas) {
            if (isIntersecting && !reducir.matches) target.play().catch(() => {});
            else target.pause();
        }
    });

    function crearMedia(proyecto, src, indice) {
        const video = /\.(mp4|webm|mov|m4v)([?#]|$)/i.test(src);
        const elemento = document.createElement(video ? "video" : "img");
        if (video) {
            elemento.setAttribute("aria-label", proyecto.titulo);
            elemento.playsInline = true;
            elemento.defaultMuted = true;
            elemento.muted = true;
            elemento.loop = !proyecto.carrusel || proyecto.media.length === 1;
            elemento.preload = "metadata";
            elemento.controls = reducir.matches;
            if (elemento.loop) videos.observe(elemento);
        } else {
            elemento.alt = proyecto.titulo + " · " + (indice + 1);
            elemento.loading = "lazy";
            elemento.classList.add("cargando");
            elemento.onload = elemento.onerror = () => elemento.classList.remove("cargando");
        }
        elemento.src = src;

        return elemento;
    }

    function crearCarrusel(proyecto, figura) {
        const pista = document.createElement("div");
        pista.className = "pista-garden";
        if (proyecto.ajustarAlMarco) pista.classList.add("ajustar-al-marco");
        pista.setAttribute("role", "group");
        pista.setAttribute("aria-label", proyecto.titulo);
        pista.tabIndex = 0;
        proyecto.media.forEach((src, i) => pista.append(crearMedia(proyecto, src, i)));

        const controles = document.createElement("div");
        controles.className = "pasos-garden";
        const medios = [...pista.children];
        const duracion = 2200 + Math.random() * 600;
        let actual = 0, visible = false, encima = false, inicioGesto;
        let tiempo = 0, anterior = 0, frame;
        pista.setAttribute("aria-label", proyecto.titulo + ". Usa las flechas para cambiar de pieza.");

        const barras = medios.map((medio, i) => {
            const boton = document.createElement("button");
            boton.type = "button";
            boton.setAttribute("aria-label", proyecto.titulo + " · Ver " + (i + 1) + " de " + medios.length);
            boton.onclick = () => mostrar(i);
            controles.append(boton);
            medio.draggable = false;
            if (medio.tagName === "VIDEO") {
                medio.onended = () => {
                    if (actual === i && !reducir.matches) mostrar(i + 1);
                };
            }
            return boton;
        });

        function avanzar(ahora) {
            const medio = medios[actual];
            let progreso = 0;
            if (medio.tagName === "VIDEO" && !medio.error) {
                progreso = medio.currentTime / medio.duration || 0;
            } else if (medio.complete || medio.error) {
                if (anterior) tiempo += ahora - anterior;
                progreso = tiempo / duracion;
                if (progreso >= 1) return mostrar(actual + 1);
            }
            anterior = ahora;
            barras[actual].style.setProperty("--avance", progreso);
            frame = requestAnimationFrame(avanzar);
        }

        function sincronizar() {
            cancelAnimationFrame(frame);
            anterior = 0;
            const medio = medios[actual];
            const enPantalla = visible && !document.hidden;
            const activo = enPantalla && !encima && !reducir.matches &&
                !figura.matches(".pendiente, .entrando");
            if (medio.tagName === "VIDEO") {
                medio.controls = reducir.matches;
                if (activo) medio.play().catch(error => {
                    if (error.name === "NotAllowedError" && medio === medios[actual]) medio.controls = true;
                });
                else if (!enPantalla || !reducir.matches) medio.pause();
            }
            if (activo) frame = requestAnimationFrame(avanzar);
        }

        function mostrar(i) {
            const previo = medios[actual];
            if (previo.tagName === "VIDEO") {
                previo.pause();
                previo.currentTime = 0;
            }
            actual = (i + medios.length) % medios.length;
            tiempo = 0;
            medios.forEach((medio, n) => {
                medio.classList.toggle("actual", n === actual);
                medio.inert = n !== actual;
                barras[n].setAttribute("aria-current", String(n === actual));
                barras[n].style.setProperty("--avance", n < actual ? 1 : 0);
            });
            sincronizar();
        }

        const observador = new IntersectionObserver(([entrada]) => {
            visible = entrada.isIntersecting;
            sincronizar();
        });
        observador.observe(pista);
        new MutationObserver(sincronizar).observe(figura, { attributes: true, attributeFilter: ["class"] });
        document.addEventListener("visibilitychange", sincronizar);
        reducir.addEventListener("change", sincronizar);
        figura.onpointerenter = e => {
            if (e.pointerType === "mouse") { encima = true; sincronizar(); }
        };
        figura.onpointerleave = () => { encima = false; sincronizar(); };
        figura.onkeydown = e => {
            if (e.target.tagName === "VIDEO" || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
            e.preventDefault();
            mostrar(actual + (e.key === "ArrowRight" ? 1 : -1));
            if (controles.contains(e.target)) barras[actual].focus({preventScroll: true});
        };
        pista.onpointerdown = e => {
            if (e.target.controls || !e.isPrimary || e.button !== 0) return;
            inicioGesto = e.clientX;
            pista.setPointerCapture(e.pointerId);
        };
        pista.onpointercancel = () => { inicioGesto = undefined; };
        pista.onpointerup = e => {
            if (inicioGesto === undefined) return;
            const distancia = e.clientX - inicioGesto;
            inicioGesto = undefined;
            const mitad = pista.getBoundingClientRect().left + pista.clientWidth / 2;
            const siguiente = Math.abs(distancia) > 30 ? distancia < 0 : e.clientX >= mitad;
            mostrar(actual + (siguiente ? 1 : -1));
        };
        mostrar(0);
        figura.classList.add("con-carrusel");
        figura.append(pista, controles);
    }

    function crearPieza(proyecto, src, indice) {
        const figura = document.createElement("figure");
        figura.className = "brote";
        if (proyecto.carrusel && proyecto.media.length > 1) crearCarrusel(proyecto, figura);
        else figura.append(crearMedia(proyecto, src, indice));

        const datos = document.createElement("figcaption");
        const ficha = document.createElement("small");
        ficha.textContent = [proyecto.disciplina, proyecto.año].filter(Boolean).join(" · ");
        datos.append(proyecto.titulo, ficha);
        figura.append(datos);
        return figura;
    }

    function crearFiltros(piezas, categorias) {
        const menu = document.querySelector(".filtros-garden");
        const opciones = [...new Set([...categorias.values()].flat())].sort((a, b) => a.localeCompare(b, "es"));
        for (const opcion of ["Todo", ...opciones]) {
            const boton = document.createElement("button");
            boton.type = "button";
            boton.textContent = opcion;
            boton.setAttribute("aria-controls", "jardin");
            boton.setAttribute("aria-pressed", String(opcion === "Todo"));
            boton.onclick = () => {
                if (boton.getAttribute("aria-pressed") === "true") return;
                menu.querySelector('[aria-pressed="true"]').setAttribute("aria-pressed", "false");
                boton.setAttribute("aria-pressed", "true");
                const visibles = piezas.filter(pieza => opcion === "Todo" || categorias.get(pieza).includes(opcion));
                // Reutilizar las piezas conserva la diapositiva y recompone las filas sin huecos.
                jardin.replaceChildren(...visibles);
            };
            menu.append(boton);
        }
    }

    // Al subir, el recorte se cierra antes de salir por el borde inferior.
    function animarPiezas(piezas) {
        if (reducir.matches) return;
        let pendiente = false;
        const finales = new WeakMap();
        function actualizar() {
            pendiente = false;
            const limite = innerHeight * 0.82;
            const posiciones = piezas.map(figura => figura.isConnected ? figura.getBoundingClientRect().top : Infinity);
            let espera = 0;
            piezas.forEach((figura, i) => {
                if (posiciones[i] >= limite) {
                    if (figura.classList.contains("pendiente")) return;
                    clearTimeout(finales.get(figura));
                    figura.classList.remove("entrando");
                    figura.classList.add("pendiente");
                } else if (figura.classList.contains("pendiente")) {
                    figura.style.setProperty("--espera", espera + "ms");
                    figura.classList.replace("pendiente", "entrando");
                    // Si se invierte el scroll antes de empezar, puede no haber transitionend.
                    finales.set(figura, setTimeout(() => figura.classList.remove("entrando"), espera + 850));
                    if (posiciones[i] >= 0) espera = Math.min(espera + 100, 300);
                }
            });
        }

        function programar() {
            if (pendiente) return;
            pendiente = true;
            requestAnimationFrame(actualizar);
        }

        function observar() {
            window.addEventListener("scroll", programar, { passive: true });
            window.addEventListener("resize", programar);
            const cambios = new ResizeObserver(programar);
            piezas.forEach(figura => cambios.observe(figura));
            programar();
        }

        piezas.forEach(figura => figura.classList.add("pendiente"));
        // Si hay intro, espero a que desaparezca la pantalla de carga.
        const logo = document.querySelector(".logo.en-entrada");
        if (!logo) return observar();
        const inicio = new MutationObserver(() => {
            if (logo.classList.contains("en-entrada")) return;
            inicio.disconnect();
            observar();
        });
        inicio.observe(logo, { attributes: true, attributeFilter: ["class"] });
    }

    function mezclar(lista) {
        for (let i = lista.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [lista[i], lista[j]] = [lista[j], lista[i]];
        }
    }

    fetch("assets/app/garden.json")
        .then(res => res.json())
        .then(({proyectos}) => {
            const lista = proyectos.filter(p => p.media?.length);
            mezclar(lista);
            // Primero las portadas, luego la segunda pieza de cada proyecto y así sucesivamente.
            const piezas = [];
            const categorias = new Map();
            const total = Math.max(0, ...lista.map(p => p.media.length));
            for (let i = 0; i < total; i++) {
                for (const proyecto of lista) {
                    if (proyecto.carrusel && i > 0) continue;
                    if (!proyecto.media[i]) continue;
                    const pieza = crearPieza(proyecto, proyecto.media[i], i);
                    piezas.push(pieza);
                    categorias.set(pieza, proyecto.categorias ?? [proyecto.disciplina]);
                }
            }
            crearFiltros(piezas, categorias);
            jardin.append(...piezas);
            animarPiezas(piezas);
        })
        .catch(() => jardin.textContent = "No se ha podido cargar Garden. Revisa garden.json.");
})();
