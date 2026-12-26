"use strict";
import 'dotenv/config'
import express from 'express'
import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse } from 'csv-parse/sync'

const app = express()
const port = 3001
const currentDirectory = dirname(fileURLToPath(import.meta.url))
const airportsFile = join (currentDirectory, 'data', 'airports.csv')

const airportsCsv = await readFile(airportsFile, 'utf8')
const airports = parse(airportsCsv, {
    columns: true,
    skip_empty_lines:true,
})

app.get('/api/flights', async (req, res) => {
    const airport = String(req.query.airport || 'ARN')
    .trim()
    .toUpperCase()

 if (!/^[A-Z]{3}$/.test(airport)) {
    return res.status(400).json({ error: 'Använd en flygplatskod på tre bokstäver'})
 }  

 try {
    const makeApiUrl = (filterName) => {
        const apiUrl = new URL(
            'https://api.apilayer.net/aviationstack/v1/flights'
        )

        apiUrl.searchParams.set(
            'access_key',
            process.env.APILAYER_ACCESS_KEY
        )
        apiUrl.searchParams.set(filterName, airport)
        apiUrl.searchParams.set('limit', '5')

        return apiUrl
    }

    const [departureResponse, arrivalResponse] = await Promise.all([
        fetch(makeApiUrl('dep_iata')),
        fetch(makeApiUrl('arr_iata')),
    ])

    const [departureData, arrivalData] = await Promise.all([
        departureResponse.json(),
        arrivalResponse.json(),
    ])

    console.log('Avgångar:', departureResponse.status,
        departureData.error?.code,
        departureData.data?.length)
    
    console.log('Ankomster:', arrivalResponse.status,
        arrivalData.error?.code,
        arrivalData.data?.length)

    if (departureData.error || arrivalData.error) {
        return res.status(502).json({
            error: departureData.error || arrivalData.error,
        })
    }

    res.json({
        airport,
        departures: departureData.data ?? [],
        arrivals: arrivalData.data ?? [],
    })
} catch (error) {
    console.error('Kunde inte hämta flygdata', error)
    res.status(500).json({ error: 'Kunde inte hämta flygdata' })
}
})

function normalize(value = '') {
    return value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()
}

app.get('/api/airports', (req, res) => {
    const search = normalize(String(req.query.search || ''))

    if (search.length < 2) {
        return res.status(400).json({
            error: 'Sök efter en ort med minst två bokstäver.',
        })
    }

    const matchingAirports = airports
        .filter((airport) =>
            airport.iata_code &&
            airport.scheduled_service === 'yes' &&
            airport.municipality
        )
        .filter((airport) =>
            normalize(airport.municipality) === search || normalize(airport.name).startsWith(search + ' ')
        )
        .sort((a, b) => {
            const airportTypes = {
                large_airport: 1,
                medium_airport: 2,
                small_airport: 3,
            }

            return (airportTypes[a.type] || 4) - (airportTypes[b.type] || 4)
        })

    const airport = matchingAirports[0]

    if (!airport) {
        return res.status(404).json({
            error: `Hittade ingen flygplats med reguljär trafik i "${search}".`,
        })
    }

    res.json({
        iata: airport.iata_code,
        airportName: airport.name,
        city: airport.municipality,
        countryCode: airport.iso_country,
    })
})

app.listen(port, () => {
    console.log(`Servern kör på http://localhost:${port}`)
})