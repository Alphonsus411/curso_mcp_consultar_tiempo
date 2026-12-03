import {McpServer} from "@modelcontextprotocol/sdk/server/mcp.js";
import {StdioServerTransport} from "@modelcontextprotocol/sdk/server/stdio.js";
import {z} from "zod";


const server = new McpServer({
    name: "servidor_mcp_consultar_tiempo",
    version: "1.0.0", 
});


server.registerTool("consultar_tiempo_ciudad",
    {
        title: "Consultar tiempo de una ciudad",
        description: "Devuelve el resumen diario del tiempo (temperatura máxima, mínima y media, y humedad media) de una ciudad para los 7 días anteriores y el día de hoy. No incluye previsión ni la temperatura en tiempo real",
        inputSchema: z.object({
            ciudad: z
                .string()
                .min(2, "El nombre de la ciudad debe tener al menos 2 caracteres")
                .max(100, "El nombre de la ciudad no puede exceder los 100 caracteres")
                .describe("Nombre de la ciudad a consultar"),
        }),
    },
    async ({ciudad}) => {

        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(ciudad)}&count=1&language=es&format=json`;
        const geoResponse = await fetch(geoUrl);

        if (!geoResponse.ok) {
            throw new Error(`Error al obtener las coordenadas de la ciudad: ${geoResponse.statusText}`);
        }

            const geoData = await geoResponse.json();

            if (!geoData.results || geoData.results.length === 0) {
                throw new Error(`No se encontraron resultados para la ciudad: ${ciudad}`);
            }

                let { latitude, longitude } = geoData.results[0];

                const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=temperature_2m_max,temperature_2m_min,temperature_2m_mean,relative_humidity_2m_mean&past_days=7&forecast_days=1&timezone=auto`;
                const weatherResponse = await fetch(weatherUrl);

                if (!weatherResponse.ok) {
                    throw new Error(`Error al obtener el tiempo de la ciudad: ${weatherResponse.statusText}`);
                }

                const weatherData = await weatherResponse.json();
                const { time, temperature_2m_max, temperature_2m_min, temperature_2m_mean, relative_humidity_2m_mean } = weatherData.daily;
                const units = weatherData.daily_units;

                const dias = time.map((fecha, i) => ({
                    fecha,
                    temperatura_max: `${temperature_2m_max[i]}${units.temperature_2m_max}`,
                    temperatura_min: `${temperature_2m_min[i]}${units.temperature_2m_min}`,
                    temperatura_media: `${temperature_2m_mean[i]}${units.temperature_2m_mean}`,
                    humedad_media: `${relative_humidity_2m_mean[i]}${units.relative_humidity_2m_mean}`,
                }));

                const { name, country } = geoData.results[0];

                return {
                    content: [{
                        type: "text",
                        text: JSON.stringify({ ciudad: name, pais: country, dias }, null, 2),
                    }],
                };
            }
        
    
);





const transport = new StdioServerTransport();

await server.connect(transport);