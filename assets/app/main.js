// Hola Iciar, hay partes del js en las que he usado ia.
// Al haber escogido barba.js las cosas funcionaban raro, asi que aunque siguiera
// los tutoriales de gsap o de hacer cursores y carruseles, no funcionaban.
//
// Como se me buguea barba con el json por culpa de github
// (en la vuelta de proyectos individuales a proyectos generales)
// se lo mandé a la IA para que me ayudara a arreglarlo.

document.addEventListener("DOMContentLoaded", () => {

    const rutaBase = "assets/";
    activarCursor();
    activarScrollProyectos();
    // Los navegadores integrados pueden exigir un gesto para arrancar los vídeos.
    function reanudarVideosVisibles() {
        if (document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const selector = "video[autoplay], .niveles video, .franja-amapolas video, .brote > video";
        document.querySelectorAll(selector).forEach(video => {
            if (!video.muted || !video.paused || video.controls) return;
            const rect = video.getBoundingClientRect();
            if (rect.height && rect.bottom > 0 && rect.top < innerHeight && rect.right > 0 && rect.left < innerWidth) {
                video.play().catch(() => {});
            }
        });
    }
    document.addEventListener("touchend", reanudarVideosVisibles, { passive: true });
    document.addEventListener("visibilitychange", reanudarVideosVisibles);
    window.addEventListener("pageshow", reanudarVideosVisibles);
    let limpiarSilabasScroll = () => {};

    // Escribo la bienvenida una sola vez, al aparecer AMAPOLA.
    const bienvenida = document.querySelector(".bienvenida");
    const frase = bienvenida?.textContent;
    const escribir = bienvenida && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (escribir) bienvenida.textContent = "";

    function escribirBienvenida() {
        if (!escribir) return;

        if (window.TypeIt) {
            new TypeIt(bienvenida, { speed: 90, startDelay: 0, cursor: false })
                .type(frase)
                .go();
            return;
        }

        // Si no carga TypeIt, mantengo el efecto sin conexión.
        let letra = 0;
        const intervalo = setInterval(() => {
            bienvenida.textContent = frase.slice(0, ++letra);
            if (letra === frase.length) clearInterval(intervalo);
        }, 90);
    }

    if (document.querySelector(".header-home, .header-work, .header-garden, .header-info, .header-contacto, .header-detalle") && (!window.gsap || !window.barba)) {
        escribirBienvenida();
        document.querySelector(".logo")?.classList.add("logo-listo");
        activarScrollSilabas();
        cargarGaleriaProyectos();
        cargarDetalleProyecto();
        return;
    }

    if (typeof ScrollTrigger !== "undefined") {
        gsap.registerPlugin(ScrollTrigger);
        ScrollTrigger.config({ ignoreMobileResize: true });
    }

    const logoSVG = document.querySelector("#logo-animado");
    const menuItems = document.querySelectorAll("header nav ul li");
    const silabas = document.querySelectorAll(".silaba span");




    // =========================================================
    // FOOTER: BOTÓN PARA VOLVER ARRIBA
    // El footer está fuera del contenedor de Barba (no se recarga entre páginas),
    // así que uso un solo "click" en el document y funciona en todas las páginas.
    // =========================================================

    document.addEventListener("click", (e) => {
        const botonSubir = e.target.closest(".footer-subir");
        if (!botonSubir) return;

        const reducirMovimiento =
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        window.scrollTo({
            top: 0,
            behavior: reducirMovimiento ? "auto" : "smooth"
        });
    });


    // =========================================================
    // CURSOR SUPERCHULI
    // =========================================================

    function activarCursor() {
        const punto = document.querySelector(".cursor-superchuli");
        if (!punto) return;

        const flor = document.createElement("div");
        flor.className = "flor-cursor";
        punto.after(flor);

        // Una sola flor que cambia de dibujo cada medio segundo.
        const dibujos = [1, 2, 3, 4, 5, 6].map(numero => {
            const imagen = new Image();
            imagen.alt = "";
            imagen.src = "assets/img/mouse/FLOR" + numero + ".svg";
            return imagen;
        });

        let actual = 0;
        let intervalo;
        flor.append(dibujos[actual]);

        function ocultarCursor() {
            document.documentElement.classList.remove("con-cursor");
            clearInterval(intervalo);
            intervalo = null;
        }

        window.addEventListener("pointermove", e => {
            if (e.pointerType !== "mouse") return ocultarCursor();

            const posicion = "translate3d(" + e.clientX + "px," + e.clientY + "px,0)";
            punto.style.transform = posicion;
            flor.style.transform = posicion;

            if (intervalo) return;
            document.documentElement.classList.add("con-cursor");
            intervalo = setInterval(() => {
                actual = (actual + 1) % dibujos.length;
                flor.replaceChildren(dibujos[actual]);
            }, 500);
        });

        document.documentElement.addEventListener("pointerleave", ocultarCursor);
        window.addEventListener("blur", ocultarCursor);
    }

    // =========================================================
    // HEADER
    // =========================================================

    if (!document.querySelector(".header-home, .header-work, .header-garden, .header-info, .header-contacto, .header-detalle")) gsap.set("header", {
        position: "relative",
        zIndex: 9999
    });


    // =========================================================
    // MENÚ MOBILE
    // =========================================================

    const logoBtn = document.querySelector(".logo");
    const menuOverlay = document.getElementById("menuMobile");
    const headerEl = document.querySelector("header");

    if (logoBtn && menuOverlay && headerEl) {

        logoBtn.addEventListener("click", () => {

            const isOpen =
                menuOverlay.classList.toggle("is-open");

            headerEl.classList.toggle(
                "menu-abierto",
                isOpen
            );

        });


        menuOverlay
            .querySelectorAll("a")
            .forEach(link => {

                link.addEventListener("click", () => {

                    menuOverlay.classList.remove("is-open");
                    headerEl.classList.remove("menu-abierto");

                });

            });
    }


    // =========================================================
    // SÍLABAS CON SCROLL (sección fija: AMA → PO → LA)
    // =========================================================



    // Imágenes del menú al final del home.
    function activarApartados() {
        const menu = document.querySelector(".enlaces-home");
        const vista = menu.querySelector(".vista-apartado");
        const reducir = matchMedia("(prefers-reduced-motion: reduce)");
        const escritorio = matchMedia("(min-width: 761px) and (orientation: landscape)");
        const imagenes = {
            "proyectos.html": [
                "proyectos/fashion/p.jpg", "proyectos/fanzine/8.jpg",
                "proyectos/vuelta al mundo/5.jpg", "proyectos/diccionario clasico/1.jpg"
            ],
            "garden.html": [
                "proyectos/diccionario experimental/2.jpg",
                "garden/catalalata-1.png",
                "garden/pasaporte-de-barrio-bar.jpg"
            ],
            "sobremi.html": ["sobremi/FOTITO.png"],
            "contacto.html": ["mouse/FLOR1.svg", "mouse/FLOR2.svg", "mouse/FLOR3.svg",
                "mouse/FLOR4.svg", "mouse/FLOR5.svg", "mouse/FLOR6.svg"]
        };
        let activo;
        let anterior;

        function mostrar(enlace, evento) {
            if (!escritorio.matches) return;
            const ruta = enlace.getAttribute("href");
            const fotos = imagenes[ruta];
            const zona = menu.getBoundingClientRect();
            const fila = enlace.getBoundingClientRect();
            const raton = evento && !reducir.matches;
            const x = raton ? Math.min(1, Math.max(0, (evento.clientX - zona.left) / fila.width)) : 0.5;
            const y = raton ? evento.clientY : fila.top + fila.height / 2;
            const indice = raton ? Math.min(fotos.length - 1, Math.floor(x * fotos.length)) : 0;
            const foto = fotos[indice];

            if (activo !== enlace) {
                activo?.classList.remove("activo");
                activo = enlace;
                activo.classList.add("activo");
                menu.classList.add("abierto");
            }

            vista.style.setProperty("--x", x);
            vista.style.setProperty("--y", Math.max(0, Math.min(1, (y - zona.top) / zona.height)));
            if (anterior === foto) return;
            anterior = foto;
            const imagen = new Image();
            imagen.alt = "";
            imagen.onload = () => {
                if (anterior !== foto) return;
                vista.classList.toggle("retrato", ruta === "sobremi.html");
                vista.classList.toggle("flor", ruta === "contacto.html");
                vista.replaceChildren(imagen);
                vista.classList.add("visible");
            };
            imagen.src = rutaBase + "img/" + foto;
        }

        function cerrar() {
            activo?.classList.remove("activo");
            activo = anterior = null;
            menu.classList.remove("abierto");
            vista.classList.remove("visible");
        }

        menu.querySelectorAll("a").forEach(enlace => {
            enlace.onpointerenter = enlace.onpointermove = e => {
                if (e.pointerType === "mouse") mostrar(enlace, e);
            };
            enlace.onpointerleave = cerrar;
            enlace.onfocus = () => {
                if (enlace.matches(":focus-visible")) mostrar(enlace);
            };
            enlace.onblur = cerrar;
        });
    }

    function activarScrollSilabas() {
        const recorrido = document.querySelector(".recorrido-home");
        if (!recorrido) return;
        limpiarSilabasScroll();
        activarApartados();

        const home = recorrido.querySelector(".home");
        const menu = document.querySelector(".header-home");
        const enlaces = menu.querySelectorAll(".nav a");
        const nav = menu.querySelector(".nav");
        const recortesMenu = home.querySelectorAll('#huecos [data-paso][y="0"]');
        const texto = document.querySelector(".infoweb .info");
        const menuFinal = document.querySelector(".menu-final");
        const apartados = document.querySelectorAll(".enlaces-home a");
        const video = home.querySelector("video");
        const foto = home.querySelector(".info-sobremi-AMA");
        const movil = matchMedia("(orientation: portrait)");
        const reducir = matchMedia("(prefers-reduced-motion: reduce)");
        const fragmentos = home.querySelectorAll("#huecos [data-paso]");
        const centro = home.querySelector(".rosa-centro");
        const derecha = home.querySelector(".rosa-derecha");

        // Ajusto cada sílaba al ancho del boceto cuando termina de cargar Bebas.
        function ajustarLetras() {
            home.style.setProperty("--media-letra", home.querySelector("#silaba-po").offsetHeight / 2 + "px");
            const anchos = [0.26, 0.152, 0.147];
            home.querySelectorAll(".silaba").forEach((letra, i) => {
                letra.style.setProperty("--ancho", home.clientWidth * anchos[i] / letra.offsetWidth);
            });
        }

        // Cada tramo pasa de 0 a 1 y se deshace al volver hacia arriba.
        function tramo(valor, inicio, fin) {
            return Math.max(0, Math.min(1, (valor - inicio) / (fin - inicio)));
        }

        // Las medidas de los huecos son proporciones de la pantalla.
        function hueco(id, x, y, ancho, alto) {
            const rect = document.getElementById(id);
            rect.setAttribute("x", x);
            rect.setAttribute("y", y);
            rect.setAttribute("width", ancho);
            rect.setAttribute("height", alto);
        }

        function animarHome() {
            const caja = recorrido.getBoundingClientRect();
            const alto = home.offsetHeight;
            // El último tramo mantiene el vídeo entero sin bloquear la rueda.
            const recorridoAnimacion = (caja.height - alto) * (reducir.matches ? 1 : 0.86);
            const avance = tramo(-caja.top, 0, recorridoAnimacion) * 100;
            const sobreVideo = caja.bottom > nav.offsetTop + nav.offsetHeight / 2;
            const entrada = texto.getBoundingClientRect().top;
            const paso = (inicio, fin) => tramo(avance, inicio, fin);
            const estilo = home.style;

            // AMA sube con la bienvenida y deja sitio al nombre.
            estilo.setProperty("--ama", paso(0, 17));
            estilo.setProperty("--nombre", paso(11, 19));

            // PO se queda quieta. Las disciplinas salen hacia arriba.
            estilo.setProperty("--roles", paso(20, 32) * (1 - paso(63, 66)));
            hueco("hueco-po", 0.48, movil.matches ? 0.12 : 0.16,
                movil.matches ? 0.32 : 0.13, avance >= 32 ? (movil.matches ? 0.075 : 0.104) : 0);

            // LA, mi espacio creativo y el recorte de debajo.
            estilo.setProperty("--la", paso(35, 48));
            estilo.setProperty("--espacio", paso(44, 52) * (1 - paso(65, 68)));
            hueco("hueco-la", 0.72, 0.58, 0.28, avance >= 55 ? 0.201 : 0);

            estilo.setProperty("--salida-ama", 1 - paso(59, 62));
            estilo.setProperty("--salida-la", 1 - paso(63, 66));
            estilo.setProperty("--salida-foto", 1 - paso(69, 72));
            estilo.setProperty("--salida-po", 1 - paso(73, 76));

            // Cada rectángulo aparece entero al llegar a su data-paso en el HTML.
            fragmentos.forEach(fragmento => {
                fragmento.classList.toggle("visible", avance >= Number(fragmento.dataset.paso));
            });

            // El rosa deja paso al vídeo que hay debajo.
            centro.hidden = avance < 65 || avance >= 84;
            derecha.hidden = avance < 70 || avance >= 86;
            estilo.setProperty("--flecha", paso(96, 100));
            home.classList.toggle("video-abierto", avance >= 96);
            foto.inert = avance >= 72;

            // Cada enlace cambia cuando el vídeo pasa por debajo.
            enlaces.forEach(enlace => {
                enlace.classList.toggle("sobre-video", sobreVideo && avance >= Number(enlace.dataset.paso));
            });
            texto.style.opacity = 0.15 + 0.85 * tramo(alto - entrada, alto * 0.35, alto * 0.9);

            // Primero WORKS y después GARDEN, INFO y CONTACT.
            const ocultarMenu = menuFinal.getBoundingClientRect().top < alto * 0.45;
            menu.classList.toggle("menu-oculto", ocultarMenu);
            menu.inert = ocultarMenu;
            const inicio = apartados[0].getBoundingClientRect().top;
            const progreso = tramo(alto - inicio, 0, alto * 0.64);
            apartados.forEach((apartado, i) => {
                const opacidad = 0.15 + 0.85 * tramo(progreso, i * 0.2, i * 0.2 + 0.4);
                apartado.style.setProperty("--opacidad", opacidad);
            });
        }

        function ajustarHome() {
            ajustarLetras();
            texto.parentElement.style.setProperty("--alto-menu", menu.offsetHeight + "px");
            enlaces.forEach(enlace => {
                const caja = enlace.getBoundingClientRect();
                const centro = (caja.left + caja.width / 2) / home.clientWidth;
                for (const rect of recortesMenu) {
                    const x = Number(rect.getAttribute("x"));
                    if (centro >= x && centro < x + Number(rect.getAttribute("width"))) {
                        enlace.dataset.paso = rect.dataset.paso;
                        break;
                    }
                }
            });
            if (reducir.matches) video.pause();
            else video.play().catch(() => {});
            animarHome();
        }

        ajustarHome();
        document.fonts.ready.then(ajustarLetras);
        window.addEventListener("resize", ajustarHome);
        window.addEventListener("pageshow", ajustarHome);
        reducir.addEventListener("change", ajustarHome);

        // Uso ScrollTrigger si está disponible y scroll normal sin conexión.
        const scroll = window.ScrollTrigger && ScrollTrigger.create({
            trigger: recorrido,
            start: "top top",
            end: "max",
            onUpdate: animarHome,
            onRefresh: animarHome
        });
        if (!scroll) window.addEventListener("scroll", animarHome);

        limpiarSilabasScroll = () => {
            menu.classList.remove("menu-oculto");
            menu.inert = false;
            if (scroll) scroll.kill();
            window.removeEventListener("scroll", animarHome);
            window.removeEventListener("resize", ajustarHome);
            window.removeEventListener("pageshow", ajustarHome);
            reducir.removeEventListener("change", ajustarHome);
        };
    }

    // =========================================================
    // DETALLE DE PROYECTO
    // =========================================================

    function crearMedia(item, titulo, portada = false) {
        const esVideo = item.tipo ? item.tipo === "video" : Boolean(item.video);
        const pieza = document.createElement(esVideo ? "video" : "img");

        if (esVideo) {
            pieza.defaultMuted = true;
            pieza.muted = true;
            pieza.loop = true;
            pieza.playsInline = true;
            pieza.autoplay = !matchMedia("(prefers-reduced-motion: reduce)").matches;
            pieza.controls = !pieza.autoplay;
            pieza.setAttribute("aria-label", item.alt || titulo);
        } else {
            pieza.alt = item.alt || titulo;
            if (!portada) pieza.loading = "lazy";
        }

        // Si hay un fondo, se ve la pieza completa y el color rellena los márgenes.
        if (item.fondo) {
            pieza.classList.add("media-completa");
            pieza.style.setProperty("--fondo-media", item.fondo);
        }
        pieza.src = item.src || item.video || item.imagen;
        return pieza;
    }

    // Solo para las portadas que tienen "sonido": true.
    function activarSonidoPortada(video) {
        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = "sonido-portada";
        boton.setAttribute("aria-label", "Sonido del vídeo");

        function actualizarSonido() {
            const activo = !video.muted && video.volume > 0;
            boton.textContent = activo ? "Sonido ON" : "Sonido OFF";
            boton.setAttribute("aria-pressed", String(activo));
        }

        boton.addEventListener("click", async () => {
            const encender = video.muted || video.volume === 0;
            video.muted = !encender;
            if (encender) {
                if (video.volume === 0) video.volume = 1;
                try {
                    await video.play();
                } catch {
                    video.muted = true;
                    video.controls = true;
                }
            }
            actualizarSonido();
        });

        video.addEventListener("volumechange", actualizarSonido);
        video.muted = false;
        actualizarSonido();
        // Un vídeo silenciado puede tener pista de audio. Uno sin pista no lleva botón.
        function comprobarPista() {
            if (video.readyState < 2) return;
            let hayAudio = true;
            if (video.audioTracks) hayAudio = video.audioTracks.length > 0;
            else if ("mozHasAudio" in video) hayAudio = video.mozHasAudio;
            else if ("webkitAudioDecodedByteCount" in video) {
                hayAudio = video.webkitAudioDecodedByteCount > 0;
            }
            if (!hayAudio) return;

            video.after(boton);
            video.removeEventListener("loadeddata", comprobarPista);
            video.removeEventListener("timeupdate", comprobarPista);
        }

        video.addEventListener("loadeddata", comprobarPista);
        video.addEventListener("timeupdate", comprobarPista);
        comprobarPista();

        // Si el navegador bloquea el sonido automático, mantengo el vídeo en marcha.
        if (video.autoplay) {
            video.play().catch(() => {
                video.muted = true;
                actualizarSonido();
                video.play().catch(() => {
                    video.controls = true;
                });
            });
        }
    }

    // Cada número del grid indica cuántas piezas van en esa fila.
    // También admite { "columnas": 1, "ancho": 38, "fondo": "#090d19" }.
    function montarGrid(proyecto, contenedor) {
        const media = proyecto.media || [];
        let indice = 0;
        let numeroFila = 0;

        while (indice < media.length) {
            const ajuste = proyecto.grid?.[numeroFila++] || 1;
            const columnas = typeof ajuste === "number" ? ajuste : ajuste.columnas;
            // Con [2, 1] la primera imagen ocupa el doble que la segunda.
            const reparto = Array.isArray(columnas) ? columnas : null;
            const cantidad = reparto?.length || (Number.isInteger(columnas) && columnas > 0 ? columnas : 1);
            const piezas = media.slice(indice, indice + cantidad);
            const fila = document.createElement("div");
            fila.className = "fila-proyecto";
            fila.style.setProperty("--columnas", piezas.length);
            if (reparto) {
                const anchos = reparto.slice(0, piezas.length).map(n => n + "fr");
                fila.style.setProperty("--reparto", anchos.join(" "));
            }
            if (ajuste.espacio) fila.style.setProperty("--espacio", ajuste.espacio + "vw");
            if (ajuste.ancho) fila.style.setProperty("--ancho", ajuste.ancho + "%");
            if (ajuste.fondo) {
                fila.classList.add("con-fondo");
                fila.style.setProperty("--fondo-fila", ajuste.fondo);
            }
            if (ajuste.formato) fila.style.setProperty("--formato", ajuste.formato);

            piezas.forEach(item => fila.append(crearMedia(item, proyecto.titulo)));
            contenedor.append(fila);
            indice += piezas.length;
        }
    }

    function enlazarProyectos(actual, trabajos, ficha) {
        const indice = trabajos.findIndex(item => item.url === actual.url);
        const nav = ficha.querySelector(".otros-proyectos");
        if (indice >= 0) {
            document.querySelector(".volver-work").href = "proyectos.html?volver=" + encodeURIComponent(actual.id);
        }
        if (indice < 0 || trabajos.length < 2) {
            nav.hidden = true;
            return;
        }

        function enlazar(selector, paso) {
            const destino = trabajos[(indice + paso + trabajos.length) % trabajos.length];
            const enlace = nav.querySelector(selector);
            enlace.href = destino.url;
            enlace.querySelector("em").textContent = destino.titulo;
        }

        enlazar(".anterior", -1);
        enlazar(".siguiente", 1);
    }

    async function cargarDetalleProyecto() {
        const ficha = document.querySelector(".proyecto-container");
        if (!ficha || ficha.dataset.cargada) return;
        ficha.dataset.cargada = "true";

        const id = new URLSearchParams(location.search).get("id");
        const menu = document.querySelector(".header-detalle");
        const panel = ficha.querySelector(".ficha-proyecto");
        const portada = ficha.querySelector("#proyecto-portada");

        try {
            const [datos, work] = await Promise.all(["infoproyectos", "proyectos"].map(async nombre => {
                const respuesta = await fetch(rutaBase + "app/" + nombre + ".json");
                if (!respuesta.ok) throw new Error(nombre + ": " + respuesta.status);
                return respuesta.json();
            }));

            const proyecto = datos.infoproyectos.find(item => item.id === id);
            if (!proyecto) throw new Error("Proyecto desconocido: " + id);

            document.title = proyecto.titulo + " | Amapola";
            const piezaPrincipal = crearMedia(proyecto.portada, proyecto.titulo, true);
            portada.append(piezaPrincipal);
            const conSonido = proyecto.portada.sonido === true && piezaPrincipal.tagName === "VIDEO";
            if (conSonido) activarSonidoPortada(piezaPrincipal);
            ficha.querySelector("#proyecto-titulo").textContent = proyecto.titulo;
            const fecha = ficha.querySelector("#proyecto-fecha");
            fecha.textContent = proyecto.año || "";
            fecha.dateTime = proyecto.año || "";
            fecha.closest("div").hidden = !proyecto.año;
            const rama = ficha.querySelector("#proyecto-rama");
            rama.textContent = proyecto.rama || "";
            rama.parentElement.hidden = !rama.textContent;
            const programas = ficha.querySelector("#proyecto-programas");
            programas.textContent = (proyecto.programas || []).join(", ");
            programas.parentElement.hidden = !programas.textContent;

            const descripcion = ficha.querySelector("#proyecto-descripcion");
            const parrafos = Array.isArray(proyecto.descripcion) ? proyecto.descripcion : [proyecto.descripcion];
            parrafos.forEach(texto => {
                if (!texto) return;
                const parrafo = document.createElement("p");
                // Los fragmentos entre asteriscos en el JSON se muestran en cursiva.
                texto.split(/(\*[^*]+\*)/g).forEach(fragmento => {
                    if (fragmento.startsWith("*") && fragmento.endsWith("*") && fragmento.length > 2) {
                        const cursiva = document.createElement("em");
                        cursiva.textContent = fragmento.slice(1, -1);
                        parrafo.append(cursiva);
                    } else {
                        parrafo.append(document.createTextNode(fragmento));
                    }
                });
                descripcion.append(parrafo);
            });

            if (proyecto.enlace?.url) {
                const enlace = ficha.querySelector("#proyecto-enlace");
                enlace.href = proyecto.enlace.url;
                enlace.textContent = proyecto.enlace.texto || proyecto.enlace.url;
                enlace.hidden = false;
            }

            const galeria = ficha.querySelector("#proyecto-imagenes");
            if (proyecto.fondoGaleria) galeria.style.backgroundColor = proyecto.fondoGaleria;
            montarGrid(proyecto, galeria);
            enlazarProyectos(proyecto, work.proyectos, ficha);

            // La ficha empieza pequeña y termina de abrirse antes de llegar al menú.
            function animarFicha() {
                const borde = panel.getBoundingClientRect().top;
                const alto = menu.offsetHeight;
                if (conSonido) {
                    portada.inert = borde <= 0;
                    if (portada.inert && !piezaPrincipal.muted) piezaPrincipal.muted = true;
                }
                const recorrido = Math.max(1, portada.offsetHeight - alto);
                const progreso = Math.min(1, Math.max(0, 1 - (borde - alto) / recorrido));
                const apertura = progreso * progreso * (3 - 2 * progreso);
                ficha.style.setProperty("--apertura", apertura);
                ficha.classList.toggle("abriendo-ficha", progreso > 0 && progreso < 1);
                // Dejo sitio para el menú cuando la ficha llega arriba.
                const espacio = Math.max(0, alto * 1.4 - Math.max(0, borde) * 0.7);
                panel.style.setProperty("--espacio-menu", espacio + "px");

            }

            animarFicha();
            window.addEventListener("scroll", animarFicha, { passive: true });
            window.addEventListener("resize", animarFicha);
        } catch (error) {
            console.error(error);
            ficha.innerHTML = '<div class="error-proyecto">No se ha podido abrir este proyecto. <a href="proyectos.html" data-barba-prevent>Volver a WORK</a></div>';
        }
    }

    // =========================================================
    // GALERÍA DE PROYECTOS
    // =========================================================

    function activarScrollProyectos() {
        // La rueda funciona también sobre WORK y el menú.
        window.addEventListener("wheel", e => {
            const galeria = document.querySelector("#galeria-proyectos");
            if (!galeria || e.ctrlKey || galeria.scrollWidth <= galeria.clientWidth) return;

            const distancia = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
            const unidad = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? galeria.clientWidth : 1;
            e.preventDefault();
            galeria.scrollLeft += distancia * unidad;
        }, { passive: false });

        window.addEventListener("keydown", e => {
            if (e.altKey || e.ctrlKey || e.metaKey) return;
            const galeria = document.querySelector("#galeria-proyectos");
            if (!galeria || !galeria.firstElementChild) return;
            if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
            e.preventDefault();
            moverGaleria(galeria, e.key);
        });
    }

    // Cada portada tiene un ancho distinto. Uso su posición real para las flechas.
    function moverGaleria(galeria, tecla) {
        const margen = galeria.firstElementChild.offsetLeft;
        const posiciones = Array.from(galeria.children, tarjeta => tarjeta.offsetLeft - margen);
        const actual = galeria.scrollLeft;
        let destino = 0;
        if (tecla === "End") destino = galeria.scrollWidth;
        if (tecla === "ArrowRight") destino = posiciones.find(x => x > actual + 2) ?? galeria.scrollWidth;
        if (tecla === "ArrowLeft") destino = posiciones.reverse().find(x => x < actual - 2) ?? 0;
        galeria.scrollTo({
            left: destino,
            behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"
        });
    }

    function animarProyectos(galeria) {
        const proyectos = galeria.querySelectorAll(".enlace-proyecto");

        // El proyecto más cercano al centro de WORK, incluso entre dos portadas.
        function marcarCentro() {
            const centro = galeria.scrollLeft + galeria.clientWidth / 2;
            let elegido = null;
            let distancia = Infinity;

            proyectos.forEach(proyecto => {
                const inicio = proyecto.offsetLeft;
                const fin = inicio + proyecto.offsetWidth;
                const separacion = Math.max(inicio - centro, centro - fin, 0);
                if (separacion < distancia) {
                    distancia = separacion;
                    elegido = proyecto;
                }
            });

            proyectos.forEach(proyecto => proyecto.classList.toggle("centrado", proyecto === elegido));
        }

        marcarCentro();
        galeria.addEventListener("scroll", marcarCentro);
        new ResizeObserver(marcarCentro).observe(galeria);

        if (!window.IntersectionObserver || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        galeria.classList.add("con-entrada");

        // Al volver, las portadas que salen por la derecha se recogen hacia abajo.
        let anterior = galeria.scrollLeft;

        galeria.addEventListener("scroll", () => {
            const posicion = galeria.scrollLeft;
            const volver = posicion < anterior;
            anterior = posicion;
            const limite = posicion + galeria.clientWidth;

            proyectos.forEach(proyecto => {
                const ancho = proyecto.offsetWidth;
                const inicio = proyecto.offsetLeft;
                const parteVisible = (limite - inicio) / ancho;
                // Mantengo la pista del siguiente proyecto en la vista inicial.
                const sale = volver && inicio >= galeria.clientWidth && parteVisible < 0.55;
                const recorte = sale ? 1 - Math.max(0, parteVisible) / 0.55 : 0;
                proyecto.style.setProperty("--recorte", recorte);
            });
        });

        // Entrada escalonada de los proyectos que llegan a la pantalla.
        const observador = new IntersectionObserver(entradas => {
            let orden = 0;
            entradas.forEach(entrada => {
                const proyecto = entrada.target;
                if (!entrada.isIntersecting) {
                    proyecto.classList.remove("visible");
                    return;
                }
                proyecto.style.setProperty("--orden", orden++);
                proyecto.classList.add("visible");
            });
        }, { root: galeria });

        proyectos.forEach(proyecto => {
            observador.observe(proyecto);
        });
    }

    function cargarGaleriaProyectos() {
        const galeria = document.querySelector("#galeria-proyectos");
        if (!galeria || galeria.dataset.cargada) return;
        galeria.dataset.cargada = "true";

        fetch(rutaBase + "app/proyectos.json")
            .then(res => {
                if (!res.ok) throw new Error("Error " + res.status);
                return res.json();
            })
            .then(datos => {
                galeria.innerHTML = datos.proyectos.map((proyecto, i) => `
                    <a href="${proyecto.url}" class="enlace-proyecto" data-barba-prevent>
                        <div class="info-proyecto">
                            <span class="numero-proyecto">(${String(i + 1).padStart(2, "0")})</span>
                            <h2>${proyecto.titulo}</h2>
                            <p>${proyecto.año}</p>
                        </div>
                        <div class="proyecto"></div>
                    </a>
                `).join("");
                galeria.querySelectorAll(".proyecto").forEach((portada, i) => {
                    const pieza = crearMedia(datos.proyectos[i], "", true);
                    pieza.draggable = false;
                    if (pieza.tagName === "VIDEO") {
                        if (datos.proyectos[i].poster) pieza.poster = datos.proyectos[i].poster;
                        pieza.controls = false;
                        pieza.preload = "metadata";
                        pieza.setAttribute("aria-hidden", "true");
                    }
                    portada.append(pieza);
                });

                // Al volver desde una ficha, recupero el proyecto en la galería.
                const volver = new URLSearchParams(location.search).get("volver");
                if (volver) {
                    const tarjeta = Array.from(galeria.children).find(enlace =>
                        new URL(enlace.href).searchParams.get("id") === volver
                    );
                    if (tarjeta) galeria.scrollLeft = tarjeta.offsetLeft + (tarjeta.offsetWidth - galeria.clientWidth) / 2;
                }
                animarProyectos(galeria);
            })
            .catch(error => {
                galeria.textContent = "No se han podido cargar los proyectos.";
                console.error(error);
            });
    }

    // =========================================================
    // BARBA
    // =========================================================

    // Los enlaces del menú cargan otro HTML y Barba vuelve a ejecutar once.
    function mostrarFlorInicial() {
        const visita = performance.getEntriesByType("navigation")[0];
        if (visita?.type === "reload") return true;
        if (visita?.type === "back_forward") return false;
        if (!document.referrer) return true;

        if (!/^https?:\/\//i.test(document.referrer)) return true;
        const origen = new URL(document.referrer);
        const carpeta = new URL("./", location.href);
        return new URL("./", origen).href !== carpeta.href;
    }

    barba.init({

        cacheIgnore: true,
        preventRunning: true,
        prevent: ({ el }) => {
            return el.closest("header") !== null;
        },

        transitions: [
            {
                once(data) {
                    const ns = data.next.namespace;

                    if (ns === "detalle-proyecto") cargarDetalleProyecto();
                    if (!logoSVG) return;

                    const contenedorLogo = document.querySelector(".logo") || logoSVG;
                    if (ns === "inicio") activarScrollSilabas();

                    if (!mostrarFlorInicial()) {
                        contenedorLogo.classList.add("logo-listo");
                        escribirBienvenida();
                        if (silabas.length) {
                            return gsap.fromTo(silabas, { y: 100, opacity: 0 }, {
                                y: 0, opacity: 1, duration: 1, stagger: 0.15, ease: "power4.out"
                            });
                        }
                        return;
                    }

                    let pantalla = document.getElementById("pantalla-carga-inicio");
                    if (!pantalla) {
                        pantalla = document.createElement("div");
                        pantalla.id = "pantalla-carga-inicio";
                        document.body.prepend(pantalla);
                    }

                    gsap.set(pantalla, {
                        position: "fixed",
                        top: 0,
                        left: 0,
                        width: "100vw",
                        height: CSS.supports("height", "100dvh") ? "100dvh" : "100vh",
                        backgroundColor: (ns === "garden" || ns === "detalle-proyecto") ? "#000" : "#FDFDFD",
                        zIndex: 9000,
                        display: "block",
                        y: "0%"
                    });

                    contenedorLogo.classList.add("en-entrada");
                    const rect = contenedorLogo.getBoundingClientRect();

                    const centerX = window.innerWidth / 2 - (rect.left + (rect.width || 50) / 2);
                    const centerY = window.innerHeight / 2 - (rect.top + (rect.height || 50) / 2);

                    const esMovil = window.innerWidth <= 390;
                    const escalaMaxima = esMovil ? 2.5 : 4;

                    gsap.set(contenedorLogo, {
                        x: centerX,
                        y: centerY,
                        scale: 0,
                        transformOrigin: "center center"
                    });

                    gsap.set(menuItems, { scale: 0, opacity: 0 });
                    const tl = gsap.timeline({
                        onComplete: () => contenedorLogo.classList.replace("en-entrada", "logo-listo")
                    });

                    tl
                        .to(contenedorLogo, { scale: escalaMaxima, duration: 0.8, ease: "back.out(1.5)" })
                        .to(contenedorLogo, { duration: 0.5 })
                        .to(contenedorLogo, { x: 0, y: 0, scale: 1, duration: 1.2, ease: "power3.inOut" })
                        .to(menuItems, { scale: 1, opacity: 1, duration: 0.5, stagger: 0.15, ease: "back.out(1.7)" }, "-=0.6")
                        .to("#pantalla-carga-inicio", { y: "-100%", duration: 1, ease: "power3.inOut" }, "-=0.8");

                    if (ns === "proyectos") {
                        const galeria = document.querySelector("#galeria-proyectos");
                        galeria.classList.add("esperando-logo");
                        tl.call(() => galeria.classList.remove("esperando-logo"), [], "-=0.45");
                    }

                    if (ns === "inicio") tl.call(escribirBienvenida, [], "-=0.5");
                    if (silabas.length) tl.fromTo(silabas, { y: 100, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.15, ease: "power4.out" }, "-=0.5");
                    return tl;
                },

                leave(data) {
                    return gsap.to(data.current.container, { opacity: 0, duration: 0.3, ease: "power2.in" });
                },

                enter(data) {
                    return gsap.fromTo(data.next.container, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out" });
                }
            }
        ],

        // =====================================================
        // VISTAS BARBA
        // =====================================================

        views: [
            {
                namespace: "inicio",
                beforeEnter() {
                    document.body.classList.add("con-scroll");
                    document.documentElement.classList.add("con-scroll");
                },
                beforeLeave() {
                    limpiarSilabasScroll();
                },
                afterEnter() {
                    if (document.querySelector(".header-home")) activarScrollSilabas();
                    cargarWorksHome();
                    revelarAlScroll();
                    if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
                }
            },
            {
                namespace: "proyectos",
                beforeEnter() {
                    document.body.classList.add("con-scroll");
                    document.documentElement.classList.add("con-scroll");
                },
                afterEnter() {
                    cargarGaleriaProyectos();
                }
            },
            {
                namespace: "sobremi",
                beforeEnter() {
                    document.body.classList.add("con-scroll");
                    document.documentElement.classList.add("con-scroll");
                },
                afterEnter() {
                    document.body.classList.add("con-scroll");
                    document.documentElement.classList.add("con-scroll");
                }
            },
            {
                namespace: "detalle-proyecto",
                beforeEnter() {
                    document.body.classList.add("con-scroll");
                    document.documentElement.classList.add("con-scroll");
                },
                beforeLeave() {
                    document.body.classList.remove("con-scroll");
                    document.documentElement.classList.remove("con-scroll");
                },
                afterEnter() {
                    cargarDetalleProyecto();
                }
            }
        ]
    });


    // =========================================================
    // TYPEIT
    // =========================================================

    const elementoTypeIt = document.querySelector("#element");

    if (elementoTypeIt && typeof TypeIt !== "undefined") {
        new TypeIt("#element", { lifeLike: false, speed: 0, startDelay: 5000 })
            .type("(").pause(236)
            .type("A").pause(200)
            .type("M").pause(100)
            .type("A").pause(506)
            .type("-").pause(235)
            .type("P").pause(117)
            .type("O").pause(339)
            .type("-").pause(306)
            .type("L").pause(86)
            .type("A").pause(350)
            .type(")").go();
    }

    // =========================================================
    // HOME: SOME WORKS (3 destacados)
    // =========================================================

    function cargarWorksHome() {

        const grid = document.querySelector("#works-home");
        if (!grid) return;

        const idsPorDefecto = ["fw", "biennale", "armilla"];

        fetch(`${rutaBase}app/proyectos.json`)
            .then(res => {
                if (!res.ok) {
                    throw new Error(`Error cargando proyectos.json: ${res.status}`);
                }
                return res.json();
            })
            .then(datos => {
                const todos = datos.proyectos || [];

                let lista = todos.filter(p => p.home).slice(0, 3);

                if (lista.length === 0) {
                    lista = idsPorDefecto
                        .map(id => todos.find(p => p.url.endsWith(`id=${id}`)))
                        .filter(Boolean);
                }

                grid.innerHTML = "";

                lista.forEach(p => {
                    // Detección de si la portada es vídeo o foto
                    const rutaMedia = p.src || p.video || p.imagen || "";
                    const esVideo = p.tipo ? p.tipo === "video" : p.video || rutaMedia.match(/\.(mp4|webm|mov)$/i);

                    const mediaElement = esVideo
                        ? `<video src="${rutaMedia}" autoplay muted loop playsinline></video>`
                        : `<img src="${rutaMedia}" alt="${p.titulo}">`;

                    grid.innerHTML += `
                        <a href="${p.url}" class="work-card">
                            <div class="img-wrapper">
                                ${mediaElement}
                            </div>
                            <div class="work-info-wrapper">
                                <div class="work-info">
                                    <h4 class="p-bold">
                                        ${p.titulo}
                                    </h4>
                                    <p class="p-bold">
                                        ${p.año}
                                    </p>
                                </div>
                            </div>
                        </a>
                    `;
                });
            })
            .catch(err => {
                console.error("Error cargando works de la home:", err);
            });
    }

    // =========================================================
    // HOME: APARICIÓN AL HACER SCROLL
    // =========================================================

    function revelarAlScroll() {
        const items = document.querySelectorAll(".reveal");
        if (items.length === 0) return;

        if (!("IntersectionObserver" in window)) return;

        document.documentElement.classList.add("js-reveal");

        const observer = new IntersectionObserver((entradas) => {
            entradas.forEach(entrada => {
                if (entrada.isIntersecting) {
                    entrada.target.classList.add("visible");
                    observer.unobserve(entrada.target);
                }
            });
        }, { threshold: 0.05 });

        items.forEach(el => observer.observe(el));
    }


    // =========================================================
    // LLAMADAS INICIALES
    // =========================================================

    if (document.querySelector("#works-home")) {
        cargarWorksHome();
    }

    if (document.querySelector("#galeria-proyectos")) {
        cargarGaleriaProyectos();
    }



    revelarAlScroll();

});
