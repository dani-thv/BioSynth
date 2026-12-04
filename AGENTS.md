# Chemical: The Right Mix

Proyecto web independiente para la materia Modelado y Simulación de Sistemas Continuos. Esta carpeta es la fuente del proyecto. BioSynth fue el prototipo anterior y no es una dependencia.

Usar Vite y Phaser. La interfaz está en español y ocupa toda la ventana. El laboratorio y su químico son una caricatura 2D original. La inspiración de Bartender: The Right Mix es su ritmo de experimentación y humor visual.

La primera entrega incluye el menú, la animación ambiental, la música, los efectos y los ajustes persistentes. Jugar muestra un aviso temporal. El despliegue posterior será estático en Netlify o Vercel a partir de dist.

En la siguiente etapa el laboratorio debe mostrar entradas controlables, estados que evolucionan en el tiempo, salidas, ecuaciones, cálculos y gráficas. Documentar unidades, supuestos y método numérico al implementar el modelo. Conectar los eventos del juego al estado del modelo.

Más adelante se podrá usar la cámara web para controlar el juego con movimientos de las manos. Incorporar esa entrada como alternativa a los controles normales. La versión de menú no necesita captura, permisos ni dependencias de reconocimiento de manos.

## Alcance de la IA

- Limitarse a programar los cambios solicitados y comprobar su sintaxis. Mantener breves las explicaciones para ahorrar tokens.
- El usuario se encarga de instalar dependencias, ejecutar `npm run dev`, compilar, abrir la aplicación y realizar las pruebas funcionales y visuales.
- Ejecutar otras verificaciones solo cuando el usuario las pida explícitamente y dentro del alcance indicado. Si pide probar en un entorno aislado, usar ese entorno.
