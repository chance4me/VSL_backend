export const subtitleTemplates = {
  'scene1-opening': {
    screens: [
      {
        screenId: 'screen-1',
        subtitle: {
          id: 'subtitle-1',
          text: 'Thank you for requesting your personalized natal chart reading, [NAME]. Over the next few minutes, we will explore the planetary positions at your exact time and place of birth, unlocking hidden truths about your personality, life purpose, and innate strengths.',
          position: 'center',
          layout: {
            type: 'hero',
            sections: [
              {
                id: 'section-title',
                position: 'top',
                alignment: 'center',
                background: false,
                margin: { top: '1.5rem' },
                segments: [
                  {
                    text: 'Thank You For Requesting\nYour Personalized Natal Chart\nReading, ',
                    style: {
                      color: '#FFFFFF',
                      fontSize: '2.75rem',
                      fontWeight: 'normal',
                      textShadow: '0 2px 8px rgba(0,0,0,0.8)',
                    },
                  },
                  {
                    text: '[NAME]',
                    style: {
                      color: '#FAED7D',
                      fontSize: '2.75rem',
                      fontWeight: 'bold',
                      textShadow: '0 2px 8px rgba(0,0,0,0.8)',
                    },
                    placeholder: true,
                  },
                ],
              },
              {
                id: 'section-birth-info',
                position: 'center',
                alignment: 'center',
                sectionType: 'birth-info-card',
                background: true,
                margin: { top: '-4rem' },
                columns: [
                  { label: 'DATE OF BIRTH', value: '[DOB]', placeholder: true },
                  { label: 'CITY OF BIRTH', value: '[COB]', placeholder: true },
                  { label: 'TIME OF BIRTH', value: '[TOB]', placeholder: true },
                ],
              },
              {
                id: 'section-description',
                position: 'bottom',
                alignment: 'center',
                background: false,
                margin: { bottom: '1.5rem' },
                segments: [
                  {
                    text: 'Over the next few minutes, we will explore the planetary positions at your\nexact time and place of birth, unlocking hidden truths about your personality,\nlife purpose, and innate strengths',
                    style: {
                      color: '#FFFFFF',
                      fontSize: '1.125rem',
                      fontWeight: 'normal',
                      fontStyle: 'italic',
                      textShadow: '0 1px 4px rgba(0,0,0,0.8)',
                    },
                  },
                ],
              },
            ],
          },
        },
      },
      {
        screenId: 'screen-2',
        subtitle: {
          id: 'subtitle-2',
          text: '[NAME], Your natal chart is a picture of the sky at the moment you were born.',
          position: 'bottom',
        },
      },
      {
        screenId: 'screen-3',
        subtitle: {
          id: 'subtitle-3',
          text: 'It tells a story of who you are, the energy you carry with you, and what you are here to master in your life.',
          position: 'bottom',
        },
      },
      {
        screenId: 'screen-4',
        subtitle: {
          id: 'subtitle-4',
          text: 'This is why many people refer to it as the user manual for your soul.',
          position: 'bottom',
        },
      },
      {
        screenId: 'screen-5',
        subtitle: {
          id: 'subtitle-5',
          text: 'Your natal chart is formed by three core placements – your Sun, Rising, and Moon – and each one reveals a different layer of who you are.',
          position: 'bottom',
        },
      },
      {
        screenId: 'screen-6',
        subtitle: {
          id: 'subtitle-6',
          text: "What you're seeing now is your cosmic fingerprint – a snapshot of the sky the exact moment you were born.",
          position: 'bottom',
        },
      },
      {
        screenId: 'screen-7',
        subtitle: {
          id: 'subtitle-7',
          text: 'This chart holds the blueprint of your personality, your patterns… and your purpose.',
          position: 'bottom',
        },
      },
      {
        screenId: 'screen-8',
        subtitle: {
          id: 'subtitle-8',
          text: 'And I can already see your natal chart has uncovered some vital truths about [CONCERN] that could be the reason why you experience repeating patterns in this area of your life.',
          position: 'bottom',
        },
      },
    ],
  },
  'scene2-sun-sign': {
    screens: [
      {
        screenId: 'screen-1',
        subtitle: {
          id: 'subtitle-sun-1',
          text: "First, let's start with your Sun sign.",
          position: 'bottom',
        },
      },
      {
        screenId: 'screen-2',
        subtitle: {
          id: 'subtitle-sun-2',
          text: 'Your Sun sign is calculated by determining the exact position of the Sun at the moment you were born.',
          position: 'bottom',
        },
      },
      {
        screenId: 'screen-3',
        subtitle: {
          id: 'subtitle-sun-3',
          text: 'On [DOB], at [TOB] in your [COB], your Sun was in [SUN SIGN].',
          position: 'bottom',
        },
      },
      {
        screenId: 'screen-4',
        subtitle: {
          id: 'subtitle-sun-4',
          text: 'As a [SUN SIGN] Sun, you are intuitive, compassionate, and deeply sensitive.',
          position: 'bottom',
        },
      },
      {
        screenId: 'screen-5',
        subtitle: {
          id: 'subtitle-sun-5',
          text: "But in astrology, this placement is much deeper than those surface traits, [NAME].",
          position: 'bottom',
        },
      },
    ],
  },
  'scene3-rising-sign': {
    screens: [
      {
        screenId: 'screen-1',
        subtitle: {
          id: 'subtitle-rising-1',
          text: 'Now, [NAME], your Sun sign reveals your core identity.',
          position: 'bottom',
        },
      },
      {
        screenId: 'screen-2',
        subtitle: {
          id: 'subtitle-rising-2',
          text: "But there's another piece most people overlook – your Rising sign.",
          position: 'bottom',
        },
      },
      {
        screenId: 'screen-3',
        subtitle: {
          id: 'subtitle-rising-3',
          text: 'Your Rising sign is calculated from your exact birth time and location.',
          position: 'bottom',
        },
      },
      {
        screenId: 'screen-4',
        subtitle: {
          id: 'subtitle-rising-4',
          text: 'It determines how you move through the world and the energy others perceive before you even speak.',
          position: 'bottom',
        },
      },
      {
        screenId: 'screen-5',
        subtitle: {
          id: 'subtitle-rising-5',
          text: 'Based on your [TOB] in [COB], your Rising sign is [RISING SIGN].',
          position: 'bottom',
        },
      },
    ],
  },
  'scene4-moon-sign': {
    screens: [
      {
        screenId: 'screen-1',
        subtitle: {
          id: 'subtitle-moon-1',
          text: "Now let's look at your Moon placement, which reveals your emotional nature and what you need to feel secure.",
          position: 'bottom',
        },
      },
      {
        screenId: 'screen-2',
        subtitle: {
          id: 'subtitle-moon-2',
          text: 'At [TOB] on [DOB], your Moon was positioned in [MOON SIGN].',
          position: 'bottom',
        },
      },
      {
        screenId: 'screen-3',
        subtitle: {
          id: 'subtitle-moon-3',
          text: 'And this explains something about you that most people never see, [NAME].',
          position: 'bottom',
        },
      },
    ],
  },
  'scene5-concern': {
    screens: [
      {
        screenId: 'screen-1',
        subtitle: {
          id: 'subtitle-concern-1',
          text: 'Here we will have 4 dynamic modules based on their concern.',
          position: 'bottom',
        },
      },
      {
        screenId: 'screen-2',
        subtitle: {
          id: 'subtitle-concern-2',
          text: 'Your [SUN SIGN] Sun influences how you approach [CONCERN] in your life.',
          position: 'bottom',
        },
      },
      {
        screenId: 'screen-3',
        subtitle: {
          id: 'subtitle-concern-3',
          text: 'Your [MOON SIGN] Moon reveals your emotional patterns around [CONCERN].',
          position: 'bottom',
        },
      },
    ],
  },
  'scene6-closing': {
    screens: [
      {
        screenId: 'screen-1',
        subtitle: {
          id: 'subtitle-closing-1',
          text: '[NAME], over the last few minutes, we have explored your [SUN SIGN] Sun, your [RISING SIGN] Rising, and your Moon in [MOON SIGN].',
          position: 'bottom',
        },
      },
      {
        screenId: 'screen-2',
        subtitle: {
          id: 'subtitle-closing-2',
          text: "And you've seen how these placements connect to your [CONCERN] concerns right now.",
          position: 'bottom',
        },
      },
      {
        screenId: 'screen-3',
        subtitle: {
          id: 'subtitle-closing-3',
          text: "But I need to be honest with you.",
          position: 'bottom',
        },
      },
      {
        screenId: 'screen-4',
        subtitle: {
          id: 'subtitle-closing-4',
          text: "What we've explored today is only a fraction of what your chart reveals.",
          position: 'bottom',
        },
      },
    ],
  },
}
