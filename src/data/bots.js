export const BOTS = [
  {
    id: 'bot1',
    name: 'Marcus Fernandez',
    username: '@marcusf10',
    bio: 'Born in Rio, raised on football. Brazil till I die.',
    avatar: 'https://randomuser.me/api/portraits/men/22.jpg',
    favTeam: 'Brazil',
    teamColor: '#55efc4',
    city: 'Rio de Janeiro, Brazil',
  },
  {
    id: 'bot2',
    name: 'Yasmin Al-Rashid',
    username: '@yasminfootball',
    bio: 'Morocco fan. 2022 showed the world, 2026 is ours.',
    avatar: 'https://randomuser.me/api/portraits/women/29.jpg',
    favTeam: 'Morocco',
    teamColor: '#e17055',
    city: 'Casablanca, Morocco',
  },
  {
    id: 'bot3',
    name: 'Kwame Asante',
    username: '@kwame_wc26',
    bio: 'Ghana supporter. Football is life, nothing else matters.',
    avatar: 'https://randomuser.me/api/portraits/men/55.jpg',
    favTeam: 'Ghana',
    teamColor: '#fdcb6e',
    city: 'Accra, Ghana',
  },
  {
    id: 'u3',
    name: 'James Okafor',
    username: '@jameswc26',
    bio: 'Nigeria to the world. Super Eagles forever.',
    avatar: 'https://randomuser.me/api/portraits/men/41.jpg',
    favTeam: 'Nigeria',
    teamColor: '#00b894',
    city: 'Lagos, Nigeria',
  },
  {
    id: 'u7',
    name: 'Diego Torres',
    username: '@diegowc',
    bio: 'Uruguay pride. La Celeste never quits.',
    avatar: 'https://randomuser.me/api/portraits/men/77.jpg',
    favTeam: 'Uruguay',
    teamColor: '#00cec9',
    city: 'Montevideo, Uruguay',
  },
]

export const BOT_REPLIES = {
  bot1: [
    "Brazil's midfield this year is something else honestly",
    "Neymar era is over, this new generation is built different",
    "We're winning the whole thing, I don't want to hear it",
    "That match last night was insane bro",
    "Vinicius is carrying the whole country on his back",
    "I stayed up till 4am watching the game, worth it",
  ],
  bot2: [
    "Morocco going all the way again, trust me on this",
    "The Atlas Lions don't lose at home and barely lose anywhere",
    "2022 was just the trailer, 2026 is the full movie",
    "Our defense is the best in the tournament fr",
    "Did you watch the Morocco game?? Absolutely insane",
    "People still sleeping on us and I love it",
  ],
  bot3: [
    "Ghana has been robbed in so many tournaments it's criminal",
    "This squad though... different energy from previous years",
    "African football deserves more respect globally",
    "The group stage is going to be fire this year",
    "I'm not sleeping on any African team this World Cup",
    "Football without passion is just running, and we've got passion",
  ],
  u3: [
    "Super Eagles are built for this tournament, watch",
    "Nigeria's attack this year is genuinely scary",
    "We have been underrated every single World Cup and we keep showing up",
    "Victor Osimhen in this form?? Goodnight opposition",
    "African teams are going to shake this tournament up badly",
    "Nigeria vs Brazil in the knockouts would be a movie",
  ],
  u7: [
    "Uruguay always punches above its weight, nothing new",
    "Small country, massive heart. That's La Celeste",
    "Darwin Nunez has a point to prove at this World Cup",
    "We knocked out Ghana in 2010, we'll do it again to someone",
    "People forget Uruguay have won this thing twice",
    "I'd back Uruguay in a shootout against anyone on earth",
  ],
}

export const BOT_SEED_POSTS = [
  {
    id: 'botpost1',
    botId: 'bot1',
    text: 'Brazil training session looked absolutely lethal today. The chemistry in that squad is different this year. Vinicius + Rodrygo + Endrick... goodnight everyone else 🔥',
    hoursAgo: 3,
  },
  {
    id: 'botpost2',
    botId: 'bot2',
    text: "Just landed in New York for the tournament. The atmosphere here is electric already and we haven't even kicked a ball yet. Morocco fans are EVERYWHERE. Let's go Atlas Lions.",
    hoursAgo: 5,
  },
  {
    id: 'botpost3',
    botId: 'bot3',
    text: "Reminder that Ghana beat Brazil at the 2006 World Cup. We have receipts. Don't @ me.",
    hoursAgo: 8,
  },
  {
    id: 'botpost4',
    botId: 'u3',
    text: 'Victor Osimhen has been in training all week looking absolutely unplayable. Nigeria fans, we are ready. Super Eagles are going DEEP in this tournament.',
    hoursAgo: 10,
  },
  {
    id: 'botpost5',
    botId: 'u7',
    text: "Uruguay have won the World Cup twice and people still count us out every single time. I genuinely love it. Keep sleeping on La Celeste.",
    hoursAgo: 14,
  },
  {
    id: 'botpost6',
    botId: 'bot1',
    text: 'Hot take: this is the best World Cup field in history. 48 teams means more football, more upsets, more magic. I am SO ready for this.',
    hoursAgo: 20,
  },
  {
    id: 'botpost7',
    botId: 'bot2',
    text: "Hakimi's cross last night... I need a moment. That man is from another planet.",
    hoursAgo: 26,
  },
]

export function seedBots() {
  // Seed friend requests from bots if not already done
  const relations = JSON.parse(localStorage.getItem('ciyh_relations') ?? '{}')
  if (!relations._botsSeeded) {
    BOTS.forEach(b => {
      if (!relations[b.id]) relations[b.id] = 'incoming'
    })
    relations._botsSeeded = true
    localStorage.setItem('ciyh_relations', JSON.stringify(relations))
  }

  // Seed bot posts if not already done
  const posts = JSON.parse(localStorage.getItem('ciyh_posts') ?? '[]')
  const hasBotPosts = posts.some(p => p.id?.startsWith('botpost'))
  if (!hasBotPosts) {
    const now = Date.now()
    const newPosts = BOT_SEED_POSTS.map(bp => {
      const bot = BOTS.find(b => b.id === bp.botId)
      return {
        id: bp.id,
        text: bp.text,
        media: [],
        author: {
          name: bot.name,
          username: bot.username,
          avatar: bot.avatar,
          city: bot.city ?? '',
        },
        createdAt: new Date(now - bp.hoursAgo * 3600 * 1000).toISOString(),
        likes: Math.floor(Math.random() * 40) + 5,
        comments: Math.floor(Math.random() * 10),
      }
    })
    const merged = [...newPosts, ...posts].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    localStorage.setItem('ciyh_posts', JSON.stringify(merged))
    window.dispatchEvent(new Event('ciyh_posts_updated'))
  }
}
