const CAMPOS_EVENTO = new Set([
  'nombre', 'organizador', 'fecha_inicio', 'fecha_fin', 'estado', 'modalidad',
  'metodo_competencia', 'eliminatoria_equipos', 'playoff_plantilla', 'playoff_tercer_puesto',
  'costo_inscripcion', 'limite_inscripcion_jornada', 'clasificados_por_grupo',
  'clasificacion_tabla_acumulada', 'bloquear_morosos', 'bloqueo_morosidad_monto',
  'carnet_estilo', 'carnet_color_primario', 'carnet_color_secundario', 'carnet_color_acento',
  'categoria_juvenil', 'categoria_juvenil_cupos', 'categoria_juvenil_max_diferencia',
  'carnet_mostrar_edad', 'fecha_corte_edad', 'horario_weekday_inicio', 'horario_weekday_fin',
  'horario_sab_inicio', 'horario_sab_fin', 'horario_dom_inicio', 'horario_dom_fin',
  'permite_ascenso', 'max_ascendentes_por_partido', 'modo_sustitucion',
  'max_cambios_oficiales', 'max_cambios_salvamento',
]);

function validarCampos(datos, permitidos) {
  if (!datos || typeof datos !== 'object' || Array.isArray(datos) ||
      Object.keys(datos).some((key) => !permitidos.has(key))) {
    const error = new Error('Campos de actualización no permitidos.');
    error.statusCode = 400;
    throw error;
  }
}

module.exports = { CAMPOS_EVENTO, validarCampos };
