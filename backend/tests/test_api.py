def test_salud(client):
    assert client.get('/api/salud').json() == {'ok': True}


def test_estado(client, Sesion, monkeypatch):
    """Lo que lee el aviso «Cargando… / Listo»: base arriba, Ollama cerrado, Groq configurado."""
    import httpx

    from app import main
    from app.config import settings

    def ollama_cerrado(*a, **k):
        raise httpx.ConnectError('cerrado')
    monkeypatch.setattr(main, 'engine', Sesion.kw['bind'])
    monkeypatch.setattr(main.httpx, 'get', ollama_cerrado)
    monkeypatch.setattr(settings, 'llm_proveedor', 'openai,ollama')
    monkeypatch.setattr(settings, 'llm_api_key', 'x')
    e = client.get('/api/estado').json()
    assert e['servidor'] and e['baseDatos'] and e['iaNube'] and e['ollamaEnCadena']
    assert e['ollama'] is False


# ---------- Catálogo ----------

def test_catalogo(client):
    pos = client.get('/api/posiciones').json()
    assert len(pos) == 10
    ds = next(p for p in pos if p['id'] == 'ds')
    assert ds['nombre'] == 'Científico de datos' and 'python' in ds['habilidades']

    habs = client.get('/api/habilidades').json()
    assert len(habs) == 46 and habs['pandas']['req'] == ['python']


def test_detalle_de_habilidad(client):
    h = client.get('/api/habilidades/estadistica').json()
    assert h['resumen'] and h['ramas'][0]['temas']
    assert len(h['tarjetas']) == 6
    assert 'ds' in h['posiciones']
    assert client.get('/api/habilidades/no-existe').status_code == 404


def test_preguntas_con_filtros(client):
    todas = client.get('/api/posiciones/ds/preguntas').json()
    assert len(todas) == 75
    q = todas[0]
    assert {'pregunta', 'area', 'nivel', 'respuesta', 'puntos', 'errores'} <= set(q)
    basicas = client.get('/api/posiciones/ds/preguntas', params={'nivel': 'basica'}).json()
    assert basicas and all(p['nivel'] == 'basica' for p in basicas)


def test_recursos_y_glosario(client):
    r = client.get('/api/posiciones/ds/recursos').json()
    assert set(r) == {'certificaciones', 'libros', 'practica'}
    g = client.get('/api/glosario', params={'habilidades': ['python']}).json()
    assert g and all(t['habilidad'] == 'python' for t in g)
    assert len(client.get('/api/proximamente').json()) == 23


def test_plan_publico(client):
    m = client.get('/api/plan/mapa', params={'ids': ['ds', 'de']}).json()
    assert 'python' in m['base']
    r = client.get('/api/plan/ruta', params={'ids': ['ds']}).json()
    assert r['fases'][0]['titulo'] == 'Habilidades del puesto'
    assert client.get('/api/plan/ruta', params={'ids': ['nada']}).status_code == 404
    assert client.get('/api/plan/ruta', params={'ids': ['ds', 'de', 'da', 'be']}).status_code == 422


# ---------- Cuenta ----------

def test_registro_y_login(client, registrar):
    h = registrar(correo='Login@Ejemplo.com', saberes={'python': 'domino', 'sql': 'basico'}, horasSemana=10, plazoMeses=12)
    yo = client.get('/api/yo', headers=h).json()
    assert yo['correo'] == 'login@ejemplo.com'
    assert yo['objetivos'] == ['ds'] and yo['completadas'] == ['python'] and yo['saberes'] == {'sql': 'basico'}
    assert yo['horasSemana'] == 10 and yo['plazoMeses'] == 12

    ok = client.post('/api/auth/login', json={'correo': 'login@ejemplo.com', 'clave': 'secreta123'})
    assert ok.status_code == 200 and ok.json()['access_token']
    assert client.post('/api/auth/login', json={'correo': 'login@ejemplo.com', 'clave': 'otra-clave'}).status_code == 401
    # Formulario para /docs
    form = client.post('/api/auth/token', data={'username': 'login@ejemplo.com', 'password': 'secreta123'})
    assert form.status_code == 200

    repetido = client.post('/api/auth/registro', json={'nombre': 'X', 'correo': 'LOGIN@ejemplo.com', 'clave': 'secreta123', 'objetivos': ['ds']})
    assert repetido.status_code == 409


def test_registro_valida(client):
    base = {'nombre': 'X', 'correo': 'v@ejemplo.com', 'clave': 'secreta123'}
    assert client.post('/api/auth/registro', json={**base, 'objetivos': []}).status_code == 422
    assert client.post('/api/auth/registro', json={**base, 'objetivos': ['nada']}).status_code == 422
    assert client.post('/api/auth/registro', json={**base, 'objetivos': ['ds'], 'clave': 'corta'}).status_code == 422
    assert client.post('/api/auth/registro', json={**base, 'objetivos': ['ds'], 'saberes': {'nada': 'basico'}}).status_code == 422


def test_sin_sesion(client):
    assert client.get('/api/yo').status_code == 401
    assert client.get('/api/yo', headers={'Authorization': 'Bearer basura'}).status_code == 401


def test_objetivos(client, registrar):
    h = registrar(objetivos=['ds', 'de'])
    # agregar
    e = client.post('/api/yo/objetivos', json={'posicionId': 'mle', 'horasSemana': 12}, headers=h).json()
    assert e['objetivos'] == ['ds', 'de', 'mle'] and e['horasSemana'] == 12
    assert client.post('/api/yo/objetivos', json={'posicionId': 'be'}, headers=h).status_code == 409  # máximo 3
    assert client.post('/api/yo/objetivos', json={'posicionId': 'ds'}, headers=h).status_code == 409  # ya está
    # principal
    e = client.post('/api/yo/objetivos/mle/principal', headers=h).json()
    assert e['objetivos'] == ['mle', 'ds', 'de']
    # quitar
    e = client.post('/api/yo/objetivos/de/quitar', json={'motivo': 'me enfoco'}, headers=h).json()
    assert e['objetivos'] == ['mle', 'ds']
    # cambiar (reinicia la fecha y queda en el historial)
    antes = e['fechaInicio']
    e = client.post('/api/yo/objetivos/cambiar', json={'de': 'ds', 'a': 'quant', 'motivo': 'me gusta más'}, headers=h).json()
    assert e['objetivos'] == ['mle', 'quant'] and e['fechaInicio'] >= antes
    assert [x['accion'] for x in e['historial']] == ['agregar', 'quitar', 'cambiar']
    assert e['historial'][-1]['motivo'] == 'me gusta más'
    # siempre queda uno
    client.post('/api/yo/objetivos/quant/quitar', json={}, headers=h)
    assert client.post('/api/yo/objetivos/mle/quitar', json={}, headers=h).status_code == 409


def test_progreso_temas_pareo_y_resumen(client, registrar):
    h = registrar(saberes={'python': 'domino'})
    r0 = client.get('/api/yo/resumen', headers=h).json()

    e = client.put('/api/yo/progreso/sql', json={'estado': 'domino', 'fuente': 'quiz', 'puntaje': 0.9}, headers=h).json()
    assert set(e['completadas']) == {'python', 'sql'}
    e = client.put('/api/yo/progreso/estadistica', json={'estado': 'basico'}, headers=h).json()
    assert e['saberes'] == {'estadistica': 'basico'}
    e = client.put('/api/yo/progreso/sql', json={'estado': 'no'}, headers=h).json()
    assert e['completadas'] == ['python']

    r1 = client.get('/api/yo/resumen', headers=h).json()
    assert r1['pct'] > r0['pct'] and r1['basicas'] == 1
    assert r1['porObjetivo'][0]['posicion'] == 'ds'
    assert {'semanaActual', 'semanasPlazo', 'vasATiempo', 'nivel'} <= set(r1)

    e = client.put('/api/yo/temas', json={'clave': 'python|Bases|Listas', 'hecho': True}, headers=h).json()
    assert e['temasHechos'] == {'python|Bases|Listas': True}
    e = client.put('/api/yo/temas', json={'clave': 'python|Bases|Listas', 'hecho': False}, headers=h).json()
    assert e['temasHechos'] == {}

    client.post('/api/yo/pareo/mix', json={'puntaje': 7}, headers=h)
    rec = client.post('/api/yo/pareo/mix', json={'puntaje': 5}, headers=h).json()
    assert rec == {'mejor': 7, 'jugadas': 2}

    e = client.patch('/api/yo', json={'nombre': ' Ana ', 'preferencias': {'tema': 'oscuro'}}, headers=h).json()
    e = client.patch('/api/yo', json={'preferencias': {'idiomaEntrevista': 'en'}}, headers=h).json()
    assert e['nombre'] == 'Ana' and e['preferencias'] == {'tema': 'oscuro', 'idiomaEntrevista': 'en'}

    assert client.get('/api/yo/ruta', headers=h).json()['fases']


def test_borrar_cuenta(client, registrar):
    h = registrar(saberes={'python': 'domino'})
    client.put('/api/yo/temas', json={'clave': 'a|b|c', 'hecho': True}, headers=h)
    assert client.delete('/api/yo', headers=h).status_code == 204
    assert client.get('/api/yo', headers=h).status_code == 401
