# Informe ejecutivo de calidad de la release 1.2.5

**Componente:** `local_reschedule`  
**Fecha de ejecución:** 6 de noviembre de 2026  
**Plataformas certificadas:** Moodle 4.5 y Moodle 5.3 con PHP 8.3.

## Estado ejecutivo

La release presenta un estado automatizado satisfactorio en las dos plataformas soportadas. La misma suite funcional finaliza con **53 tests, 319 aserciones, 0 errores, 0 fallos y 0 tests omitidos** tanto en Moodle 4.5 como en Moodle 5.3. El componente no genera deprecations de PHPUnit. PHP lint y Moodle Code Checker también finalizan sin incidencias.

La cobertura de las clases de producción se sitúa entre **44,5 % y 64,5 % de sentencias ejecutables**, según la versión de PHPUnit y su interpretación de los metadatos de cobertura. La suite Behat cubre acceso, permisos, modos de edición y carga del timeline en un navegador real. La validación manual de drag, resize, touch y diseño adaptable continúa siendo un requisito de aceptación.

## Plataformas de prueba

| Plataforma | Build | PHP | Base de datos | PHPUnit | Cobertura |
|---|---|---|---|---|---|
| Moodle 4.5 | 4.5.3+ (20250408) | 8.3.36 | MariaDB 11.7.2 | 9.6.23 | PCOV 1.0.12 |
| Moodle 5.3 | 5.3 (20261005) | 8.3.36 | MariaDB 11.7.2 | 11.5.56 | PCOV 1.0.12 |

Los diagnósticos MDL-83705 que Moodle 5.3 emite para declaraciones antiguas de `plugintypes` pertenecen a otros componentes instalados en el entorno. No proceden de `local_reschedule` ni alteran el resultado de su suite.

## Sistema de pruebas automáticas

### PHPUnit integrado con Moodle

Los tests heredan de `advanced_testcase` y usan la base de datos aislada de PHPUnit, generadores de cursos y actividades, contextos, capacidades, eventos y APIs reales de Moodle. Cada caso revierte su estado al finalizar. La suite se ejecuta en ambas instalaciones mediante el nombre registrado por Moodle:

```bash
vendor/bin/phpunit --configuration phpunit.xml \
  --testsuite local_reschedule_testsuite
```

En Moodle 5.3 se activan además `--display-deprecations` y `--display-phpunit-deprecations`. La captura de cobertura añade PCOV y genera Clover.

### Integración continua

El workflow `.github/workflows/ci.yaml` crea una matriz con `MOODLE_405_STABLE` y `MOODLE_503_STABLE`, ambos sobre PHP 8.3 y MariaDB. Moodle Plugin CI instala las ramas compatibles de Attendance, KUET y Quest, y ejecuta:

- PHP lint.
- Moodle Code Checker sin admitir advertencias.
- Validación de la estructura del plugin.
- Comprobación de savepoints de upgrade.
- PHPUnit con fallo ante warnings y cobertura PCOV/Clover.
- Behat con Chrome para validar permisos, modos de edición e inicialización del timeline.
- Publicación del Clover de cada plataforma como artefacto.

### Cobertura final

Las cifras se filtran a `local/reschedule/classes`. PHPUnit 11 aplica los atributos `CoversClass` con un alcance más estricto, mientras que PHPUnit 9 contabiliza más dependencias ejercitadas indirectamente. Cada porcentaje describe su propia plataforma y no representa una diferencia funcional entre releases de Moodle.

| Plataforma | Sentencias cubiertas | Sentencias totales | Cobertura | Métodos cubiertos | Métodos totales | Cobertura de métodos |
|---|---:|---:|---:|---:|---:|---:|
| Moodle 4.5 | 2.295 | 3.556 | 64,5 % | 87 | 253 | 34,4 % |
| Moodle 5.3 | 1.582 | 3.558 | 44,5 % | 52 | 255 | 20,4 % |

En ambas plataformas Clover inventaría 50 archivos de clases de producción. Los recorridos principales están cubiertos, aunque siguen siendo prioritarios los métodos pequeños, adapters menos utilizados, observers, compatibilidad con extractores y ramas de error.

### Resultado final por plataforma

| Indicador | Moodle 4.5 | Moodle 5.3 |
|---|---:|---:|
| Tests | 53 | 53 |
| Aserciones | 319 | 319 |
| Errores | 0 | 0 |
| Fallos | 0 | 0 |
| Tests omitidos | 0 | 0 |
| Deprecations del componente | 0 | 0 |
| PHP lint | Correcto | Correcto |
| PHPCS | 0 errores, 0 warnings | 0 errores, 0 warnings |

### Behat integrado con Moodle

Los escenarios de aceptación crean sus propios usuarios, curso y actividades Assignment. Verifican por separado la vista de solo lectura, el modo de edición forzado, la edición acotada a una actividad, el rechazo a estudiantes, el acceso administrativo al informe global y el rechazo a docentes sin la capacidad restringida. El escenario JavaScript espera la inicialización del timeline y confirma que sus filas se han renderizado en Chrome.

### Alcance pendiente de automatización

- Drag, resize, tooltips, touch, diálogos y diseño adaptable todavía se validan mediante el plan manual.
- Las fuentes AMD deben recompilarse con `npx grunt rollup:dist --root=public/local/reschedule` cuando cambie JavaScript.

## Catálogo individual de tests

### `attendance_adapter_test.php`

1. **`test_attendance_sessions_use_module_api`**: crea una actividad Attendance y sesiones mediante la API del módulo; comprueba filas padre/hija, límites absolutos cuando existe asistencia, validación de fechas y persistencia de una sesión modificada.

### `availability_date_adapter_test.php`

2. **`test_describe_and_save_multiple_ranges`**: interpreta varias restricciones de disponibilidad por fecha, valida el cambio y confirma que se guardan los nuevos límites sin perder la estructura JSON.
3. **`test_or_tree_is_read_only`**: verifica que un árbol de disponibilidad basado en una condición OR ambigua se expone como informativo y no permite edición automática insegura.
4. **`test_root_or_with_and_blocks_is_editable`**: comprueba que un OR raíz formado por bloques AND reconocibles se descompone en rangos editables y se actualiza correctamente.

### `core_adapters_test.php`

5. **`test_builtin_adapter_owns_choice_date_fields`**: confirma que Choice se resuelve mediante su adaptador builtin, declara apertura/cierre y aporta explícitamente su dependencia de intervalo.
6. **`test_assign_adapter_validates_due_date_against_open_date`**: valida que Assignment declara la relación entre apertura y vencimiento y rechaza un vencimiento anterior a la apertura.
7. **`test_workshop_adapter_exposes_phase_dates`**: comprueba que Workshop publica los cuatro límites de las fases de entrega y evaluación con sus dependencias correctas.
8. **`test_forum_adapter_exposes_assessment_dates_without_core_to_string`**: verifica las fechas de evaluación de Forum y sus etiquetas locales sin solicitar el identificador inexistente `to` al componente core.
9. **`test_global_report_capability_defaults_to_managers`**: comprueba que la capacidad del informe global se concede por defecto a manager y no a roles docentes ordinarios.

### `course_items_cache_test.php`

10. **`test_course_items_cache_lifecycle`**: comprueba separación de variantes, lectura, invalidación por curso e invalidación global de la caché de elementos.

### `effort_store_test.php`

11. **`test_applies_current_rows_and_ignores_deleted_rows`**: aplica esfuerzos guardados a filas existentes y omite de forma robusta referencias a actividades que ya no existen.
12. **`test_save_rebuilds_document_from_current_rows`**: guarda cambios reconstruyendo el documento persistente solo con localizadores vigentes y valores manuales actuales.
13. **`test_model_is_persisted_and_preserved_by_effort_updates`**: confirma que el modelo real/ideal se persiste y que editar horas no sobrescribe el modelo elegido.
14. **`test_portable_child_locator_does_not_contain_database_record_id`**: verifica que el localizador persistente de una subactividad no depende de su ID interno y puede sobrevivir a copia/restauración.

### `event_test.php`

15. **`test_schedule_change_is_logged`**: guarda una fecha y comprueba el evento de modificación, operación, módulo afectado, resumen y contador de subactividades.
16. **`test_subactivity_change_is_logged_before_module_update`**: comprueba que el evento de Reschedule se emite antes del evento de actualización del módulo e incluye los datos de la subactividad.
17. **`test_effort_change_is_not_logged`**: confirma que cambiar solo el esfuerzo no genera el evento de modificación de programación.
18. **`test_weekify_move_is_logged`**: ejecuta Weekify y verifica que el movimiento de sección queda registrado con el módulo afectado.

### `global_report_test.php`

19. **`test_course_weights_follow_shared_active_enrolments`**: construye cursos con alumnado compartido y valida inclusión de cursos, ponderación por matrículas activas, conteo de actividades padre, rango temporal y permisos de edición de esfuerzo.

### `kuet_adapter_test.php`

20. **`test_supports`**: comprueba qué tablas reconoce el adaptador KUET y que el padre es derivado mientras las sesiones son elementos editables.
21. **`test_adapter_manager_resolution`**: confirma que el gestor selecciona `kuet_adapter` para la actividad y para sus sesiones.
22. **`test_validate_dates`**: prueba combinaciones inválidas y válidas de fechas/modos de sesión contra las reglas del módulo KUET.
23. **`test_save_kuet_session`**: modifica una sesión mediante la API, conserva el modo programado, activa el arranque automático y reactiva una sesión futura.
24. **`test_save_kuet_parent`**: verifica que el rango padre derivado no se persiste ni altera el registro principal KUET.
25. **`test_mapping_rules_include_kuet`**: comprueba que las reglas efectivas contienen padre y sesiones, con jerarquía y clave foránea correctas.
26. **`test_course_items_exclude_unprogrammed_sessions`**: confirma que el Gantt incluye sesiones programadas y excluye las sesiones manuales/no programadas.

### `manager_timeframe_test.php`

27. **`test_missing_end_uses_latest_enabled_item_date`**: cuando el curso no tiene final, usa como límite del Gantt la fecha habilitada más reciente de sus actividades.
28. **`test_configured_end_is_not_extended_to_item_dates`**: confirma que una fecha final explícita del curso mantiene su autoridad aunque existan actividades posteriores.
29. **`test_undated_course_uses_fallback_duration`**: comprueba el rango de respaldo de 120 días cuando curso y actividades carecen de final utilizable.

### `mapping_test.php`

30. **`test_json_rules_cover_hierarchy_milestones_and_constraints`**: analiza JSON con rangos, jerarquías, milestones, límites, opcionalidad y estimadores; también rechaza CSV y nombres inseguros.
31. **`test_owned_adapter_rules_are_not_duplicated_by_setting`**: evita duplicar reglas de módulos cuya programación ya pertenece a un adaptador explícito.
32. **`test_form_discovery_suggests_real_choice_date_pair`**: detecta en `mod_form` los campos reales de Choice y propone su pareja apertura/cierre.
33. **`test_default_mapping_includes_optional_treasurehunt_range`**: comprueba la regla opcional por defecto de Treasurehunt y sus columnas de inicio y cierre.
34. **`test_formally_valid_rule_for_missing_module_can_be_saved`**: permite guardar una regla JSON bien formada aunque el módulo referido no esté instalado.
35. **`test_mapping_setting_does_not_print_the_default_json`**: verifica que Settings no despliega el JSON por defecto y sí renderiza el editor visual asociado.
36. **`test_open_rule_updates_only_its_start_field`**: guarda una regla abierta y confirma que cambia solo el inicio, preservando una fecha final ajena a la regla.
37. **`test_proportional_effort_uses_actual_activity_duration`**: calcula el esfuerzo por día usando una duración fraccionaria real y conserva el origen/estimador de mapping.
38. **`test_course_module_scope_only_extracts_the_requested_module`**: comprueba que una consulta por `cmid` no carga ni devuelve actividades no relacionadas.

### `milestone_test.php`

39. **`test_assignment_extra_dates_are_discovered_and_saved`**: modela Assignment como apertura–cutoff, expone due/grading due como milestones, guarda cambios/inhabilitación y valida su orden.
40. **`test_forum_dates_have_a_parent_row`**: comprueba la fila padre de Forum, due date como milestone, cutoff como final de intervalo y mensajes de validación contextualizados.
41. **`test_date_settings_refresh_between_schedule_reads`**: invalida la caché tras simular un cambio directo y verifica que una lectura nueva refleja la fecha actual de la actividad, no valores estáticos anteriores.

### `quest_effort_test.php`

42. **`test_manager_discovers_module_owned_adapter_for_parent_and_child`**: confirma que Reschedule prioriza el adaptador publicado por `mod_quest` tanto para el padre como para sus desafíos.
43. **`test_challenge_effort_uses_minutes_and_difficulty`**: calcula horas desde tiempo estimado y multiplicador de dificultad, aplica el valor por defecto y suma esfuerzos hijos en el padre.
44. **`test_challenge_dates_are_saved_through_tournament_manager`**: guarda varios desafíos mediante `tournament_manager` y verifica datos actualizados y eventos del módulo.
45. **`test_scoped_schedule_save_rejects_rows_from_other_modules`**: impide modificar un desafío cuando el `cmid` de alcance pertenece a otra actividad.
46. **`test_challenge_start_cannot_move_after_first_submitted_answer`**: obtiene respuestas mediante la API de Quest, calcula límites mínimo/máximo y bloquea cambios que dejarían respuestas fuera del desafío.

### `save_efforts_external_test.php`

47. **`test_update_checks_module_context_permission`**: verifica que el endpoint de esfuerzos exige permiso de gestión en el contexto concreto del módulo, no solo en el curso.

### `save_schedule_external_test.php`

48. **`test_less_than_availability_direction_is_accepted`**: confirma que el contrato externo acepta `<` como dirección válida de una restricción superior de disponibilidad.

### `weekifier_test.php`

49. **`test_missing_start_uses_earliest_dated_subactivity`**: cuando el padre no tiene inicio, usa la fecha más temprana de sus hijos para escoger la sección semanal.
50. **`test_preview_and_apply_move_only_selected_activity`**: confirma que la previsualización no modifica datos, que solo se mueve la actividad seleccionada y que la caché devuelve después la sección nueva.
51. **`test_course_announcements_forum_is_excluded`**: excluye el foro especial de anuncios mientras permite mover un foro ordinario.
52. **`test_other_formats_are_rejected`**: impide ejecutar Weekify en cursos cuyo formato no es semanal.
53. **`test_undated_moves_to_first_week_and_out_of_range_is_skipped`**: envía una actividad sin fechas a la primera semana y contabiliza como omitida una fecha fuera del rango de secciones.

## Plan de pruebas manuales

Ejecutar sobre Moodle 4.5 y Moodle 5.3, con Boost y al menos un tema Bootstrap compatible. Preparar un curso semanal y otro por temas, actividades con/sin fechas, padres con hijos, restricciones de disponibilidad, límites absolutos y usuarios con permisos distintos.

| ID | Prioridad | Escenario | Resultado esperado |
|---|---|---|---|
| M01 | P1 | Abrir desde curso, menú de actividad y botón de `mod_form`; probar `cmid`, `editmode=2`, navegación, atrás y guardar/volver. | Breadcrumb y retorno correctos; solo la actividad de alcance y sus hijos son editables. |
| M02 | P1 | Entrar con edición del curso activa/inactiva y con roles manager, profesor y estudiante. | Controles y filas reflejan permisos; no se admiten cambios fuera del alcance. |
| M03 | P1 | Arrastrar/redimensionar padre, hijo, milestone y disponibilidad con Snap horas/días y candado abierto/cerrado. | Fechas, minutos y propagación a hijos respetan el modo; la guía Snap conecta solo los elementos implicados durante el gesto. |
| M04 | P1 | Superar límites absolutos de padre/hijo y desplazar un grupo con un elemento bloqueado. | Solo se detiene el elemento que incumple; marca y tooltip explican el límite. |
| M05 | P1 | Editar fechas/esfuerzo en tabla, habilitar/deshabilitar extremos y provocar una validación. | Locale consistente; Gantt, tabla y plot sincronizados; error enlaza la fila e identifica padre e hijo. |
| M06 | P1 | Guardar, guardar y volver, y revisar logs; repetir con fallo de Quest/Attendance. | No aparece aviso falso de salida; log conserva orden, módulos y subactividades; los errores se muestran antes del guardado cuando sea posible. |
| M07 | P1 | Auto-sequence con selección, fechas incompletas, fines de semana y espacio insuficiente. | Solo procesa elegibles/seleccionadas, evita días prohibidos e informa del problema con alternativas. |
| M08 | P1 | Weekify con fechas, sin inicio, hijos y foro de anuncios. | Secciones correctas y decoración actualizada; sin inicio va a semana uno; anuncios permanece intacto. |
| M09 | P1 | Assignment con apertura, cutoff, due y grading due; mover cada fecha. | Barra apertura–cutoff; milestones correctos; solo se rechazan órdenes realmente inválidos. |
| M10 | P1 | Attendance con sesiones, asistencia registrada y guardado de varias sesiones. | Sesiones y límites correctos; guardado mediante API; una sesión limitada no bloquea las demás. |
| M11 | P2 | Zoom hasta día/hora, ventana estrecha y distintos locales. | Rejilla legible, horas alineadas y formatos de fecha coherentes. |
| M12 | P1 | Cambiar esfuerzo/modelo/fechas y hacer hover en padres e hijos. | Suma correcta, autoescala redonda, contribución individual y origen del esfuerzo comprensibles. |
| M13 | P1 | Editar esfuerzos con teclado, rueda y badge; recargar y borrar/restaurar actividad. | Sin oscilación de eventos; persistencia robusta; referencias obsoletas no fallan. |
| M14 | P1 | Abrir Global report con/sin capacidad y comparar agregado/alumnado/cursos. | Acceso restringido; escala común; contribuciones visibles; solo se editan esfuerzos del curso actual. |
| M15 | P2 | Editar mapping visual con módulo instalado, ausente y JSON inválido. | Sin saltos de scroll; incompatibilidades visibles; JSON formal válido se guarda y JSON inválido se rechaza. |
| M16 | P2 | Recorrer controles con teclado y touch; comprobar tooltips, badges y layout estrecho. | Interfaz accesible, sin desbordamientos ni saltos inesperados; tooltips disponibles también en touch. |

## Criterios de aceptación para release

1. Mantener la suite en **53/53 tests aprobados** en Moodle 4.5 y Moodle 5.3, sin deprecations del componente.
2. Mantener PHP lint y PHPCS sin errores ni advertencias, y reconstruir AMD tras cualquier cambio JavaScript.
3. Aprobar todos los casos manuales P1 en Moodle 4.5 y Moodle 5.3.
4. No reducir cobertura sin justificarlo; priorizar nuevos tests sobre adaptadores con menos del 20 % de líneas, observers, compatibilidad y ramas de error.
5. Ampliar progresivamente Behat sobre M01–M16 con Assignment, Auto-sequence, Weekify y guardado; permisos y alcance ya están automatizados.
