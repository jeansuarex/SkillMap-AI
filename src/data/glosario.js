// Glosario para el juego de Pareo (término -> definición corta, máx. ~12 palabras).
// Escrito por 5 agentes (uno por grupo de habilidades) para Científico de datos.
// GLOSARIO: habilidad -> [{ t: término, d: definición }]
export const GLOSARIO = {
  "python": [
    {
      "t": "Lista",
      "d": "Secuencia ordenada y mutable que admite elementos repetidos"
    },
    {
      "t": "Tupla",
      "d": "Secuencia ordenada e inmutable, útil como registro fijo"
    },
    {
      "t": "Set",
      "d": "Colección sin orden ni duplicados con búsqueda rápida"
    },
    {
      "t": "Diccionario",
      "d": "Colección mutable de pares clave-valor con claves únicas"
    },
    {
      "t": "List comprehension",
      "d": "Expresión entre corchetes que crea una secuencia transformando un iterable"
    },
    {
      "t": "Iterable",
      "d": "Objeto que puede recorrerse con un bucle for"
    },
    {
      "t": "Iterador",
      "d": "Objeto que entrega elementos sucesivos con next hasta agotarse"
    },
    {
      "t": "Generador",
      "d": "Función con yield que produce valores bajo demanda, uno a uno"
    },
    {
      "t": "Lambda",
      "d": "Función anónima de una sola expresión"
    },
    {
      "t": "Decorador",
      "d": "Función que envuelve otra para añadirle comportamiento sin modificarla"
    },
    {
      "t": "*args",
      "d": "Recoge argumentos posicionales extra en una tupla"
    },
    {
      "t": "**kwargs",
      "d": "Recoge argumentos nombrados extra en un diccionario"
    },
    {
      "t": "Mutable",
      "d": "Objeto cuyo contenido puede cambiarse tras crearse"
    },
    {
      "t": "try/except",
      "d": "Bloque que captura y maneja errores sin detener el programa"
    },
    {
      "t": "Excepción",
      "d": "Error detectado en ejecución que interrumpe el flujo normal"
    },
    {
      "t": "finally",
      "d": "Bloque que se ejecuta siempre, haya error o no"
    },
    {
      "t": "Módulo",
      "d": "Archivo .py cuyo código puede importarse desde otro script"
    },
    {
      "t": "Paquete",
      "d": "Carpeta que agrupa varios archivos .py importables bajo un nombre"
    },
    {
      "t": "pip",
      "d": "Gestor que instala librerías desde PyPI"
    },
    {
      "t": "Entorno virtual",
      "d": "Instalación aislada con dependencias propias de cada proyecto"
    },
    {
      "t": "requirements.txt",
      "d": "Archivo que enumera las dependencias y versiones a instalar"
    },
    {
      "t": "Slicing",
      "d": "Extraer una porción de una secuencia indicando inicio, fin y paso"
    },
    {
      "t": "None",
      "d": "Valor nulo único que representa ausencia de valor"
    },
    {
      "t": "Operador is",
      "d": "Compara si dos variables apuntan al mismo objeto en memoria"
    },
    {
      "t": "Operador ==",
      "d": "Compara si dos objetos tienen valores equivalentes"
    },
    {
      "t": "Clase",
      "d": "Plantilla que define atributos y métodos de los objetos"
    },
    {
      "t": "self",
      "d": "Referencia a la instancia actual dentro de un método"
    },
    {
      "t": "__init__",
      "d": "Método constructor que inicializa los atributos de una instancia"
    },
    {
      "t": "Copia superficial",
      "d": "Duplica el contenedor pero comparte los objetos internos"
    },
    {
      "t": "Copia profunda",
      "d": "Duplica recursivamente el contenedor y todos sus objetos internos"
    }
  ],
  "sql": [
    {
      "t": "SELECT",
      "d": "Indica qué columnas devolver en el resultado de una consulta"
    },
    {
      "t": "WHERE",
      "d": "Filtra filas individuales antes de cualquier agregación"
    },
    {
      "t": "HAVING",
      "d": "Filtra grupos ya formados usando condiciones sobre funciones agregadas"
    },
    {
      "t": "GROUP BY",
      "d": "Reúne filas con valores iguales para aplicar funciones agregadas"
    },
    {
      "t": "ORDER BY",
      "d": "Define la secuencia ascendente o descendente de las filas devueltas"
    },
    {
      "t": "INNER JOIN",
      "d": "Combina tablas devolviendo solo filas con coincidencia en ambas"
    },
    {
      "t": "LEFT JOIN",
      "d": "Combina tablas conservando todas las filas de la tabla izquierda"
    },
    {
      "t": "RIGHT JOIN",
      "d": "Combina tablas conservando todas las filas de la tabla derecha"
    },
    {
      "t": "FULL OUTER JOIN",
      "d": "Combina tablas conservando todas las filas de ambas, coincidan o no"
    },
    {
      "t": "CROSS JOIN",
      "d": "Produce el producto cartesiano entre dos tablas"
    },
    {
      "t": "Subconsulta",
      "d": "SELECT anidado dentro de otra instrucción SQL"
    },
    {
      "t": "CTE",
      "d": "Resultado temporal con nombre definido mediante WITH antes del SELECT"
    },
    {
      "t": "Window function",
      "d": "Cálculo sobre filas relacionadas mediante OVER sin colapsarlas en grupos"
    },
    {
      "t": "PARTITION BY",
      "d": "Divide las filas en bloques independientes dentro de OVER"
    },
    {
      "t": "ROW_NUMBER",
      "d": "Numera filas consecutivamente sin repetir, aun con empates"
    },
    {
      "t": "RANK",
      "d": "Posición con empates compartidos dejando huecos en la numeración"
    },
    {
      "t": "DENSE_RANK",
      "d": "Posición con empates compartidos sin dejar huecos en la numeración"
    },
    {
      "t": "LAG",
      "d": "Accede al valor de una fila anterior en la ventana"
    },
    {
      "t": "LEAD",
      "d": "Accede al valor de una fila posterior en la ventana"
    },
    {
      "t": "NULL",
      "d": "Marcador de valor ausente o desconocido, distinto de cero"
    },
    {
      "t": "COALESCE",
      "d": "Devuelve el primer argumento no nulo de una lista"
    },
    {
      "t": "DISTINCT",
      "d": "Elimina filas duplicadas del resultado"
    },
    {
      "t": "UNION",
      "d": "Apila resultados de dos consultas eliminando filas duplicadas"
    },
    {
      "t": "UNION ALL",
      "d": "Apila resultados de dos consultas conservando duplicados"
    },
    {
      "t": "Clave primaria",
      "d": "Columna que identifica de forma única cada fila, sin nulos"
    },
    {
      "t": "Clave foránea",
      "d": "Columna que referencia el identificador único de otra tabla"
    },
    {
      "t": "Índice",
      "d": "Estructura que acelera búsquedas a costa de escrituras más lentas"
    },
    {
      "t": "Normalización",
      "d": "Organizar tablas para reducir redundancia y anomalías de actualización"
    },
    {
      "t": "Vista",
      "d": "Consulta guardada que se usa como tabla virtual"
    },
    {
      "t": "Transacción",
      "d": "Conjunto de operaciones que se confirman o revierten como unidad"
    }
  ],
  "estadistica": [
    {
      "t": "Media",
      "d": "Suma de los valores dividida entre el número de datos"
    },
    {
      "t": "Mediana",
      "d": "Valor central de los datos ordenados"
    },
    {
      "t": "Moda",
      "d": "Valor que aparece con mayor frecuencia"
    },
    {
      "t": "Varianza",
      "d": "Promedio de las desviaciones al cuadrado respecto a la media"
    },
    {
      "t": "Desviación estándar",
      "d": "Raíz cuadrada de la varianza, en las unidades originales"
    },
    {
      "t": "Error estándar",
      "d": "Variabilidad de un estadístico muestral entre muestras repetidas"
    },
    {
      "t": "Percentil",
      "d": "Valor bajo el cual cae cierto porcentaje de los datos"
    },
    {
      "t": "IQR",
      "d": "Diferencia entre el tercer y el primer cuartil"
    },
    {
      "t": "Outlier",
      "d": "Observación muy alejada del resto de los datos"
    },
    {
      "t": "Distribución normal",
      "d": "Curva continua simétrica con forma de campana"
    },
    {
      "t": "Distribución binomial",
      "d": "Número de éxitos en n ensayos independientes con igual probabilidad"
    },
    {
      "t": "Distribución de Poisson",
      "d": "Conteo de eventos en un intervalo fijo con tasa constante"
    },
    {
      "t": "Distribución Bernoulli",
      "d": "Un solo ensayo con dos resultados: éxito o fracaso"
    },
    {
      "t": "Probabilidad condicional",
      "d": "Posibilidad de un evento sabiendo que otro ya ocurrió"
    },
    {
      "t": "Teorema de Bayes",
      "d": "Actualiza creencias previas con evidencia nueva para obtener posteriores"
    },
    {
      "t": "Teorema central del límite",
      "d": "Medias muestrales tienden a normalidad al crecer el tamaño de muestra"
    },
    {
      "t": "Intervalo de confianza",
      "d": "Rango calculado que, en muestreos repetidos, captura el parámetro con cierta frecuencia"
    },
    {
      "t": "Nivel de confianza",
      "d": "Proporción de intervalos que contendrían el parámetro al repetir el muestreo"
    },
    {
      "t": "Hipótesis nula",
      "d": "Supuesto de ausencia de efecto o diferencia que se pone a prueba"
    },
    {
      "t": "p-value",
      "d": "Probabilidad de ver un resultado así de extremo si H0 fuera cierta"
    },
    {
      "t": "Nivel de significancia",
      "d": "Umbral de probabilidad de error tipo I fijado antes de la prueba"
    },
    {
      "t": "Error tipo I",
      "d": "Rechazar H0 cuando en realidad es verdadera"
    },
    {
      "t": "Error tipo II",
      "d": "No rechazar H0 cuando en realidad es falsa"
    },
    {
      "t": "Potencia",
      "d": "Probabilidad de rechazar H0 cuando realmente es falsa"
    },
    {
      "t": "Prueba t",
      "d": "Contrasta medias de grupos con muestras pequeñas y varianza desconocida"
    },
    {
      "t": "Chi-cuadrado",
      "d": "Prueba de independencia entre variables categóricas con frecuencias observadas"
    },
    {
      "t": "Covarianza",
      "d": "Medida de cómo varían juntas dos variables, dependiente de sus unidades"
    },
    {
      "t": "Correlación",
      "d": "Asociación lineal estandarizada entre dos variables, con valores de -1 a 1"
    },
    {
      "t": "A/B test",
      "d": "Experimento que compara dos versiones asignadas aleatoriamente a usuarios"
    },
    {
      "t": "Sesgo de muestreo",
      "d": "Distorsión al seleccionar participantes no representativos de la población"
    }
  ],
  "algebra": [
    {
      "t": "Escalar",
      "d": "Número real individual, sin dirección"
    },
    {
      "t": "Vector",
      "d": "Lista ordenada de números con magnitud y dirección"
    },
    {
      "t": "Matriz",
      "d": "Arreglo rectangular de números en filas y columnas"
    },
    {
      "t": "Transpuesta",
      "d": "Intercambia las filas por las columnas de una matriz"
    },
    {
      "t": "Producto punto",
      "d": "Suma de multiplicaciones por componente entre dos vectores; da un escalar"
    },
    {
      "t": "Norma",
      "d": "Longitud o magnitud de un vector"
    },
    {
      "t": "Matriz identidad",
      "d": "Neutro multiplicativo: unos en la diagonal, ceros fuera"
    },
    {
      "t": "Matriz inversa",
      "d": "Al multiplicarse por la original produce la identidad"
    },
    {
      "t": "Determinante",
      "d": "Escalar que mide cómo escala volúmenes una transformación; cero si singular"
    },
    {
      "t": "Rango",
      "d": "Número máximo de filas o columnas linealmente independientes"
    },
    {
      "t": "Independencia lineal",
      "d": "Ningún vector del conjunto es combinación de los demás"
    },
    {
      "t": "Combinación lineal",
      "d": "Suma de vectores multiplicados por escalares"
    },
    {
      "t": "Base",
      "d": "Conjunto independiente de vectores que genera todo el espacio"
    },
    {
      "t": "Span",
      "d": "Conjunto de todas las combinaciones lineales de unos vectores"
    },
    {
      "t": "Dimensión",
      "d": "Número de vectores en cualquier base del espacio"
    },
    {
      "t": "Valor propio",
      "d": "Factor escalar por el que la matriz estira cierta dirección invariante"
    },
    {
      "t": "Vector propio",
      "d": "Dirección no nula que la matriz solo escala, sin rotarla"
    },
    {
      "t": "SVD",
      "d": "Factoriza cualquier matriz como U por Sigma por V transpuesta"
    },
    {
      "t": "PCA",
      "d": "Proyecta datos en direcciones ortogonales de máxima varianza"
    },
    {
      "t": "Ortogonalidad",
      "d": "Vectores perpendiculares cuyo producto punto es cero"
    },
    {
      "t": "Similitud coseno",
      "d": "Mide el ángulo entre vectores, ignorando su magnitud"
    },
    {
      "t": "Matriz diagonal",
      "d": "Cuadrada con ceros en cada entrada aij con i distinto de j"
    },
    {
      "t": "Matriz simétrica",
      "d": "Cuadrada igual a su propia transpuesta"
    },
    {
      "t": "Matriz ortogonal",
      "d": "Cuadrada cuya transpuesta coincide con su inversa"
    },
    {
      "t": "Matriz singular",
      "d": "Cuadrada con determinante cero, sin inversa"
    },
    {
      "t": "Producto matricial",
      "d": "Combina filas de la primera con columnas de la segunda"
    },
    {
      "t": "Traza",
      "d": "Suma de los elementos de la diagonal principal"
    },
    {
      "t": "Proyección",
      "d": "Componente de un vector en la dirección de otro"
    },
    {
      "t": "Vector unitario",
      "d": "Tiene norma igual a uno, solo indica dirección"
    },
    {
      "t": "Espacio nulo",
      "d": "Conjunto de vectores que la matriz envía al cero"
    }
  ],
  "pandas": [
    {
      "t": "Series",
      "d": "Arreglo unidimensional etiquetado con un único tipo de dato"
    },
    {
      "t": "DataFrame",
      "d": "Tabla bidimensional etiquetada cuyas columnas pueden tener tipos distintos"
    },
    {
      "t": "ndarray",
      "d": "Arreglo n-dimensional homogéneo de NumPy"
    },
    {
      "t": "Broadcasting",
      "d": "Expande arreglos de distinta forma para operar elemento a elemento"
    },
    {
      "t": "Vectorización",
      "d": "Operar sobre arreglos completos sin bucles explícitos de Python"
    },
    {
      "t": "loc",
      "d": "Selecciona filas y columnas por etiqueta"
    },
    {
      "t": "iloc",
      "d": "Selecciona filas y columnas por posición entera"
    },
    {
      "t": "groupby",
      "d": "Divide datos en grupos según claves para aplicar cálculos"
    },
    {
      "t": "agg",
      "d": "Reduce cada grupo a un valor resumen por función"
    },
    {
      "t": "transform",
      "d": "Devuelve resultado por grupo con la misma forma que el original"
    },
    {
      "t": "apply",
      "d": "Ejecuta una función arbitraria sobre filas, columnas o grupos"
    },
    {
      "t": "merge",
      "d": "Combina DataFrames por columnas clave, estilo JOIN de SQL"
    },
    {
      "t": "concat",
      "d": "Apila objetos a lo largo de un eje sin buscar coincidencias"
    },
    {
      "t": "join",
      "d": "Combina DataFrames alineando por índice de forma predeterminada"
    },
    {
      "t": "pivot_table",
      "d": "Resume datos en tabla cruzada agregando valores duplicados"
    },
    {
      "t": "melt",
      "d": "Convierte columnas en filas, de formato ancho a largo"
    },
    {
      "t": "NaN",
      "d": "Valor de punto flotante que representa dato faltante"
    },
    {
      "t": "fillna",
      "d": "Reemplaza valores faltantes por un valor o método indicado"
    },
    {
      "t": "dropna",
      "d": "Elimina filas o columnas con valores faltantes"
    },
    {
      "t": "isna",
      "d": "Devuelve máscara booleana indicando dónde faltan valores"
    },
    {
      "t": "dtype",
      "d": "Tipo de dato de los elementos de un arreglo o columna"
    },
    {
      "t": "Índice",
      "d": "Etiquetas que identifican y alinean las filas"
    },
    {
      "t": "MultiIndex",
      "d": "Etiquetas jerárquicas de varios niveles para filas o columnas"
    },
    {
      "t": "resample",
      "d": "Cambia la frecuencia temporal de datos agregando o interpolando"
    },
    {
      "t": "value_counts",
      "d": "Cuenta la frecuencia de cada valor único"
    },
    {
      "t": "reshape",
      "d": "Cambia la forma de un arreglo sin alterar sus datos"
    },
    {
      "t": "axis",
      "d": "Parámetro que indica operar a lo largo de filas o columnas"
    },
    {
      "t": "Máscara booleana",
      "d": "Arreglo de verdaderos y falsos usado para filtrar elementos"
    },
    {
      "t": "astype",
      "d": "Convierte un objeto a otro tipo de dato"
    },
    {
      "t": "SettingWithCopyWarning",
      "d": "Aviso al asignar sobre un posible subconjunto en lugar del original"
    }
  ],
  "visualizacion": [
    {
      "t": "Histograma",
      "d": "Distribución de una variable numérica agrupada en intervalos contiguos"
    },
    {
      "t": "Gráfico de barras",
      "d": "Compara magnitudes entre categorías mediante rectángulos separados"
    },
    {
      "t": "Barras apiladas",
      "d": "Rectángulos segmentados que muestran la composición de cada categoría"
    },
    {
      "t": "Diagrama de caja",
      "d": "Resume mediana, cuartiles y valores atípicos de una variable"
    },
    {
      "t": "Violin plot",
      "d": "Resumen de cuartiles combinado con la forma de densidad"
    },
    {
      "t": "Gráfico de dispersión",
      "d": "Puntos que muestran la relación entre dos variables numéricas"
    },
    {
      "t": "Gráfico de líneas",
      "d": "Muestra la evolución de un valor a lo largo del tiempo"
    },
    {
      "t": "Gráfico circular",
      "d": "Sectores proporcionales de un todo, difíciles de comparar con precisión"
    },
    {
      "t": "Heatmap",
      "d": "Matriz donde la intensidad del color representa magnitudes"
    },
    {
      "t": "Mapa de correlación",
      "d": "Cuadrícula coloreada con coeficientes lineales entre pares de variables"
    },
    {
      "t": "Pair plot",
      "d": "Cuadrícula de dispersiones entre todas las combinaciones de variables"
    },
    {
      "t": "KDE",
      "d": "Curva suave que estima la distribución de una variable continua"
    },
    {
      "t": "Bins",
      "d": "Intervalos en que se divide el rango de un histograma"
    },
    {
      "t": "Escala logarítmica",
      "d": "Eje donde cada marca multiplica el valor por un factor fijo"
    },
    {
      "t": "Eje doble",
      "d": "Dos escalas verticales independientes compartiendo el mismo gráfico"
    },
    {
      "t": "Eje truncado",
      "d": "Escala que no empieza en cero y exagera diferencias"
    },
    {
      "t": "Paleta secuencial",
      "d": "Colores ordenados de claro a oscuro para valores crecientes"
    },
    {
      "t": "Paleta divergente",
      "d": "Colores que se alejan de un punto medio neutro en dos sentidos"
    },
    {
      "t": "Paleta categórica",
      "d": "Colores distintos sin orden para grupos nominales"
    },
    {
      "t": "Ratio data-ink",
      "d": "Proporción del gráfico dedicada a información y no a decoración"
    },
    {
      "t": "Dashboard",
      "d": "Panel que reúne indicadores clave para monitoreo rápido"
    },
    {
      "t": "Small multiples",
      "d": "Cuadrícula de gráficos con igual escala, uno por subgrupo"
    },
    {
      "t": "Sobreplotting",
      "d": "Puntos superpuestos que ocultan la densidad real de los datos"
    },
    {
      "t": "Canal alfa",
      "d": "Grado de opacidad que ayuda a ver puntos superpuestos"
    },
    {
      "t": "Leyenda",
      "d": "Guía que explica qué representa cada color o símbolo"
    },
    {
      "t": "Mapa coroplético",
      "d": "Regiones geográficas coloreadas según el valor de una variable"
    },
    {
      "t": "Codificación visual",
      "d": "Asignar variables a posición, color, tamaño o forma"
    },
    {
      "t": "Matplotlib",
      "d": "Biblioteca base de Python para gráficos estáticos de bajo nivel"
    },
    {
      "t": "Seaborn",
      "d": "Biblioteca de Python sobre matplotlib para gráficos estadísticos"
    },
    {
      "t": "Plotly",
      "d": "Biblioteca para gráficos interactivos en navegador con zoom"
    }
  ],
  "ml": [
    {
      "t": "Aprendizaje supervisado",
      "d": "Entrenar con ejemplos que incluyen la respuesta correcta"
    },
    {
      "t": "Aprendizaje no supervisado",
      "d": "Encontrar patrones o grupos en datos sin etiquetas"
    },
    {
      "t": "Clasificación",
      "d": "Predecir una categoría discreta para cada observación"
    },
    {
      "t": "Regresión",
      "d": "Predecir un valor numérico continuo"
    },
    {
      "t": "Overfitting",
      "d": "Modelo que memoriza el entrenamiento y falla con datos nuevos"
    },
    {
      "t": "Underfitting",
      "d": "Modelo demasiado simple que falla incluso en entrenamiento"
    },
    {
      "t": "Sesgo",
      "d": "Error por suposiciones demasiado simples del modelo"
    },
    {
      "t": "Varianza",
      "d": "Sensibilidad excesiva del modelo a cambios en los datos de entrenamiento"
    },
    {
      "t": "Validación cruzada",
      "d": "Rotar particiones de datos para entrenar y evaluar varias veces"
    },
    {
      "t": "Test set",
      "d": "Datos reservados para la evaluación final, nunca usados al ajustar"
    },
    {
      "t": "Data leakage",
      "d": "Usar al entrenar información no disponible al momento de predecir"
    },
    {
      "t": "Regularización L1",
      "d": "Penalización por valor absoluto de pesos que vuelve algunos cero"
    },
    {
      "t": "Regularización L2",
      "d": "Penalización por cuadrados de pesos que los encoge sin anularlos"
    },
    {
      "t": "Gradient descent",
      "d": "Ajustar parámetros avanzando en sentido opuesto a la pendiente del error"
    },
    {
      "t": "Función de pérdida",
      "d": "Mide cuánto se equivoca el modelo en sus predicciones"
    },
    {
      "t": "Hiperparámetro",
      "d": "Configuración elegida antes de entrenar, no aprendida de los datos"
    },
    {
      "t": "Random forest",
      "d": "Promedio de muchos árboles entrenados en remuestreos y atributos distintos"
    },
    {
      "t": "Bagging",
      "d": "Entrenar modelos en paralelo sobre remuestreos y promediar sus predicciones"
    },
    {
      "t": "Boosting",
      "d": "Entrenar modelos en secuencia, cada uno corrigiendo errores del anterior"
    },
    {
      "t": "K-means",
      "d": "Agrupamiento sin etiquetas que asigna cada punto al centroide más cercano"
    },
    {
      "t": "KNN",
      "d": "Predice usando los puntos de entrenamiento más cercanos al nuevo"
    },
    {
      "t": "Accuracy",
      "d": "Proporción de predicciones correctas sobre el total"
    },
    {
      "t": "Precisión",
      "d": "De los predichos como positivos, cuántos lo eran realmente"
    },
    {
      "t": "Recall",
      "d": "De los positivos reales, cuántos detectó el modelo"
    },
    {
      "t": "F1-score",
      "d": "Media armónica que equilibra precisión y recall"
    },
    {
      "t": "Matriz de confusión",
      "d": "Tabla que cruza clases reales contra clases predichas"
    },
    {
      "t": "ROC-AUC",
      "d": "Capacidad de separar clases evaluada en todos los umbrales posibles"
    },
    {
      "t": "Feature engineering",
      "d": "Crear o transformar variables para mejorar el desempeño del modelo"
    },
    {
      "t": "One-hot encoding",
      "d": "Convertir categorías en columnas binarias, una por categoría"
    },
    {
      "t": "PCA",
      "d": "Reducir dimensiones proyectando sobre direcciones de máxima varianza"
    }
  ],
  "dl": [
    {
      "t": "Neurona artificial",
      "d": "Unidad que suma entradas ponderadas y aplica una activación"
    },
    {
      "t": "Capa oculta",
      "d": "Nivel intermedio de unidades entre la entrada y la salida"
    },
    {
      "t": "Función de activación",
      "d": "Transformación no lineal aplicada a la salida de cada neurona"
    },
    {
      "t": "ReLU",
      "d": "Devuelve cero para negativos y el mismo valor para positivos"
    },
    {
      "t": "Sigmoid",
      "d": "Convierte una salida en probabilidad independiente entre cero y uno"
    },
    {
      "t": "Softmax",
      "d": "Convierte puntajes en probabilidades de clases que suman uno"
    },
    {
      "t": "Backpropagation",
      "d": "Calcular gradientes de cada peso aplicando la regla de la cadena"
    },
    {
      "t": "Época",
      "d": "Una pasada completa por todo el conjunto de entrenamiento"
    },
    {
      "t": "Batch",
      "d": "Subconjunto de ejemplos procesados juntos antes de actualizar pesos"
    },
    {
      "t": "Iteración",
      "d": "Una sola actualización de pesos tras procesar un subconjunto"
    },
    {
      "t": "Learning rate",
      "d": "Tamaño del paso al actualizar los pesos"
    },
    {
      "t": "Dropout",
      "d": "Apagar neuronas al azar durante el entrenamiento para evitar sobreajuste"
    },
    {
      "t": "Batch normalization",
      "d": "Reescalar activaciones intermedias con media y desviación del grupo actual"
    },
    {
      "t": "Vanishing gradient",
      "d": "Señales de ajuste que se encogen hasta casi cero en redes profundas"
    },
    {
      "t": "Exploding gradient",
      "d": "Actualizaciones que crecen sin control y desestabilizan el entrenamiento"
    },
    {
      "t": "CNN",
      "d": "Red especializada en imágenes que detecta patrones espaciales locales"
    },
    {
      "t": "Convolución",
      "d": "Filtro que se desliza sobre la entrada calculando productos locales"
    },
    {
      "t": "Pooling",
      "d": "Reducir el tamaño espacial resumiendo regiones por máximo o promedio"
    },
    {
      "t": "RNN",
      "d": "Red que procesa secuencias manteniendo un estado oculto entre pasos"
    },
    {
      "t": "LSTM",
      "d": "Red secuencial con compuertas que controlan qué recordar y olvidar"
    },
    {
      "t": "Transformer",
      "d": "Arquitectura basada en atención, sin recurrencia, que procesa en paralelo"
    },
    {
      "t": "Atención",
      "d": "Mecanismo que pondera qué partes de la entrada son más relevantes"
    },
    {
      "t": "Embedding",
      "d": "Vector denso que representa un elemento capturando su significado"
    },
    {
      "t": "Transfer learning",
      "d": "Reutilizar un modelo preentrenado en otra tarea relacionada"
    },
    {
      "t": "Fine-tuning",
      "d": "Seguir entrenando pesos preentrenados con datos de la nueva tarea"
    },
    {
      "t": "Feature extraction",
      "d": "Congelar el modelo preentrenado y entrenar solo una cabeza nueva"
    },
    {
      "t": "Token",
      "d": "Unidad mínima de texto que procesa un modelo de lenguaje"
    },
    {
      "t": "LLM",
      "d": "Red gigante preentrenada en texto masivo que predice la siguiente palabra"
    },
    {
      "t": "Adam",
      "d": "Optimizador con tasas adaptativas por parámetro usando momentos del gradiente"
    },
    {
      "t": "Early stopping",
      "d": "Finalizar el entrenamiento cuando el error de validación deja de mejorar"
    }
  ],
  "git": [
    {
      "t": "Repositorio",
      "d": "Proyecto junto con todo su historial de cambios versionado"
    },
    {
      "t": "Commit",
      "d": "Instantánea guardada de los cambios con autor y mensaje"
    },
    {
      "t": "Staging area",
      "d": "Zona intermedia donde se preparan cambios para la próxima instantánea"
    },
    {
      "t": "git add",
      "d": "Mueve cambios del directorio de trabajo al área de preparación"
    },
    {
      "t": "Rama",
      "d": "Puntero móvil a una línea de desarrollo independiente"
    },
    {
      "t": "Merge",
      "d": "Integra dos historiales creando un commit que une ambas líneas"
    },
    {
      "t": "Rebase",
      "d": "Reaplica commits sobre otro punto de partida dejando historial lineal"
    },
    {
      "t": "Fast-forward",
      "d": "Integración que solo avanza el puntero sin crear commit nuevo"
    },
    {
      "t": "Conflicto",
      "d": "Cambios incompatibles en las mismas líneas que requieren resolución manual"
    },
    {
      "t": "Clone",
      "d": "Copia local completa de un repositorio remoto existente"
    },
    {
      "t": "Fork",
      "d": "Copia de un repositorio ajeno en tu propia cuenta de GitHub"
    },
    {
      "t": "Fetch",
      "d": "Descarga cambios del remoto sin integrarlos a tu rama"
    },
    {
      "t": "Pull",
      "d": "Descarga e integra cambios del remoto en la rama actual"
    },
    {
      "t": "Push",
      "d": "Envía tus commits locales al repositorio remoto"
    },
    {
      "t": "Remoto",
      "d": "Versión del repositorio alojada en un servidor como GitHub"
    },
    {
      "t": "Pull request",
      "d": "Solicitud para revisar e integrar cambios de una rama a otra"
    },
    {
      "t": ".gitignore",
      "d": "Archivo que indica qué rutas no debe rastrear el control de versiones"
    },
    {
      "t": "HEAD",
      "d": "Puntero a la rama o commit en que estás trabajando"
    },
    {
      "t": "git status",
      "d": "Muestra archivos modificados, preparados y sin seguimiento"
    },
    {
      "t": "git log",
      "d": "Muestra el historial de commits de la rama"
    },
    {
      "t": "git diff",
      "d": "Compara línea a línea los cambios aún no confirmados"
    },
    {
      "t": "git stash",
      "d": "Guarda temporalmente cambios sin confirmar para limpiar el directorio"
    },
    {
      "t": "git revert",
      "d": "Crea un commit nuevo que deshace otro sin reescribir historial"
    },
    {
      "t": "git reset",
      "d": "Mueve la rama a un commit anterior, pudiendo descartar cambios"
    },
    {
      "t": "Cherry-pick",
      "d": "Aplica un commit específico de otra rama sobre la actual"
    },
    {
      "t": "Tag",
      "d": "Marca fija con nombre sobre un commit, típica de versiones"
    },
    {
      "t": "git init",
      "d": "Crea un repositorio nuevo vacío en la carpeta actual"
    },
    {
      "t": "Working directory",
      "d": "Archivos del proyecto tal como los editas en disco"
    },
    {
      "t": "Squash",
      "d": "Combina varios commits en uno solo"
    },
    {
      "t": "git switch",
      "d": "Cambia de rama actualizando los archivos de trabajo"
    }
  ],
  "comunicacion": [
    {
      "t": "Data storytelling",
      "d": "Narrar hallazgos con estructura de inicio, conflicto y resolución"
    },
    {
      "t": "Resumen ejecutivo",
      "d": "Síntesis breve al inicio con conclusiones y decisiones clave"
    },
    {
      "t": "Pirámide de Minto",
      "d": "Estructura que empieza por la conclusión y luego sus argumentos"
    },
    {
      "t": "Marco SCR",
      "d": "Narrativa de estado actual, problema surgido y solución propuesta"
    },
    {
      "t": "Audiencia",
      "d": "Público destinatario cuyo nivel y necesidades guían el mensaje"
    },
    {
      "t": "Stakeholder",
      "d": "Persona interesada o afectada por el resultado del proyecto"
    },
    {
      "t": "Insight",
      "d": "Hallazgo no obvio que explica por qué ocurre algo"
    },
    {
      "t": "Recomendación accionable",
      "d": "Propuesta concreta de qué hacer, con responsable y plazo"
    },
    {
      "t": "Call to action",
      "d": "Petición explícita final de lo que la audiencia debe decidir"
    },
    {
      "t": "Mensaje clave",
      "d": "Idea única que la audiencia debe recordar al terminar"
    },
    {
      "t": "Slide titular",
      "d": "Diapositiva cuyo encabezado enuncia la conclusión, no el tema"
    },
    {
      "t": "Visual principal",
      "d": "Gráfico central que sostiene la idea más importante de la presentación"
    },
    {
      "t": "Anexo",
      "d": "Sección final con detalles técnicos de respaldo"
    },
    {
      "t": "Jerga",
      "d": "Vocabulario técnico que el público no especializado no entiende"
    },
    {
      "t": "Nivel de confianza",
      "d": "Grado de certeza declarado sobre una conclusión o estimación"
    },
    {
      "t": "Limitaciones",
      "d": "Supuestos y restricciones que acotan la validez de los resultados"
    },
    {
      "t": "Contexto",
      "d": "Antecedentes que explican por qué importa el problema"
    },
    {
      "t": "Elevator pitch",
      "d": "Explicación del proyecto en menos de un minuto"
    },
    {
      "t": "Gráfico explicativo",
      "d": "Visual pulido diseñado para transmitir una conclusión a otros"
    },
    {
      "t": "Gráfico exploratorio",
      "d": "Visual rápido para que el analista descubra patrones"
    }
  ],
  "negocio": [
    {
      "t": "KPI",
      "d": "Indicador cuantificable del avance hacia un objetivo estratégico"
    },
    {
      "t": "North Star metric",
      "d": "Métrica única que captura el valor central entregado al cliente"
    },
    {
      "t": "Métrica proxy",
      "d": "Medida indirecta que sustituye a un resultado difícil de observar"
    },
    {
      "t": "Guardrail",
      "d": "Indicador vigilado para que una mejora no dañe otra cosa"
    },
    {
      "t": "Métrica de vanidad",
      "d": "Cifra llamativa que no guía decisiones ni refleja valor"
    },
    {
      "t": "OKR",
      "d": "Marco de metas cualitativas acompañadas de resultados clave medibles"
    },
    {
      "t": "Churn",
      "d": "Porcentaje de clientes que abandonan en un periodo"
    },
    {
      "t": "Retención",
      "d": "Porcentaje de clientes que siguen activos tras un periodo"
    },
    {
      "t": "Activación",
      "d": "Momento en que un usuario nuevo experimenta el valor del producto"
    },
    {
      "t": "LTV",
      "d": "Ingreso total esperado de un cliente durante toda su relación"
    },
    {
      "t": "CAC",
      "d": "Costo promedio de conseguir un cliente nuevo"
    },
    {
      "t": "Payback",
      "d": "Tiempo necesario para recuperar el costo de adquirir un cliente"
    },
    {
      "t": "ARPU",
      "d": "Ingreso promedio por usuario en un periodo"
    },
    {
      "t": "MRR",
      "d": "Facturación por suscripciones que se repite cada mes"
    },
    {
      "t": "ARR",
      "d": "Facturación recurrente de suscripciones proyectada a doce meses"
    },
    {
      "t": "Ticket promedio",
      "d": "Importe medio de cada transacción"
    },
    {
      "t": "Margen bruto",
      "d": "Porcentaje de ingresos restante tras el costo directo de lo vendido"
    },
    {
      "t": "ROI",
      "d": "Ganancia neta obtenida respecto al monto invertido"
    },
    {
      "t": "Tasa de conversión",
      "d": "Proporción de usuarios que completan la acción objetivo"
    },
    {
      "t": "Funnel",
      "d": "Secuencia de etapas que recorre un usuario hasta comprar"
    },
    {
      "t": "Cohorte",
      "d": "Grupo de usuarios que comparten la misma fecha de inicio"
    },
    {
      "t": "Segmentación",
      "d": "Dividir clientes en grupos con características o comportamientos similares"
    },
    {
      "t": "DAU/MAU",
      "d": "Proporción de usuarios activos diarios sobre activos mensuales"
    },
    {
      "t": "NPS",
      "d": "Indicador de lealtad basado en la probabilidad de recomendar"
    },
    {
      "t": "Upselling",
      "d": "Ofrecer a un cliente una versión superior y más cara"
    },
    {
      "t": "Cross-selling",
      "d": "Ofrecer a un cliente productos complementarios a su compra"
    },
    {
      "t": "A/B test",
      "d": "Experimento que compara dos versiones con usuarios asignados al azar"
    },
    {
      "t": "Lift",
      "d": "Mejora relativa del grupo tratado frente al grupo control"
    },
    {
      "t": "Hipótesis de negocio",
      "d": "Suposición verificable sobre cómo un cambio afectará un resultado"
    },
    {
      "t": "Estacionalidad",
      "d": "Patrón que se repite en ciertas épocas del año"
    }
  ]
}
