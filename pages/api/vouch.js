import fetch from 'node-fetch'

export default async function handler(req, res){
  if(req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { userId, phrase } = req.body
  const BOT_TOKEN = process.env.DISCORD_BOT_TOKEN
  const CHANNEL_ID = process.env.DISCORD_CHANNEL_ID

  if(!BOT_TOKEN || !CHANNEL_ID) return res.status(500).json({ error: 'Missing config on server. Set DISCORD_BOT_TOKEN and DISCORD_CHANNEL_ID.' })
  if(!userId) return res.status(400).json({ error: 'Missing userId' })

  async function getUser(id){
    const r = await fetch(`https://discord.com/api/v10/users/${id}`, {
      headers: { Authorization: `Bot ${BOT_TOKEN}` }
    })
    if(!r.ok) return null
    return r.json()
  }

  try{
    const user = await getUser(userId)
    let avatarUrl = 'https://cdn.discordapp.com/embed/avatars/0.png'
    let authorName = `User ${userId}`
    if(user){
      authorName = `${user.username || 'User'}${user.discriminator ? '#'+user.discriminator : ''}`
      if(user.avatar){
        const isGif = user.avatar.startsWith('a_')
        const fmt = isGif ? 'gif' : 'png'
        avatarUrl = `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${fmt}?size=512`
      } else {
        const discr = user.discriminator || '0'
        const idx = parseInt(discr,10) % 5
        avatarUrl = `https://cdn.discordapp.com/embed/avatars/${idx}.png`
      }
    }

    const embed = {
      title: `Vouch for ${userId}`,
      description: phrase || 'Friendly service!',
      author: {
        name: authorName,
        icon_url: avatarUrl
      },
      footer: { text: 'Discord Auto Vouch Manager' },
      timestamp: new Date().toISOString(),
      color: 5763719
    }

    const payload = { embeds: [embed] }

    const r = await fetch(`https://discord.com/api/v10/channels/${CHANNEL_ID}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bot ${BOT_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    })

    const text = await r.text()
    if(!r.ok) return res.status(500).json({ error: text })

    return res.status(200).json({ ok: true, raw: JSON.parse(text) })
  }catch(e){
    return res.status(500).json({ error: e.message })
  }
}