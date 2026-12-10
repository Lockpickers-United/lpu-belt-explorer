import React, {useCallback, useContext, useDeferredValue, useMemo, useState} from 'react'
import DataContext from '../../context/DataContext.jsx'
import NoEntriesCard from '../../locks/NoEntriesCard.jsx'
import FilterContext from '../../context/FilterContext.jsx'
import RaffleEntry from '../RaffleEntry.jsx'
import RaffleExportButton from '../RaffleExportButton.jsx'
import RaffleSearchBar from '../RaffleSearchBar.jsx'
import {raffleSortFields} from '../../data/sortFields'
import AdvancedFilters from '../../filters/AdvancedFilters.jsx'
import RaffleContext from '../RaffleContext.jsx'
import TabsToolbar from '../../misc/TabsToolbar.jsx'

function RafflePotPreviewEntries({drawing = false}) {
    const {filters} = useContext(FilterContext)
    const [expanded, setExpanded] = useState(filters.id)
    const {expandAll} = useContext(DataContext)
    const {activePots=[]} = useContext(RaffleContext)

    const defExpanded = useDeferredValue(expanded)
    const handleExpand = useCallback(id => {
        setExpanded(id)
    }, [])

    const sortEntries = useMemo(() => {
        return activePots.sort((a, b) => a.contributedBy[0].localeCompare(b.contributedBy[0]) || a.title.localeCompare(b.title))
    }, [activePots])

    const tabs = useMemo(() => [
        {label: 'Pot Info', mobileLabel: 'Pot Info', value: '/rafl/contribute'},
        {label: 'Upload Photos', mobileLabel: 'Photos', value: '/rafl/photos'},
        {label: 'Pot Preview', mobileLabel: 'Preview', value: '/rafl/potpreview'}
    ], [])

    return (

        <div style={{
            maxWidth: 800, padding: 0,
            marginLeft: 'auto', marginRight: 'auto', marginTop: 16, marginBottom: 46, paddingLeft: 8
        }}>

            <TabsToolbar tabs={tabs} style={{marginBottom: 24}}/>

            <div style={{fontSize: '1.1rem', fontWeight: 400, margin: '20px 0px'}}>
                <strong>Please note:</strong> newly submitted pots and photos will not appear until they
                are manually added to the database.
            </div>

            <RaffleSearchBar label='Raffle Pots' sortValues={raffleSortFields} entryCount={activePots.length}/>
            <AdvancedFilters/>
            {activePots.length === 0 && <NoEntriesCard label='Rafl Pots'/>}

            {sortEntries.map(entry =>
                <RaffleEntry
                    key={entry.id}
                    entry={entry}
                    onExpand={handleExpand}
                    expanded={entry.id === defExpanded || !!expandAll}
                    drawing={drawing}
                />
            )}

            <div style={{marginLeft: 'auto', marginRight: 'auto', justifyItems: 'center', marginTop: 30}}>
                <RaffleExportButton text={true}/>
            </div>

        </div>
    )
}

export default RafflePotPreviewEntries
