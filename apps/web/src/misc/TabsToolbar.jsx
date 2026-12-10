import AppBar from '@mui/material/AppBar'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import React from 'react'
import useWindowSize from '../util/useWindowSize'
import {Link, useLocation} from 'react-router-dom'

export default function TabsToolbar({tabs, height = 42, style}) {

    const location = useLocation()

    const {isMobile} = useWindowSize()
    const padding = !isMobile ? '8px 16px' : '8px 12px'
    return (
        <AppBar position='relative' style={{boxShadow: 'none', ...style}}>
            <Tabs
                value={location.pathname}
                indicatorColor='secondary'
                centered
                textColor='inherit'
                style={{minHeight: height, height: height}}

            >
                {tabs.map((tab) =>
                    <Tab
                        key={tab.value}
                        label={!isMobile ? tab.label : tab.mobileLabel}
                        value={tab.value}
                        style={{padding, minHeight: height}}
                        component={Link}
                        to={tab.value}/>
                )}
            </Tabs>
        </AppBar>
    )
}
