"use strict";
import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'

function DestinationPage() {
    const { country } = useParams()
    const { state } = useLocation()
    const destination = state?.destination

    const [flightInfo, setFlightInfo] = useState(null)
    const [flightLoading, setFlightLoading] = useState(false)
    const [flightError, setFlightError] = useState ('')

    useEffect(() => {
        if (!destination?.capital) return

        let cancelled = false

        async function loadFlights() {
            setFlightLoading(true)
            setFlightError('')

            try {
                const airportResponse = await fetch (
                    `/api/airports?search=${encodeURIComponent(destination.capital)}`

                )
                const airportResult = await airportResponse.json()

                if (!airportResponse.ok) {
                    throw new Error(airportResult.error || 'Kunde inte hitta flygplatsen')
                }
                const flightResponse = await fetch (
                    `/api/flights?airport=${encodeURIComponent(airportResult.iata)}`
                )
                const flightResult = await flightResponse.json()

                if (!flightResponse.ok) {
                    throw new Error(flightResult.error || 'Kunde inte hämta flygen'

                    )
                
            }
            if (!cancelled) setFlightInfo(flightResult)
            } catch (error) {
                if (!cancelled) setFlightError(error.message)
            } finally {
                if (!cancelled) setFlightLoading(false)
            }
        }

        loadFlights()

        return () => {
            cancelled = true
        }
    }, [destination])

    if (!destination) {
        return (
            <main className="destination-page">
                <Link to="/">← Tillbaka till utforska</Link>
                <h1>{country}</h1>
                <p>Öppna destinationen via ett kort för att se flyginformationen.</p>
            </main>
        )
    } 
    const departures = flightInfo?.departures ?? []
    const arrivals = flightInfo?.arrivals ?? []

    return (
        <main className='destination-page'>
            <Link to="/">Tillbaka till utforska</Link>

            <p aria-hidden="true">✈</p>
            <p>{destination.capital}</p>
            <h1>{destination.name}</h1>

            {flightLoading && <p>Hämtar flyg...</p>}
            {flightError && <p>{flightError}</p>}

            {flightInfo && !flightLoading && (
                <>
                <section>
                    <h2>Avgångar</h2>
                    {departures.length === 0
                    ? <p>Inga avgångar hittades.</p>
                : departures.map((flight, index) => (
                    <p key=
                    {`${flight.flight?.iata}-${index}`}>
                                                            {flight.airline?.name}  ·
                    {flight.flight?.iata}            
                                                {'→'}
                    {flight.arrival?.airport}

                                            </p>

                ))}
                </section>

                <section>
                    <h2>Ankomster</h2>
                    {arrivals.length === 0
                    ? <p>Inga ankomster hittades</p>
                :arrivals.map((flight, index)=> (
                                                    <p key=
                {`${flight.flight?.iata}-${index}`}>
                                                    {flight.airline?.name} · 
                {flight.flight?.iata}
                                                    {' från '}
                {flight.departure?.airport}
                                            </p>
            ))}
        </section>
     </>
     )}
    </main>
    )
} export default DestinationPage