# Meural / Aura / Nixplay

Marcos de fotos conectados: controle sus marcos Meural desde Gladys.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Meural / Aura / Nixplay** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Abra la pestaña **Configuración**, introduzca el correo y la contraseña de su cuenta Meural y guarde. El botón **Probar la conexión** los comprueba y cuenta sus marcos. El intervalo de actualización (de 60 s a 1 h, 5 min por defecto) fija la frecuencia de lectura de la nube.

Por ahora solo se admiten los marcos **Meural**. Los marcos Aura y Nixplay aún no son compatibles. La integración usa la nube: necesita conexión a Internet y solo envía sus credenciales al servicio de Meural. Es válida en todos los países.

## Uso

Cada marco de su cuenta se convierte en un dispositivo con un interruptor **Pantalla** (activo = encendido, inactivo = en reposo). Abra la pestaña Descubrimiento para añadirlos.

## Escenas y paneles

- **Disparador** _Pantalla de un marco cambiada_: se activa cuando un marco se enciende o pasa a reposo. Filtre por marco y nuevo estado; `state` y `name` están disponibles como variables.
- **Acción** _Encender o poner un marco en reposo_: enciende o apaga la pantalla. Salida: `state`.
- **Acción** _Actualizar los marcos_: lee la nube ahora. Salidas: `frames` (encontrados) y `awake`.
- **Widget** _Marcos de fotos_: el estado de cada marco y un botón de actualización.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-meural-aura-nixplay/issues).
