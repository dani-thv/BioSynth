# Modelo continuo del mezclador

El matraz es un tanque de alimentación por lotes con volumen variable. El jugador decide el caudal, el encendido del fogón y la agitación. La cámara, el ratón y el teclado cambian esas mismas entradas. El simulador actualiza la mezcla a medida que pasa el tiempo.

## Entradas, estados y salidas

| Símbolo | Unidad | Significado |
| --- | --- | --- |
| `q_i` | mL/s | Caudal de entrada de cada ingrediente. Los valores nominales de agua, colorante, glicerina y reactivo son 32, 10, 18 y 16 mL/s. |
| `q_v` | mL/s | Caudal de drenaje controlado por la válvula del tubo lateral (42 mL/s mientras hay líquido). |
| `q_d` | mL/s | Caudal de derrame (rebose) cuando el líquido supera la capacidad máxima de 250 mL. |
| `u_f, u_a, u_w` | 0 o 1 | Estado del fogón, de la agitación y de la ventana abierta (viento convectivo). |
| `V_i, V, V_d` | mL | Volumen de cada ingrediente, volumen total en el matraz y volumen acumulado derramado en la mesa (limpiable con el trapo). |
| `E` | J | Energía sensible del recipiente y del líquido respecto al ambiente. |
| `T` | °C | Temperatura del matraz y la mezcla. |
| `F` | mL | Volumen de espuma. |
| `x_i` | adimensional | Fracción en volumen. La interfaz muestra el porcentaje `100 x_i`. |

## Balances y supuestos

- **Volumen, drenaje, color y derrame.** `dV_i/dt = q_i − x_i(q_v + q_d)`, `dV/dt = Σ q_i − q_v − q_d`, `dV_d/dt = q_d`, `V = Σ V_i` y `x_i = V_i/V` para `V > 0`. Los volúmenes de los líquidos se consideran aditivos y la mezcla homogénea. La válvula lateral permite drenar mezcla continuamente por el tubo. Al alcanzar 250 mL, el exceso rebosa con caudal `q_d` hacia la mesa; si el charco contiene reactivo inflamable y se enciende el mechero, ocurre una ignición inmediata.
- **Temperatura.** `C(V) = 20 + 4V` en J/K, `T_a = 20 °C`, `T = T_a + E/C(V)` y `dE/dt = 320 u_f + 80 q_r − (5 + 9 u_w)(T − T_a) − 4(T − T_a)(q_v + q_d)`. La capacidad térmica del vaso es 20 J/K y la volumétrica efectiva del líquido, 4 J/(mL·K). El fogón aporta 320 W cuando hay líquido, el reactivo ficticio entrega 80 J/mL, el ambiente intercambia 5 W/K con la ventana cerrada y suma 9 W/K adicionales de convección forzada al abrirla (`u_w = 1`). Las salidas (`q_v + q_d`) salen a temperatura `T`, por lo que al derivar `T` se cancelan y la dilución depende del caudal entrante `Σ q_i`.
- **Espuma.** `dF/dt = 1,25 q_r − F/(8 + 16 x_g) − u_a F/4 − u_w F/12`. El reactivo genera 1,25 mL de espuma por mL añadido. La constante de tiempo del decaimiento exponencial sin agitación es `8 + 16 x_g` s. La varilla añade una pérdida con escala de 4 s y la brisa de la ventana abierta añade una dispersión con escala de 12 s. Al evaluar un ensayo, el simulador permite exportar la serie temporal completa en formato CSV.

El balance térmico usa parámetros didácticos. El efecto del reactivo y de la espuma es empírico y sirve para comparar ensayos en el simulador. El modelo representa el líquido sin evaporación, sin contracción al mezclar y sin una ecuación estequiométrica para el reactivo ficticio. [Referencia de balance de energía de un tanque agitado](https://apmonitor.com/wiki/index.php/Apps/StirredReactor)

## Integración y lectura de resultados

Cada paso de Euler explícito usa `X[n+1] = X[n] + 0,02 f(X[n], u[n])`. El juego acumula el tiempo transcurrido para ejecutar pasos de 0,02 s y toma una muestra de las salidas cada diez pasos. Las marcas corresponden a cambios de las entradas en el reloj simulado. Las gráficas conservan los últimos 60 s. Al ocultar la pestaña se pausa el reloj. **Vaciar** apaga el fogón y vuelve a `t = 0`, con los volúmenes y la energía en cero.

Para demostrar el balance de energía, llena el matraz con 100 mL de agua, enciende el fogón 10 s y espera otros 10 s con el fogón apagado. A volumen fijo, la constante de tiempo es `C/5 = 84 s`. Se esperan aproximadamente 27,2 °C al apagar y 26,4 °C al final. La curva y los términos de la ecuación muestran el cambio de calentamiento a enfriamiento.
