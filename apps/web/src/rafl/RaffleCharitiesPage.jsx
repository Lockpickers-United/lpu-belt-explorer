import React, {useCallback, useContext} from 'react'
import DataContext from '../context/DataContext.jsx'
import NoEntriesCard from '../locks/NoEntriesCard.jsx'
import Link from '@mui/material/Link'
import useWindowSize from '../util/useWindowSize.jsx'
import RaffleSearchBar from './RaffleSearchBar.jsx'
import RaffleContext from './RaffleContext.jsx'
import RaffleHiddenDialog from './RaffleHiddenDialog.jsx'
import DataTableSort from '../misc/DataTableSort.jsx'
import ExportButtonGeneric from '../misc/ExportButtonGeneric.jsx'
import {useAccess} from '../app/AccessContext.jsx'

function RaffleCharitesPage() {
    const {visibleEntries} = useContext(DataContext)
    const {raflState} = useContext(RaffleContext)
    const {accessInfo} = useAccess()

    const openInNewTab = useCallback((url) => {
        window.open(url, '_blank', 'noopener,noreferrer')
    }, [])

    const {isMobile} = useWindowSize()
    const currTextDesc = raflState === 'live' ? 'So Far' : 'Donations'
    const prevText = !isMobile ? '2026 Donations' : '2026'
    const currText = !isMobile ? `2027 ${currTextDesc}` : '2027'

    const shortName = useCallback((charity) => {
        const nameLength = !isMobile ? 99 : 99
        let charityName = charity?.name ? charity?.name.substring(0, nameLength) : 'unknown'
        return charity?.name?.length < nameLength ? charityName : charityName + '...'
    }, [isMobile])

    const showTotals = true
    let totalDonations2024 = 0
    let totalDonations2025 = 0
    let totalDonations2026 = 0
    let totalDonations = 0

    const rows = visibleEntries.map(charity => {
        totalDonations2024 += charity.donations2024 || 0
        totalDonations2025 += charity.donations2025 || 0
        totalDonations2026 += charity.donations2026 || 0
        totalDonations += charity.donations || 0
        return {
            ...charity,
            displayName: shortName(charity)
        }
    })

    const totalsRow = showTotals
        ? {
            displayName: 'TOTAL',
            donations2024: new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                maximumSignificantDigits: 5
            }).format(totalDonations2024),
            donations2025: new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                maximumSignificantDigits: 5
            }).format(totalDonations2025),
            donations2026: new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                maximumSignificantDigits: 5
            }).format(totalDonations2026),
            donations: new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                maximumSignificantDigits: 5
            }).format(totalDonations)
        }
        : undefined

    const columns = [
        {id: 'displayName', align: 'left', name: 'Charity Name'},
        {id: 'donations2026', name: prevText, align: 'center', displayField: 'donations2026text', descending: true}
    ]

    if (raflState !== 'preview') {
        columns.push({
            id: 'donations',
            name: currText,
            align: 'center',
            displayField: 'donationsText',
            descending: true
        })
    }

    const defaultSort = 'displayName'
    const tableWidth = '100%'
    const tableData = {columns, rows, defaultSort, sortable: true, wrap: true}

    const linkFunction = useCallback((id, string) => {
        const charity = visibleEntries.find(c => {
            return shortName(c) === string
        })
        if (!charity) return string
        const url = charity.url || `https://www.google.com/search?q=${encodeURIComponent(charity.name)}`
        return id === 'displayName'
            ? <Link onClick={() => openInNewTab(url)}
                    style={{color: '#fff', fontWeight: 700}}>{string}</Link>
            : string
    }, [openInNewTab, shortName, visibleEntries])

    return (
        <React.Fragment>
            <div style={{paddingBottom: 32, width: tableWidth}}>
                <RaffleSearchBar label='All Approved Charities' sortValues={null}/>
                {visibleEntries.length === 0
                    ? <NoEntriesCard label='Charities'/>
                    : <DataTableSort tableData={tableData} tableWidth={tableWidth} linkFunction={linkFunction} totalsRow={totalsRow}/>
                }
            </div>

            {accessInfo?.roles?.raflAdmin && (
                <ExportButtonGeneric
                    exportData={{
                        data: rows,
                        csvHeaders: [{id: 'id'}, {name: 'name'}, {donations: 'donations'}],
                        textButton: true
                    }}
                    disabled={!rows}
                />
            )}

            <RaffleHiddenDialog/>
        </React.Fragment>
    )
}

export default RaffleCharitesPage
