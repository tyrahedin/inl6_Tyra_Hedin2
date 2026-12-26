"use strict";

function Hero({ onSearch}) {
    return (
        <section className="hero">
            <p className="eyebrow">YOUR WINDOW TO THE WORLD</p>
            <h1>The world is waiting for you.</h1>
            <p>Discover places, people and destinations.</p>
            <div className="hero-search">
            <label htmlFor="place-search">Where would you like to explore?</label>
            <input 
            id="place-search" 
            type="search" 
            placeholder="Try Sweden, Italy or Japan" onChange={(event) => onSearch(event.target.value)}/>
            <button type="button">Explore</button>
            </div>
        </section>
    )
}

export default Hero