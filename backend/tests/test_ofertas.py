import pytest

from app.servicios import ofertas as servicio
from app.servicios.extraccion import extraer_habilidades
from app.servicios.fuentes import normalizar_fuente

CLAVE = {'X-API-Key': 'clave-de-prueba'}


@pytest.mark.parametrize('via,esperado', [
    ('a través de LinkedIn Panamá', 'linkedin'),
    ('via BeBee', 'bebee'),
    ('Glassdoor', 'glassdoor'),
    ('Computrabajo Panamá', 'computrabajo'),
    ('Trabaje con nosotros | Copa Airlines', 'otros'),
    ('', 'otros'),
    (None, 'otros'),
])
def test_fuente(via, esperado):
    assert normalizar_fuente(via) == esperado


def test_extraccion_basica():
    texto = ('Buscamos Científico de Datos con Python, SQL Server y Power BI. Deseable PyTorch, '
             'conocimientos de estadística y Machine Learning. Experiencia con AWS y Docker.')
    assert extraer_habilidades(texto) >= {'python', 'sql', 'powerbi', 'dl', 'estadistica', 'ml', 'cloud', 'docker'}


@pytest.mark.parametrize('texto,no_debe', [
    ('Manejo de redes sociales y community management', 'redes'),
    ('Atención al cliente en la terminal del aeropuerto', 'linux'),
    ('Diseño de portafolio de proyectos', 'finanzas'),
    ('Experiencia en A/B testing', 'testing'),
    ('Tarjetas American Express', 'backend'),
    ('Pruebas de tests unitarios', 'typescript'),  # 'ts' no debe calzar dentro de 'tests'
])
def test_extraccion_sin_falsos_positivos(texto, no_debe):
    assert no_debe not in extraer_habilidades(texto)


def test_extraccion_simbolos():
    assert 'cpp' in extraer_habilidades('Desarrollador C++ de baja latencia')
    assert 'backend' in extraer_habilidades('Experiencia en ASP.NET Core')
    assert 'react' in extraer_habilidades('Frontend con React.js y Next.js')


OFERTAS = [
    {'url': 'https://ejemplo.com/o/1', 'titulo': 'Científico de datos', 'empresa': 'Banco A', 'via': 'a través de LinkedIn Panamá',
     'descripcion': 'Python, SQL y machine learning'},
    {'url': 'https://ejemplo.com/o/2', 'titulo': 'Data Scientist', 'empresa': 'Empresa B', 'via': 'BeBee',
     'descripcion': 'Python, estadística y Power BI'},
    {'url': 'https://ejemplo.com/o/3', 'titulo': 'Analista de datos', 'empresa': 'C', 'via': 'Trabaje con nosotros',
     'descripcion': 'SQL y Excel'},
]


def test_lote_demanda_y_fuentes(client):
    assert client.post('/api/ofertas/lote', json={'puestoId': 'ds', 'ofertas': OFERTAS}).status_code == 401  # sin clave
    r = client.post('/api/ofertas/lote', json={'puestoId': 'ds', 'ofertas': OFERTAS}, headers=CLAVE).json()
    assert r == {'puestoId': 'ds', 'nuevas': 3, 'repetidas': 0, 'descartadas': 0}
    # la segunda vez no se repiten
    r = client.post('/api/ofertas/lote', json={'puestoId': 'ds', 'ofertas': OFERTAS}, headers=CLAVE).json()
    assert r['nuevas'] == 0 and r['repetidas'] == 3

    lista = client.get('/api/ofertas', params={'puesto': 'ds'}).json()
    assert len(lista) == 3 and {o['fuente'] for o in lista} == {'linkedin', 'bebee', 'otros'}
    solo_li = client.get('/api/ofertas', params={'puesto': 'ds', 'fuente': 'linkedin'}).json()
    assert len(solo_li) == 1 and 'ml' in solo_li[0]['habilidades']
    con_sql = client.get('/api/ofertas', params={'puesto': 'ds', 'habilidad': 'sql'}).json()
    assert len(con_sql) == 2

    fuentes = client.get('/api/ofertas/fuentes', params={'puesto': 'ds'}).json()
    assert {f['etiqueta'] for f in fuentes} == {'LinkedIn', 'BeBee', 'Otros'}

    d = client.get('/api/ofertas/demanda', params={'puesto': 'ds'}).json()
    assert d['totalOfertas'] == 3
    python = next(x for x in d['habilidades'] if x['habilidad'] == 'python')
    assert python == {'habilidad': 'python', 'ofertas': 2, 'pct': 67, 'enElPlan': True}
    excel = next(x for x in d['habilidades'] if x['habilidad'] == 'excel')
    assert excel['enElPlan'] is False  # la piden, pero no está en la ruta de DS

    assert client.post('/api/ofertas/reextraer', headers=CLAVE).json()['revisadas'] >= 3


def test_kaggle_no_se_mezcla(client):
    lote = {'puestoId': 'de', 'origen': 'kaggle', 'pais': 'Estados Unidos',
            'ofertas': [{'url': 'https://kaggle.example/1', 'titulo': 'Data Engineer', 'descripcion': 'Spark y Airflow'}]}
    client.post('/api/ofertas/lote', json=lote, headers=CLAVE)
    assert client.get('/api/ofertas', params={'puesto': 'de'}).json() == []
    assert len(client.get('/api/ofertas', params={'puesto': 'de', 'origen': 'kaggle'}).json()) == 1


def test_ingestar_con_proveedor_simulado(client, monkeypatch):
    llamadas = []

    def falso(consulta):
        llamadas.append(consulta)
        return [{'url': f'https://ejemplo.com/q/{len(llamadas)}', 'titulo': 'Ingeniero DevOps', 'empresa': 'X',
                 'ubicacion': 'Panamá', 'via': 'Glassdoor', 'publicada': 'hace 2 días', 'descripcion': 'Kubernetes, Terraform y CI/CD'}]

    monkeypatch.setattr(servicio, 'buscar_en_proveedor', falso)
    r = client.post('/api/ofertas/ingestar', params={'puestos': ['devops']}, headers=CLAVE).json()
    assert r == [{'puestoId': 'devops', 'nuevas': 1, 'repetidas': 0, 'descartadas': 0}]
    assert llamadas == ['Ingeniero DevOps Panamá']
    o = client.get('/api/ofertas', params={'puesto': 'devops'}).json()[0]
    assert o['fuente'] == 'glassdoor' and {'kubernetes', 'terraform', 'cicd'} <= set(o['habilidades'])


def test_ingestar_sin_clave_del_proveedor(client, monkeypatch):
    from app.config import settings
    monkeypatch.setattr(settings, 'jsearch_api_key', '')
    monkeypatch.setattr(settings, 'proveedor_ofertas', 'jsearch')
    r = client.post('/api/ofertas/ingestar', params={'puestos': ['ds']}, headers=CLAVE)
    assert r.status_code == 502 and 'JSEARCH_API_KEY' in r.json()['detail']


def test_ingesta_apagada_sin_clave(client, monkeypatch):
    from app.config import settings
    monkeypatch.setattr(settings, 'clave_ingesta', '')
    assert client.post('/api/ofertas/reextraer', headers=CLAVE).status_code == 503


def test_oferta_compartida_entre_puestos(client):
    """La misma oferta sale al buscar científico y analista de datos: se guarda una vez, con los dos puestos."""
    comun = {'url': 'https://ejemplo.com/compartida', 'titulo': 'Analista / Científico de datos', 'via': 'LinkedIn',
             'descripcion': 'Python y SQL'}
    client.post('/api/ofertas/lote', json={'puestoId': 'ds', 'ofertas': [comun]}, headers=CLAVE)
    r = client.post('/api/ofertas/lote', json={'puestoId': 'da', 'ofertas': [comun]}, headers=CLAVE).json()
    assert r['nuevas'] == 0 and r['repetidas'] == 1
    da = client.get('/api/ofertas', params={'puesto': 'da'}).json()
    o = next(x for x in da if x['url'] == comun['url'])
    assert o['puestos'] == ['da', 'ds']
    assert client.get('/api/ofertas/demanda', params={'puesto': 'da'}).json()['totalOfertas'] >= 1


def test_descarta_ofertas_que_no_son_del_puesto(client, monkeypatch):
    """Google mete ruido: «Ingeniero/a Civil» al buscar «Ingeniero de datos»."""
    def falso(consulta):
        return [
            {'url': 'https://ejemplo.com/civil', 'titulo': 'Ingeniero/a Civil', 'via': 'LinkedIn', 'descripcion': 'Excel'},
            {'url': 'https://ejemplo.com/de-ok', 'titulo': 'Senior Data Engineer', 'via': 'BeBee', 'descripcion': 'Spark'},
        ]
    monkeypatch.setattr(servicio, 'buscar_en_proveedor', falso)
    r = client.post('/api/ofertas/ingestar', params={'puestos': ['de']}, headers=CLAVE).json()[0]
    assert (r['nuevas'], r['descartadas']) == (1, 1)


@pytest.mark.parametrize('texto,no_debe', [
    ('Ingeniería informática o carreras afines', 'etl'),
    ('Monitoreo continuo de los gastos', 'monitoreo'),
])
def test_alias_corregidos_con_ofertas_reales(texto, no_debe):
    assert no_debe not in extraer_habilidades(texto)
