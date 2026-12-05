<p align="center">
  <img src="docs/captures/banner-logo.jpg" alt="Chemical: The Right Mix" width="760">
</p>

<h1 align="center">Chemical: The Right Mix</h1>

<p align="center">
  <strong>Un simulador científico de sistemas continuos disfrazado de comedia de laboratorio en 2D.</strong><br>
  Mezcla, calienta, agita, ventila y reza para que Tommy sobreviva a su propia fórmula.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Motor-Phaser%203.90-102a29?style=for-the-badge&logoColor=white" alt="Phaser 3.90">
  <img src="https://img.shields.io/badge/Empaquetador-Vite%207-f7c258?style=for-the-badge&logoColor=102a29" alt="Vite 7">
  <img src="https://img.shields.io/badge/Visi%C3%B3n-MediaPipe%20Hands-38bdf8?style=for-the-badge&logoColor=white" alt="MediaPipe Hands">
  <img src="https://img.shields.io/badge/Modelo-EDO%20Continuas%20(Euler)-22c55e?style=for-the-badge&logoColor=white" alt="EDO Continuas">
  <img src="https://img.shields.io/badge/Documentaci%C3%B3n-Manual%20APA%207%20PDF-e11d48?style=for-the-badge&logoColor=white" alt="Manual APA 7">
</p>

---

## ¿De qué trata?

**Chemical: The Right Mix** es un videojuego interactivo y simulador web en tiempo real desarrollado para la asignatura **Modelado y Simulación de Sistemas Continuos**. Inspirado en el ritmo frenético y el humor visual de *Bartender: The Right Mix*, combina una estética de caricatura 2D original con un **modelo matemático continuo basado en ecuaciones diferenciales ordinarias (EDO)** que gobierna el volumen, el color RYB, la temperatura, la evaporación, los derrames y la espuma en cada instante.

Cada decisión que tomas —desde abrir el mechero dos segundos de más hasta olvidar limpiar un charco de reactivo inflamable— altera las curvas en vivo, actualiza las ecuaciones en pantalla y puede desencadenar **5 victorias memorables o 15 accidentes catastróficos**.

> **¿Buscas la guía completa?** Consulta el **[Manual de Usuario en formato APA 7 (PDF)](docs/Manual_de_Usuario_Chemical_The_Right_Mix.pdf)** y la documentación técnica del modelo en **[MODELO.md](MODELO.md)**.

---

## La historia de Tommy

**Tommy** es un químico nocturno con demasiada vocación, gafas demasiado gruesas y cero instinto de supervivencia. Tras heredar el laboratorio subterráneo de su excéntrico tío —junto con seis frascos sospechosamente brillantes, un mechero industrial y un tubo de drenaje que cruje cada vez que se abre—, Tommy decidió abrir su propio servicio de fórmulas por encargo.

Cada noche, un sobre sellado con lacre rojo aparece misteriosamente sobre su mesa con una petición imposible: tonos exactos, temperaturas al límite, espuma controlada y un reloj que no perdona. El problema es que Tommy **siempre prueba sus propias mezclas** cuando pulsas el botón rojo **«Listo»**. Si la fórmula es perfecta, celebra como un genio; si te pasas con el reactivo ficticio, la glicerina o el frío de la ventana... bueno, el seguro médico de Tommy hace tiempo que dejó de contestar sus llamadas.

---

## Capturas del juego

### Menú principal y laboratorio en vivo
| Menú principal con Tommy | Simulación continua en tiempo real |
| :---: | :---: |
| ![Menú principal](docs/captures/01-menu-principal.jpg) | ![Laboratorio en vivo](docs/captures/02-laboratorio-simulacion.jpg) |

### Cinemáticas, Bitácora, Logros y Estadísticas
| Evaluación y cinemáticas de accidente | Bitácora del químico |
| :---: | :---: |
| ![Cinemática de evaluación](docs/captures/03-cinematica-evaluacion.jpg) | ![Bitácora de instrumentos](docs/captures/04-bitacora-instrumentos.jpg) |

| 30 Logros desbloqueables (incluidos secretos) | Estadísticas acumuladas |
| :---: | :---: |
| ![Logros del laboratorio](docs/captures/05-logros-laboratorio.jpg) | ![Estadísticas del laboratorio](docs/captures/06-estadisticas.jpg) |

---

## Características principales

- **Simulación continua en vivo:** Balances dinámicos de masa, energía térmica, espuma, evaporación y rebose integrados con el método de **Euler explícito** ($\Delta t = 0{,}02\text{ s}$), con gráficas en tiempo real de los últimos 60 segundos, ecuaciones reactivas y **exportación a CSV** al finalizar cada ensayo.
- **Doble modalidad de control (PC + Cámara Web):**
  - **Ratón y teclado:** Arrastra frascos, activa instrumentos y personaliza todos los atajos (`Z`, `X`, `Q`, `E`, `I`, `F`, `D`, `V`, `R`) desde el menú de **Ajustes**.
  - **Control por gestos con cámara web:** Reconocimiento de manos en tiempo real mediante **MediaPipe Hands** (*puño* para agarrar y verter, *mano abierta* para soltar, *pinza* para accionar botones e instrumentos).
- **Tutorial interactivo a prueba de fallos (11 pasos):** Guía paso a paso diseñada para principiantes, compatible con teclado/ratón y cámara, con límites seguros para aprender cada herramienta antes de entrar al laboratorio real.
- **Encargos cronometrados y modo libre:** 6 retos de color y temperatura con tres niveles de dificultad (*Fácil*, *Medio* y *Difícil*), entregados mediante la **Carta de retos** (que puedes acercar a los ojos de Tommy para leer… o quemar en el mechero si decides rendirte).
- **20 desenlaces animados:** 5 cinemáticas de victoria y 15 accidentes cómicos (explosión inflamable, congelación, radiación, intoxicación cromática, infección ocular, rebose catastrófico, entre otros), todos reproducibles nuevamente desde la **Bitácora** al desbloquearlos.
- **Progresión persistente:** **30 logros** con notificaciones emergentes (incluidos 3 secretos `???`), **Bitácora ilustrada** (Sustancias, Instrumentos, Muertes y Victorias) y **Estadísticas** guardadas automáticamente en `localStorage`.

---

## Modelo matemático resumido

El matraz mezclador ($V_{\text{máx}} = 250\text{ mL}$) se modela como un reactor por lotes de volumen variable gobernado por tres balances acoplados:

1. **Balance de volumen, evaporación y derrame:**
   $$\frac{dV_i}{dt} = q_i - x_i(q_v + q_d) - \delta_{i,\text{agua}}\, q_e, \qquad \frac{dV}{dt} = \sum q_i - q_v - q_d - q_e$$
2. **Balance de energía térmica** con $C(V) = 20 + 4V\ [\text{J/K}]$ y $T = T_a + E/C(V)$ ($T_a = 20\ ^\circ\text{C}$):
   $$\frac{dE}{dt} = 320\,u_f + 80\,q_r - (5 + 9\,u_w)(T - T_a) - 12\,q_e - 4(T - T_a)(q_v + q_d + q_e)$$
3. **Dinámica de espuma:**
   $$\frac{dF}{dt} = 1{,}25\,q_r - \frac{F}{8 + 16\,x_g} - \frac{u_a\,F}{4} - \frac{u_w\,F}{12}$$

Consulta todos los parámetros, unidades y supuestos en [MODELO.md](MODELO.md) o en el [Manual de Usuario (PDF APA 7)](docs/Manual_de_Usuario_Chemical_The_Right_Mix.pdf).

---

## Instalación y ejecución local

### Requisitos previos
- **Node.js** 18 o superior y **npm**.
- Navegador web moderno (Chrome, Edge o Firefox). Cámara web opcional para el control por gestos.

### Pasos
```bash
# 1. Clonar el repositorio
git clone https://github.com/dani-thv/BioSynth.git
cd BioSynth

# 2. Instalar dependencias
npm install

# 3. Iniciar servidor de desarrollo
npm run dev
```

Abre la URL que muestra Vite en tu navegador (por defecto `http://localhost:5173`).

### Compilación para producción
```bash
npm run build
npm run preview
```
La carpeta `dist/` generada es completamente estática y lista para desplegarse en **Netlify**, **Vercel** o **GitHub Pages**.

---

## Estructura del proyecto

```text
.
├── index.html                 # Estructura de menús, diálogos, HUD y laboratorio
├── style.css                  # Estilos del tema oscuro de laboratorio y animaciones
├── main.js                    # Escena Phaser 2D, audio Web Audio API, ajustes y cámara
├── laboratory.js              # Lógica interactiva, retos, tutorial y 20 cinemáticas
├── mixture-model.js           # Motor matemático continuo (EDO + Euler explícito + CSV)
├── mixture-view.js            # Gráficas en tiempo real y panel de ecuaciones dinámicas
├── camera.js                  # Integración con MediaPipe Hands y clasificación de gestos
├── camera-worker.js           # Web Worker para procesamiento de visión
├── achievements.js            # Sistema de 30 logros y notificaciones emergentes
├── codex.js                   # Bitácora ilustrada (SVG 2D) y estadísticas persistentes
├── MODELO.md                  # Especificación matemática del sistema continuo
└── docs/
    ├── Manual_de_Usuario_Chemical_The_Right_Mix.pdf   # Manual de usuario (APA 7)
    └── captures/                                      # Capturas oficiales del proyecto
```

---

## Créditos y licencia

Proyecto académico desarrollado para **Modelado y Simulación de Sistemas Continuos**.  
Arte 2D vectorial, audio procedural y motor de simulación originales. Inspirado en el humor visual de *Bartender: The Right Mix*.
