import React, {useCallback, useContext, useEffect, useMemo, useState} from 'react'
import Tracker from '../app/Tracker'
import {raffleFilterFields, raffleFilterFieldsWinners} from '../data/filterFields'
import {FilterProvider} from '../context/FilterContext'
import Footer from '../nav/Footer'
import Nav from '../nav/Nav'
import usePageTitle from '../util/usePageTitle'
import useWindowSize from '../util/useWindowSize'
import RaffleDataProvider from './RaffleDataProvider.jsx'
import RaffleEntries from './RaffleEntries.jsx'
import RaffleHeader from './RaffleHeader.jsx'
import RaffleContext from './RaffleContext.jsx'
import AdminToolButtons from './AdminToolButtons.jsx'
import DBContext from '../app/DBContext.jsx'
import {useParams, useNavigate} from 'react-router-dom'
import Link from '@mui/material/Link'

function RaffleRoute() {

    const {allPots, allCharities, raflState, raflYear, setRaflYear, raffleAdminRole} = useContext(RaffleContext)
    if (!allPots || !allCharities) return null
    const {winnerData} = useContext(DBContext)

    usePageTitle(raflYear === '2027' ? 'RAFL Prizes' : `RAFL Prizes - ${raflYear}`)

    const navigate = useNavigate()
    const {year} = useParams()
    const [init, setInit] = useState(false)
    useEffect(() => {
        if (!init && year && ['2026','2027'].includes(year) && raflYear !== year) {
            setRaflYear(year)
            setInit(true)
        }
    }, [year, setRaflYear, raflYear, init])

    const allEntries = useMemo(() => allPots.filter(entry => entry.year === parseInt(raflYear)), [allPots, raflYear])

    const currentFilterFields = Object.keys(winnerData).length > 0
        ? raffleFilterFieldsWinners
        : raffleFilterFields

    const {isMobile} = useWindowSize()

    const extras = (
            <React.Fragment>
                {!isMobile && <div style={{flexGrow: 1, minWidth: '10px'}}/>}
                <AdminToolButtons/>
            </React.Fragment>
    )
    const extrasTwo = undefined

    const sideSpacing = !isMobile ? 0 : 8
    const style = {
        maxWidth: 700,
        marginLeft: 'auto',
        marginRight: 'auto',
        paddingLeft: sideSpacing,
        paddingRight: sideSpacing
    }

    let navTitle = raflState === 'post'
        ? 'RAFL 2027 has ended'
        : ['live', 'setup'].includes(raflState) || !isMobile
            ? 'RAFL 2027!'
            : 'Announcing RAFL 2027!'

    const changeYear = useCallback((year) => {
        if (year && ['2026','2027'].includes(year) && raflYear !== year) {
            setRaflYear(year)
            navigate(`/rafl/year/${year}`)
        }
    }, [navigate, raflYear, setRaflYear])

    return (
        <FilterProvider filterFields={currentFilterFields}>
            <RaffleDataProvider allEntries={allEntries} filterFields={currentFilterFields}>
                <div style={style}>
                    <Nav title={navTitle} extras={extras} extrasTwo={extrasTwo}/>
                    {(raffleAdminRole || year) &&
                        <div style={{fontSize: '0.85rem', fontWeight: 400, display: 'flex', justifyContent: 'right', marginTop: 4}}>
                            <Link onClick={() => changeYear('2026')} style={{fontWeight: raflYear === '2026' ? 700 : 400}}>2026</Link>
                            &nbsp;•&nbsp;
                            <Link onClick={() => changeYear('2027')} style={{fontWeight: raflYear === '2027' ? 700 : 400}}>2027</Link>
                        </div>
                    }
                    <RaffleHeader page={'pots'}/>

                    <RaffleEntries/>

                    <Footer/>
                    <Tracker feature='rafl'/>
                </div>
            </RaffleDataProvider>
        </FilterProvider>
    )
}

export default RaffleRoute
