import React, {useCallback} from 'react'
import {enqueueSnackbar} from 'notistack'
import LinkIcon from '@mui/icons-material/Link'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import entryName from './entryName'
import {useMatches} from 'react-router-dom'

function CopyLinkToEntryButton({entry, nameType}) {
    const isClassification = useMatches().some(match => match.handle?.route === 'classification')

    const handleClick = useCallback(async () => {
        const name =  entryName(entry, nameType)
        const safeName = name.replace(/[\s/]/g, '_').replace(/\W/g, '')
        const hostname = `${window.location.protocol}//${window.location.host}`
        const link = !isClassification
            ? `https://share.lpubelts.com/?id=${entry.id}&name=${safeName}`
            : `${hostname}/#/classification?id=${entry.id}&name=${safeName}`
        await navigator.clipboard.writeText(link)
        enqueueSnackbar('Link to entry copied to clipboard.')
    }, [entry, isClassification, nameType])

    return (
        <Tooltip title='Copy Link to Entry' arrow disableFocusListener>
            <IconButton onClick={handleClick}>
                <LinkIcon/>
            </IconButton>
        </Tooltip>
    )
}

export default CopyLinkToEntryButton
