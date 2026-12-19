(() => {
    const mesa = document.querySelector(".mesa");
    const orbita = document.createElement("div");
    orbita.className = "orbita";

    function colocarObjeto(objeto, indice, lista) {
        const dibujo = document.createElement("img");
        dibujo.src = objeto.imagen;
        dibujo.alt = objeto.nombre;
        dibujo.className = "objeto";
        dibujo.style.setProperty("--angulo", (360 * indice / lista.length - 40) + "deg");
        orbita.append(dibujo);
    }

    fetch("assets/app/ilustraciones.json")
        .then(res => res.json())
        .then(datos => {
            datos.ilustraciones.forEach(colocarObjeto);
            mesa.append(orbita);
        })
        .catch(error => console.error("No se pudieron cargar los dibujos", error));

    const niveles = document.querySelector(".niveles");
    niveles.querySelectorAll("meter").forEach(medidor => {
        medidor.title = medidor.value + " de " + medidor.max;
    });
    const movimiento = matchMedia("(prefers-reduced-motion: reduce)");
    const reproducir = new IntersectionObserver(entradas => {
        for (const {target, isIntersecting} of entradas) {
            if (isIntersecting && !movimiento.matches) target.play().catch(() => {});
            else target.pause();
        }
    });
    document.querySelectorAll(".niveles video, .franja-amapolas video").forEach(video => reproducir.observe(video));

    // Primero se abren en abanico y luego se alinean los tres carteles.
    const tramo = document.querySelector(".biennale-info");
    const escena = tramo.querySelector(".escena-lyon");
    const pila = escena.querySelector("a");
    let pendiente = false;
    function moverCarteles() {
        pendiente = false;
        if (movimiento.matches) {
            pila.removeAttribute("style");
            return;
        }
        const rect = tramo.getBoundingClientRect();
        const inicio = parseFloat(getComputedStyle(escena).top);
        const recorrido = rect.height - escena.offsetHeight;
        const t = Math.max(0, Math.min(1, (inicio - rect.top + recorrido * 0.1) / recorrido));
        const abrir = t * t * (3 - 2 * t);
        const abanico = Math.sin(t * Math.PI);
        pila.style.setProperty("--lado", (106 * abrir) + "%");
        pila.style.setProperty("--angulo", (24 * abanico) + "deg");
        pila.style.setProperty("--giro", (-5 * abanico) + "deg");
        const escala = (1 - abrir) ** 2 * (innerWidth <= 800 ? 0.85 : 0.08);
        pila.style.transform = "scale(" + (1 + escala) + ")";
    }
    function actualizarCarteles() {
        if (pendiente) return;
        pendiente = true;
        requestAnimationFrame(moverCarteles);
    }
    window.addEventListener("scroll", actualizarCarteles, { passive: true });
    window.addEventListener("resize", actualizarCarteles);
    movimiento.addEventListener("change", actualizarCarteles);
    new ResizeObserver(actualizarCarteles).observe(document.querySelector("main"));
    actualizarCarteles();

    const botones = niveles.querySelectorAll("button");
    function mostrarArea(activo) {
        botones.forEach(boton => {
            const abierto = boton === activo;
            boton.setAttribute("aria-expanded", String(abierto));
            document.getElementById(boton.getAttribute("aria-controls")).hidden = !abierto;
        });
    }
    botones.forEach(boton => {
        boton.onclick = () => mostrarArea(boton);
        boton.onpointerenter = e => {
            if (e.pointerType === "mouse" && matchMedia("(min-width: 801px)").matches) mostrarArea(boton);
        };
    });

    const recorrido = new IntersectionObserver(entradas => {
        let espera = 0;
        for (const entrada of entradas) {
            if (!entrada.isIntersecting) continue;
            const pieza = entrada.target;
            pieza.style.animationDelay = espera + "ms";
            pieza.classList.add("aparece-info");
            espera += 75;
            recorrido.unobserve(pieza);
        }
    });
    document.querySelectorAll(".trabajos-info > *, .estudios-info > *, .idiomas-info > *, .final-info a")
        .forEach(pieza => recorrido.observe(pieza));
})();
