import React, {useCallback, useContext, useEffect, useMemo, useState} from 'react'
import {useLocalStorage} from 'usehooks-ts'
import dayjs from 'dayjs'
import AuthContext from './AuthContext.jsx'

const AccessContext = React.createContext(undefined)

const roleLevels = {
    owner: 100,
    admin: 99,
    classificationAdmin: 95,
    raflAdmin: 95,
    lpuMod: 90,
    blackBelt: 70,
    classificationTeam: 60,
    beltRequestTeam: 60,
    qaUser: 20
}

const emptyRoles = Object.keys(roleLevels).reduce((acc, role) => ({
    ...acc,
    [role]: false
}), {})

const getHighestRoleLevel = roles => Math.max(
    0,
    ...Object.entries(roleLevels)
        .filter(([role]) => roles[role])
        .map(([, level]) => level)
)

const getActiveRole = enabledRoles => Object.entries(roleLevels)
    .filter(([role]) => enabledRoles[role])
    .sort(([, firstLevel], [, secondLevel]) => secondLevel - firstLevel)[0]?.[0] || null

const isEnabledToday = enabledAt => {
    const enabledDate = dayjs(enabledAt)
    return enabledDate.isValid() && enabledDate.isSame(dayjs(), 'day')
}

export function AccessProvider({children}) {
    const {authLoaded, isLoggedIn, user, userClaims = []} = useContext(AuthContext)
    const [adminPreference, setAdminPreference] = useLocalStorage('adminEnabled', false)
    const [qaUserEnabledAt, setQaUserEnabledAt] = useLocalStorage('qaUserEnabledAt', '')
    const [preview, setPreview] = useState(null)
    const [, setExpirationTick] = useState(0)

    const claimedRoles = useMemo(() => {
        if (!authLoaded || !isLoggedIn || !user?.uid) return emptyRoles

        const claims = new Set(userClaims)
        return {
            owner: claims.has('owner'),
            admin: claims.has('admin'),
            classificationAdmin: claims.has('classificationAdmin') || claims.has('admin') || claims.has('owner'),
            raflAdmin: claims.has('raflAdmin') || claims.has('admin'),
            lpuMod: claims.has('lpuMod') || claims.has('admin'),
            blackBelt: claims.has('blackBelt') || claims.has('admin'),
            classificationTeam: claims.has('blackBelt') || claims.has('classificationTeam') || claims.has('admin') || claims.has('owner'),
            beltRequestTeam: claims.has('beltRequestTeam') || claims.has('admin') || claims.has('owner'),
            qaUser: claims.has('qaUser') || claims.has('admin')
        }
    }, [authLoaded, isLoggedIn, user?.uid, userClaims])

    const previewRole = import.meta.env.DEV && preview && preview.uid === user?.uid &&
    (preview.role === 'none' || claimedRoles[preview.role])
        ? preview.role
        : null

    const roles = useMemo(() => {
        if (!previewRole) return claimedRoles
        if (previewRole === 'none') return emptyRoles
        if (previewRole === 'admin') {
            return claimedRoles
        }

        return {
            ...emptyRoles,
            [previewRole]: true,
            ...(previewRole === 'blackBelt' ? {classificationTeam: true} : {})
        }
    }, [claimedRoles, previewRole])

    const adminEnabled = roles.admin && adminPreference === true
    const qaUserEnabled = roles.qaUser && isEnabledToday(qaUserEnabledAt)

    const enabledRoles = useMemo(() => ({
        admin: adminEnabled,
        qaUser: qaUserEnabled
    }), [adminEnabled, qaUserEnabled])

    const features = useMemo(() => {
        return {
            entryActionBar: getHighestRoleLevel(roles) >= 50,
            classificationVote: ['admin', 'classificationAdmin', 'lpuMod', 'classificationTeam', 'owner'].some(role => roles[role]),
            classificationAdmin: ['admin', 'classificationAdmin', 'owner'].some(role => roles[role]),
            raflAdmin: ['admin', 'raflAdmin', 'owner'].some(role => roles[role]),
            scorecardVideos: ['admin', 'lpuMod'].some(role => roles[role]),
            manageRequests: ['admin', 'classificationAdmin'].some(role => roles[role]),
            qaTools: enabledRoles.qaUser || roles.admin
        }
    }, [enabledRoles, roles])

    const dailyRoleExpiration = useMemo(() => {
        if (!enabledRoles.qaUser) return null
        return Math.max(0, dayjs().endOf('day').diff(dayjs()) + 1)
    }, [enabledRoles.qaUser])

    useEffect(() => {
        if (dailyRoleExpiration === null) return undefined
        const timeout = window.setTimeout(() => {
            setExpirationTick(current => current + 1)
        }, dailyRoleExpiration)
        return () => window.clearTimeout(timeout)
    }, [dailyRoleExpiration])

    const getHighestRole = useCallback((roles) => Object.entries(roleLevels)
            .filter(([role]) => roles[role])
            .sort(([, firstLevel], [, secondLevel]) => secondLevel - firstLevel)[0]?.[0] || null,
        []
    )

    const accessInfo = useMemo(() => ({
        roles: roles ?? {},
        highestRole: getHighestRole(roles),
        enabledRoles: enabledRoles ?? {},
        features: features ?? {},
        level: getHighestRoleLevel(roles),
        enabledLevel: getHighestRoleLevel(enabledRoles),
        activeRole: getActiveRole(enabledRoles),
        previewRole,
        availablePreviewRoles: import.meta.env.DEV && isLoggedIn
            ? Object.keys(roleLevels).filter(role => claimedRoles[role])
            : []
    }), [claimedRoles, enabledRoles, features, getHighestRole, isLoggedIn, previewRole, roles])

    const setAccessPreview = useCallback(role => {
        if (!import.meta.env.DEV || !isLoggedIn || !user?.uid) return
        if (role !== null && role !== 'none' && !claimedRoles[role]) return
        setPreview(role === null ? null : {uid: user.uid, role})
    }, [claimedRoles, isLoggedIn, user?.uid])

    const toggleRoleEnabled = useCallback(role => {
        if (role === 'admin') {
            setAdminPreference(current => roles.admin && current !== true)
        } else if (role === 'qaUser') {
            setQaUserEnabledAt(roles.qaUser && !enabledRoles.qaUser ? dayjs().toISOString() : '')
        }
    }, [enabledRoles.qaUser, roles.admin, roles.qaUser, setAdminPreference, setQaUserEnabledAt])

    const value = useMemo(() => ({
        accessInfo,
        setAccessPreview,
        toggleRoleEnabled
    }), [accessInfo, setAccessPreview, toggleRoleEnabled])

    return (
        <AccessContext.Provider value={value}>
            {children}
        </AccessContext.Provider>
    )
}

export function useAccess() {
    const value = useContext(AccessContext)
    if (!value) {
        throw new Error('useAccess must be used within an AccessProvider')
    }
    return value
}

export default AccessContext
