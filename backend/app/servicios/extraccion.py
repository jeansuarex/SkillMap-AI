"""Detecta qué habilidades del catálogo pide una oferta, buscando sus nombres en la descripción.

Es el primer paso (código, sin IA). Lo que no calce aquí lo revisará después el Agente Analista.
Cada habilidad tiene una lista de expresiones; se buscan como palabras completas, sin mayúsculas ni tildes.
"""
from __future__ import annotations

import re
import unicodedata

# habilidad -> expresiones (ya en minúsculas y sin tildes). Las expresiones son regex.
ALIAS: dict[str, list[str]] = {
    'python': [r'python'],
    'sql': [r'sql', r'postgres(ql)?', r'mysql', r't-sql', r'pl/sql', r'sql server', r'oracle db'],
    'git': [r'git', r'github', r'gitlab', r'bitbucket', r'control de versiones'],
    'linux': [r'linux', r'unix', r'bash', r'shell scripting'],
    'estadistica': [r'estadistica', r'statistics', r'statistical', r'inferencia', r'pruebas de hipotesis', r'hypothesis testing', r'a/b test(ing)?'],
    'algebra': [r'algebra lineal', r'linear algebra'],
    'pandas': [r'pandas', r'numpy'],
    'visualizacion': [r'visualizacion de datos', r'data visualization', r'matplotlib', r'seaborn', r'plotly', r'dashboards?'],
    'excel': [r'excel', r'tablas dinamicas', r'pivot tables?', r'vba'],
    'powerbi': [r'power ?bi', r'tableau', r'looker', r'qlik'],
    'ml': [r'machine learning', r'aprendizaje automatico', r'scikit-learn', r'sklearn', r'xgboost', r'modelos predictivos', r'predictive model(ing|s)?'],
    'dl': [r'deep learning', r'aprendizaje profundo', r'tensorflow', r'pytorch', r'keras', r'redes neuronales', r'neural networks?'],
    'mlops': [r'mlops', r'mlflow', r'kubeflow', r'sagemaker', r'vertex ai'],
    'llm': [r'llms?', r'large language models?', r'genai', r'ia generativa', r'generative ai', r'rag', r'langchain', r'openai', r'prompt engineering'],
    'modelado': [r'modelado de datos', r'data modeling', r'modelo dimensional', r'dimensional model(ing)?', r'star schema', r'esquema estrella'],
    'etl': [r'etl', r'elt', r'pipelines? de datos', r'data pipelines?', r'dbt', r'informatica (powercenter|cloud)', r'iics', r'ssis', r'aws glue', r'azure data factory'],
    'airflow': [r'airflow', r'dagster', r'prefect', r'orquestacion'],
    'spark': [r'spark', r'pyspark', r'databricks', r'hadoop'],
    'cloud': [r'aws', r'azure', r'gcp', r'google cloud', r'amazon web services', r'cloud', r'nube'],
    'docker': [r'docker', r'contenedores', r'containers?'],
    'kubernetes': [r'kubernetes', r'k8s', r'openshift', r'eks', r'aks', r'gke'],
    'cicd': [r'ci/cd', r'ci ?cd', r'jenkins', r'github actions', r'gitlab ci', r'azure devops', r'integracion continua', r'continuous integration'],
    'apis': [r'apis?', r'rest(ful)?', r'graphql', r'microservicios', r'microservices'],
    'backend': [r'fastapi', r'django', r'flask', r'node\.?js', r'express\.?js', r'spring( boot)?', r'asp\.net', r'\.net( core)?', r'backend', r'back-end'],
    'testing': [r'pytest', r'jest', r'junit', r'pruebas (unitarias|automatizadas)', r'unit tests?', r'automated testing', r'qa automation', r'tdd', r'cypress', r'selenium', r'playwright'],
    'htmlcss': [r'html5?', r'css3?', r'sass', r'tailwind', r'bootstrap'],
    'javascript': [r'javascript', r'js', r'ecmascript', r'es6'],
    'react': [r'react(\.js|js)?', r'next\.?js', r'redux'],
    'redes': [r'redes (de datos|de computadoras|lan|wan)', r'tcp/ip', r'lan/wan', r'dns', r'vpn', r'firewalls?', r'ccna', r'cisco', r'routing', r'switching'],
    'seguridad': [r'ciberseguridad', r'cybersecurity', r'seguridad (informatica|de la informacion)', r'information security', r'iso 27001', r'nist', r'owasp'],
    'comunicacion': [r'comunicacion', r'communication skills', r'storytelling', r'presentaciones', r'presentation skills'],
    'negocio': [r'vision de negocio', r'business acumen', r'stakeholders', r'kpis?', r'entendimiento del negocio', r'business requirements'],
    'almacen': [r'data warehouse', r'datawarehouse', r'almacen de datos', r'lakehouse', r'data lake', r'snowflake', r'bigquery', r'redshift', r'synapse'],
    'typescript': [r'typescript', r'ts'],
    'accesibilidad': [r'accesibilidad', r'accessibility', r'wcag', r'a11y', r'aria'],
    'terraform': [r'terraform', r'infraestructura como codigo', r'infrastructure as code', r'iac', r'cloudformation', r'pulumi', r'ansible'],
    'monitoreo': [r'monitoreo de (sistemas|infraestructura|aplicaciones|servicios|plataformas|redes)',
                  r'monitoring (tools|systems|infrastructure)', r'observabilidad', r'observability', r'sre', r'site reliability', r'prometheus', r'grafana', r'datadog', r'new relic', r'elk'],
    'windows': [r'windows server', r'active directory', r'entra id', r'azure ad', r'gpo', r'powershell'],
    'siem': [r'siem', r'splunk', r'qradar', r'sentinel', r'soc', r'wazuh', r'edr', r'xdr', r'threat hunting'],
    'pentesting': [r'pentest(ing)?', r'pruebas de penetracion', r'penetration testing', r'hacking etico', r'ethical hacking', r'oscp', r'ceh', r'burp suite', r'metasploit'],
    'cpp': [r'c\+\+', r'cpp'],
    'algoritmos': [r'algoritmos', r'algorithms', r'estructuras de datos', r'data structures', r'leetcode'],
    'probabilidad': [r'probabilidad', r'probability', r'procesos estocasticos', r'stochastic', r'calculo estocastico'],
    'finanzas': [r'finanzas cuantitativas', r'quantitative finance', r'derivados', r'derivatives', r'opciones financieras', r'riesgo de mercado', r'market risk', r'gestion de portafolios', r'portfolio management'],
    'series': [r'series de tiempo', r'series temporales', r'time series', r'arima', r'forecasting', r'pronosticos'],
    'backtesting': [r'backtest(ing)?', r'estrategias de trading', r'trading strateg(y|ies)', r'algorithmic trading', r'trading algoritmico'],
}


def normalizar(texto: str) -> str:
    """Minúsculas y sin tildes, para que 'Estadística' y 'estadistica' calcen igual."""
    sin_tildes = unicodedata.normalize('NFKD', texto).encode('ascii', 'ignore').decode('ascii')
    return sin_tildes.lower()


# Palabra completa: que no haya letras, números ni +/# pegados (así 'c++' no calza en 'c+++' y 'ts' no calza en 'tests').
_PATRONES = {
    h: re.compile(r'(?<![\w+#])(?:' + '|'.join(exprs) + r')(?![\w+#])')
    for h, exprs in ALIAS.items()
}


def extraer_habilidades(texto: str, permitidas: set[str] | None = None) -> set[str]:
    t = normalizar(texto)
    return {h for h, pat in _PATRONES.items() if (permitidas is None or h in permitidas) and pat.search(t)}
