"use strict";
import { useState } from 'react'
import './App.css'
import Header from './components/components/Header.jsx'
import Hero from './components/Hero.jsx'
import DestinationGrid from './components/DestionationGrid.jsx'
import { Routes, Route } from 'react-router'
import DestinationPage from './components/components/DestinationPage.jsx'

function App() {
  const [searchTerm, setSearchTerm] = useState('')
  return (
    <>
      <Header />

      <Routes>
        <Route 
        path="/"
        element={
      <main className="starter">
        <Hero onSearch={setSearchTerm} />
        <DestinationGrid searchTerm={searchTerm} />
      </main>   
        }
        />

        <Route
        path="/destination/:country"
        element={<DestinationPage />}
      />
      </Routes>
    </>
  )
}



export default App
