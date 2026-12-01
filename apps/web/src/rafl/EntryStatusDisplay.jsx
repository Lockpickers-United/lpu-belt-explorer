import React from 'react'
import {useCountdown} from '../util/useCountdown.jsx'
import dayjs from 'dayjs'

export default function EntryStatusDisplay({entry}) {
    if (!entry.isNew && !entry.endDate) return null

    const {
        remaining,
        formattedTime
    } = useCountdown({endTime: entry.endDate ? dayjs(entry.endDate).valueOf() : undefined})

    // (entry.isEndingSoon || dayjs(entry.endDate).isBefore(dayjs())) &&

    if (entry.isNew && !entry.isEndingSoon) {
        return (
            <div style={{
                fontSize: '0.85rem', fontWeight: 700, marginLeft: 8, padding: '1px 4px',
                color: '#42b232', border: '#42b232 1px solid'
            }}>
                NEW
            </div>
        )
    } else if (remaining > 0 && entry.isEndingSoon) {
        return (
            <div style={{
                fontSize: '0.85rem', fontWeight: 700, marginLeft: 8, padding: '3px 6px',
                color: '#f54040', border: '#f54040 1px solid', textAlign: 'center', lineHeight: '1.2'
            }}>
                ENDS IN<br/>
                <span style={{whiteSpace: 'nowrap'}}>{formattedTime}</span>
            </div>
        )
    } else if (entry.isEnded) {
        return (
            <div style={{
                fontSize: '0.85rem', fontWeight: 700, marginLeft: 8, padding: '1px 6px',
                color: '#f54040', border: '#f54040 1px solid', textAlign: 'center'
            }}>
                ENDED
            </div>
        )
    }
}