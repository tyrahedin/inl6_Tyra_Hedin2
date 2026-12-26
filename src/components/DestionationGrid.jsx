"use strict";
import { useEffect, useState } from 'react'
import { Link } from 'react-router'

const featuredCountries = [
    'italy',
    'japan',
    'greece',
    'south africa',
    'sweden',
    'india',
    'norway',
    'finland'
    
]

function DestinationGrid({ searchTerm }) {
    const [destinations, setDestinations] = useState ([])
    const [weatherData, setWeatherData] = useState (null)


    useEffect (() => {
        const placeName = searchTerm.trim()
        setWeatherData(null)

        if (placeName.length < 2) return

        const timer = setTimeout(() => {
            fetch(
                `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(placeName)}&count=1&language=en&format=json`
            )
            .then((response) => response.json())
            .then((result) => {
                const place = result.results?.[0]

                if (!place) {
                    throw new Error(`Hittade ingen plats för "${placeName}"`)
                }

                return fetch(
                 `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,weather_code&timezone=auto`   
                )

            })
            .then((response) => response.json())
            .then((weather) => setWeatherData(weather.current))
            .catch((error) =>
                console.error('Kunde inte hämta plats eller väder', error)
        )
        }, 400)
    
          return ()  => clearTimeout(timer)
        }, [searchTerm])
  
        useEffect(() => {
    fetch ('https://countriesnow.space/api/v0.1/countries/capital').then((response) =>
        response.json())
        .then((result) =>
    setDestinations(result.data))
        .catch((error) =>
        console.error('Kunde inte hämta länder:', error)
        )
    }, [])


    const normalizedSearch = 
    searchTerm.trim().toLowerCase()


    const filteredDestinations =
    destinations.filter((destination) => {
        const name = destination.name.toLowerCase()
        const capital = (destination.capital || '').toLowerCase()
    
    const matchesSearch =
    name.includes(normalizedSearch) ||
    capital.includes(normalizedSearch)

    if (normalizedSearch === '') {
        return featuredCountries.includes(name)
    }

    return matchesSearch
});

return (
    <section className="destinations">
        <p className="eyebrow">A GOOD PLACE TO BEGIN</p>
        <h2>Often explored</h2>
        {weatherData && (
            <p>Current temperature in {searchTerm}: {weatherData.temperature_2m} °C</p>
        )

        }

        <div className="destination-grid">
            {filteredDestinations.length > 0 ? 
        filteredDestinations.map((destination) => (
        <article className="destination-card" key={destination.name}>
        <Link
        className="destination-card-button"
        to=
        {`/destination/${encodeURIComponent(destination.name.toLowerCase())}`}
        state={{ destination }}
        >
            <span aria-hidden="true">✈</span>
            <p>{destination.capital}</p>
            <h3>{destination.name}</h3>
        </Link>

    </article>
)) : (
            <p>No destinations found. Try another search.</p>
        )}
    </div>
    </section>
    )
}

export default DestinationGrid