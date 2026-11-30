// Temas (sub-ramas) de cada habilidad, escritos y revisados por 5 agentes.
// habilidad -> { resumen, ramas: [{ nombre, temas: [...] }] }
export const TEMAS = {
  "estadistica": {
    "resumen": "Herramientas para resumir datos y sacar conclusiones con cierta seguridad. Sirve para saber si un resultado es real o solo casualidad.",
    "ramas": [
      {
        "nombre": "Estadística descriptiva",
        "temas": [
          "Media, mediana y moda",
          "Varianza y desviación estándar",
          "Percentiles, cuartiles y rango",
          "Histogramas y diagramas de caja",
          "Detección de valores atípicos (IQR)"
        ]
      },
      {
        "nombre": "Probabilidad",
        "temas": [
          "Reglas básicas de probabilidad",
          "Probabilidad condicional",
          "Teorema de Bayes",
          "Distribución normal y binomial",
          "Teorema central del límite"
        ]
      },
      {
        "nombre": "Inferencia",
        "temas": [
          "Muestra vs. población",
          "Intervalos de confianza",
          "Hipótesis nula y valor p",
          "Prueba t y prueba chi-cuadrado",
          "Errores tipo I y tipo II"
        ]
      },
      {
        "nombre": "Relaciones entre variables",
        "temas": [
          "Correlación de Pearson y Spearman",
          "Correlación no es causalidad",
          "Regresión lineal simple",
          "Interpretar coeficientes y R²"
        ]
      },
      {
        "nombre": "Experimentos (A/B testing)",
        "temas": [
          "Diseño de un test A/B",
          "Tamaño de muestra y potencia",
          "Significancia práctica vs. estadística",
          "Sesgos comunes en experimentos"
        ]
      }
    ]
  },
  "algebra": {
    "resumen": "Matemática de vectores y matrices. Es el idioma interno de los modelos de Machine Learning: los datos se guardan y procesan como matrices.",
    "ramas": [
      {
        "nombre": "Vectores",
        "temas": [
          "Qué es un vector y sus operaciones",
          "Producto punto (dot product)",
          "Norma y distancia entre vectores",
          "Similitud coseno"
        ]
      },
      {
        "nombre": "Matrices",
        "temas": [
          "Suma y multiplicación de matrices",
          "Matriz identidad y transpuesta",
          "Matriz inversa y determinante",
          "Datos como matriz (filas y columnas)"
        ]
      },
      {
        "nombre": "Sistemas y espacios",
        "temas": [
          "Sistemas de ecuaciones lineales",
          "Independencia lineal",
          "Rango de una matriz",
          "Proyecciones"
        ]
      },
      {
        "nombre": "Descomposiciones",
        "temas": [
          "Valores y vectores propios",
          "Descomposición SVD",
          "PCA: reducir dimensiones",
          "Mínimos cuadrados en forma matricial"
        ]
      }
    ]
  },
  "pandas": {
    "resumen": "Librerías de Python para trabajar con tablas (Pandas) y números (NumPy). Con ellas se carga, limpia, transforma y resume la información.",
    "ramas": [
      {
        "nombre": "NumPy básico",
        "temas": [
          "Arrays y su forma (shape)",
          "Operaciones vectorizadas",
          "Indexado y máscaras booleanas",
          "Funciones de agregación (sum, mean)"
        ]
      },
      {
        "nombre": "Cargar y explorar",
        "temas": [
          "DataFrame y Series",
          "Leer CSV, Excel y SQL",
          "head, info y describe",
          "Seleccionar con loc e iloc",
          "Filtrar filas con condiciones"
        ]
      },
      {
        "nombre": "Limpieza de datos",
        "temas": [
          "Valores nulos: isna, fillna, dropna",
          "Eliminar duplicados",
          "Cambiar tipos de datos (astype)",
          "Limpiar texto con .str",
          "Fechas con to_datetime"
        ]
      },
      {
        "nombre": "Transformar y resumir",
        "temas": [
          "Crear columnas nuevas",
          "groupby y agg",
          "Tablas dinámicas (pivot_table)",
          "Unir tablas: merge y concat",
          "apply y funciones propias"
        ]
      },
      {
        "nombre": "Nivel intermedio",
        "temas": [
          "Series de tiempo con resample",
          "Ventanas móviles (rolling)",
          "melt: formato ancho a largo",
          "Rendimiento con datos grandes"
        ]
      }
    ]
  },
  "visualizacion": {
    "resumen": "Convertir datos en gráficos claros. Un buen gráfico permite ver patrones y explicar resultados en segundos.",
    "ramas": [
      {
        "nombre": "Elegir el gráfico",
        "temas": [
          "Barras para comparar categorías",
          "Líneas para tendencias en el tiempo",
          "Dispersión para relaciones",
          "Histograma para distribuciones",
          "Cuándo no usar gráfico de torta"
        ]
      },
      {
        "nombre": "Matplotlib y Seaborn",
        "temas": [
          "Figura, ejes y subplots",
          "Títulos, etiquetas y leyendas",
          "Gráficos estadísticos en Seaborn",
          "Mapas de calor de correlación",
          "Guardar gráficos en imagen"
        ]
      },
      {
        "nombre": "Diseño claro",
        "temas": [
          "Uso del color con propósito",
          "Quitar ruido visual",
          "Escalas y ejes honestos",
          "Resaltar el dato clave",
          "Accesibilidad (daltonismo)"
        ]
      },
      {
        "nombre": "Gráficos interactivos",
        "temas": [
          "Gráficos con Plotly",
          "Tooltips y filtros",
          "Mini-app con Streamlit"
        ]
      }
    ]
  },
  "excel": {
    "resumen": "La hoja de cálculo más usada en las empresas. Sirve para ordenar datos, hacer cálculos rápidos y armar reportes sin programar.",
    "ramas": [
      {
        "nombre": "Bases y orden",
        "temas": [
          "Referencias relativas y absolutas ($)",
          "Formato de tabla (Ctrl+T)",
          "Ordenar y filtrar datos",
          "Validación de datos y listas",
          "Formato condicional"
        ]
      },
      {
        "nombre": "Fórmulas clave",
        "temas": [
          "SI, Y, O y SI.ERROR",
          "SUMAR.SI.CONJUNTO y CONTAR.SI",
          "BUSCARX y BUSCARV",
          "INDICE y COINCIDIR",
          "Funciones de texto y fecha"
        ]
      },
      {
        "nombre": "Tablas dinámicas",
        "temas": [
          "Crear una tabla dinámica",
          "Campos: filas, columnas y valores",
          "Segmentadores (slicers)",
          "Gráficos dinámicos"
        ]
      },
      {
        "nombre": "Excel moderno",
        "temas": [
          "Fórmulas de matriz dinámica",
          "FILTRAR, ORDENAR y UNICOS",
          "Power Query para limpiar datos",
          "Funciones LET y LAMBDA"
        ]
      }
    ]
  },
  "powerbi": {
    "resumen": "Programas para crear dashboards interactivos conectados a los datos. Permiten que el negocio vea sus indicadores actualizados sin pedir reportes a mano.",
    "ramas": [
      {
        "nombre": "Conectar y preparar",
        "temas": [
          "Conectar a Excel, CSV y SQL",
          "Power Query: limpiar columnas",
          "Combinar y anexar consultas",
          "Tipos de datos y errores"
        ]
      },
      {
        "nombre": "Modelo de datos",
        "temas": [
          "Tablas de hechos y dimensiones",
          "Relaciones y cardinalidad",
          "Tabla calendario",
          "Esquema en estrella"
        ]
      },
      {
        "nombre": "DAX básico",
        "temas": [
          "Columnas calculadas vs. medidas",
          "SUM, COUNT y DIVIDE",
          "CALCULATE y filtros",
          "Inteligencia de tiempo (YTD)"
        ]
      },
      {
        "nombre": "Dashboards",
        "temas": [
          "Elegir visuales y KPIs",
          "Filtros, segmentadores y drill-down",
          "Diseño y orden de la página",
          "Tableau: dimensiones y medidas"
        ]
      },
      {
        "nombre": "Publicar y compartir",
        "temas": [
          "Publicar en Power BI Service",
          "Actualización programada",
          "Seguridad por filas (RLS)"
        ]
      }
    ]
  },
  "comunicacion": {
    "resumen": "Explicar lo que encontraste en los datos a personas que no son técnicas. Un análisis no sirve si nadie lo entiende ni actúa con él.",
    "ramas": [
      {
        "nombre": "Conocer a tu audiencia",
        "temas": [
          "Público técnico vs. no técnico",
          "Qué decisión necesita tomar",
          "Evitar jerga innecesaria"
        ]
      },
      {
        "nombre": "Contar historias con datos",
        "temas": [
          "Estructura: contexto, hallazgo, acción",
          "Empezar por la conclusión",
          "Un mensaje por gráfico",
          "Usar ejemplos y comparaciones"
        ]
      },
      {
        "nombre": "Presentaciones y reportes",
        "temas": [
          "Diapositivas claras y simples",
          "Resumen ejecutivo en una página",
          "Documentar un análisis (README)",
          "Notebook ordenado y legible"
        ]
      },
      {
        "nombre": "Honestidad y límites",
        "temas": [
          "Explicar la incertidumbre",
          "Mencionar limitaciones de los datos",
          "Responder preguntas difíciles"
        ]
      }
    ]
  },
  "negocio": {
    "resumen": "Entender cómo gana dinero la empresa y qué problemas tiene. Así los análisis responden preguntas útiles y no solo curiosidades.",
    "ramas": [
      {
        "nombre": "Cómo funciona una empresa",
        "temas": [
          "Ingresos, costos y margen",
          "Áreas: ventas, marketing, operaciones",
          "Clientes y propuesta de valor"
        ]
      },
      {
        "nombre": "Métricas y KPIs",
        "temas": [
          "Qué es un KPI y cómo elegirlo",
          "Conversión, retención y churn",
          "Ticket promedio y LTV",
          "Métricas de vanidad vs. útiles"
        ]
      },
      {
        "nombre": "Plantear el problema",
        "temas": [
          "Pasar de pregunta vaga a medible",
          "Hacer buenas preguntas al cliente",
          "Hipótesis antes de analizar",
          "Priorizar por impacto"
        ]
      },
      {
        "nombre": "Análisis comunes",
        "temas": [
          "Análisis de embudo (funnel)",
          "Análisis de cohortes",
          "Segmentación de clientes",
          "Análisis de causa raíz"
        ]
      }
    ]
  },
  "sql": {
    "resumen": "SQL es el lenguaje para pedirle datos a una base de datos: buscar, filtrar, unir y resumir tablas. Es la habilidad más pedida en cualquier puesto de datos.",
    "ramas": [
      {
        "nombre": "Consultas básicas",
        "temas": [
          "SELECT, FROM y WHERE",
          "ORDER BY y LIMIT",
          "Operadores: IN, BETWEEN, LIKE",
          "Manejo de NULL (IS NULL, COALESCE)",
          "DISTINCT y alias (AS)"
        ]
      },
      {
        "nombre": "Agregar y agrupar",
        "temas": [
          "COUNT, SUM, AVG, MIN, MAX",
          "GROUP BY",
          "HAVING vs WHERE",
          "CASE WHEN para crear columnas"
        ]
      },
      {
        "nombre": "Unir tablas",
        "temas": [
          "INNER JOIN",
          "LEFT y RIGHT JOIN",
          "FULL OUTER y CROSS JOIN",
          "Self join",
          "UNION vs UNION ALL"
        ]
      },
      {
        "nombre": "SQL intermedio",
        "temas": [
          "Subconsultas",
          "CTE (WITH)",
          "Ventanas: ROW_NUMBER y RANK",
          "LAG, LEAD y sumas acumuladas",
          "Funciones de fecha y texto"
        ]
      },
      {
        "nombre": "Escribir y optimizar",
        "temas": [
          "INSERT, UPDATE y DELETE",
          "CREATE TABLE y tipos de datos",
          "Claves primarias y foráneas",
          "Índices: qué son y cuándo usarlos",
          "Plan de ejecución (EXPLAIN)",
          "Transacciones (COMMIT, ROLLBACK)"
        ]
      }
    ]
  },
  "modelado": {
    "resumen": "Es diseñar cómo se organizan los datos en tablas y cómo se relacionan entre sí, para que sean fáciles de consultar y no se repitan ni se contradigan.",
    "ramas": [
      {
        "nombre": "Conceptos base",
        "temas": [
          "Entidades, atributos y relaciones",
          "Diagrama entidad-relación (ER)",
          "Relaciones 1:1, 1:N y N:M",
          "Claves primarias, foráneas y naturales"
        ]
      },
      {
        "nombre": "Normalización",
        "temas": [
          "Primera forma normal (1FN)",
          "Segunda y tercera forma normal",
          "Cuándo desnormalizar",
          "Evitar datos duplicados"
        ]
      },
      {
        "nombre": "Modelado analítico",
        "temas": [
          "OLTP vs OLAP",
          "Tablas de hechos y dimensiones",
          "Esquema estrella",
          "Esquema copo de nieve",
          "Granularidad de una tabla de hechos"
        ]
      },
      {
        "nombre": "Técnicas avanzadas",
        "temas": [
          "Dimensiones cambiantes (SCD tipo 1 y 2)",
          "Claves subrogadas",
          "Capas bronze, silver y gold",
          "One Big Table (tablas anchas)",
          "Data Vault (idea general)"
        ]
      }
    ]
  },
  "etl": {
    "resumen": "ETL/ELT es el proceso de sacar datos de varias fuentes, limpiarlos y transformarlos, y guardarlos en un lugar listo para analizarlos. Es el trabajo diario de un ingeniero de datos.",
    "ramas": [
      {
        "nombre": "Conceptos",
        "temas": [
          "Qué es un pipeline de datos",
          "ETL vs ELT: diferencias",
          "Procesamiento batch vs streaming",
          "Carga completa vs incremental"
        ]
      },
      {
        "nombre": "Extraer datos",
        "temas": [
          "Leer CSV, JSON y Parquet",
          "Consumir APIs REST con Python",
          "Extraer de bases de datos SQL",
          "Paginación y límites de una API"
        ]
      },
      {
        "nombre": "Transformar y cargar",
        "temas": [
          "Limpieza: nulos, duplicados, tipos",
          "Transformar con Pandas o SQL",
          "Upsert / MERGE",
          "Pipelines idempotentes",
          "Particionar datos por fecha"
        ]
      },
      {
        "nombre": "dbt",
        "temas": [
          "Modelos dbt (archivos .sql)",
          "ref() y dependencias entre modelos",
          "Materializaciones: view, table, incremental",
          "Tests en dbt (unique, not_null)",
          "Documentación y linaje en dbt"
        ]
      },
      {
        "nombre": "Calidad y monitoreo",
        "temas": [
          "Validar esquemas y datos",
          "Great Expectations (idea general)",
          "Logs y alertas de fallos",
          "Change Data Capture (CDC)"
        ]
      }
    ]
  },
  "airflow": {
    "resumen": "Airflow es una herramienta que ejecuta pipelines en el orden y a la hora correctos, y avisa si algo falla. Es como un calendario inteligente para tareas de datos.",
    "ramas": [
      {
        "nombre": "Conceptos básicos",
        "temas": [
          "Qué es la orquestación",
          "DAG: grafo de tareas",
          "Tareas y dependencias (>>)",
          "Interfaz web de Airflow",
          "Instalar Airflow con Docker"
        ]
      },
      {
        "nombre": "Escribir DAGs",
        "temas": [
          "PythonOperator y BashOperator",
          "TaskFlow API (@task, @dag)",
          "Programar con schedule y cron",
          "Pasar datos entre tareas (XCom)"
        ]
      },
      {
        "nombre": "Ejecución confiable",
        "temas": [
          "Reintentos y timeouts",
          "Backfill y catchup",
          "Sensores (esperar un archivo)",
          "Connections y Variables",
          "Alertas cuando una tarea falla"
        ]
      },
      {
        "nombre": "Nivel avanzado",
        "temas": [
          "Tareas dinámicas (mapping)",
          "Datasets: disparar por datos",
          "Ejecutores: Local, Celery, Kubernetes",
          "Alternativas: Dagster y Prefect"
        ]
      }
    ]
  },
  "spark": {
    "resumen": "Spark sirve para procesar cantidades enormes de datos repartiendo el trabajo entre muchas computadoras a la vez. Se usa cuando Pandas ya no alcanza.",
    "ramas": [
      {
        "nombre": "Fundamentos",
        "temas": [
          "Por qué procesamiento distribuido",
          "Driver, executors y clúster",
          "Evaluación perezosa (lazy)",
          "Transformaciones vs acciones",
          "PySpark en local o en Databricks"
        ]
      },
      {
        "nombre": "DataFrames y SQL",
        "temas": [
          "Leer y escribir Parquet y CSV",
          "select, filter y withColumn",
          "groupBy y agregaciones",
          "Joins en Spark",
          "Spark SQL y vistas temporales"
        ]
      },
      {
        "nombre": "Rendimiento",
        "temas": [
          "Particiones: repartition y coalesce",
          "Shuffle: qué es y por qué es caro",
          "Broadcast join",
          "cache() y persist()",
          "Leer la Spark UI"
        ]
      },
      {
        "nombre": "Avanzado",
        "temas": [
          "UDFs y por qué evitarlas",
          "Delta Lake: tablas ACID",
          "Structured Streaming (idea general)",
          "Data skew (datos desbalanceados)"
        ]
      }
    ]
  },
  "almacen": {
    "resumen": "Un data warehouse es una base de datos en la nube pensada para analizar muchos datos rápido (como BigQuery o Snowflake). Un lakehouse combina archivos baratos con las ventajas de un warehouse.",
    "ramas": [
      {
        "nombre": "Conceptos",
        "temas": [
          "Base de datos vs warehouse vs data lake",
          "Qué es un lakehouse",
          "Almacenamiento columnar",
          "Separar cómputo y almacenamiento"
        ]
      },
      {
        "nombre": "Herramientas",
        "temas": [
          "Google BigQuery",
          "Snowflake",
          "Amazon Redshift (idea general)",
          "Databricks y Delta Lake",
          "DuckDB para practicar en local"
        ]
      },
      {
        "nombre": "Formatos y organización",
        "temas": [
          "Parquet vs CSV",
          "Particionado de tablas",
          "Clustering: ordenar los datos",
          "Apache Iceberg (idea general)"
        ]
      },
      {
        "nombre": "Costos y buenas prácticas",
        "temas": [
          "Cómo se cobra una consulta",
          "Evitar SELECT * en tablas grandes",
          "Vistas materializadas",
          "Permisos y roles de acceso"
        ]
      }
    ]
  },
  "ml": {
    "resumen": "Machine Learning es enseñar a la computadora a encontrar patrones en datos para predecir algo, por ejemplo si un cliente se irá o cuánto costará una casa. En vez de escribir reglas, el modelo las aprende de ejemplos.",
    "ramas": [
      {
        "nombre": "Ideas clave",
        "temas": [
          "Supervisado vs no supervisado",
          "Regresión vs clasificación",
          "Train, validación y test",
          "Overfitting y underfitting",
          "Sesgo y varianza"
        ]
      },
      {
        "nombre": "Modelos clásicos",
        "temas": [
          "Regresión lineal",
          "Regresión logística",
          "K vecinos más cercanos (KNN)",
          "Árboles de decisión",
          "Random Forest",
          "Gradient Boosting (XGBoost, LightGBM)"
        ]
      },
      {
        "nombre": "Preparar datos",
        "temas": [
          "Imputar valores faltantes",
          "One-hot encoding",
          "Escalado (StandardScaler)",
          "Feature engineering básico",
          "Pipelines en scikit-learn",
          "Fuga de datos (data leakage)"
        ]
      },
      {
        "nombre": "Evaluar modelos",
        "temas": [
          "MAE, RMSE y R²",
          "Accuracy, precision, recall y F1",
          "Matriz de confusión",
          "Curva ROC y AUC",
          "Validación cruzada (k-fold)",
          "Búsqueda de hiperparámetros"
        ]
      },
      {
        "nombre": "No supervisado y más",
        "temas": [
          "K-means (clustering)",
          "PCA (reducir dimensiones)",
          "Datos desbalanceados",
          "Explicar modelos con SHAP"
        ]
      }
    ]
  },
  "dl": {
    "resumen": "Deep Learning usa redes neuronales con muchas capas para aprender de datos complejos como imágenes, audio o texto. Es la base de la IA moderna.",
    "ramas": [
      {
        "nombre": "Redes neuronales",
        "temas": [
          "Neurona, pesos y sesgo",
          "Funciones de activación (ReLU)",
          "Función de pérdida",
          "Descenso de gradiente",
          "Backpropagation (idea general)"
        ]
      },
      {
        "nombre": "Entrenar en la práctica",
        "temas": [
          "PyTorch: tensores y autograd",
          "Bucle de entrenamiento",
          "Optimizadores: SGD y Adam",
          "Batch size, épocas y learning rate",
          "Dropout y early stopping",
          "Entrenar en GPU"
        ]
      },
      {
        "nombre": "Visión por computadora",
        "temas": [
          "Redes convolucionales (CNN)",
          "Clasificación de imágenes",
          "Data augmentation",
          "Transfer learning (ResNet)"
        ]
      },
      {
        "nombre": "Texto y secuencias",
        "temas": [
          "Tokenización",
          "Embeddings",
          "RNN y LSTM (idea general)",
          "Mecanismo de atención",
          "Arquitectura Transformer"
        ]
      },
      {
        "nombre": "Avanzado",
        "temas": [
          "Fine-tuning de modelos preentrenados",
          "Hugging Face Transformers",
          "Mixed precision y cuantización",
          "Exportar modelos a ONNX"
        ]
      }
    ]
  },
  "mlops": {
    "resumen": "MLOps es llevar un modelo desde el notebook a producción y mantenerlo funcionando: versionarlo, desplegarlo como servicio y vigilar que siga prediciendo bien.",
    "ramas": [
      {
        "nombre": "Del notebook al código",
        "temas": [
          "Pasar de notebook a scripts",
          "Estructura de un proyecto de ML",
          "Entornos (venv, uv, requirements)",
          "Guardar modelos (joblib, pickle)"
        ]
      },
      {
        "nombre": "Experimentos y versiones",
        "temas": [
          "Registrar experimentos con MLflow",
          "Model Registry",
          "Versionar datos con DVC",
          "Reproducibilidad (semillas)"
        ]
      },
      {
        "nombre": "Desplegar modelos",
        "temas": [
          "Servir un modelo con FastAPI",
          "Empaquetar el modelo en Docker",
          "Predicción batch vs tiempo real",
          "Nube: Cloud Run o SageMaker"
        ]
      },
      {
        "nombre": "Automatizar",
        "temas": [
          "CI/CD para ML (GitHub Actions)",
          "Tests de datos y de modelo",
          "Pipelines de entrenamiento",
          "Feature store (idea general)"
        ]
      },
      {
        "nombre": "Monitoreo",
        "temas": [
          "Data drift y concept drift",
          "Métricas de latencia y errores",
          "Cuándo reentrenar un modelo",
          "A/B testing de modelos"
        ]
      }
    ]
  },
  "llm": {
    "resumen": "Los LLMs son modelos de lenguaje como GPT o Claude. RAG es una técnica para que respondan usando tus propios documentos, buscando la información relevante antes de contestar.",
    "ramas": [
      {
        "nombre": "Cómo funcionan",
        "temas": [
          "Tokens y ventana de contexto",
          "Qué es un modelo preentrenado",
          "Temperatura y otros parámetros",
          "Alucinaciones y límites"
        ]
      },
      {
        "nombre": "Usar LLMs",
        "temas": [
          "Llamar a un LLM por API",
          "Prompt engineering básico",
          "Few-shot (dar ejemplos)",
          "Salida estructurada (JSON)",
          "Modelos locales con Ollama"
        ]
      },
      {
        "nombre": "RAG",
        "temas": [
          "Embeddings de texto",
          "Dividir documentos (chunking)",
          "Bases vectoriales (Chroma, pgvector)",
          "Búsqueda semántica e híbrida",
          "Re-ranking de resultados",
          "Armar el prompt con contexto"
        ]
      },
      {
        "nombre": "Agentes y herramientas",
        "temas": [
          "Function calling / tool use",
          "Qué es un agente",
          "MCP (Model Context Protocol)",
          "Frameworks: LangChain, LlamaIndex"
        ]
      },
      {
        "nombre": "Evaluar y mejorar",
        "temas": [
          "Evaluar respuestas (LLM como juez)",
          "Métricas de RAG (fidelidad)",
          "Fine-tuning con LoRA (idea general)",
          "Costos, latencia y caché",
          "Seguridad: prompt injection"
        ]
      }
    ]
  },
  "python": {
    "resumen": "Python es un lenguaje de programación fácil de leer. Se usa para backend, datos, automatizar tareas e IA.",
    "ramas": [
      {
        "nombre": "Bases del lenguaje",
        "temas": [
          "Variables y tipos: int, float, str, bool",
          "Condicionales if / elif / else",
          "Bucles for y while",
          "Funciones: parámetros y return",
          "Leer errores y tracebacks"
        ]
      },
      {
        "nombre": "Estructuras de datos",
        "temas": [
          "Listas y sus métodos",
          "Diccionarios: clave y valor",
          "Tuplas y conjuntos (set)",
          "List comprehensions",
          "Recorrer y ordenar colecciones"
        ]
      },
      {
        "nombre": "Organizar el código",
        "temas": [
          "Módulos e import",
          "Clases, objetos y métodos",
          "Excepciones: try / except",
          "Leer y escribir archivos (with open)",
          "Leer y escribir JSON"
        ]
      },
      {
        "nombre": "Entorno de trabajo",
        "temas": [
          "Entornos virtuales (venv)",
          "Instalar paquetes con pip",
          "requirements.txt o pyproject",
          "Estilo PEP 8 y formateo (ruff/black)"
        ]
      },
      {
        "nombre": "Python intermedio",
        "temas": [
          "Type hints (anotaciones de tipo)",
          "Decoradores básicos",
          "Generadores y yield",
          "async / await básico",
          "Dataclasses"
        ]
      }
    ]
  },
  "apis": {
    "resumen": "Una API REST es la forma en que dos programas se hablan por internet usando HTTP. El frontend la usa para pedir datos y el backend la crea para darlos.",
    "ramas": [
      {
        "nombre": "Cómo funciona HTTP",
        "temas": [
          "Petición y respuesta (request/response)",
          "Métodos: GET, POST, PUT, PATCH, DELETE",
          "Códigos de estado: 200, 201, 400, 404, 500",
          "Cabeceras (headers) y cuerpo (body)",
          "Formato JSON"
        ]
      },
      {
        "nombre": "Diseñar una API REST",
        "temas": [
          "Recursos y rutas (/usuarios/{id})",
          "Parámetros de ruta y de query",
          "Paginación y filtros",
          "Mensajes de error claros",
          "Versionado (/v1/)"
        ]
      },
      {
        "nombre": "Consumir APIs",
        "temas": [
          "Probar endpoints con Postman o curl",
          "fetch en JavaScript",
          "requests / httpx en Python",
          "Manejar errores y tiempos de espera",
          "CORS: qué es y por qué falla"
        ]
      },
      {
        "nombre": "Seguridad y autenticación",
        "temas": [
          "API keys",
          "Tokens JWT",
          "OAuth 2.0: idea general",
          "HTTPS y por qué es obligatorio",
          "Límite de peticiones (rate limiting)"
        ]
      },
      {
        "nombre": "Documentar",
        "temas": [
          "OpenAPI / Swagger",
          "Ejemplos de petición y respuesta",
          "Contrato entre frontend y backend"
        ]
      }
    ]
  },
  "backend": {
    "resumen": "FastAPI es un framework de Python para construir APIs rápidas. Con él programas la lógica del servidor, conectas la base de datos y proteges los datos.",
    "ramas": [
      {
        "nombre": "Primeros pasos",
        "temas": [
          "Instalar FastAPI y Uvicorn",
          "Crear rutas con @app.get y @app.post",
          "Parámetros de ruta y de query",
          "Documentación automática en /docs"
        ]
      },
      {
        "nombre": "Validar datos",
        "temas": [
          "Modelos con Pydantic",
          "Validar el cuerpo de la petición",
          "Modelos de respuesta (response_model)",
          "Errores con HTTPException"
        ]
      },
      {
        "nombre": "Base de datos",
        "temas": [
          "Conectar a PostgreSQL",
          "ORM con SQLAlchemy o SQLModel",
          "CRUD: crear, leer, editar, borrar",
          "Migraciones con Alembic",
          "Inyección de dependencias (Depends)"
        ]
      },
      {
        "nombre": "Usuarios y seguridad",
        "temas": [
          "Guardar contraseñas con hash (bcrypt)",
          "Login con tokens JWT",
          "Proteger rutas según el usuario",
          "Variables de entorno y secretos (.env)",
          "Configurar CORS"
        ]
      },
      {
        "nombre": "Llevarlo a producción",
        "temas": [
          "Organizar el proyecto con routers",
          "Logs y manejo de errores",
          "Tareas en segundo plano",
          "Empaquetar la app en Docker",
          "Desplegar en un servicio cloud"
        ]
      }
    ]
  },
  "testing": {
    "resumen": "Las pruebas automatizadas son código que revisa que tu código funciona. Evitan que un cambio nuevo rompa algo que ya andaba.",
    "ramas": [
      {
        "nombre": "Ideas base",
        "temas": [
          "Por qué automatizar pruebas",
          "Pirámide: unitarias, integración, E2E",
          "Estructura Arrange-Act-Assert",
          "Qué probar y qué no"
        ]
      },
      {
        "nombre": "Pruebas en Python",
        "temas": [
          "pytest: escribir y correr tests",
          "assert y mensajes de fallo",
          "Fixtures para preparar datos",
          "Tests parametrizados",
          "Probar una API con TestClient"
        ]
      },
      {
        "nombre": "Pruebas en JavaScript",
        "temas": [
          "Vitest o Jest: primeros tests",
          "Testing Library para componentes",
          "Simular clics y escritura",
          "Pruebas E2E con Playwright"
        ]
      },
      {
        "nombre": "Aislar dependencias",
        "temas": [
          "Mocks y stubs",
          "Simular una API externa",
          "Base de datos de prueba",
          "Tests independientes entre sí"
        ]
      },
      {
        "nombre": "Pruebas en el equipo",
        "temas": [
          "Cobertura de código (coverage)",
          "Correr tests en CI en cada push",
          "TDD: escribir el test primero",
          "Arreglar tests inestables (flaky)"
        ]
      }
    ]
  },
  "htmlcss": {
    "resumen": "HTML define el contenido de una página (textos, imágenes, botones) y CSS define cómo se ve (colores, tamaños, posición). Son la base de toda web.",
    "ramas": [
      {
        "nombre": "HTML",
        "temas": [
          "Estructura: head, body, etiquetas",
          "Etiquetas semánticas: header, main, nav",
          "Enlaces, imágenes y listas",
          "Formularios: input, label, button",
          "Tablas básicas"
        ]
      },
      {
        "nombre": "CSS básico",
        "temas": [
          "Selectores: clase, id, etiqueta",
          "Modelo de caja: margin, padding, border",
          "Colores, fuentes y unidades (px, rem, %)",
          "Especificidad y cascada"
        ]
      },
      {
        "nombre": "Maquetación",
        "temas": [
          "Flexbox",
          "CSS Grid",
          "Posicionamiento: relative, absolute",
          "Display: block, inline, none"
        ]
      },
      {
        "nombre": "Diseño responsive",
        "temas": [
          "Media queries",
          "Mobile first",
          "Imágenes adaptables",
          "Etiqueta meta viewport"
        ]
      },
      {
        "nombre": "CSS moderno",
        "temas": [
          "Variables CSS (custom properties)",
          "Transiciones y animaciones",
          "Modo oscuro con prefers-color-scheme",
          "Tailwind CSS: idea y uso básico"
        ]
      }
    ]
  },
  "javascript": {
    "resumen": "JavaScript es el lenguaje que da vida a las páginas web: responde a clics, cambia el contenido y pide datos al servidor sin recargar.",
    "ramas": [
      {
        "nombre": "Bases del lenguaje",
        "temas": [
          "let, const y tipos de datos",
          "Condicionales y bucles",
          "Funciones y funciones flecha",
          "Arrays y objetos",
          "Comparar con === y truthy/falsy"
        ]
      },
      {
        "nombre": "JavaScript moderno",
        "temas": [
          "map, filter y reduce",
          "Desestructuración y spread (...)",
          "Template strings",
          "Módulos: import y export",
          "Optional chaining (?.) y ??"
        ]
      },
      {
        "nombre": "Manipular la página (DOM)",
        "temas": [
          "Seleccionar elementos (querySelector)",
          "Cambiar texto, clases y estilos",
          "Eventos: click, input, submit",
          "Crear y borrar elementos"
        ]
      },
      {
        "nombre": "Código asíncrono",
        "temas": [
          "Callbacks y el event loop",
          "Promesas (then / catch)",
          "async / await",
          "Pedir datos con fetch",
          "Manejar errores con try / catch"
        ]
      },
      {
        "nombre": "Herramientas",
        "temas": [
          "npm y package.json",
          "Vite para crear proyectos",
          "Depurar con DevTools del navegador",
          "localStorage",
          "ESLint y Prettier"
        ]
      }
    ]
  },
  "react": {
    "resumen": "React es una librería de JavaScript para construir interfaces con piezas reutilizables llamadas componentes. Es la más pedida en empleos frontend.",
    "ramas": [
      {
        "nombre": "Componentes y JSX",
        "temas": [
          "Qué es JSX",
          "Crear componentes de función",
          "Props: pasar datos a un componente",
          "Listas con map y la prop key",
          "Renderizado condicional"
        ]
      },
      {
        "nombre": "Estado y eventos",
        "temas": [
          "Hook useState",
          "Manejar eventos (onClick, onChange)",
          "Formularios controlados",
          "Subir el estado al componente padre"
        ]
      },
      {
        "nombre": "Efectos y datos",
        "temas": [
          "Hook useEffect y sus dependencias",
          "Pedir datos a una API",
          "Estados de carga y de error",
          "TanStack Query (React Query)"
        ]
      },
      {
        "nombre": "Apps de varias páginas",
        "temas": [
          "React Router: rutas y enlaces",
          "Rutas con parámetros",
          "Estado global con Context",
          "Zustand o Redux Toolkit: idea"
        ]
      },
      {
        "nombre": "React avanzado",
        "temas": [
          "Hooks personalizados",
          "useMemo, useCallback y rendimiento",
          "useRef",
          "Next.js: idea general",
          "Construir y desplegar (build)"
        ]
      }
    ]
  },
  "git": {
    "resumen": "Git guarda el historial de cambios de tu código y GitHub lo aloja en internet. Sirve para no perder trabajo y para colaborar en equipo.",
    "ramas": [
      {
        "nombre": "Lo básico",
        "temas": [
          "git init y git clone",
          "git add y git commit",
          "git status, log y diff",
          "Escribir buenos mensajes de commit",
          "Archivo .gitignore"
        ]
      },
      {
        "nombre": "Ramas",
        "temas": [
          "Crear y cambiar de rama",
          "Unir ramas con merge",
          "Resolver conflictos",
          "Rebase: idea y cuándo usarlo"
        ]
      },
      {
        "nombre": "Trabajo remoto",
        "temas": [
          "git push y git pull",
          "Remotos: origin y upstream",
          "Fork de un repositorio",
          "Claves SSH para GitHub"
        ]
      },
      {
        "nombre": "Colaborar en GitHub",
        "temas": [
          "Pull requests",
          "Revisar código de otros",
          "Issues para tareas y errores",
          "Flujo GitHub Flow",
          "README de un proyecto"
        ]
      },
      {
        "nombre": "Deshacer y rescatar",
        "temas": [
          "git restore y git reset",
          "git revert",
          "git stash",
          "Etiquetas (tags) y versiones"
        ]
      }
    ]
  },
  "typescript": {
    "resumen": "TypeScript es JavaScript con tipos: le dices qué forma tienen tus datos y el editor te avisa de errores antes de ejecutar. Hoy se pide en casi todo proyecto frontend.",
    "ramas": [
      {
        "nombre": "Tipos básicos",
        "temas": [
          "string, number, boolean",
          "Arrays y tuplas",
          "Tipar parámetros y retorno",
          "Inferencia de tipos",
          "any vs unknown"
        ]
      },
      {
        "nombre": "Describir datos",
        "temas": [
          "type e interface",
          "Propiedades opcionales y readonly",
          "Uniones (A | B) y literales",
          "Tipar la respuesta de una API"
        ]
      },
      {
        "nombre": "Tipos más potentes",
        "temas": [
          "Genéricos (<T>)",
          "Estrechar tipos (narrowing)",
          "Utility types: Partial, Pick, Omit",
          "Enums y as const"
        ]
      },
      {
        "nombre": "TypeScript en React",
        "temas": [
          "Tipar props de componentes",
          "Tipar useState y eventos",
          "Configurar tsconfig.json",
          "Proyecto Vite con React + TS"
        ]
      }
    ]
  },
  "accesibilidad": {
    "resumen": "La accesibilidad web hace que cualquier persona pueda usar una página, incluidas personas ciegas, con baja visión o que solo usan teclado.",
    "ramas": [
      {
        "nombre": "Ideas base",
        "temas": [
          "Qué es la accesibilidad (a11y)",
          "Pautas WCAG y niveles A, AA, AAA",
          "Tipos de discapacidad y uso web",
          "Por qué la exige la ley"
        ]
      },
      {
        "nombre": "HTML accesible",
        "temas": [
          "Usar etiquetas semánticas",
          "Texto alternativo (alt) en imágenes",
          "Formularios con label",
          "Orden correcto de títulos h1-h6"
        ]
      },
      {
        "nombre": "Teclado y lectores",
        "temas": [
          "Navegar solo con teclado (Tab)",
          "Foco visible",
          "Atributos ARIA básicos",
          "Probar con un lector de pantalla"
        ]
      },
      {
        "nombre": "Diseño visual",
        "temas": [
          "Contraste de color suficiente",
          "No depender solo del color",
          "Textos que se pueden agrandar",
          "Reducir animaciones (reduced-motion)"
        ]
      },
      {
        "nombre": "Revisar y medir",
        "temas": [
          "Auditoría con Lighthouse",
          "Extensión axe DevTools",
          "Checklist antes de publicar"
        ]
      }
    ]
  },
  "linux": {
    "resumen": "Linux es el sistema operativo de casi todos los servidores. Saber usar la terminal te permite administrar máquinas, revisar errores y automatizar tareas.",
    "ramas": [
      {
        "nombre": "Terminal básica",
        "temas": [
          "Moverse por carpetas: cd, ls, pwd",
          "Crear, copiar y borrar: mkdir, cp, mv, rm",
          "Ver archivos: cat, less, head, tail",
          "Buscar: find y grep",
          "Editar archivos con nano o vim"
        ]
      },
      {
        "nombre": "Usuarios y permisos",
        "temas": [
          "Usuarios, grupos y root",
          "Permisos rwx y chmod / chown",
          "sudo y cuándo usarlo",
          "Claves SSH y conexión remota"
        ]
      },
      {
        "nombre": "Procesos y servicios",
        "temas": [
          "Ver procesos: ps, top, htop",
          "Matar procesos: kill y señales",
          "Servicios con systemctl",
          "Logs con journalctl y /var/log",
          "Instalar paquetes: apt / dnf"
        ]
      },
      {
        "nombre": "Scripts en Bash",
        "temas": [
          "Variables, if y bucles for",
          "Pipes y redirección (|, >, >>)",
          "Variables de entorno y PATH",
          "Tareas programadas con cron",
          "Scripts con argumentos y exit codes"
        ]
      }
    ]
  },
  "docker": {
    "resumen": "Docker empaqueta una aplicación con todo lo que necesita en un contenedor, para que funcione igual en tu PC y en el servidor.",
    "ramas": [
      {
        "nombre": "Conceptos clave",
        "temas": [
          "Contenedor vs máquina virtual",
          "Imágenes y contenedores",
          "Docker Hub y registros de imágenes",
          "Comandos: run, ps, stop, logs, exec"
        ]
      },
      {
        "nombre": "Crear imágenes",
        "temas": [
          "Escribir un Dockerfile",
          "FROM, COPY, RUN, CMD y EXPOSE",
          "Capas y caché de construcción",
          "Builds multi-etapa (multi-stage)",
          "Imágenes ligeras (slim, alpine)"
        ]
      },
      {
        "nombre": "Datos y redes",
        "temas": [
          "Volúmenes para guardar datos",
          "Publicar puertos (-p 8080:80)",
          "Redes entre contenedores",
          "Variables de entorno y archivos .env"
        ]
      },
      {
        "nombre": "Docker Compose",
        "temas": [
          "Archivo docker-compose.yml",
          "App + base de datos juntas",
          "depends_on y healthchecks",
          "Levantar y bajar con compose up/down"
        ]
      }
    ]
  },
  "kubernetes": {
    "resumen": "Kubernetes gestiona muchos contenedores en varios servidores: los reinicia si fallan, los reparte y los escala según la demanda.",
    "ramas": [
      {
        "nombre": "Fundamentos",
        "temas": [
          "Clúster: nodos y control plane",
          "Practicar en local con minikube o kind",
          "kubectl: get, describe, logs, apply",
          "Manifiestos YAML"
        ]
      },
      {
        "nombre": "Objetos principales",
        "temas": [
          "Pods, Deployments y ReplicaSets",
          "Services: ClusterIP, NodePort, LB",
          "Namespaces para separar entornos",
          "ConfigMaps y Secrets"
        ]
      },
      {
        "nombre": "Exponer y escalar",
        "temas": [
          "Ingress para tráfico HTTP",
          "Rolling updates y rollback",
          "Probes: liveness y readiness",
          "Requests y limits de CPU/memoria",
          "Autoescalado con HPA"
        ]
      },
      {
        "nombre": "Datos y paquetes",
        "temas": [
          "Volúmenes persistentes (PV y PVC)",
          "StatefulSets para bases de datos",
          "Instalar apps con Helm",
          "Kubernetes gestionado: EKS, GKE, AKS"
        ]
      }
    ]
  },
  "cicd": {
    "resumen": "CI/CD automatiza probar y desplegar el código: cada vez que subes un cambio, se compila, se prueba y se publica sin pasos manuales.",
    "ramas": [
      {
        "nombre": "Conceptos",
        "temas": [
          "Integración vs entrega continua",
          "Pipeline: etapas build, test, deploy",
          "Ramas y pull requests en Git",
          "Entornos: dev, staging y producción"
        ]
      },
      {
        "nombre": "GitHub Actions",
        "temas": [
          "Workflows en .github/workflows",
          "Triggers: push, pull_request, manual",
          "Jobs, steps y runners",
          "Secrets y variables del repositorio",
          "Caché de dependencias"
        ]
      },
      {
        "nombre": "Pipeline completo",
        "temas": [
          "Correr pruebas y linter automáticamente",
          "Construir y subir imagen Docker",
          "Desplegar a la nube desde el pipeline",
          "Aprobación manual antes de producción"
        ]
      },
      {
        "nombre": "Buenas prácticas",
        "temas": [
          "Versionado semántico y tags",
          "Despliegues blue-green y canary",
          "Rollback si algo falla",
          "Escaneo de vulnerabilidades"
        ]
      }
    ]
  },
  "cloud": {
    "resumen": "La nube (AWS, Azure o Google Cloud) te deja alquilar servidores, bases de datos y almacenamiento por internet, pagando solo lo que usas.",
    "ramas": [
      {
        "nombre": "Conceptos básicos",
        "temas": [
          "IaaS, PaaS y SaaS",
          "Regiones y zonas de disponibilidad",
          "Modelo de pago por uso",
          "Consola web vs CLI (aws, az, gcloud)",
          "Responsabilidad compartida"
        ]
      },
      {
        "nombre": "Servicios principales",
        "temas": [
          "Máquinas virtuales (EC2)",
          "Almacenamiento de objetos (S3, Blob)",
          "Bases de datos gestionadas (RDS)",
          "Funciones serverless (Lambda)"
        ]
      },
      {
        "nombre": "Redes en la nube",
        "temas": [
          "VPC, subredes públicas y privadas",
          "Grupos de seguridad y firewalls",
          "Balanceadores de carga",
          "DNS gestionado (Route 53)"
        ]
      },
      {
        "nombre": "Permisos y costos",
        "temas": [
          "IAM: usuarios, roles y políticas",
          "Principio de mínimo privilegio",
          "Alertas de presupuesto y costos",
          "Etiquetas (tags) para ordenar recursos"
        ]
      },
      {
        "nombre": "Arquitectura y certificación",
        "temas": [
          "Alta disponibilidad y autoescalado",
          "Backups y recuperación ante desastres",
          "Well-Architected Framework",
          "Certificación AWS Cloud Practitioner"
        ]
      }
    ]
  },
  "redes": {
    "resumen": "Las redes explican cómo se comunican los computadores: cómo viaja un dato desde tu navegador hasta un servidor y de vuelta.",
    "ramas": [
      {
        "nombre": "Fundamentos",
        "temas": [
          "Modelo OSI y modelo TCP/IP",
          "Direcciones IP, máscaras y subredes",
          "Direcciones MAC y switches",
          "Routers y gateway por defecto"
        ]
      },
      {
        "nombre": "Protocolos clave",
        "temas": [
          "TCP vs UDP y los puertos",
          "DNS: cómo se resuelve un dominio",
          "DHCP: asignar IP automáticamente",
          "HTTP y HTTPS (TLS)",
          "SSH, FTP y SMTP"
        ]
      },
      {
        "nombre": "Herramientas",
        "temas": [
          "ping, traceroute y nslookup / dig",
          "ip, netstat y ss",
          "curl para probar servicios web",
          "Capturar tráfico con Wireshark"
        ]
      },
      {
        "nombre": "Redes y seguridad",
        "temas": [
          "NAT e IP pública vs privada",
          "Firewalls y reglas de puertos",
          "VPN y túneles",
          "VLANs y segmentación de red",
          "Proxies y balanceadores"
        ]
      }
    ]
  },
  "seguridad": {
    "resumen": "Los fundamentos de seguridad enseñan cómo se protegen datos y sistemas, qué ataques existen y cómo reducir el riesgo.",
    "ramas": [
      {
        "nombre": "Conceptos base",
        "temas": [
          "Confidencialidad, integridad, disponib.",
          "Amenaza, vulnerabilidad y riesgo",
          "Autenticación vs autorización",
          "Mínimo privilegio y defensa en capas"
        ]
      },
      {
        "nombre": "Ataques comunes",
        "temas": [
          "Phishing e ingeniería social",
          "Malware y ransomware",
          "Fuerza bruta y robo de contraseñas",
          "OWASP Top 10: SQLi y XSS",
          "Ataques DoS / DDoS"
        ]
      },
      {
        "nombre": "Criptografía práctica",
        "temas": [
          "Cifrado simétrico vs asimétrico",
          "Hashes y contraseñas con sal",
          "Certificados y TLS",
          "Firmas digitales"
        ]
      },
      {
        "nombre": "Proteger sistemas",
        "temas": [
          "MFA y gestores de contraseñas",
          "Parches y gestión de vulnerabilidades",
          "Hardening de Linux y servidores",
          "Backups y regla 3-2-1"
        ]
      },
      {
        "nombre": "Marcos y normas",
        "temas": [
          "NIST Cybersecurity Framework",
          "ISO 27001 en términos generales",
          "MITRE ATT&CK",
          "Certificación CompTIA Security+"
        ]
      }
    ]
  },
  "terraform": {
    "resumen": "Infraestructura como código significa crear servidores, redes y bases de datos escribiendo archivos en vez de hacer clics. Terraform es la herramienta más usada para eso.",
    "ramas": [
      {
        "nombre": "Conceptos",
        "temas": [
          "Qué es IaC y por qué usarla",
          "Declarativo vs imperativo",
          "Providers (AWS, Azure, GCP)",
          "Lenguaje HCL: bloques y argumentos"
        ]
      },
      {
        "nombre": "Flujo de trabajo",
        "temas": [
          "terraform init, plan, apply, destroy",
          "Recursos y data sources",
          "Variables, outputs y locals",
          "Crear una VM y una red de ejemplo"
        ]
      },
      {
        "nombre": "Estado (state)",
        "temas": [
          "Qué guarda terraform.tfstate",
          "Estado remoto en S3 o Terraform Cloud",
          "Bloqueo del estado (state locking)",
          "Importar recursos existentes"
        ]
      },
      {
        "nombre": "Proyectos reales",
        "temas": [
          "Módulos reutilizables",
          "Entornos dev y prod separados",
          "Terraform dentro de un pipeline CI/CD",
          "Alternativas: OpenTofu, Pulumi, Ansible"
        ]
      }
    ]
  },
  "monitoreo": {
    "resumen": "Monitorear es vigilar que los sistemas funcionen: medir su uso, guardar logs y avisar cuando algo falla, antes de que lo noten los usuarios.",
    "ramas": [
      {
        "nombre": "Conceptos",
        "temas": [
          "Los 3 pilares: métricas, logs y trazas",
          "Métricas clave: CPU, memoria, latencia",
          "Señales doradas: latencia, errores...",
          "SLI, SLO y SLA explicados"
        ]
      },
      {
        "nombre": "Métricas y dashboards",
        "temas": [
          "Prometheus: recolectar métricas",
          "Consultas básicas con PromQL",
          "Dashboards en Grafana",
          "Métricas del proveedor (CloudWatch)"
        ]
      },
      {
        "nombre": "Logs",
        "temas": [
          "Logs estructurados en JSON",
          "Centralizar logs: Loki o ELK",
          "Buscar y filtrar errores en logs",
          "Retención y rotación de logs"
        ]
      },
      {
        "nombre": "Alertas e incidentes",
        "temas": [
          "Crear alertas útiles (sin ruido)",
          "Alertmanager y avisos a Slack",
          "Guardias (on-call) y runbooks",
          "Postmortems sin culpables"
        ]
      },
      {
        "nombre": "Trazas",
        "temas": [
          "Trazas distribuidas en microservicios",
          "OpenTelemetry básico",
          "Ver trazas con Jaeger o Tempo"
        ]
      }
    ]
  },
  "windows": {
    "resumen": "La mayoría de empresas usan Windows y Active Directory para manejar usuarios y equipos. Conocerlos es clave para defenderlos, porque los atacantes los buscan primero.",
    "ramas": [
      {
        "nombre": "Windows por dentro",
        "temas": [
          "Usuarios locales y cuentas de admin",
          "Permisos NTFS en carpetas",
          "Servicios y Administrador de tareas",
          "Registro de Windows (regedit)"
        ]
      },
      {
        "nombre": "PowerShell",
        "temas": [
          "Comandos básicos (cmdlets)",
          "Get-Process, Get-Service, Get-WinEvent",
          "Pipes y filtros con Where-Object",
          "Scripts .ps1 sencillos"
        ]
      },
      {
        "nombre": "Active Directory",
        "temas": [
          "Dominio, controlador de dominio y OUs",
          "Usuarios, grupos y equipos del dominio",
          "Directivas de grupo (GPO)",
          "Kerberos y NTLM a grandes rasgos"
        ]
      },
      {
        "nombre": "Seguridad en Windows",
        "temas": [
          "Visor de eventos e IDs importantes",
          "Sysmon para registrar actividad",
          "Microsoft Defender y firewall",
          "Ataques típicos: pass-the-hash"
        ]
      }
    ]
  },
  "siem": {
    "resumen": "Un SIEM junta los registros (logs) de toda la empresa en un solo lugar para detectar ataques. Es la herramienta principal de un analista SOC.",
    "ramas": [
      {
        "nombre": "El trabajo en un SOC",
        "temas": [
          "Qué es un SOC y sus niveles (L1-L3)",
          "Ciclo de vida de una alerta",
          "Falsos positivos vs verdaderos",
          "Tickets y documentación de casos"
        ]
      },
      {
        "nombre": "Fuentes de logs",
        "temas": [
          "Logs de firewall, proxy y DNS",
          "Eventos de Windows y Linux",
          "Logs de la nube (CloudTrail)",
          "EDR: protección en los equipos"
        ]
      },
      {
        "nombre": "Usar un SIEM",
        "temas": [
          "Splunk: búsquedas con SPL",
          "Microsoft Sentinel y consultas KQL",
          "Elastic / Wazuh como opción gratuita",
          "Dashboards y reglas de correlación"
        ]
      },
      {
        "nombre": "Detección e investigación",
        "temas": [
          "Indicadores de compromiso (IoC)",
          "Mapear alertas a MITRE ATT&CK",
          "Revisar IPs y hashes en VirusTotal",
          "Analizar correos de phishing"
        ]
      },
      {
        "nombre": "Respuesta a incidentes",
        "temas": [
          "Fases: preparar, detectar, contener",
          "Erradicar, recuperar y aprender",
          "Playbooks de respuesta",
          "Práctica en TryHackMe o Blue Team Labs"
        ]
      }
    ]
  },
  "pentesting": {
    "resumen": "El hacking ético es atacar sistemas con permiso para encontrar fallas antes que los criminales. Ayuda a entender cómo piensa un atacante.",
    "ramas": [
      {
        "nombre": "Bases y ética",
        "temas": [
          "Permiso, alcance y aspectos legales",
          "Fases de un pentest",
          "Kali Linux y laboratorio con VMs",
          "Tipos: caja negra, gris y blanca"
        ]
      },
      {
        "nombre": "Reconocimiento",
        "temas": [
          "OSINT: información pública",
          "Escaneo de puertos con Nmap",
          "Enumerar servicios y versiones",
          "Buscar vulnerabilidades conocidas (CVE)"
        ]
      },
      {
        "nombre": "Ataques web",
        "temas": [
          "Burp Suite como proxy",
          "Inyección SQL",
          "XSS y CSRF",
          "Fallas de login y control de acceso"
        ]
      },
      {
        "nombre": "Explotación",
        "temas": [
          "Metasploit básico",
          "Ataques a contraseñas (Hydra, John)",
          "Escalada de privilegios en Linux",
          "Escalada de privilegios en Windows"
        ]
      },
      {
        "nombre": "Informe y práctica",
        "temas": [
          "Escribir un informe de hallazgos",
          "Calificar riesgo con CVSS",
          "Practicar en TryHackMe y Hack The Box",
          "Retos CTF para principiantes"
        ]
      }
    ]
  },
  "cpp": {
    "resumen": "Lenguaje rápido y de bajo nivel que se usa para los sistemas de trading donde cada microsegundo cuenta. Te da control total de la memoria y el rendimiento.",
    "ramas": [
      {
        "nombre": "Bases del lenguaje",
        "temas": [
          "Tipos, referencias y punteros",
          "Funciones, const y paso por referencia",
          "Clases, constructores y destructores",
          "Compilar con CMake y g++/clang"
        ]
      },
      {
        "nombre": "Memoria y RAII",
        "temas": [
          "Stack vs heap",
          "RAII: recursos ligados a objetos",
          "Punteros inteligentes (unique_ptr)",
          "shared_ptr y weak_ptr",
          "Semántica de movimiento (std::move)"
        ]
      },
      {
        "nombre": "STL y plantillas",
        "temas": [
          "vector, map y unordered_map",
          "Algoritmos de <algorithm>",
          "Plantillas (templates) básicas",
          "Iteradores y lambdas"
        ]
      },
      {
        "nombre": "Concurrencia",
        "temas": [
          "std::thread y std::mutex",
          "Variables atómicas (std::atomic)",
          "Condiciones de carrera y deadlocks",
          "Colas productor-consumidor"
        ]
      },
      {
        "nombre": "Rendimiento",
        "temas": [
          "Caché de CPU y localidad de datos",
          "Evitar copias y asignaciones",
          "Medir con perfiladores (perf)",
          "Pruebas con GoogleTest"
        ]
      }
    ]
  },
  "algoritmos": {
    "resumen": "Formas eficientes de guardar y procesar datos. Es la base de las entrevistas técnicas y de escribir código que no se vuelva lento con muchos datos.",
    "ramas": [
      {
        "nombre": "Complejidad",
        "temas": [
          "Notación Big-O",
          "Tiempo vs memoria",
          "Análisis de bucles anidados"
        ]
      },
      {
        "nombre": "Estructuras básicas",
        "temas": [
          "Arreglos y listas enlazadas",
          "Pilas y colas",
          "Tablas hash (diccionarios)",
          "Heaps y colas de prioridad"
        ]
      },
      {
        "nombre": "Búsqueda y ordenamiento",
        "temas": [
          "Búsqueda binaria",
          "Quicksort y mergesort",
          "Dos punteros y ventana deslizante",
          "Recursión"
        ]
      },
      {
        "nombre": "Árboles y grafos",
        "temas": [
          "Árboles binarios de búsqueda",
          "Recorridos BFS y DFS",
          "Camino más corto (Dijkstra)",
          "Order book con árboles ordenados"
        ]
      },
      {
        "nombre": "Técnicas avanzadas",
        "temas": [
          "Programación dinámica",
          "Algoritmos voraces (greedy)",
          "Práctica estilo LeetCode"
        ]
      }
    ]
  },
  "probabilidad": {
    "resumen": "Matemática del azar: cómo medir y modelar la incertidumbre. En finanzas sirve para describir cómo se mueven los precios y valorar riesgos.",
    "ramas": [
      {
        "nombre": "Probabilidad básica",
        "temas": [
          "Conteo y combinatoria",
          "Probabilidad condicional",
          "Teorema de Bayes",
          "Independencia de eventos"
        ]
      },
      {
        "nombre": "Variables aleatorias",
        "temas": [
          "Esperanza y varianza",
          "Distribuciones normal y lognormal",
          "Binomial y Poisson",
          "Covarianza y correlación"
        ]
      },
      {
        "nombre": "Teoremas límite",
        "temas": [
          "Ley de los grandes números",
          "Teorema central del límite",
          "Simulación Monte Carlo"
        ]
      },
      {
        "nombre": "Procesos estocásticos",
        "temas": [
          "Caminata aleatoria",
          "Cadenas de Markov",
          "Martingalas",
          "Movimiento browniano"
        ]
      },
      {
        "nombre": "Cálculo estocástico",
        "temas": [
          "Lema de Itô (idea básica)",
          "Movimiento browniano geométrico",
          "Puzzles de probabilidad de entrevista"
        ]
      }
    ]
  },
  "finanzas": {
    "resumen": "Cómo funcionan los mercados y los productos financieros, y cómo se les pone precio con matemáticas. Es el dominio sobre el que un quant construye todo.",
    "ramas": [
      {
        "nombre": "Mercados e instrumentos",
        "temas": [
          "Acciones, bonos y divisas",
          "Futuros y forwards",
          "Cómo funciona un order book",
          "Bid, ask, spread y liquidez"
        ]
      },
      {
        "nombre": "Rendimiento y riesgo",
        "temas": [
          "Retornos simples y logarítmicos",
          "Volatilidad",
          "Valor del dinero en el tiempo",
          "Ratio de Sharpe"
        ]
      },
      {
        "nombre": "Portafolios",
        "temas": [
          "Teoría de Markowitz",
          "CAPM y beta",
          "Diversificación",
          "Modelos de factores"
        ]
      },
      {
        "nombre": "Opciones y derivados",
        "temas": [
          "Calls, puts y payoff",
          "Árbol binomial de precios",
          "Movimiento browniano y Black-Scholes",
          "Las griegas (delta, gamma, vega)",
          "Volatilidad implícita"
        ]
      },
      {
        "nombre": "Gestión de riesgo",
        "temas": [
          "Value at Risk (VaR)",
          "Expected Shortfall",
          "Pruebas de estrés",
          "Cobertura (hedging) con delta"
        ]
      }
    ]
  },
  "series": {
    "resumen": "Análisis de datos ordenados en el tiempo, como precios minuto a minuto. Sirve para encontrar patrones y pronosticar valores futuros.",
    "ramas": [
      {
        "nombre": "Manejo de datos temporales",
        "temas": [
          "Índices de fecha en pandas",
          "Remuestreo (resample)",
          "Ventanas móviles (rolling)",
          "Datos faltantes y husos horarios"
        ]
      },
      {
        "nombre": "Conceptos clave",
        "temas": [
          "Tendencia y estacionalidad",
          "Estacionariedad y test ADF",
          "Autocorrelación (ACF y PACF)"
        ]
      },
      {
        "nombre": "Modelos clásicos",
        "temas": [
          "Modelos AR, MA y ARIMA",
          "Suavizado exponencial",
          "Validación walk-forward"
        ]
      },
      {
        "nombre": "Volatilidad y relaciones",
        "temas": [
          "Modelos GARCH",
          "Cointegración",
          "Reversión a la media",
          "Filtro de Kalman (idea básica)"
        ]
      }
    ]
  },
  "backtesting": {
    "resumen": "Probar una estrategia de trading con datos históricos para ver si habría ganado dinero. Ayuda a descartar ideas malas antes de arriesgar capital real.",
    "ramas": [
      {
        "nombre": "Estrategias simples",
        "temas": [
          "Cruce de medias móviles",
          "Momentum",
          "Reversión a la media",
          "Pairs trading"
        ]
      },
      {
        "nombre": "Construir un backtester",
        "temas": [
          "Backtest vectorizado con pandas",
          "Backtest por eventos",
          "Señales, órdenes y posiciones",
          "Librerías: backtrader y vectorbt"
        ]
      },
      {
        "nombre": "Costos realistas",
        "temas": [
          "Comisiones y slippage",
          "Impacto de mercado",
          "Tamaño de posición"
        ]
      },
      {
        "nombre": "Métricas",
        "temas": [
          "Ratio de Sharpe y Sortino",
          "Máximo drawdown",
          "Curva de capital",
          "Tasa de acierto y turnover"
        ]
      },
      {
        "nombre": "Errores comunes",
        "temas": [
          "Sesgo de anticipación (look-ahead)",
          "Sesgo de supervivencia",
          "Sobreajuste (overfitting)",
          "Validación fuera de muestra"
        ]
      }
    ]
  }
}
