import FileDownloadIcon from '@mui/icons-material/FileDownload'
import ListIcon from '@mui/icons-material/List'
import CodeIcon from '@mui/icons-material/Code'
import IconButton from '@mui/material/IconButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Tooltip from '@mui/material/Tooltip'
import {enqueueSnackbar} from 'notistack'
import React, {useCallback, useState} from 'react'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import download from '../util/download'
import Button from '@mui/material/Button'
import {json2csv} from 'json-2-csv'

export default function ExportButtonGeneric({exportData, clipboardExtra, disabled}) {
    const [anchorEl, setAnchorEl] = useState(null)
    const open = Boolean(anchorEl)
    const handleOpen = useCallback(event => setAnchorEl(event.currentTarget), [])
    const handleClose = useCallback(() => setAnchorEl(null), [])
    const {
        data = [],
        csvHeaders = [],
        clipboardContent,
        clipboardHeaders,
        clipboardFormat,
        filename = 'export',
        textButton = false,
        formats = ['clipboard', 'csv', 'json'],
        separator = ' | '
    } = exportData

    const handleExportJson = useCallback(() => {
        const jsonData = JSON.stringify(data, null, 2)
        handleClose()
        download(filename + '.json', jsonData)
        enqueueSnackbar(`Export downloaded as ${filename}.json`)
    }, [data, filename, handleClose])

    const handleExportClipboard = useCallback(() => {
        const exportHeaders = clipboardHeaders || csvHeaders
        const headerRow = exportHeaders?.reduce((acc, col) => {
            Object.keys(col).forEach(key => {
                acc[key] = col[key].trim()
            })
            return acc
        }, {})

        const _csvValues = data?.reduce((acc, row) => {
            const rowValues = Object.keys(headerRow).map(header => row[header].trim())
            acc.push(rowValues)
            return acc
        }, [])

        const clipboardData = data.map(row => {
            const rowValues = Object.keys(headerRow).map(header => row[header].trim())
            return clipboardFormat
                ? clipboardFormat(row, exportHeaders)
                : rowValues.join(separator)
        })

        handleClose()

        const clipboardText = clipboardContent
            ? clipboardContent
            : Object.keys(headerRow).join(separator) + '\n' + clipboardData.join('\n')
        console.log('clipboardText', clipboardText)

        navigator.clipboard.writeText(clipboardText).then()
        enqueueSnackbar('Export copied to clipboard.')
    }, [clipboardContent, clipboardFormat, clipboardHeaders, csvHeaders, data, handleClose, separator])

    const handleClipboardExtra = useCallback(() => {
        navigator.clipboard.writeText(clipboardExtra?.content).then()
        enqueueSnackbar(`${clipboardExtra?.name} copied to clipboard.`)
    }, [clipboardExtra])

    const handleExportCsv = useCallback(() => {
        const csvData = data.map(datum => {
            return csvHeaders.reduce((acc, header) => {
                Object.entries(header).forEach(([key, value]) => {
                    acc[value] = datum[key] ? String(datum[key]).trim() : ''
                })
                return acc
            }, {})
        })
        handleClose()
        download(`${filename}.csv`, json2csv(csvData))
        enqueueSnackbar(`Export downloaded as ${filename}.csv`)
    }, [csvHeaders, data, filename, handleClose])

    const colors = !disabled
        ? {
            color: '#ddd',
            borderColor: '#aaa'
        }
        : {}


    return (
        <React.Fragment>
            {textButton
                ? <Tooltip title='Export' arrow disableFocusListener>
                    <Button variant='outlined' size='small' onClick={handleOpen} disabled={disabled}
                            style={{...colors, width: 95, height: 32}} startIcon={<FileDownloadIcon/>}>
                        Export
                    </Button>
                </Tooltip>
                : <Tooltip title='Export' arrow disableFocusListener>
                    <IconButton onClick={handleOpen} style={{width: 32, height: 32}} disabled={disabled}>
                        <FileDownloadIcon/>
                    </IconButton>
                </Tooltip>
            }
            <Menu
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
            >
                {!textButton &&
                    <MenuItem disabled>
                        <ListItemIcon>
                            <FileDownloadIcon fontSize='small'/>
                        </ListItemIcon>
                        <ListItemText>Export</ListItemText>
                    </MenuItem>
                }
                {formats.includes('clipboard') &&
                    <MenuItem onClick={handleExportClipboard}>
                        <ListItemIcon>
                            <ContentCopyIcon fontSize='small'/>
                        </ListItemIcon>
                        <ListItemText>Copy to clipboard</ListItemText>
                    </MenuItem>
                }
                {formats.includes('csv') &&
                    <MenuItem onClick={handleExportCsv}>
                        <ListItemIcon>
                            <ListIcon fontSize='small'/>
                        </ListItemIcon>
                        <ListItemText>CSV</ListItemText>
                    </MenuItem>
                }
                {formats.includes('json') &&
                    <MenuItem onClick={handleExportJson}>
                        <ListItemIcon>
                            <CodeIcon fontSize='small'/>
                        </ListItemIcon>
                        <ListItemText>JSON</ListItemText>
                    </MenuItem>
                }
                {clipboardExtra &&
                    <MenuItem onClick={handleClipboardExtra}>
                        <ListItemIcon>
                            <ContentCopyIcon fontSize='small'/>
                        </ListItemIcon>
                        <ListItemText style={{fontStyle: 'italic'}}>{clipboardExtra?.name}</ListItemText>
                    </MenuItem>
                }
            </Menu>
        </React.Fragment>
    )
}