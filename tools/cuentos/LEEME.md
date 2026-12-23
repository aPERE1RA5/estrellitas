Lo actual está en `app/` (ver `docs/disenos/cuentos.md`): `recorta2.py`, `retoca.py`, `voz.py`, `app/monta.mjs`. Lo demás es la primera prueba.

# Prueba de la escena 3 de Caperucita (prototipo, no es parte de la app)

Orden: `recorta.py` y `limpia.py` (recortan a los personajes comparando A y C con B), `voz3.py` (frases, tiempos y volumen de la voz), `imgs3.py` (WebP) y `monta3.py` (junta todo en un HTML).
Las rutas son del directorio temporal de aquella sesión: hay que adaptarlas. Las láminas las tiene la familia.
`escena3.html` es el motor: WebGL con mallas que se doblan (cabeza, boca, mano, capa), cámara, niebla, luz, hojas y oscuridad. Todo depende de `t` (segundo del cuento) y `A` (reloj que no para).
