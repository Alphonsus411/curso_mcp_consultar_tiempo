# Servidor MCP: consultar el tiempo

Servidor [MCP (Model Context Protocol)](https://modelcontextprotocol.io) en Node.js que permite a un cliente de IA (Claude Code, Claude Desktop, etc.) consultar datos meteorológicos de cualquier ciudad usando la API gratuita de [Open-Meteo](https://open-meteo.com), sin necesidad de clave de API.

## Herramienta disponible

### `consultar_tiempo_ciudad`

Devuelve un resumen diario del tiempo de una ciudad: los 7 días anteriores más el día de hoy.

| Parámetro | Tipo   | Descripción                                   |
|-----------|--------|-----------------------------------------------|
| `ciudad`  | string | Nombre de la ciudad (entre 2 y 100 caracteres) |

Por cada día se devuelve:

- `fecha`
- `temperatura_max`
- `temperatura_min`
- `temperatura_media`
- `humedad_media`

Ejemplo de respuesta:

```json
{
  "ciudad": "Madrid",
  "pais": "España",
  "dias": [
    {
      "fecha": "2026-12-03",
      "temperatura_max": "9.2°C",
      "temperatura_min": "3.3°C",
      "temperatura_media": "6°C",
      "humedad_media": "91%"
    }
  ]
}
```

### Limitaciones

- Solo da **resúmenes diarios**, no la temperatura en tiempo real.
- **No incluye previsión** de días futuros: llega hasta hoy.
- No incluye datos de lluvia ni de viento.
- Si hay varias ciudades con el mismo nombre, se usa el primer resultado de la geocodificación.

## Requisitos

- Node.js 18 o superior (usa `fetch` nativo)
- Conexión a internet

## Instalación

```bash
npm install
```

## Uso

El servidor se comunica por **stdio**, así que normalmente no se ejecuta a mano, sino que lo lanza el cliente MCP.

### Con Claude Code

```bash
claude mcp add tiempo -- node /ruta/al/proyecto/main.js
```

### Con Claude Desktop u otro cliente

Añade esto a la configuración de servidores MCP:

```json
{
  "mcpServers": {
    "tiempo": {
      "command": "node",
      "args": ["/ruta/al/proyecto/main.js"]
    }
  }
}
```

Después, pregunta en lenguaje natural, por ejemplo: «¿Qué tiempo hace hoy en Madrid?».

## Cómo funciona

1. Geocodifica el nombre de la ciudad con la [Geocoding API de Open-Meteo](https://open-meteo.com/en/docs/geocoding-api).
2. Con las coordenadas obtenidas, consulta la [Forecast API](https://open-meteo.com/en/docs) pidiendo los valores diarios de temperatura máxima, mínima, media y humedad relativa media.
3. Devuelve el resultado como JSON en texto.

## Estructura

```
.
├── main.js         # Servidor MCP y definición de la herramienta
├── package.json
└── package-lock.json
```

## Dependencias

- [`@modelcontextprotocol/sdk`](https://www.npmjs.com/package/@modelcontextprotocol/sdk): SDK oficial de MCP
- [`zod`](https://www.npmjs.com/package/zod): validación del esquema de entrada

## Licencia

MIT. Autor: Adolfo González.
