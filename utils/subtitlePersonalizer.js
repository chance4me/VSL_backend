import { subtitleTemplates } from '../data/subtitleTemplates.js'

export const personalizeAllSubtitles = (userData, astrologyData) => {
  const name = userData?.name || '[NAME]'
  const concern = userData?.concern || '[CONCERN]'
  const sunSign = astrologyData?.sun?.sign || '[SUN SIGN]'
  const risingSign = astrologyData?.rising?.sign || '[RISING SIGN]'
  const moonSign = astrologyData?.moon?.sign || '[MOON SIGN]'

  const formatDate = (dateString) => {
    if (!dateString) return '[DOB]'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const formatTime = (timeString) => {
    if (!timeString) return '[TOB]'
    const [hours, minutes] = timeString.split(':')
    const hour = parseInt(hours, 10)
    const minute = parseInt(minutes, 10)
    const period = hour >= 12 ? 'PM' : 'AM'
    const displayHour = hour % 12 || 12
    return `${displayHour}:${minute.toString().padStart(2, '0')} ${period}`
  }

  const dob = formatDate(userData?.dateOfBirth)
  const tob = formatTime(userData?.timeOfBirth)
  const cob = userData?.birthLocation?.name || '[COB]'

  const personalizeText = (text) => {
    return text
      .replace(/\[NAME\]/g, name)
      .replace(/\[CONCERN\]/g, concern)
      .replace(/\[SUN SIGN\]/g, sunSign)
      .replace(/\[RISING SIGN\]/g, risingSign)
      .replace(/\[MOON SIGN\]/g, moonSign)
      .replace(/\[DOB\]/g, dob)
      .replace(/\[TOB\]/g, tob)
      .replace(/\[COB\]/g, cob)
  }

  const replacePlaceholdersInLayout = (layout) => {
    if (!layout || !layout.sections) {
      return layout
    }

    const updatedSections = layout.sections.map((section) => {
      const updated = { ...section }

      // Handle text segments
      if (section.segments) {
        updated.segments = section.segments.map((segment) => {
          let text = segment.text
          if (segment.placeholder) {
            text = personalizeText(text)
          }
          return { ...segment, text }
        })
      }

      // Handle birth-info-card columns
      if (section.columns) {
        updated.columns = section.columns.map((column) => {
          let value = column.value
          if (column.placeholder) {
            value = personalizeText(value)
          }
          return { ...column, value }
        })
      }

      return updated
    })

    return {
      ...layout,
      sections: updatedSections,
    }
  }

  const personalizedScenes = {}
  
  for (const [sceneId, sceneData] of Object.entries(subtitleTemplates)) {
    personalizedScenes[sceneId] = {
      screens: sceneData.screens.map(screen => {
        const subtitle = {
          ...screen.subtitle,
          text: personalizeText(screen.subtitle.text),
        }

        if (subtitle.layout) {
          subtitle.layout = replacePlaceholdersInLayout(subtitle.layout)
        }

        return {
          screenId: screen.screenId,
          subtitle,
        }
      }),
    }
  }

  return personalizedScenes
}

export const personalizeSubtitles = (sceneId, userData, astrologyData) => {
  const templates = subtitleTemplates[sceneId]
  if (!templates || !templates.screens) {
    return []
  }

  const name = userData?.name || '[NAME]'
  const concern = userData?.concern || '[CONCERN]'
  const sunSign = astrologyData?.sun?.sign || '[SUN SIGN]'
  const risingSign = astrologyData?.rising?.sign || '[RISING SIGN]'
  const moonSign = astrologyData?.moon?.sign || '[MOON SIGN]'

  const formatDate = (dateString) => {
    if (!dateString) return '[DOB]'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const formatTime = (timeString) => {
    if (!timeString) return '[TOB]'
    const [hours, minutes] = timeString.split(':')
    const hour = parseInt(hours, 10)
    const minute = parseInt(minutes, 10)
    const period = hour >= 12 ? 'PM' : 'AM'
    const displayHour = hour % 12 || 12
    return `${displayHour}:${minute.toString().padStart(2, '0')} ${period}`
  }

  const dob = formatDate(userData?.dateOfBirth)
  const tob = formatTime(userData?.timeOfBirth)
  const cob = userData?.birthLocation?.name || '[COB]'

  return templates.screens.map(screen => ({
    ...screen.subtitle,
    text: screen.subtitle.text
      .replace(/\[NAME\]/g, name)
      .replace(/\[CONCERN\]/g, concern)
      .replace(/\[SUN SIGN\]/g, sunSign)
      .replace(/\[RISING SIGN\]/g, risingSign)
      .replace(/\[MOON SIGN\]/g, moonSign)
      .replace(/\[DOB\]/g, dob)
      .replace(/\[TOB\]/g, tob)
      .replace(/\[COB\]/g, cob),
  }))
}

export const getFullTextFromSubtitles = (subtitles) => {
  return subtitles.map(s => s.text).join(' ')
}
