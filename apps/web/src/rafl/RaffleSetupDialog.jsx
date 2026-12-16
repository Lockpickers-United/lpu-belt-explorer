import Dialog from '@mui/material/Dialog'
import AdminToolButtons from './AdminToolButtons.jsx'
import React, {useContext} from 'react'
import RaffleContext from './RaffleContext.jsx'
import RAFL2027 from '../resources/rafl-2027.jpg'
import Box from '@mui/material/Box'
import {useLocation} from 'react-router-dom'
import {useAccess} from '../app/AccessContext.jsx'

export default function RaffleSetupDialog() {
    const {raflState} = useContext(RaffleContext)
    const location = useLocation()
    const {accessInfo} = useAccess()

    const showDialog = raflState === 'setup'
        && !accessInfo?.roles?.raflAdmin
        && location.pathname !== '/rafl/contribute'
        && location.pathname !== '/rafl/photos'
        && location.pathname !== '/rafl/potpreview'
        && location.pathname !== '/rafl/year/2026'

    return (
        <Dialog open={showDialog}
                slotProps={{
                    backdrop: {style: {backgroundColor: '#000', opacity: 1}}
                }}
                sx={{
                    '.MuiDialog-paper': {
                        backgroundColor: '#000', opacity: 1, backgroundImage: 'none'
                    }
                }}>
            <div style={{textAlign: 'center', padding: 20, maxWidth: 400}}>
                <Box component='img' alt='Lock Pickers United' src={RAFL2027} style={{
                    marginLeft: 'auto', marginRight: 'auto', display: 'block',
                    width: '100%', margin: '30px 0px 30px'
                }}/>
                <br/>
                <div style={{fontSize: '1.2rem', marginBottom: 150}}>Stay tuned!</div>
                <br/>

                <AdminToolButtons/>
            </div>
        </Dialog>
    )

}
