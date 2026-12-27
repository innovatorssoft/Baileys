<div align="center">
  <img src="https://raw.githubusercontent.com/innovatorssoft/Baileys/main/assets/media/logo.png" width="150" height="150" />

  # INNOVATORS SOFT
  ## Baileys — WhatsApp Web API
  **TypeScript / JavaScript WhatsApp Web API — Modified by [Innovators Soft](https://innovatorssoftpk.com/)**
</div>

<p align="center">
	<a href="https://www.npmjs.com/package/@innovatorssoft/baileys"><img src="https://img.shields.io/npm/v/@innovatorssoft/baileys?style=for-the-badge&logo=npm" alt="npm version" /></a>
	<a href="https://www.npmjs.com/package/@innovatorssoft/baileys"><img src="https://img.shields.io/npm/dt/@innovatorssoft/baileys?style=for-the-badge&logo=npm" alt="npm downloads" /></a>
	<a href="https://github.com/innovatorssoft/Baileys/stargazers"><img src="https://img.shields.io/github/stars/innovatorssoft/Baileys?style=for-the-badge&logo=github" alt="github stars" /></a>
	<a href="https://github.com/innovatorssoft/Baileys/network/members"><img src="https://img.shields.io/github/forks/innovatorssoft/Baileys?style=for-the-badge&logo=github" alt="github forks" /></a>
	<a href="https://github.com/innovatorssoft/Baileys/blob/main/LICENSE"><img src="https://img.shields.io/github/license/innovatorssoft/Baileys?style=for-the-badge&logo=github" alt="license" /></a>
	<a href="https://deepwiki.com/innovatorssoft/Baileys"><img src="https://deepwiki.com/badge.svg" alt="Ask Deep-Wiki"></a>
</p>

---
## ⚠️ Important Notice

This library was originally a project for **CS-2362 at Ashoka University** and is in no way affiliated with or endorsed by WhatsApp. Use at your own discretion. Do not spam people with this. We discourage any stalkerware, bulk or automated messaging usage.

**Liability & License:** Baileys and its maintainers cannot be held liable for misuse of this application, as stated in the [MIT license](https://github.com/WhiskeySockets/Baileys/blob/master/LICENSE). The maintainers of Baileys do not in any way condone the use of this application in practices that violate the Terms of Service of WhatsApp. Use this application fairly — as it is intended to be used.

> ## **[IMPORTANT]**
> This is the only official repository and is maintained by the community.
> # **[Join the Discord](https://discord.gg/G3RfM6FDHS) and be a part of community**

---

## 🚀 Quick Start

### Install

```bash
npm install @innovatorssoft/baileys
# or
yarn add @innovatorssoft/baileys
```

### Minimal Working Example

Connect, listen for messages, and auto-reply — in under 15 lines:

```ts
import makeWASocket, { useMultiFileAuthState, DisconnectReason } from '@innovatorssoft/baileys'
import { Boom } from '@hapi/boom'

async function connect() {
  const { state, saveCreds } = await useMultiFileAuthState('auth')
  const sock = makeWASocket({ auth: state, printQRInTerminal: true })
  sock.ev.on('connection.update', ({ connection, lastDisconnect }) => {
    if (connection === 'close') {
      const shouldReconnect = (lastDisconnect.error as Boom)?.output?.statusCode !== DisconnectReason.loggedOut
      if (shouldReconnect) connect()
    } else if (connection === 'open') console.log('✅ Connected!')
  })
  sock.ev.on('messages.upsert', ({ messages }) => {
    for (const m of messages) !m.key.fromMe && sock.sendMessage(m.key.remoteJid!, { text: 'Hello!' })
  })
  sock.ev.on('creds.update', saveCreds)
}
connect()
```

> 💡 Scan the QR code printed in your terminal with WhatsApp on your phone to log in.

---

## 📋 Real Examples (Copy–Paste Ready)

### 1️⃣ Basic sendMessage

```ts
await sock.sendMessage(jid, { text: 'Hello World!' })
```

---

### 2️⃣ Auto-Reply with Typing Simulation

Keyword/pattern-based automatic replies with a human-like typing indicator:

```ts
import { createAutoReply } from '@innovatorssoft/baileys'

const autoReply = createAutoReply(
  (jid, content, opts) => sock.sendMessage(jid, content, opts),
  (jid, presence) => sock.sendPresenceUpdate(presence, jid),
  { simulateTyping: true, typingDuration: 1500 }
)

autoReply.addRule({
  keywords: ['hi', 'hello', 'hey'],
  response: { text: 'Hello! How can I help? 👋' },
  quoted: true
})

autoReply.addRule({
  pattern: /^!weather (.+)$/i,
  response: async (msg, match) => ({ text: `Weather for *${match[1]}*: ☀️ 28°C` })
})

sock.ev.on('messages.upsert', async ({ messages }) => {
  for (const msg of messages) {
    if (!msg.key.fromMe) await autoReply.processMessage(msg)
  }
})
```

---

### 3️⃣ Message Scheduler

Schedule messages to be sent at a specific time or after a delay:

```ts
import { createMessageScheduler } from '@innovatorssoft/baileys'

const scheduler = createMessageScheduler(
  (jid, content) => sock.sendMessage(jid, content),
  { onSent: (s) => console.log('✅ Sent', s.id), onFailed: (s, e) => console.error('❌', e.message) }
)

// Send at a specific time
scheduler.schedule('6281234567890@s.whatsapp.net', { text: 'Happy Birthday! 🎂' }, new Date('2026-12-25T09:00:00'))

// Send after a delay
scheduler.scheduleDelay(jid, { text: 'Reminder ⏰' }, 30 * 60 * 1000)
```

---

### 4️⃣ Rich AI–Style Response

Send Meta AI–style rich responses with code blocks, tables, LaTeX, and more:

```ts
// Text + syntax-highlighted code block
await sock.sendMessage(jid, {
  richResponse: {
    text: 'Here is a JavaScript example:',
    code: `const greet = (name) => console.log('Hello, ' + name)`,
    language: 'javascript'
  }
})

// Formatted table
await sock.sendTable(jid, 'Price List', ['Item', 'Qty', 'Price'], [
  ['Apple', '3', '$1.50'],
  ['Banana', '6', '$0.90']
])

// Syntax-highlighted code block
await sock.sendCodeBlock(jid, 'console.log("Hello World")', null, { title: 'Example', language: 'javascript' })

// LaTeX expression as image
await sock.sendLatexImage(jid, null, 'E=mc^2')

// Markdown formatted natively
await sock.sendMarkdown(jid, '# H1\n## H2\n==Highlighted==\n_Italics_ and **Bold**!')
```

---

### 5️⃣ Check onWhatsApp (Phone Numbers, LIDs & Usernames)

Verify if phone numbers, LIDs, or usernames are active on WhatsApp, resolving identities and mappings:

```ts
// Check mixed targets: phone numbers, LIDs, usernames, or target objects
const results = await sock.onWhatsApp(
  '+1234567890',
  '169702865256530@lid',
  '@midsoune',
  { type: 'username', username: 'another_user' }
)

for (const res of results) {
  console.log(`• JID: ${res.jid} | Exists: ${res.exists} | LID: ${res.lid || 'N/A'} | PN: ${res.pn || 'N/A'} | Username: ${res.username || 'N/A'}`)
}
// Outputs:
// • JID: 1234567890@s.whatsapp.net | Exists: true | LID: 100000002@lid | PN: 1234567890@s.whatsapp.net | Username: N/A
// • JID: 169702865256530@lid | Exists: true | LID: 169702865256530@lid | PN: N/A | Username: N/A
// • JID: 923224559543@s.whatsapp.net | Exists: true | LID: 259631444144377@lid | PN: 923224559543@s.whatsapp.net | Username: midsoune
```

---

### 6️⃣ Resolve WhatsApp Usernames

Resolve WhatsApp usernames to canonical messaging identities with built-in caching and automatic Signal LID ↔ PN store population:

```ts
// Resolve a single username
const user = await sock.resolveUsername('midsoune')
console.log(user)
// { username: 'midsoune', jid: '923224559543@s.whatsapp.net', lid: '259631444144377@lid', pn: '923224559543@s.whatsapp.net' }

// Bulk resolve multiple usernames
const users = await sock.resolveUsernames(['midsoune', 'another_user'])
```

---

## ✨ Core Features

### Automation
| Feature | Description |
|---------|-------------|
| 🤖 **Auto-Reply System** | Keyword/regex pattern matching with typing simulation, cooldowns, JID allowlists |
| ⏰ **Message Scheduler** | Schedule messages at specific times or delays — no external dependencies |
| 🛡️ **Anti-Delete System** | Store & recover messages deleted by the sender |

### Messaging
| Feature | Description |
|---------|-------------|
| 💬 **All Message Types** | Text, image, video, audio, gif, document, location, contacts, polls, stickers |
| 🎨 **Rich AI Responses** | sendTable, sendList, sendCodeBlock, sendLatexImage, sendMarkdown, sendRichMessage |
| 🔘 **Interactive Messages** | Buttons, lists, URL CTAs, Copy CTAs, carousels, native flows |
| 🧩 **Message Templates** | Variable interpolation with built-in invoice/greeting/support templates |
| 📦 **Shop & Collection** | Send product catalogs, collection messages, payment requests |
| 👥 **Username Group Messaging** | Seamless group messaging to groups containing username-based participants or hidden phone numbers |

### Interactive UI
| Feature | Description |
|---------|-------------|
| 🔄 **Carousel & Native Flow** | Multi-card carousels with interactive buttons and offer codes |
| 📋 **Buttons + Sections** | Mixed buttons & section lists with images/video |
| 💳 **PIX / PAY Buttons** | Brazil PIX static code & global payment interactive buttons |
| 🏪 **Product Lists & Cards** | Catalog products, card-based layouts |

### Utilities
| Feature | Description |
|---------|-------------|
| 🏷️ **Username Resolution** | Resolve WhatsApp usernames (`resolveUsername` / `resolveUsernames`) with caching & Signal store mapping |
| 🔍 **Enhanced onWhatsApp** | Multi-target directory checks for phone numbers, LIDs (`@lid`), and usernames with device verification |
| 🔍 **Message Search** | Fast client-side indexing with relevance scoring |
| 📖 **Read Receipt Controller** | Programmatic blue-tick management with delays & JID exclusions |
| ⌨️ **Typing Indicator** | Standalone typing simulation without auto-reply |
| 🆔 **JID Plotting & LID** | Convert between phone numbers, LIDs, and JIDs |
| 👤 **vCard Generator** | Quick contact cards with multi-field support |
| 📸 **Panoramic Profile Pic** | Full-width banner profile pictures without square cropping |
| 📡 **StatusHelper** | Rich text/image/video/audio status posting |

### 👥 Groups & Social
| Feature | Description |
|---------|-------------|
| 👥 **Full Group Management** | Create, invite, promote, demote, settings, labels |
| 🔒 **Privacy Controls** | Last seen, online, profile pic, read receipts, group add |
| 📢 **Broadcast & Stories** | Multi-recipient status posting with backgrounds & fonts |

---

### Feature Comparison: Original Baileys vs This Fork

| Feature | Original Baileys | This Fork |
|---------|:----------------:|:---------:|
| WhatsApp Multi-Device API | ✅ | ✅ |
| QR Code / Pairing Code Auth | ✅ | ✅ |
| Session Management | ✅ | ✅ |
| Event Handling | ✅ | ✅ |
| Sending Messages (text, media) | ✅ | ✅ |
| Group Management | ✅ | ✅ |
| Privacy & Profile | ✅ | ✅ |
| **WhatsApp Username Resolution** | ❌ | ✅ |
| **Username-Based Group Messaging** | ❌ | ✅ |
| **Direct LID onWhatsApp Check** | ❌ | ✅ |
| **Auto-Reply System** | ❌ | ✅ |
| **Message Scheduler** | ❌ | ✅ |
| **Anti-Delete System** | ❌ | ✅ |
| **Rich AI Responses** (tables, code, LaTeX) | ❌ | ✅ |
| **Interactive Message Generators** | ❌ | ✅ |
| **Carousel & Native Flow** | ❌ | ✅ |
| **Message Templates** (variable interpolation) | ❌ | ✅ |
| **vCard Contact Builder** | ❌ | ✅ |
| **Message Search** (client-side indexing) | ❌ | ✅ |
| **Read Receipt Controller** | ❌ | ✅ |
| **Typing Indicator Utility** | ❌ | ✅ |
| **JID Plotting & LID Support** | ❌ | ✅ |
| **Panoramic Profile Picture** | ❌ | ✅ |
| **StatusHelper** (rich text statuses) | ❌ | ✅ |
| **PIX / PAY Interactive Buttons** | ❌ | ✅ |
| **Shop & Collection Messages** | ❌ | ✅ |
| **Group Status & interactiveAsTemplate** | ❌ | ✅ |

---

## 🔗 Links & Community

- [📖 Baileys Guide](https://innovatorssoftpk.com/)
- [💬 Discord Community](https://discord.gg/G3RfM6FDHS)
- [🐙 GitHub Repository](https://github.com/innovatorssoft/Baileys)
- [📦 npm Package](https://www.npmjs.com/package/@innovatorssoft/baileys)
- [📚 Original Guide](https://guide.whiskeysockets.io/)
- [📘 Deep Wiki](https://deepwiki.com/innovatorssoft/Baileys)
---

<details>
<summary>📚 Full Documentation</summary>
 
## Install

Use the stable version:
```
yarn add @innovatorssoft/baileys
```

Use the edge version (no guarantee of stability, but latest fixes + features)
```
yarn add github:innovatorssoft/baileys
```

Then import your code using:
```ts 
import makeWASocket from '@innovatorssoft/baileys'
```

# Index

| Section | Topics |
| :--- | :--- |
| 🔌 **[Connecting Account](#connecting-account)** | [QR Code](#starting-socket-with-qr-code) · [Pairing Code](#starting-socket-with-pairing-code) · [Full History](#receive-full-history) |
| ⚙️ **[Important Notes](#important-notes-about-socket-config)** | [Caching Group Metadata](#caching-group-metadata-recommended) · [Retry System & Poll Votes](#improve-retry-system--decrypt-poll-votes) · [Notifications](#receive-notifications-in-whatsapp-app) |
| 💾 **[Saving & Restoring Sessions](#saving--restoring-sessions)** | — |
| ⚡ **[Handling Events](#handling-events)** | [Auto-Reply System](#auto-reply-system) · [Example to Start](#example-to-start) · [Decrypt Poll Votes](#decrypt-poll-votes) · [Summary of Events](#summary-of-events-on-first-connection) |
| 🗄️ **[Implementing a Data Store](#implementing-a-data-store)** | — |
| 🆔 **[WhatsApp IDs Explain](#whatsapp-ids-explain)** | — |
| 🛠️ **[Utility Functions](#utility-functions)** | [Message Scheduler](#message-scheduler) |
| 🛡️ **[Anti-Delete System](#anti-delete-system)** | — |
| 🗺️ **[JID Plotting & LID Support](#jid-plotting--lid-support)** | — |
| 💬 **[Sending Messages](#sending-messages)** | **Basic Types:**<br>[Text](#text-message) · [Templates](#message-templates) · [Quote](#quote-message-works-with-all-types) · [Mention](#mention-user-works-with-most-types) · [Forward](#forward-messages) · [Location](#location-message) · [Live Location](#live-location-message) · [Contact](#contact-message) · [vCard](#vcard--contact-cards) · [Reaction](#reaction-message) · [Pin](#pin-message) · [Keep](#keep-message) · [Poll](#poll-message) · [Poll Result](#poll-result-message) · [Call](#call-message) · [Event](#event-message) · [Order](#order-message) · [Product](#product-message) · [Payment](#payment-message) · [Decrypt Event](#decrypt-event-response) · [Payment Invite](#payment-invite-message) · [Admin Invite](#invite-admin-message) · [Group Invite](#group-invite-message) · [Sticker Pack](#sticker-pack-message)<br><br>**Rich AI Responses:**<br>[Rich Response](#rich-response-message) · [sendTable](#sendtable) · [sendList](#sendlist) · [sendCodeBlock](#sendcodeblock) · [sendLatexImage](#sendlateximage) · [sendLatexInlineImage](#sendlatexinlineimage) · [sendMarkdown](#sendmarkdown) · [sendRichMessage](#sendrichmessage) · [captureUnifiedResponse](#captureunifiedresponse--sendunifiedresponse)<br><br>**Interactive & Buttons:**<br>[Share Phone](#share-phone-number-message) · [Request Phone](#request-phone-number-message) · [Button Reply](#buttons-reply-message) · [Buttons](#buttons-message) · [Interactive](#interactive-messages) · [Buttons List](#buttons-list-message) · [Product List](#buttons-product-list-message) · [Cards](#buttons-cards-message) · [Template](#buttons-template-message) · [Interactive Msg](#buttons-interactive-message) · [PIX](#buttons-interactive-message-pix) · [PAY](#buttons-interactive-message-PAY)<br><br>**Other:**<br>[Status Mentions](#status-mentions-message) · [Shop](#shop-message) · [Collection](#collection-message) · [AI Icon](#ai-icon-feature) · [Link Preview](#sending-messages-with-link-previews) |
| 🖼️ **[Media Messages](#media-messages)** | [GIF](#gif-message) · [Video](#video-message) · [Audio](#audio-message) · [Image](#image-message) · [HD Image](#hd-image-message) · [HD Video](#hd-video-message) · [Album](#album-message) · [PTV](#ptv-video-message) · [ViewOnce](#view-once-message) |
| ✏️ **[Modify Messages](#modify-messages)** | [Delete](#deleting-messages-for-everyone) · [Edit](#editing-messages) |
| 📥 **[Manipulating Media](#manipulating-media-messages)** | [Thumbnail](#thumbnail-in-media-messages) · [Download](#downloading-media-messages) · [Re-upload](#re-upload-media-message-to-whatsapp) |
| 📞 **[VoIP Calls & Media Streaming](#-initiate-voice--video-call--stream-audio-single--concurrent)** | [Single Call](#single-call) · [Concurrent Calls](#concurrent-calls) · [Video Calls](#video-calls) · [Incoming Calls & Auto-Accept](#incoming-calls--auto-accept) |
| 🚫 **[Reject Call](#-reject-call)** | — |
| 📊 **[VoIP Subsystem & Memory Stats](#-voip-subsystem--memory-stats)** | [Memory Metrics](#monitoring-voip-memory--subsystem-metrics) · [Metrics Overview](#metrics-overview) · [Stats Command Example](#example-voipstats-command) · [VoIP Options](#voip-configuration--concurrency-limits) |
| ⌨️ **[Send States in Chat](#send-states-in-chat)** | [Reading Messages](#reading-messages) · [Update Presence](#update-presence) · [Typing Indicator](#typing-indicator) · [Read Receipt Control](#read-receipt-control) |
| 📁 **[Modifying Chats](#modifying-chats)** | [Archive](#archive-a-chat) · [Mute/Unmute](#muteunmute-a-chat) · [Read/Unread](#mark-a-chat-readunread) · [Delete for Me](#delete-a-message-for-me) · [Delete Chat](#delete-a-chat) · [Pin/Unpin](#pin-a-chat) · [Star/Unstar](#starunstar-a-message) · [Disappearing](#disappearing-messages) · [Clear](#clear-messages) |
| 🔍 **[User Queries](#user-querys)** | [Check ID / onWhatsApp](#check-if-id-exists-in-whatsapp) · [Resolve Username](#resolve-whatsapp-usernames) · [Chat History](#query-chat-history-groups-too) · [Fetch Status](#fetch-status) · [Profile Picture](#fetch-profile-picture-groups-too) · [Business Profile](#fetch-bussines-profile-such-as-description-or-category) · [Presence](#fetch-someones-presence-if-theyre-typing-or-online) · [Message Search](#message-search) |
| 👤 **[Change Profile](#change-profile)** | [Status](#change-profile-status) · [Name](#change-profile-name) · [Display Picture](#change-display-picture-groups-too) · [Panoramic](#panoramic-wide-profile-picture) · [Remove Picture](#remove-display-picture-groups-too) |
| 👥 **[Groups](#groups)** | [Create](#create-a-group) · [Add/Remove](#addremove-or-demotepromote) · [Subject](#change-subject-name) · [Description](#change-description) · [Settings](#change-settings) · [Leave](#leave-a-group) · [Invite Code](#get-invite-code) · [Revoke](#revoke-invite-code) · [Join Code](#join-using-invitation-code) · [Info by Code](#get-group-info-by-invite-code) · [Metadata](#query-metadata-participants-name-description) · [Join V4](#join-using-groupinvitemessage) · [Request Join](#get-request-join-list) · [Approve/Reject](#approvereject-request-join) · [All Groups](#get-all-participating-groups-metadata) · [Ephemeral](#toggle-ephemeral) · [Add Mode](#change-add-mode) · [Member Label](#update-member-label) · [Username Group Messaging](#username-based-participants-in-group-messages) |
| 🔒 **[Privacy](#privacy)** | [Block/Unblock](#blockunblock-user) · [Settings](#get-privacy-settings) · [BlockList](#get-blocklist) · [LastSeen](#update-lastseen-privacy) · [Online](#update-online-privacy) · [Profile Pic](#update-profile-picture-privacy) · [Status](#update-status-privacy) · [Read Receipts](#update-read-receipts-privacy) · [Groups Add](#update-groups-add-privacy) · [Disappearing Mode](#update-default-disappearing-mode) |
| 📢 **[Broadcast & Stories](#broadcast-lists--stories)** | [Send](#send-broadcast--stories) · [Query List](#query-a-broadcast-lists-recipients--name) · [Story Posting](#status--story-posting) |
| 💻 **[Custom Functionality](#writing-custom-functionality)** | [Debug Logs](#enabling-debug-level-in-baileys-logs) · [How WA Communicates](#how-whatsapp-communicate-with-us) · [Websocket Callbacks](#register-a-callback-for-websocket-events) |

## 🔌 Connecting Account

WhatsApp provides a multi-device API that allows Baileys to be authenticated as a second WhatsApp client by scanning a **QR code** or **Pairing Code** with WhatsApp on your phone.

### Starting socket with **QR-CODE**

```ts
import makeWASocket from '@innovatorssoft/baileys'

const sock = makeWASocket({
    // can provide additional config here
    browser: Browsers.ubuntu('My App'),
    printQRInTerminal: true
})
```

If the connection is successful, you will see a QR code printed on your terminal screen, scan it with WhatsApp on your phone and you'll be logged in!

### Starting socket with **Pairing Code**


> [!IMPORTANT]
> Pairing Code isn't Mobile API, it's a method to connect Whatsapp Web without QR-CODE, you can connect only with one device, see [here](https://faq.whatsapp.com/1324084875126592/?cms_platform=web)

The phone number can't have `+` or `()` or `-`, only numbers, you must provide country code

```ts
import makeWASocket from '@innovatorssoft/baileys'

const sock = makeWASocket({
    // can provide additional config here
    printQRInTerminal: false //need to be false
})

if (!sock.authState.creds.registered) {
    const number = 'XXXXXXXXXXX'
    const code = await sock.requestPairingCode(number) // or await sock.requestPairingCode(number, 'CODEOTPS') custom your pairing code
    console.log(code)
}
```

### Receive Full History

1. Set `syncFullHistory` as `true`
2. Baileys, by default, use chrome browser config
    - If you'd like to emulate a desktop connection (and receive more message history), this browser setting to your Socket config:

```ts
const sock = makeWASocket({
    ...otherOpts,
    // can use Windows, Ubuntu here too
    browser: Browsers.macOS('Desktop'),
    syncFullHistory: true
})
```

## ⚙️ Important Notes About Socket Config

### Caching Group Metadata (Recommended)
- If you use baileys for groups, we recommend you to set `cachedGroupMetadata` in socket config, you need to implement a cache like this:

    ```ts
    const groupCache = new NodeCache({stdTTL: 5 * 60, useClones: false})

    const sock = makeWASocket({
        cachedGroupMetadata: async (jid) => groupCache.get(jid)
    })

    sock.ev.on('groups.update', async ([event]) => {
        const metadata = await sock.groupMetadata(event.id)
        groupCache.set(event.id, metadata)
    })

    sock.ev.on('group-participants.update', async (event) => {
        const metadata = await sock.groupMetadata(event.id)
        groupCache.set(event.id, metadata)
    })
    ```

### Improve Retry System & Decrypt Poll Votes
- If you want to improve sending message, retrying when error occurs and decrypt poll votes, you need to have a store and set `getMessage` config in socket like this:
    ```ts
    const sock = makeWASocket({
        getMessage: async (key) => await getMessageFromStore(key)
    })
    ```

### Receive Notifications in Whatsapp App
- If you want to receive notifications in whatsapp app, set `markOnlineOnConnect` to `false`
    ```ts
    const sock = makeWASocket({
        markOnlineOnConnect: false
    })
    ```
## 💾 Saving & Restoring Sessions

You obviously don't want to keep scanning the QR code every time you want to connect. 

So, you can load the credentials to log back in:
```ts
import makeWASocket, { useMultiFileAuthState } from '@innovatorssoft/baileys'

const { state, saveCreds } = await useMultiFileAuthState('auth_info_baileys')

// will use the given state to connect
// so if valid credentials are available -- it'll connect without QR
const sock = makeWASocket({ auth: state })

// this will be called as soon as the credentials are updated
sock.ev.on('creds.update', saveCreds)
```

> [!IMPORTANT]
> `useMultiFileAuthState` is a utility function to help save the auth state in a single folder, this function serves as a good guide to help write auth & key states for SQL/no-SQL databases, which I would recommend in any production grade system.

> [!NOTE]
> When a message is received/sent, due to signal sessions needing updating, the auth keys (`authState.keys`) will update. Whenever that happens, you must save the updated keys (`authState.keys.set()` is called). Not doing so will prevent your messages from reaching the recipient & cause other unexpected consequences. The `useMultiFileAuthState` function automatically takes care of that, but for any other serious implementation -- you will need to be very careful with the key state management.

## ⚡ Handling Events

- Baileys uses the EventEmitter syntax for events. 
They're all nicely typed up, so you shouldn't have any issues with an Intellisense editor like VS Code.

You can listen to these events like this:
```ts
const sock = makeWASocket()
sock.ev.on('messages.upsert', ({ messages }) => {
    console.log('got messages', messages)
})
```

### Example to Start

> [!NOTE]
> This example includes basic auth storage too

```ts
import makeWASocket, { DisconnectReason, useMultiFileAuthState } from '@innovatorssoft/baileys'
import { Boom } from '@hapi/boom'

async function connectToWhatsApp () {
    const { state, saveCreds } = await useMultiFileAuthState('./auth_info_baileys')
    const sock = makeWASocket({
        // can provide additional config here
        auth: state,
        printQRInTerminal: true
    })
    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect } = update
        if(connection === 'close') {
            const shouldReconnect = (lastDisconnect.error as Boom)?.output?.statusCode !== DisconnectReason.loggedOut
            console.log('connection closed due to ', lastDisconnect.error, ', reconnecting ', shouldReconnect)
            // reconnect if not logged out
            if(shouldReconnect) {
                connectToWhatsApp()
            }
        } else if(connection === 'open') {
            console.log('opened connection')
        }
    })
    sock.ev.on('messages.upsert', event => {
        for (const m of event.messages) {
            console.log(JSON.stringify(m, undefined, 2))

            console.log('replying to', m.key.remoteJid)
            await sock.sendMessage(m.key.remoteJid!, { text: 'Hello Word' })
        }
    })

    // to storage creds (session info) when it updates
    sock.ev.on('creds.update', saveCreds)
}
// run in main file
connectToWhatsApp()
```

### For example if you use useSingleFileAuthState and useMongoFileAuthState
```ts
import makeWASocket, { useSingleFileAuthState, useMongoFileAuthState } from '@innovatorssoft/baileys'

// Single Auth
const { state, saveState } = await useSingleFileAuthState('./auth_info_baileys.json') 
const sock = makeWASocket({
        auth: state,
        printQRInTerminal: true
    })
    
sock.ev.on('creds.update', saveState)

// Mongo Auth
import { MongoClient } from "mongodb"

const connectAuth = async() => {
    global.client = new MongoClient('mongoURL')
    global.client.connect(err => {
        if (err) {
            console.warn("Warning: MongoDB link is invalid or cannot be connected.")
        } else {
            console.log('Successfully Connected To MongoDB Server')
        }
    })
}
  await client.connect()
  const collection = client.db("@innovatorssoftn").collection("sessions")
  return collection
}

const Authentication = await connectAuth()
const { state, saveCreds } = await useMongoFileAuthState(Authentication)
const sock = makeWASocket({
        auth: state,
        printQRInTerminal: true
    })
    
sock.ev.on('creds.update', saveCreds)
```

> [!IMPORTANT]
> In `messages.upsert` it's recommended to use a loop like `for (const message of event.messages)` to handle all messages in array

### Decrypt Poll Votes

- By default poll votes are encrypted and handled in `messages.update`
```ts
import pino from "pino"
import { makeInMemoryStore, getAggregateVotesInPollMessage } from '@innovatorssoft/baileys'

const logger = pino({ timestamp: () => `,"time":"${new Date().toJSON()}"` }).child({ class: "@innovatorssoftn" })
logger.level = "fatal"
const store = makeInMemoryStore({ logger })

async function getMessage(key){
    if (store) {
        const msg = await store.loadMessage(key.remoteJid, key.id)
        return msg?.message
    }
    return {
        conversation: "Itsocki Kawaiii"
    }
} 

sock.ev.on("messages.update", async (chatUpdate) => {
    for(const { key, update } of chatUpdate) {
         if(update.pollUpdates && key.fromMe) {
           const pollCreation = await getMessage(key)
             if(pollCreation) {
               const pollUpdate = await getAggregateVotesInPollMessage({
                    message: pollCreation,
                    pollUpdates: update.pollUpdates,
                })
               const toCmd = pollUpdate.filter(v => v.voters.length !== 0)[0]?.name
               if (toCmd == undefined) return
               console.log(toCmd)
	        }
        }
    } 
})
```

### Summary of Events on First Connection

1. When you connect first time, `connection.update` will be fired requesting you to restart sock
2. Then, history messages will be received in `messaging.history-set`

### Auto-Reply System

Keyword/pattern-based automatic response handler with built-in **typing simulation** — shows a "typing..." indicator before sending each reply to feel more human.

```ts
import { createAutoReply } from '@innovatorssoft/baileys'
```

### Setup with Typing Simulation

```ts
const autoReply = createAutoReply(
    // Wire sendMessage
    (jid, content, opts) => sock.sendMessage(jid, content, opts),
    // Wire sendPresence — REQUIRED for simulateTyping
    (jid, presence) => sock.sendPresenceUpdate(presence, jid),
    {
        simulateTyping: true,   // show "typing..." before each reply
        typingDuration: 1500,   // show it for 1.5 seconds (default: 1000)
        globalCooldown: 2000,   // wait 2 s before replying to the same JID again
        onReply:  (rule, msg, resp) => console.log(`Auto-replied with rule: ${rule.id}`),
        onError:  (err, rule, msg)  => console.error(`Rule ${rule.id} failed:`, err.message)
    }
)

// Wire to your message event
sock.ev.on('messages.upsert', async ({ messages }) => {
    for (const msg of messages) {
        if (!msg.key.fromMe) {
            await autoReply.processMessage(msg)
        }
    }
})
```

### Adding Rules

```ts
// Keyword match (substring, case-insensitive)
autoReply.addRule({
    keywords: ['hi', 'hello', 'hey', 'halo'],
    response: { text: 'Hello! How can I help you? 👋' },
    quoted:   true  // reply quoting the original message
})

// Regex pattern with dynamic/async response
autoReply.addRule({
    pattern:  /^!weather (.+)$/i,
    response: async (msg, match) => ({
        text: `Weather for *${match[1]}*: ☀️ 28°C, Humidity: 70%`
    })
})

// Exact text match, groups only, with per-JID cooldown
autoReply.addRule({
    exactMatch: '!help',
    groupsOnly: true,
    cooldown:   30_000,  // cooldown 30 s per JID
    response:   { text: 'Available commands:\n• !help\n• !info\n• !ping' }
})

// Private chats only, higher priority (checked before lower-priority rules)
autoReply.addRule({
    keywords:     ['buy', 'price', 'order'],
    privateOnly:  true,
    priority:     10,
    response:     { text: 'Please visit our store: https://example.com' }
})

// Allowed JIDs only
autoReply.addRule({
    keywords:    ['secret'],
    allowedJids: ['628xxx@s.whatsapp.net'],
    response:    { text: '🔐 Secret message!' }
})
```

### Managing Rules

```ts
// Get a rule by ID
const rule = autoReply.getRule(rule.id)

// Enable / disable a rule
autoReply.setRuleActive(rule.id, false)  // pause
autoReply.setRuleActive(rule.id, true)   // resume

// Remove a specific rule
autoReply.removeRule(rule.id)

// List all rules
const rules = autoReply.getRules()

// Wipe all rules
autoReply.clearRules()
```

### `AutoReplyOptions` Reference

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `simulateTyping` | `boolean` | `false` | Show "typing…" before replying |
| `typingDuration` | `number` | `1000` | Duration of typing indicator in ms |
| `globalCooldown` | `number` | `1000` | Min time between replies to same JID |
| `multiMatch` | `boolean` | `false` | Reply for every matching rule (not just the first) |
| `onReply` | `function` | — | Called after each successful reply |
| `onError` | `function` | — | Called when a rule throws |

---


## 🗄️ Implementing a Data Store

- Baileys does not come with a defacto storage for chats, contacts, or messages. However, a simple in-memory implementation has been provided. The store listens for chat updates, new messages, message updates, etc., to always have an up-to-date version of the data.

> [!IMPORTANT]
> I highly recommend building your own data store, as storing someone's entire chat history in memory is a terrible waste of RAM.

It can be used as follows:

```ts
import makeWASocket, { makeInMemoryStore } from '@innovatorssoft/baileys'
// the store maintains the data of the WA connection in memory
// can be written out to a file & read from it
const store = makeInMemoryStore({ })
// can be read from a file
store.readFromFile('./baileys_store.json')
// saves the state to a file every 10s
setInterval(() => {
    store.writeToFile('./baileys_store.json')
}, 10_000)

const sock = makeWASocket({ })
// will listen from this socket
// the store can listen from a new socket once the current socket outlives its lifetime
store.bind(sock.ev)

sock.ev.on('chats.upsert', () => {
    // can use 'store.chats' however you want, even after the socket dies out
    // 'chats' => a KeyedDB instance
    console.log('got chats', store.chats.all())
})

sock.ev.on('contacts.upsert', () => {
    console.log('got contacts', Object.values(store.contacts))
})

```

The store also provides some simple functions such as `loadMessages` that utilize the store to speed up data retrieval.

## 🆔 Whatsapp IDs Explain

- `id` is the WhatsApp ID, called `jid` too, of the person or group you're sending the message to. 
    - **Phone Number JID (PN):** ```[country code][phone number]@s.whatsapp.net```
	    - Example for people: ```+19999999999@s.whatsapp.net```. 
    - **LID JID (Linked Identity):** ```[account id]@lid```
        - Example: ```169702865256530@lid```. LIDs are privacy-preserving identifiers used by WhatsApp to decouple user accounts from phone numbers.
    - **WhatsApp Username:** ```@username``` or ```username```
        - WhatsApp allows users to establish unique usernames. Usernames can be resolved to canonical messaging identities (PN and/or LID) using `sock.resolveUsername(username)` or checked via `sock.onWhatsApp(username)`.
    - **Groups:** ```123456789-123345@g.us```.
    - **Broadcast Lists:** `[timestamp of creation]@broadcast`.
    - **Status / Stories:** `status@broadcast`.

## 🛠️ Utility Functions

- `getContentType`, returns the content type for any message
- `getDevice`, returns the device from message
- `makeCacheableSignalKeyStore`, make auth store more fast
- `downloadContentFromMessage`, download content from any message
- `parseJid`, parse and extract info from any JID (PN or LID)
- `getSenderPn`, get your own phone number info from creds

### JID Plotting & LID Support
InnovatorsSoft Baileys has advanced JID plotting utilities to handle WhatsApp's Linked IDs (LID).

```ts
import { parseJid, plotJid, normalizePhoneToJid } from '@innovatorssoft/baileys'

// Parse JID info
const info = parseJid('1234567890@s.whatsapp.net')
console.log(info.isLid) // false
console.log(info.user) // '1234567890'

// Normalize various formats to JID
const jid = normalizePhoneToJid('62812345678') // '62812345678@s.whatsapp.net'

// Plot JID (Convert between PN and LID if mapping is available)
const plotted = plotJid('1234567890@s.whatsapp.net')
```

### Message Scheduler

Schedule WhatsApp messages to be automatically sent at a specific future time (or after a delay). The scheduler is exported directly from the package — no external dependencies required.

```ts
import { createMessageScheduler } from '@innovatorssoft/baileys'
```

### Setup

```ts
const scheduler = createMessageScheduler(
    // Wire the scheduler to your socket's sendMessage function
    (jid, content) => sock.sendMessage(jid, content),
    {
        // Called when each message is successfully sent
        onSent: (scheduled, message) => {
            console.log(`✅ Sent to ${scheduled.jid} (id: ${scheduled.id})`)
        },
        // Called when a message fails to send
        onFailed: (scheduled, error) => {
            console.error(`❌ Failed for ${scheduled.jid}: ${error.message}`)
        },
        maxQueue:      1000,   // max pending messages (default: 1000)
        checkInterval: 1000    // polling interval in ms (default: 1000)
    }
)
```

### Schedule at a Specific Time

```ts
// Schedule a birthday message
const entry = scheduler.schedule(
    '6281234567890@s.whatsapp.net',
    { text: 'Happy Birthday! 🎂' },
    new Date('2026-12-25T09:00:00')
)

console.log('Scheduled with ID:', entry.id)

// Schedule any message type
scheduler.schedule(
    groupJid,
    {
        image: { url: './promo.jpg' },
        caption: 'Weekend sale starts now! 🛍️'
    },
    new Date('2026-12-20T08:00:00')
)
```

### Schedule with a Delay

```ts
// Send in 30 minutes
scheduler.scheduleDelay(jid, { text: 'Reminder! ⏰' }, 30 * 60 * 1000)

// Send in 2 hours
scheduler.scheduleDelay(jid, { text: 'Follow-up check-in' }, 2 * 60 * 60 * 1000)

// Send in 1 day
scheduler.scheduleDelay(jid, { text: 'Daily update' }, 24 * 60 * 60 * 1000)
```

### Manage Scheduled Messages

```ts
// Cancel a specific message
const wasCancelled = scheduler.cancel(entry.id)
console.log(wasCancelled) // true if found & pending

// Cancel all pending messages for a JID
const count = scheduler.cancelForJid(jid)
console.log(`Cancelled ${count} messages`)

// List all pending messages
const pending = scheduler.getPending()
console.log(`${pending.length} messages still pending`)

// Get a specific entry by ID
const entry2 = scheduler.get(entry.id)

// Stop the internal timer (queue is preserved, just paused)
scheduler.stop()

// Restart after stop
scheduler.start()

// Wipe the entire queue and stop the timer
const cleared = scheduler.clearAll()
console.log(`Cleared ${cleared} entries`)
```

### `ScheduledMessage` Object

Every `schedule()` / `scheduleDelay()` call returns a `ScheduledMessage`:

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` | Unique entry ID (`sched_<timestamp>_<random>`) |
| `jid` | `string` | Recipient JID |
| `content` | `AnyMessageContent` | Message content |
| `scheduledTime` | `Date` | When it will be sent |
| `createdAt` | `Date` | When it was scheduled |
| `status` | `'pending' \| 'sent' \| 'failed' \| 'cancelled'` | Current status |
| `error?` | `string` | Set when `status === 'failed'` |
| `messageId?` | `string` | WhatsApp message ID after successful send |

> [!NOTE]
> The scheduler is **in-memory only**. Scheduled messages are lost if the process restarts. For persistence across restarts, serialize `getPending()` to a database and restore on startup by calling `schedule()` for each entry.

---


## 🛡️ Anti-Delete System
The Anti-Delete system allows you to store messages and recover them if they are revoked (deleted for everyone) by the sender.

```ts
import { MessageStore, createMessageStoreHandler, createAntiDeleteHandler } from '@innovatorssoft/baileys'

// Initialize the store
const store = new MessageStore({
    maxMessagesPerChat: 1000,
    ttl: 24 * 60 * 60 * 1000 // Keep messages for 24 hours
})

// 1. Listen for new messages to store them
sock.ev.on('messages.upsert', createMessageStoreHandler(store))

// 2. Listen for message updates (revokes/deletions)
const antiDeleteHandler = createAntiDeleteHandler(store)
sock.ev.on('messages.update', (updates) => {
    const deletedMessages = antiDeleteHandler(updates)
    for (const info of deletedMessages) {
        console.log(`Message from ${info.key.remoteJid} was deleted!`)
        console.log('Original Content:', info.originalMessage.message)
        
        // You can now re-send the message or alert the user
        // await sock.copyNForward(info.key.remoteJid, info.originalMessage)
    }
})
```


## 💬 Sending Messages

- Send all types of messages with a single function
    - **[Here](https://innovatorssoftpk.com/docs/sending-messages) you can see all message contents supported, like text message**
    - **[Here](https://innovatorssoftpk.com/docs/sending-messages) you can see all options supported, like quote message**

    ```ts
    const jid: string
    const content: AnyMessageContent
    const options: MiscMessageGenerationOptions

    sock.sendMessage(jid, content, options)
    ```

### Non-Media Messages

#### Text Message
```ts
await sock.sendMessage(jid, { text: 'hello word' })
```

#### Message Templates

Generate consistently formatted messages using native template string interpolation with curly brackets (e.g., `{{variable:defaultValue}}`).

```ts
import { 
    createTemplateManager, 
    renderTemplate, 
    PRESET_TEMPLATES 
} from '@innovatorssoft/baileys'

// Create a manager and load the presets (includePresets = true)
const templates = createTemplateManager(true)

// Or, quick render without loading the manager
const quick = renderTemplate(
    'Hi {{name}}, your order #{{orderId}} is {{status:processing}}',
    { name: 'Alice', orderId: '123' } // 'processing' acts a default value
)
```

### Rendering Preset Templates

The manager comes out of the box with beautifully designed, ready-to-use templates for common scenarios like Orders, Invoices, Greetings, and Support Tickets. 

```ts
// Renders the built-in 'invoice' template using the provided data
const invoiceText = templates.render('invoice', {
    invoiceNumber: 'INV-111',
    customerName: 'John Doe',
    invoiceDate: '2024-01-15',
    dueDate: '2024-01-30',
    items: '1x Web Design\n1x Hosting',
    subtotal: '10,000',
    tax: '1,000',
    total: '11,000',
    // We omit paymentMethod and bankAccount to let them fall back to template default
})

await sock.sendMessage(jid, { text: invoiceText })
```

### Custom Templates

You can create entirely custom templates, and define strict parameter variables. 

```ts
// Registering a Custom Template
templates.create({
    name: 'Welcome Message',
    content: `Hello {{name}}! 👋
    
Welcome to {{company}}!

Here are our services:
{{services}}

Contact: {{phone:0812-3456-7890}}`,
    category: 'greeting'
})

// Using it elsewhere in your app
const welcome = templates.render('welcome_message', {
    name: 'Budi',
    company: 'PT Example',
    services: '- Support\n- Inquiries'
})
```

You can iterate through your templates using functions like `templates.getAll()` and `templates.getByCategory('greeting')`, or backup and restore them using `.export()` and `.import(json)`.


#### Quote Message (works with all types)
```ts
await sock.sendMessage(jid, { text: 'hello word' }, { quoted: message })
```

#### Mention User (works with most types)
- @number is to mention in text, it's optional
```ts
await sock.sendMessage(
    jid,
    {
        text: '@12345678901',
        mentions: ['12345678901@s.whatsapp.net']
    }
)
```

#### Forward Messages
- You need to have message object, can be retrieved from [store](#implementing-a-data-store) or use a [message] object
```ts
const msg = getMessageFromStore() // implement this on your end
await sock.sendMessage(jid, { forward: msg, force: true or number }) // WA forward the message!
```

#### Location Message
```ts
await sock.sendMessage(
    jid, 
    {
        location: {
            degreesLatitude: 24.121231,
            degreesLongitude: 55.1121221
        }
    }
)
```

#### Live Location Message
```ts
await sock.sendMessage(
    jid, 
    {
        location: {
            degreesLatitude: 24.121231,
            degreesLongitude: 55.1121221
        }, 
        live: true
    }
)
```
#### Contact Message
```ts
const vcard = 'BEGIN:VCARD\n' // metadata of the contact card
            + 'VERSION:3.0\n' 
            + 'FN:Jeff Singh\n' // full name
            + 'ORG:Ashoka Uni\n' // the organization of the contact
            + 'TELtype=CELLtype=VOICEwaid=911234567890:+91 12345 67890\n' // WhatsApp ID + phone number
            + 'END:VCARD'

await sock.sendMessage(
    id,
    { 
        contacts: { 
            displayName: 'innovatorssoftn', 
            contacts: [{ vcard }] 
        }
    }
)
```

#### vCard / Contact Cards

Easily generate and send vCard (VCF) contact data.

```ts
import { 
    quickContact, 
    createContactCard, 
    createContactCards,
    generateVCard 
} from '@innovatorssoft/baileys'
```

### Sending a Single Contact

```ts
// 1. Create a contact object quickly
const contact = quickContact('John Doe', '+1234567890', { 
    organization: 'Acme Corp',
    email: 'john@acme.com'
})

// 2. Send it!
await sock.sendMessage(jid, createContactCard(contact))
```

### Sending Multiple Contacts

```ts
const c1 = quickContact('Alice', '+111111')
const c2 = quickContact('Bob', '+222222')

await sock.sendMessage(jid, createContactCards([c1, c2]))
```

### Advanced Contact Generation

If you need full control over the vCard fields (addresses, multiple phones, birthday), you can construct a full `VCardContact` object:

```ts
const fullContact = {
    fullName: 'Jane Smith',
    organization: 'Tech Inc',
    title: 'Senior Developer',
    phones: [
        { number: '+123', type: 'CELL' },
        { number: '+456', type: 'WORK', label: 'Office' }
    ],
    emails: [
        { email: 'jane@tech.inc', type: 'WORK' }
    ],
    addresses: [
        { street: '123 Main St', city: 'NY', country: 'USA' }
    ],
    birthday: '1990-01-01',
    note: 'Met at the conference'
}

await sock.sendMessage(jid, createContactCard(fullContact))
```


#### Reaction Message
- You need to pass the key of message, you can retrieve from [store](#implementing-a-data-store) or use a [key] object
```ts
await sock.sendMessage(
    jid,
    {
        react: {
            text: '💖', // use an empty string to remove the reaction
            key: message.key
        }
    }
)
```

#### Pin Message
- You need to pass the key of message, you can retrieve from [store](#implementing-a-data-store) or use a [key]object

- Time can be:

| Time  | Seconds        |
|-------|----------------|
| 24h    | 86.400        |
| 7d     | 604.800       |
| 30d    | 2.592.000     |

```ts
await sock.sendMessage(
    jid,
    {
        pin: {
            type: 1, // 2 to remove
            time: 86400,
            key: Key
        }
    }
)
```


---


### Keep Message
```ts
await sock.sendMessage(
    jid,
    {
        keep: {
            key: Key,
            type: 1 // or 2
        }
    }
)
```

#### Poll Message
```ts
await sock.sendMessage(
    jid,
    {
        poll: {
            name: 'My Poll',
            values: ['Option 1', 'Option 2', ...],
            selectableCount: 1,
            toAnnouncementGroup: false // or true
        }
    }
)
```

#### Poll Result Message
```ts
await sock.sendMessage(
    jid, 
    {
        pollResult: {
            name: 'Hi', 
            values: [
               [
               'Option 1',
               1000
               ], 
               [
               'Option 2', 
               2000
               ]
           ]
        }
    }
)
```

### Call Message
```ts
await sock.sendMessage(
    jid,
    {
        call: {
            name: 'Hay',
            type: 1 // 2 for video
        }
    }
)
```

### Event Message
```ts
await sock.sendMessage(
    jid,
    {
        event: {
            isCanceled: false, // or true
            name: 'holiday together!',
            description: 'who wants to come along?', 
            location: {
                degreesLatitude: 24.121231,
                degreesLongitude: 55.1121221,
                name: 'name'
            },
            call: 'audio', // or 'video'
            startTime: number, 
            endTime: number, 
            extraGuestsAllowed: true // or false
        }
    }
)
```

### Order Message
```ts
await sock.sendMessage(
    jid,
    {
        order: {
            orderId: '574xxx',
            thumbnail: 'your_thumbnail', 
            itemCount: 'your_count',
            status: 'your_status', // INQUIRY || ACCEPTED || DECLINED
            surface: 'CATALOG',
            message: 'your_caption',
            orderTitle: "your_title",
            sellerJid: 'your_jid'',
            token: 'your_token',
            totalAmount1000: 'your_amount',
            totalCurrencyCode: 'IDR'
        }
    }
)
```

### Product Message
```ts
await sock.sendMessage(
    jid,
    {
        product: {
            productImage: {   // for using buffer >> productImage: your_buffer
              url: your_url
            },
            productId: 'your_id', 
            title: 'your_title',
            description: 'your_description', 
            currencyCode: 'IDR', 
            priceAmount1000: 'your_amount', 
            retailerId: 'your_reid', // optional use if needed
            url: 'your_url', // optional use if needed
            productImageCount: 'your_imageCount', 
            firstImageId: 'your_image', // optional use if needed
            salePriceAmount1000: 'your_priceSale', 
            signedUrl: 'your_url' // optional use if needed
        },
       businessOwnerJid: 'your_jid' 
    }
)
```

### Payment Message
```ts
await sock.sendMessage(
    jid,
    {
        payment: {
            note: 'Hi!',
            currency: 'IDR', // optional 
            offset: 0, // optional
            amount: '10000', // optional
            expiry: 0, // optional
            from: '628xxxx@s.whatsapp.net', // optional
            image: { // optional
               placeholderArgb: "your_background", // optional
               textArgb: "your_text",  // optional
               subtextArgb: "your_subtext" // optional
            }
        }
    }
)
```

#### Payment Invite Message
```ts
await sock.sendMessage(
    id, 
    { 
        paymentInvite: {
            type: number, // 1 || 2 || 3
            expiry: 0 
        }   
    }
)
```

### Admin Invite Message
```ts
await sock.sendMessage(
    jid,
    {
        adminInvite: {
            jid: '123xxx@newsletter',
            name: 'newsletter_name', 
            caption: 'Please be my channel admin',
            expiration: 86400,
            jpegThumbnail: Buffer // optional
        }
    }
)
```

### Group Invite Message
```ts
await sock.sendMessage(
    jid,
    {
        groupInvite: {
            jid: '123xxx@g.us',
            name: 'group_name', 
            caption: 'Please Join My Whatsapp Group',
            code: 'code_invite',
            expiration: 86400,
            jpegThumbnail: Buffer, // optional            
        }
    }
)
```

### Sticker Pack Message
```ts 
// I don't know why the sticker doesn't appear
await sock.sendMessage(
    jid,
    {
        stickerPack: {
            name: 'Hiii', 
            publisher: 'By innovatorssoftn', 
            description: 'Hello', 
            cover: Buffer, // Image buffer
            stickers: [{
                sticker: { url: 'https://example.com/1234kjd.webp' }, 
                emojis: ['❤'], // optional
                accessibilityLabel: '', // optional
                isLottie: Boolean, // optional
                isAnimated: Boolean // optional
            }, 
            {
                sticker: Buffer, 
                emojis: ['❤'], // optional
                accessibilityLabel: '', // optional
                isLottie: Boolean, // optional
                isAnimated: Boolean // optional
            }]
        }
    }
)
```

### Share Phone Number Message
```ts
await sock.sendMessage(
    jid,
    {
        sharePhoneNumber: {
        }
    }
)
```

### Request Phone Number Message
```ts
await sock.sendMessage(
    jid,
    {
        requestPhoneNumber: {
        }
    }
)
```

### Buttons Reply Message
```ts
// List
await sock.sendMessage(
    jid,
    {
        buttonReply: {
            name: 'Hii', 
            description: 'description', 
            rowId: 'ID'
       }, 
       type: 'list'
    }
)
// Plain
await sock.sendMessage(
    jid,
    {
        buttonReply: {
            displayText: 'Hii', 
            id: 'ID'
       }, 
       type: 'plain'
    }
)

// Template
await sock.sendMessage(
    jid,
    {
        buttonReply: {
            displayText: 'Hii', 
            id: 'ID', 
            index: 'number'
       }, 
       type: 'template'
    }
)

// Interactive
await sock.sendMessage(
    jid,
    {
        buttonReply: {
            body: 'Hii', 
            nativeFlows: {
                name: 'menu_options', 
                paramsJson: JSON.stringify({ id: 'ID', description: 'description' }) 
                version: 1 // 2 | 3
            }
       }, 
       type: 'interactive'
    }
)
```

### Buttons Message
```ts
await sock.sendMessage(
    jid,
    {
        text: 'This is a button message!',  // image: buffer or // image: { url: url } If you want to use images
        caption: 'caption', // Use this if you are using an image or video
        footer: 'Hello World!',  
        buttons: [{ 
            buttonId: 'Id1', 
            buttonText: { 
                 displayText: 'Button 1'
              }
          }, 
          { 
            buttonId: 'Id2', 
            buttonText: { 
                 displayText: 'Button 2'
              }
          }, 
          { 
            buttonId: 'Id3', 
            buttonText: { 
                 displayText: 'Button 3'
              }
         }]
    }
)
```

### Buttons with Media & Native Flow (Mixed Buttons & sections)

```ts
await sock.sendMessage(jid, {
   image: {
      url: './path/to/image.jpg'
   },
   caption: '👆🏻 Buttons and Native Flow!',
   footer: '@innovatorssoft/baileys',
   buttons: [{
      text: '👋🏻 Rating',
      id: '#Rating'
   }, {
      text: '📋 Select',
      sections: [{
         title: '✨ Section 1',
         rows: [{
            header: '',
            title: '💭 Secret Ingredient',
            description: '',
            id: '#SecretIngredient'
         }]
      }, {
         title: '✨ Section 2',
         highlight_label: '🔥 Popular',
         rows: [{
            header: '',
            title: '🏷️ Coupon',
            description: '',
            id: '#CouponCode'
         }]
      }]
   }]
}, {
   quoted: message
})
```

#### Interactive Messages

Send native formatting wrappers—like buttons, lists, URL CTAs, and Copy CTAs—without directly formatting the complex payload manually.

```typescript
import { 
    generateInteractiveButtonMessage,
    generateInteractiveListMessage,
    generateCombinedButtons,
    generateCopyCodeButton,
    generateUrlButtonMessage,
    generateQuickReplyButtons
} from '@innovatorssoft/baileys'

// Quick Reply Buttons
const quickButtons = generateQuickReplyButtons(
    'Please select an option below:',
    [
        { id: 'btn-1', displayText: '✅ Accept' },
        { id: 'btn-2', displayText: '❌ Reject' },
        { id: 'btn-3', displayText: '📞 Contact Support' }
    ],
    { footer: 'Powered by Baileys' }
)

await sock.sendMessage(jid, quickButtons)

// URL Button
const urlButton = generateUrlButtonMessage(
    'Visit our website for more info',
    [{ displayText: '🌐 Open Website', url: 'https://example.com' }],
    { title: 'Product Info', footer: 'Click to open' }
)

await sock.sendMessage(jid, urlButton)

// Copy Code Button (for OTPs, Promos, etc.)
const copyButton = generateCopyCodeButton(
    'Your OTP Code is:',
    '123456',
    '📋 Copy Code'
)

await sock.sendMessage(jid, copyButton)

// Combined Buttons (Mix URL, Reply, Copy, Call)
const combinedButtons = generateCombinedButtons(
    'Choose an action:',
    [
        { type: 'reply', displayText: '🛒 Order Now', id: 'order' },
        { type: 'url', displayText: '🌐 Website', url: 'https://example.com' },
        { type: 'call', displayText: '📞 Phone', phoneNumber: '+6281234567890' },
        { type: 'copy', displayText: '📋 Copy Promo', copyCode: 'PROMO2024' }
    ],
    { title: 'Main Menu', footer: 'Baileys' }
)

await sock.sendMessage(jid, combinedButtons)

// List Message
const listMessage = generateInteractiveListMessage({
    title: '📋 Product Menu',
    buttonText: 'View Menu',
    description: 'Please select a product',
    footer: 'Powered by Baileys',
    sections: [
        {
            title: 'Food',
            rows: [
                { rowId: 'nasi-goreng', title: 'Fried Rice', description: '$2.50' },
                { rowId: 'mie-goreng', title: 'Fried Noodles', description: '$2.00' }
            ]
        },
        {
            title: 'Beverages',
            rows: [
                { rowId: 'es-teh', title: 'Ice Tea', description: '$0.50' },
                { rowId: 'kopi', title: 'Coffee', description: '$1.00' }
            ]
        }
    ]
})

await sock.sendMessage(jid, listMessage)
```


### Buttons List Message
```ts
// Just working in a private chat
await sock.sendMessage(
    jid,
    {
        text: 'This is a list!', 
        footer: 'Hello World!', 
        title: 'Amazing boldfaced list title', 
        buttonText: 'Required, text on the button to view the list', 
        sections: [
           {
         	title: 'Section 1',
         	rows: [{
                title: 'Option 1', 
                rowId: 'option1'
             },
 	        {
                title: 'Option 2', 
                rowId: 'option2', 
                description: 'This is a description'
           }]
       },
       {
       	title: 'Section 2',
       	rows: [{
               title: 'Option 3', 
               rowId: 'option3'
           },
	       {
               title: 'Option 4', 
               rowId: 'option4', 
               description: 'This is a description V2'
           }]
       }]
    }
)
```

### Buttons Product List Message
```ts
// Just working in a private chat
await sock.sendMessage(
    jid,
    {
        text: 'This is a list!', 
        footer: 'Hello World!', 
        title: 'Amazing boldfaced list title', 
        buttonText: 'Required, text on the button to view the list', 
        productList: [{
            title: 'This is a title', 
            products: [
               {
                  productId: '1234'
               }, 
               {
                  productId: '5678'
               }
            ]
        }], 
        businessOwnerJid: '628xxx@s.whatsapp.net', 
        thumbnail: 'https://example.com/jdbenkksjs.jpg' // or buffer
    }
)
```

### Buttons Cards Message
```ts
await sock.sendMessage(
    jid,
    {
        text: 'Body Message',
        title: 'Title Message', 
        subtile: 'Subtitle Message', 
        footer: 'Footer Message',
        cards: [
           {
              image: { url: 'https://example.com/jdbenkksjs.jpg' }, // URL object
              // image: Buffer, // or Buffer
              // image: './path/to/image.jpg', // or local file path string
              title: 'Title Cards',
              body: 'Body Cards',
              footer: 'Footer Cards',
              buttons: [
                  {
                      name: 'quick_reply',
                      buttonParamsJson: JSON.stringify({
                         display_text: 'Display Button',
                         id: 'ID'
                      })
                  },
                  {
                      name: 'cta_url',
                      buttonParamsJson: JSON.stringify({
                         display_text: 'Display Button',
                         url: 'https://www.example.com'
                      })
                  }
              ]
           },
           {
              video: { url: 'https://example.com/jdbenkksjs.mp4' }, // URL object
              // video: fs.readFileSync('./video.mp4'), // or Buffer
              // video: './path/to/video.mp4', // or local file path string
              title: 'Title Cards',
              body: 'Body Cards',
              footer: 'Footer Cards',
              buttons: [
                  {
                      name: 'quick_reply',
                      buttonParamsJson: JSON.stringify({
                         display_text: 'Display Button',
                         id: 'ID'
                      })
                  },
                  {
                      name: 'cta_url',
                      buttonParamsJson: JSON.stringify({
                         display_text: 'Display Button',
                         url: 'https://www.example.com'
                      })
                  }
              ]
           }
        ]
    }
)
```

### Carousel & Native Flow
```ts
sock.sendMessage(jid, {
   text: '🗂️ Interactive with Carousel!',
   footer: '@innovatorssoft/baileys',
   cards: [{
      image: {
         url: './path/to/image.jpg'
      },
      caption: '🖼️ Image 1',
      footer: '🏷️️ Pinterest',
      nativeFlow: [{
         text: '🌐 Source',
         url: 'https://github.com/innovatorssoft/Baileys',
         useWebview: true
      }]
   }, {
      image: {
         url: './path/to/image.jpg'
      },
      caption: '🖼️ Image 2',
      footer: '🏷️ Pinterest',
      offerText: '🏷️ New Coupon!',
      offerCode: '@innovatorssoft/baileys',
      offerUrl: 'https://github.com/innovatorssoft/Baileys',
      offerExpiration: Date.now() + 3_600_000,
      nativeFlow: [{
         text: '🌐 Source',
         url: 'https://github.com/innovatorssoft/Baileys'
      }]
   }, {
      image: {
         url: './path/to/image.jpg'
      },
      caption: '🖼️ Image 3',
      footer: '🏷️ Pinterest',
      optionText: '👉🏻 Select Options',
      optionTitle: '👉🏻 Select Options',
      offerText: '🏷️ New Coupon!',
      offerCode: '@innovatorssoft/baileys',
      offerUrl: 'https://github.com/innovatorssoft/Baileys',
      offerExpiration: Date.now() + 3_600_000,
      nativeFlow: [{
         text: '🛒 Product',
         id: '#Product',
         icon: 'default'
      }, {
         text: '🌐 Source',
         url: 'https://github.com/innovatorssoft/Baileys'
      }]
   }]
}, {
   quoted: message
})
```

### Buttons Interactive Message

> **Important:** On linked consumer (non-WABA) WhatsApp accounts, **do not mix restricted button types (`cta_copy`, `cta_call`, etc.) into the same `interactiveButtons` array as `quick_reply` or `cta_url`**, or the recipient client will silently drop the entire message.

**Verified Deliverable Buttons (`quick_reply`, `cta_url`, `single_select`):**
```ts
await sock.sendMessage(
    jid,
    {
        text: 'This is an Interactive message!',
        title: 'Hiii',
        subtitle: 'There is a subtitle',
        footer: 'Hello World!',
        interactiveButtons: [
            {
                name: 'quick_reply',
                buttonParamsJson: JSON.stringify({
                    display_text: 'Click Me!',
                    id: 'your_id'
                })
            },
            {
                name: 'cta_url',
                buttonParamsJson: JSON.stringify({
                    display_text: 'Follow Me',
                    url: 'https://whatsapp.com/channel/0029Vag9VSI2ZjCocqa2lB1y',
                    merchant_url: 'https://whatsapp.com/channel/0029Vag9VSI2ZjCocqa2lB1y'
                })
            },
            {
                name: 'single_select',
                buttonParamsJson: JSON.stringify({
                    title: 'Click Me!',
                    sections: [
                        {
                            title: 'Title 1',
                            highlight_label: 'Highlight label 1',
                            rows: [
                                {
                                    header: 'Header 1',
                                    title: 'Title 1',
                                    description: 'Description 1',
                                    id: 'Id 1'
                                },
                                {
                                    header: 'Header 2',
                                    title: 'Title 2',
                                    description: 'Description 2',
                                    id: 'Id 2'
                                }
                            ]
                        }
                    ]
                })
            }
        ]
    }
)
```

**Additional / WABA-Restricted Native Flow Button Definitions (Reference):**
> These button types are supported by the payload builder, but WhatsApp's receiving clients restrict delivery of `cta_copy`, `cta_call`, and business-only flows when sent from linked consumer (non-WABA) accounts. Do not mix them into a deliverable `quick_reply`/`cta_url` message.
```ts
const additionalButtons = [
            {
                name: 'cta_copy',
                buttonParamsJson: JSON.stringify({
                    display_text: 'Copy Code',
                    id: 'copy_code_1',
                    copy_code: '1234567890'
                })
            },
            {
                name: 'cta_call',
                buttonParamsJson: JSON.stringify({
                    display_text: 'Call Me!',
                    phone_number: '628xxx'
                })
            },
            {
                name: 'cta_catalog',
                buttonParamsJson: JSON.stringify({
                    business_phone_number: '628xxx'
                })
            },
            {
                name: 'cta_reminder',
                buttonParamsJson: JSON.stringify({
                    display_text: '...'
                })
            },
            {
                name: 'cta_cancel_reminder',
                buttonParamsJson: JSON.stringify({
                    display_text: '...'
                })
            },
            {
                name: 'address_message',
                buttonParamsJson: JSON.stringify({
                    display_text: '...'
                })
            },
            {
                name: 'send_location',
                buttonParamsJson: JSON.stringify({
                    display_text: '...'
                })
            },
            {
               name: 'open_webview',
               buttonParamsJson: JSON.stringify({
                  title: 'Follow Me!',
                  link: {
                      in_app_webview: true, // or false
                      url: 'https://whatsapp.com/channel/0029Vag9VSI2ZjCocqa2lB1y'
                  }
               })
            },
            {
               name: 'mpm',
               buttonParamsJson: JSON.stringify({
                  product_id: '8816262248471474'
               })
            },
            {
               name: 'wa_payment_transaction_details',
               buttonParamsJson: JSON.stringify({
                  transaction_id: '12345848'
               })
            },
            {
               name: 'automated_greeting_message_view_catalog',
               buttonParamsJson: JSON.stringify({
                   business_phone_number: '628xxx', 
                   catalog_product_id: '12345'
               })
            },
            {
                name: 'galaxy_message', 
                buttonParamsJson: JSON.stringify({
                	mode: 'published', 
                    flow_message_version: '3', 
                    flow_token: '1:1307913409923914:293680f87029f5a13d1ec5e35e718af3',
                    flow_id: '1307913409923914',
                    flow_cta: 'innovatorssoftn kawaii >\\<', 
                    flow_action: 'navigate', 
                    flow_action_payload: {
                    	screen: 'QUESTION_ONE',
                        params: {
                        	user_id: '123456789', 
                            referral: 'campaign_xyz'
                        }
                    }, 
                    flow_metadata: {
                    	flow_json_version: '201', 
                        data_api_protocol: 'v2', 
                        flow_name: 'Lead Qualification [en]',
                        data_api_version: 'v2', 
                        categories: ['Lead Generation', 'Sales']
                   }
                }) 
            }
]
```

### Copy Code (`cta_copy`) Interactive Button

The `cta_copy` native-flow button renders a tap-to-copy button that copies `copy_code` to the recipient's clipboard.

**Parameters (`buttonParamsJson`):**

| Field | Type | Required | Description |
|---|---|---|---|
| `display_text` | `string` | Yes | Label displayed on the button (defaults to `'Copy Code'` if omitted). |
| `copy_code` | `string` | Yes | Exact non-empty text/code copied to the clipboard when tapped (non-string values such as numeric OTPs are coerced to string). |
| `id` | `string` | Recommended | Unique button identifier string. Automatically populated (`cta_copy_<index>`) if omitted so WhatsApp clients reliably parse and render the button. |

**Working Examples:**

```ts
// 1. Standard interactiveButtons format
await sock.sendMessage(jid, {
    text: 'Use this promo code at checkout:',
    title: 'Special Offer',
    footer: 'Valid today only',
    interactiveButtons: [
        {
            name: 'cta_copy',
            buttonParamsJson: JSON.stringify({
                display_text: 'Copy Code',
                id: 'copy_promo_1',
                copy_code: 'SAVE50NOW'
            })
        }
    ]
})

// 2. Shorthand nativeFlow format
await sock.sendMessage(jid, {
    text: 'Your verification code is ready:',
    nativeFlow: [
        {
            text: 'Copy OTP',
            id: 'copy_otp_1',
            copy: '482910'
        }
    ]
})

// 3. Helper function
import { generateCopyCodeButton } from '@innovatorssoft/baileys'

await sock.sendMessage(
    jid,
    generateCopyCodeButton('Here is your code:', 'SAVE50NOW', 'Copy Code', {
        title: 'Promo Code',
        footer: 'Tap the button below',
        id: 'copy_promo_1'
    })
)
```

**Device-Specific Delivery Architecture (`patchInteractiveMessageForDevice`):**

`@innovatorssoft/baileys` applies automatic per-device patching in 1:1 sends and retries (ported from WhiskeySockets/Baileys #3241 with corrective commit `4635af4`):

- **Primary phones (`device === 0`):** The genuine `interactiveMessage` is wrapped inside `documentWithCaptionMessage` (`documentWithCaptionMessage.message.interactiveMessage`). This preserves the real interactive native-flow message so the recipient client executes the native clipboard action.
- **Linked devices (`device > 0`, e.g. WhatsApp Web / Desktop):** Receive the genuine **unwrapped** `interactiveMessage`, because WhatsApp Web drops `<biz>` info when unwrapping `documentWithCaptionMessage`.
- **Same `<biz>` stanza for both:** `<biz><interactive type="native_flow" v="1"><native_flow v="9" name="mixed"/></interactive></biz>`. Never send `native_flow_name="cta_copy"` (rejected by WhatsApp servers).
- **Why legacy `buttonsMessage` is NOT used:** Converting `cta_copy` to `buttonsMessage` renders a button on consumer Android whose tap handler is a silent no-op because Android parses `buttonsMessage` into non-interactive `FMessage` subclasses rather than `FMessageInteractive`.
- **`copyButtonFormat` option:** `'auto'` (default, per-device patching as above), `'wrapped'` (wrap for every device), or `'interactive'` (leave unwrapped for every device). The legacy `'buttons'` mode is removed and rejected with HTTP 400.
- **Groups & Carousels:** Not modified by 1:1 per-device patching. Custom per-recipient `patchMessageBeforeSending` arrays override automatic patching.

**Client Compatibility & Known Limitations:**
- **Header Media on Consumer Android:** Text-only `cta_copy` messages without header media may still be hidden on consumer Android in 1:1 chats from non-enterprise accounts. Attach header media (`image`, `video`, or `document`) or use a carousel for reliable rendering and clipboard copy on consumer Android, Business Android, iPhone, and WhatsApp Web.
- **Fallback Recommendation:** Always include the actual code text inside the message body so recipients on unsupported or outdated clients can still read and copy it manually.
- **Sender-Side Rendering Warning:** Sender linked devices receive a `deviceSentMessage` copy regardless of recipient acceptance. Always verify recipient delivery receipts (`status: 3`) and actual clipboard behavior on the recipient device.

```ts
// If you want to use an image
await sock.sendMessage(
    jid, 
    {
       image: { 
          url: 'https://example.com/jdbenkksjs.jpg' 
       },
       caption: 'Body',
       title: 'Title',
       subtitle: 'Subtitle', 
       footer: 'Footer',
       interactiveButtons: [
           {
               name: 'quick_reply',
               buttonParamsJson: JSON.stringify({
                   display_text: 'DisplayText',
                   id: 'ID1'
               })
           }
       ], 
       hasMediaAttachment: false // or true
    }
)

// If you want to use an video
await sock.sendMessage(
    jid, 
    {
        video: { 
          url: 'https://example.com/jdbenkksjs.mp4' 
       },
       caption: 'Body',
       title: 'Title', 
       subtitle: 'Subtitle', 
       footer: 'Footer',
       interactiveButtons: [
           {
               name: 'quick_reply',
               buttonParamsJson: JSON.stringify({
                   display_text: 'DisplayText',
                   id: 'ID1'
               })
           }
       ], 
       hasMediaAttachment: false // or true
    }
)

// If you want to use an document
await sock.sendMessage(
    jid, 
    {
        document: { 
          url: 'https://example.com/jdbenkksjs.jpg' 
       }, 
       mimetype: 'image/jpeg', 
       jpegThumbnail: await sock.resize('https://example.com/jdbenkksjs.jpg', 320, 320), 
       caption: 'Body',
       title: 'Title',
       subtitle: 'Subtitle', 
       footer: 'Footer',
       interactiveButtons: [
           {
               name: 'quick_reply',
               buttonParamsJson: JSON.stringify({
                   display_text: 'DisplayText',
                   id: 'ID1'
               })
           }
       ], 
       hasMediaAttachment: false // or true, 
       viewOnce: true
    }
)

// If you want to use an location
await sock.sendMessage(
    jid, 
    { 
       location: {
         degressLatitude: -0, 
         degressLongitude: 0,
         name: 'Hi'
       },    
       caption: 'Body',
       title: 'Title', 
       subtitle: 'Subtitle', 
       footer: 'Footer',
       interactiveButtons: [
           {
               name: 'quick_reply',
               buttonParamsJson: JSON.stringify({
                   display_text: 'DisplayText',
                   id: 'ID1'
               })
           }
       ], 
       hasMediaAttachment: false // or true
       viewOnce: true
    }
)

// if you want to use an product
await sock.sendMessage(
    jid,
    {
        product: {
            productImage: { 
               url: 'https://example.com/jdbenkksjs.jpg'
            },
            productId: '836xxx',
            title: 'Title',
            description: 'Description',
            currencyCode: 'IDR',
            priceAmount1000: '283xxx',
            retailerId: 'innovatorssoftn',
            url: 'https://example.com',
            productImageCount: 1
        },
        businessOwnerJid: '628xxx@s.whatsapp.net',
        caption: 'Body',
        title: 'Title', 
        subtitle: 'Subtitle', 
        footer: 'Footer',
        interactiveButtons: [
            {
                name: 'quick_reply',
                buttonParamsJson: JSON.stringify({
                    display_text: 'DisplayText',
                    id: 'ID1'
                })
            }
        ], 
        hasMediaAttachment: false // or true
        viewOnce: true
    }
)
```

### Buttons Interactive Message PIX
```ts
await sock.sendMessage( 
    jid, 
    { 
       text: '', // This string is required. Even it's empty. 
       interactiveButtons: [ 
          { 
             name: 'payment_info', 
             buttonParamsJson: JSON.stringify({ 
                payment_settings: [{ 
                   type: "pix_static_code", 
                   pix_static_code:  { 
                      merchant_name: 'innovatorssoftn kawaii >\\\\\\<', 
                      key: 'example@innovatorssoft.com', 
                      key_type: 'EMAIL' // PHONE || EMAIL || CPF || EVP 
                   } 
               }] 
            }) 
         } 
      ], 
   } 
)
 ```

### Buttons Interactive Message PAY
```ts
await sock.sendMessage( 
    jid, 
    { 
       text: '', // This string is required. Even it's empty. 
       interactiveButtons: [ 
          { 
             name: 'review_and_pay', 
             buttonParamsJson: JSON.stringify({ 
                currency: 'IDR', 
                payment_configuration: '', 
                payment_type: '', 
                total_amount: {
                    value: '999999999',
                    offset: '100'
                }, 
                reference_id: '45XXXXX',
                type: 'physical-goods',
                payment_method: 'confirm', 
                payment_status: 'captured', 
                payment_timestamp: Math.floor(Date.now() / 1000),
                order: {
                    status: 'completed', 
                    description: '', 
                    subtotal: {
                        value: '0', 
                        offset: '100'
                    }, 
                    order_type: 'PAYMENT_REQUEST', 
                    items: [{
                        retailer_id: 'your_retailer_id', 
                        name: 'innovatorssoftn Kawaii >\\\<', 
                        amount: {
                            value: '999999999', 
                            offset: '100'
                        }, 
                        quantity: '1', 
                    }]
                }, 
                additional_note: 'innovatorssoftn Kawaii >\\\<', 
                native_payment_methods: [], 
                share_payment_status: false
            }) 
         } 
      ], 
   } 
)
 ```

### Interactive as Template (`interactiveAsTemplate`)

Wrap an `interactiveMessage` inside a `templateMessage` envelope. This is needed for platforms or clients that only render template-wrapped interactive content.

| Parameter               | Type      | Required | Description                                                |
|------------------------|-----------|----------|------------------------------------------------------------|
| `interactiveAsTemplate`| `boolean` | No       | Set to `true` to rewrap the interactive message.           |
| `id`                   | `string`  | No       | Custom `templateId`. Defaults to `'template-' + Date.now()`. |

**Returns:** The standard `WAMessage` object, with `interactiveMessage` nested under `templateMessage.interactiveMessageTemplate`.

**Throws:** `Boom` (400) if the built message does not contain an `interactiveMessage`.

**Example:**
```ts
await sock.sendMessage(jid, {
    interactiveMessage: {
        nativeFlowMessage: {
            buttons: [{ name: 'quick_reply', buttonParamsJson: '{"display_text":"Click"}' }]
        },
        body: { text: 'Hello!' }
    },
    interactiveAsTemplate: true,
    id: 'my-template-001'   // optional custom templateId
})
```


### Status Mentions Message
```ts
const jidat = [
    '123451679@g.us', 
    '124848899@g.us', 
    '111384848@g.us', 
    '62689xxxx@s.whatsapp.net', 
    '62xxxxxxx@s.whatsapp.net'
]
// Text
await sock.sendStatusMentions(
    {
      text: 'Hello Everyone :3', 
      font: 2, // optional
      textColor: 'FF0000', // optional
      backgroundColor: '#000000' // optional
    }, 
    jids // Limit to 5 mentions per status
)

// Image
await sock.sendStatusMentions(
    {
      Image: { url: 'https://example.com/ruriooe.jpg' }, or image buffer
      caption: 'Hello Everyone :3' // optional
    }, 
    jids // Limit to 5 mentions per status
)

// Video
await sock.sendStatusMentions(
    {
      video: { url: 'https://example.com/ruriooe.mp4' }, or video buffer
      caption: 'Hello Everyone :3' // optional
    }, 
    jids // Limit to 5 mentions per status
)

// Audio
await sock.sendStatusMentions(
    {
      audio: { url: 'https://example.com/ruriooe.mp3' }, or audio buffer
      backgroundColor: '#000000', // optional 
      mimetype: 'audio/mp4', 
      ppt: true
    }, 
    jids // Limit to 5 mentions per status
)
```

---

## 🎨 Rich AI Response Messages

These methods generate Meta AI–style rich response messages using the `botForwardedMessage → richResponseMessage` proto chain. All methods are available directly on the `sock` object.

### Rich Response Message

Send a text response (with optional syntax-highlighted code block) as a Meta AI–style rich message via `sock.sendMessage`:

```js
// Text only
await sock.sendMessage(jid, {
    richResponse: {
        text: '*Hello!* This is a _rich_ response.',
        // botJid: '259786046210223@bot' // optional, default provided
    }
})

// Text + syntax-highlighted code block
await sock.sendMessage(jid, {
    richResponse: {
        text: 'Here is a JavaScript example:',
        code: `const greet = (name) => {
  console.log('Hello, ' + name)
}
greet('World')`,
        language: 'javascript' // 'javascript' | 'typescript' | 'python' | 'js' | 'ts' | 'py'
    }
})
```

---

### sendTable

Send a formatted table (header row + data rows):

```js
await sock.sendTable(
    jid,
    'Price List',                              // title
    ['Item', 'Qty', 'Price'],                  // headers
    [
        ['Apple',  '3', '$1.50'],
        ['Banana', '6', '$0.90'],
        ['Cherry', '1', '$3.00']
    ],                                         // data rows
    null,                                      // quoted message (or null)
    { headerText: 'Here is your order summary:', footer: 'Thank you!' }
)
```

---

### sendList

Send a bulleted / single-column list:

```js
await sock.sendList(
    jid,
    'Available Commands',
    ['!help', '!ping', '!menu', '!info'],
    null,
    { headerText: 'Bot commands:', footer: 'Type any command to use it.' }
)

// Multi-column rows are also supported
await sock.sendList(
    jid,
    'Leaderboard',
    [
        ['1st', 'Alice', '980 pts'],
        ['2nd', 'Bob',   '850 pts'],
        ['3rd', 'Carol', '720 pts']
    ],
    null
)
```

---

### sendCodeBlock

Send a syntax-highlighted code block:

```js
await sock.sendCodeBlock(
    jid,
    `async function fetchData(url) {
  const res = await fetch(url)
  return res.json()
}`,
    null,                          // quoted message (or null)
    {
        title: '📦 Example – fetch helper',
        language: 'javascript',    // default
        footer: 'Copy and paste into your project.'
    }
)
```

Supported languages: `javascript` (default), `typescript`, `js`, `ts`, `python`, `py`.

---

### sendLatexImage

Render a LaTeX expression to a PNG image using the online CodeCogs API, upload, and send.

Parameters:
- `jid`: JID of the user/group
- `quoted`: Quoted message (optional)
- `options`: LaTeX string OR options object:
  - `formula` / `latex` / `text` / `expressions`: LaTeX expression(s) to render. If not found, defaults to `E=mc^2`.
  - `caption`: Optional caption to show underneath the image. If omitted, no caption is sent.

```js
// Send a LaTeX expression as an image with no caption
await sock.sendLatexImage(jid, null, 'E=mc^2')

// Send a LaTeX expression with a custom caption
await sock.sendLatexImage(jid, null, {
    formula: 'E=mc^2',
    caption: 'Mass-Energy Equivalence'
})
```

---

### sendLatexInlineImage

Render multiple LaTeX expressions as an album message.

Parameters:
- `jid`: JID of the user/group
- `quoted`: Quoted message (optional)
- `options`: LaTeX string OR options object:
  - `expressions`: Array of LaTeX expressions (as strings or objects with a `latexExpression` property)
  - `caption`:
    - Set to `true` to use each LaTeX expression as the caption for its respective image in the album.
    - Set to a `string` to use a single custom caption on the first image of the album.
    - Omit or set to `false` for no captions.

```js
// Send LaTeX images as an album without captions
await sock.sendLatexInlineImage(jid, null, {
    expressions: [
        { latexExpression: '\\nabla \\cdot \\mathbf{E} = \\frac{\\rho}{\\varepsilon_0}' },
        { latexExpression: '\\nabla \\times \\mathbf{B} = \\mu_0 \\mathbf{J} + \\mu_0\\varepsilon_0 \\frac{\\partial \\mathbf{E}}{\\partial t}' }
    ]
})

// Send LaTeX images as an album with the formula strings as captions
await sock.sendLatexInlineImage(jid, null, {
    expressions: [
        { latexExpression: '\\nabla \\cdot \\mathbf{E} = \\frac{\\rho}{\\varepsilon_0}' },
        { latexExpression: '\\nabla \\times \\mathbf{B} = \\mu_0 \\mathbf{J} + \\mu_0\\varepsilon_0 \\frac{\\partial \\mathbf{E}}{\\partial t}' }
    ],
    caption: true
})

// Send LaTeX images as an album with a single overall custom caption
await sock.sendLatexInlineImage(jid, null, {
    expressions: [
        { latexExpression: '\\nabla \\cdot \\mathbf{E} = \\frac{\\rho}{\\varepsilon_0}' },
        { latexExpression: '\\nabla \\times \\mathbf{B} = \\mu_0 \\mathbf{J} + \\mu_0\\varepsilon_0 \\frac{\\partial \\mathbf{E}}{\\partial t}' }
    ],
    caption: 'Maxwell\'s Equations'
})
```

---

### sendMarkdown

Send a rich markdown text message formatted natively via Meta AI primitives (supporting headings, formatting, citations, and clickable hyperlinks `[comment](url)`):

```js
await sock.sendMarkdown(
    jid,
    '# H1\n## H2\n==Highlighted==\n_Italics_ and **Bold**!\n\n🔗 Visit our [Official Website](https://example.com) for more details.',
    null  // quoted message (or null)
)
```

---

### sendRichMessage

Send a fully custom rich message by assembling raw submessage objects. You can also pass `{ useMarkdown: true }` in the options to automatically convert standard submessages (`TEXT`, `TABLE`, `CODE`, `INLINE_IMAGE`) into WhatsApp's native `unifiedResponse` primitives (e.g. `GenAIMarkdownTextUXPrimitive`, `GenATableUXPrimitive`):

```js
await sock.sendRichMessage(
    jid,
    [
        { messageType: 2, messageText: '# 🤖 *AI Response*' },
        {
            messageType: 4,
            tableMetadata: {
                title: 'Prices',
                rows: [
                    { items: ['Item', 'Price'], isHeading: true },
                    { items: ['Baileys Pro', '$49'] }
                ]
            }
        },
        {
            messageType: 5,
            codeMetadata: {
                codeLanguage: 'python',
                codeBlocks: [{ highlightType: 1, codeContent: 'print' }, { highlightType: 0, codeContent: '("Hello")' }]
            }
        },
        { messageType: 2, messageText: '> _Powered by Baileys_' }
    ],
    null,  // quoted
    { useMarkdown: true } // dynamically builds the unifiedResponse payload for native rendering
)
```

Submessage `messageType` values:
| Value | Type         |
|-------|--------------|
| 2     | Text         |
| 3     | Inline Image |
| 4     | Table        |
| 5     | Code Block   |
| 8     | LaTeX        |

---

### captureUnifiedResponse / sendUnifiedResponse

Capture a unified response from an incoming Meta AI message and forward it:

```js
// In your message handler:
const captured = sock.captureUnifiedResponse(msg.message)

if (captured) {
    // Forward the AI response to another JID
    await sock.sendUnifiedResponse(otherJid, null, captured)
}
```

`captureUnifiedResponse` returns `null` if the message is not a rich AI response.

---

### sendRichHtml (GenAI Interactive HTML)

Send rich interactive HTML payloads (including full HTML5/CSS/JavaScript interactive web views, canvas games, custom UI cards, dashboards, etc.) directly rendered via WhatsApp's native GenAI UI engine:

```js
// Option A: Send via socket method
await sock.sendRichHtml(
    jid,
    {
        id: 'dashboard-001',
        title: 'Sales Dashboard',
        html: `
            <div style="padding: 16px; font-family: sans-serif; background: #0f172a; color: #fff; border-radius: 12px;">
                <h2 style="color: #38bdf8; margin: 0 0 8px;">🚀 Q3 Performance</h2>
                <p style="color: #94a3b8; font-size: 14px;">Total Revenue: <b style="color: #4ade80;">$124,500</b> (+18%)</p>
                <div style="background: #1e293b; padding: 10px; border-radius: 8px; margin-top: 10px; text-align: center;">
                    <span style="color: #facc15; font-weight: bold;">Conversion Rate: 4.8%</span>
                </div>
            </div>
        `,
        source: 'dashboard_service' // optional trusted source identifier
    },
    null // optional quoted message
)

// Option B: Import and use standalone function
import { sendRichHtml } from '@innovatorssoft/baileys'

await sendRichHtml(sock, jid, {
    id: 'interactive-card',
    title: 'Interactive Card',
    html: `<div style="padding: 15px; background: #2563eb; color: #fff; border-radius: 10px;">Hello from Rich HTML!</div>`,
    source: 'custom_source'
})
```

---

### Shop Message
```ts
await sock.sendMessage(
    jid, 
    {      
       text: 'Body',
       title: 'Title', 
       subtitle: 'Subtitle', 
       footer: 'Footer',
       shop: {
          surface: 1, // 2 | 3 | 4
          id: 'https://example.com'
       }, 
       viewOnce: true
    }
)

// Image
await sock.sendMessage(
    jid, 
    { 
       image: {
          url: 'https://example.com/jdbenkksjs.jpg'
       },    
       caption: 'Body',
       title: 'Title', 
       subtitle: 'Subtitle', 
       footer: 'Footer',
       shop: {
          surface: 1, // 2 | 3 | 4
          id: 'https://example.com'
       }, 
       hasMediaAttachment: false, // or true
       viewOnce: true
    }
)

// Video
await sock.sendMessage(
    jid, 
    { 
       video: {
          url: 'https://example.com/jdbenkksjs.jpg'
       },    
       caption: 'Body',
       title: 'Title', 
       subtitle: 'Subtitle', 
       footer: 'Footer',
       shop: {
          surface: 1, // 2 | 3 | 4
          id: 'https://example.com'
       }, 
       hasMediaAttachment: false, // or true
       viewOnce: true
    }
)

// Document
await sock.sendMessage(
    jid, 
    {
        document: { 
          url: 'https://example.com/jdbenkksjs.jpg' 
       }, 
       mimetype: 'image/jpeg', 
       jpegThumbnail: await sock.resize('https://example.com/jdbenkksjs.jpg', 320, 320), 
       caption: 'Body',
       title: 'Title',
       subtitle: 'Subtitle', 
       footer: 'Footer',
       shop: {
          surface: 1, // 2 | 3 | 4
          id: 'https://example.com'
       }, 
       hasMediaAttachment: false, // or true, 
       viewOnce: true
    }
)

// Location
await sock.sendMessage(
    jid, 
    { 
       location: {
         degressLatitude: -0, 
         degressLongitude: 0,
         name: 'Hi'
       },    
       caption: 'Body',
       title: 'Title', 
       subtitle: 'Subtitle', 
       footer: 'Footer',
       shop: {
          surface: 1, // 2 | 3 | 4
          id: 'https://example.com'
       }, 
       hasMediaAttachment: false, // or true
       viewOnce: true
    }
)

// Product
await sock.sendMessage(
    jid,
    {
        product: {
            productImage: { 
               url: 'https://example.com/jdbenkksjs.jpg'
            },
            productId: '836xxx',
            title: 'Title',
            description: 'Description',
            currencyCode: 'IDR',
            priceAmount1000: '283xxx',
            retailerId: 'innovatorssoftn',
            url: 'https://example.com',
            productImageCount: 1
        },
        businessOwnerJid: '628xxx@s.whatsapp.net',
        caption: 'Body',
        title: 'Title', 
        subtitle: 'Subtitle', 
        footer: 'Footer',
        shop: {
          surface: 1, // 2 | 3 | 4
          id: 'https://example.com'
       }, 
        hasMediaAttachment: false, // or true
        viewOnce: true
    }
)
```
### Collection Message
```ts
await sock.sendMessage(
    jid, 
    {      
       text: 'Body',
       title: 'Title', 
       subtitle: 'Subtitle', 
       footer: 'Footer',
       collection: {
          bizJid: 'jid', 
          id: 'https://example.com', 
          version: 1
       }, 
       viewOnce: true
    }
)

// Image
await sock.sendMessage(
    jid, 
    { 
       image: {
          url: 'https://example.com/jdbenkksjs.jpg'
       },    
       caption: 'Body',
       title: 'Title', 
       subtitle: 'Subtitle', 
       footer: 'Footer',
       collection: {
          bizJid: 'jid', 
          id: 'https://example.com', 
          version: 1
       }, 
       hasMediaAttachment: false, // or true
       viewOnce: true
    }
)

// Video
await sock.sendMessage(
    jid, 
    { 
       video: {
          url: 'https://example.com/jdbenkksjs.jpg'
       },    
       caption: 'Body',
       title: 'Title', 
       subtitle: 'Subtitle', 
       footer: 'Footer',
       collection: {
          bizJid: 'jid', 
          id: 'https://example.com', 
          version: 1
       }, 
       hasMediaAttachment: false, // or true
       viewOnce: true
    }
)

// Document
await sock.sendMessage(
    jid, 
    {
        document: { 
          url: 'https://example.com/jdbenkksjs.jpg' 
       }, 
       mimetype: 'image/jpeg', 
       jpegThumbnail: await sock.resize('https://example.com/jdbenkksjs.jpg', 320, 320), 
       caption: 'Body',
       title: 'Title',
       subtitle: 'Subtitle', 
       footer: 'Footer',
       collection: {
          bizJid: 'jid', 
          id: 'https://example.com', 
          version: 1
       }, 
       hasMediaAttachment: false, // or true, 
       viewOnce: true
    }
)

// Location
await sock.sendMessage(
    jid, 
    { 
       location: {
         degressLatitude: -0, 
         degressLongitude: 0,
         name: 'Hi'
       },    
       caption: 'Body',
       title: 'Title', 
       subtitle: 'Subtitle', 
       footer: 'Footer',
       collection: {
          bizJid: 'jid', 
          id: 'https://example.com', 
          version: 1
       }, 
       hasMediaAttachment: false, // or true
       viewOnce: true
    }
)

// Product
await sock.sendMessage(
    jid,
    {
        product: {
            productImage: { 
               url: 'https://example.com/jdbenkksjs.jpg'
            },
            productId: '836xxx',
            title: 'Title',
            description: 'Description',
            currencyCode: 'IDR',
            priceAmount1000: '283xxx',
            retailerId: 'innovatorssoftn',
            url: 'https://example.com',
            productImageCount: 1
        },
        businessOwnerJid: '628xxx@s.whatsapp.net',
        caption: 'Body',
        title: 'Title', 
        subtitle: 'Subtitle', 
        footer: 'Footer',
        collection: {
          bizJid: 'jid', 
          id: 'https://example.com', 
          version: 1
       }, 
        hasMediaAttachment: false, // or true
        viewOnce: true
    }
)
```

### AI Icon Feature 
```ts
await sock.sendMessage(
    jid,
    {
        text: 'Hi'
    }, {
    ai: true // Add ai usage and change it to true
    }
)

// If using relay
await sock.relayMessage(
    jid,
    {
        extendedTextMessage: {
            text: 'Hi'
        }
    }, {
    AI: true // Use capital letters
    }
)
```

### Other Message Options

These optional boolean flags can be passed to wrap or configure your outgoing messages:

#### 👥 Mention All
Mention all participants in a group chat without listing their JIDs manually.
```javascript
await sock.sendMessage(jid, {
   text: 'Hello everyone!',
   mentionAll: true
})
```

#### 🐱 Lottie Sticker
Mark a sticker as a Lottie sticker.
```javascript
await sock.sendMessage(jid, {
   sticker: { url: './path/to/sticker.webp' },
   isLottie: true
})
```

#### 🏷️ Secure Meta Service Label
Add a secure meta service label attribute to the message stanza.
```javascript
await sock.sendMessage(jid, {
   text: '🏷️ Secure Label Message',
   secureMetaServiceLabel: true
})
```

#### 📑 Spoiler
Wrap a message content inside a spoiler wrapper.
```javascript
await sock.sendMessage(jid, {
   image: { url: './path/to/image.jpg' },
   caption: '❔ Spoiler Content',
   spoiler: true
})
```

#### 👁️ View Once
Wrap message into a standard view once message.
```javascript
await sock.sendMessage(jid, {
   image: { url: './path/to/image.jpg' },
   caption: '👁️ View Once',
   viewOnce: true
})
```

#### 👁️ View Once V2
Wrap message into a view once V2 message.
```javascript
await sock.sendMessage(jid, {
   image: { url: './path/to/image.jpg' },
   caption: '👁️ View Once V2',
   viewOnceV2: true
})
```

#### 👁️ View Once V2 Extension
Wrap message into a view once V2 extension message.
```javascript
await sock.sendMessage(jid, {
   image: { url: './path/to/image.jpg' },
   caption: '👁️ View Once V2 Extension',
   viewOnceV2Extension: true // or viewOnceExt: true
})
```

### Sending Messages with Link Previews

1. By default, wa does not have link generation when sent from the web
2. Baileys has a function to generate the content for these link previews
3. To enable this function's usage, add `link-preview-js` as a dependency to your project with `yarn add link-preview-js`
4. Send a link:
```ts
// --- Send a text message with a link preview
const urlA = 'https://github.com/innovatorssoft/baileys'

sock.sendMessage(jid, {
   text: urlA + ' 👆🏻 Check it out!',
   linkPreview: {
      'matched-text': urlA,
      title: '🌱 @innovatorssoft/baileys',
      description: 'Modified Baileys Fork',
      previewType: 0, // --- Use 1 for video playback in the link preview
      jpegThumbnail: fs.readFileSync('./path/to/image.jpg')
   }
})

// --- Send a text message with a large link preview and favicon
import { prepareWAMessageMedia } from '@innovatorssoft/baileys'

const urlB = 'https://github.com/innovatorssoft/baileys#readme'

const { imageMessage: image } = await prepareWAMessageMedia({
   image: {
      url: './path/to/image.jpg'
   }
}, {
   upload: sock.waUploadToServer,
   mediaTypeOverride: 'thumbnail-link'
})

// --- Set the thumbnail display size
image.height = 720
image.width = 480

sock.sendMessage(jid, {
   text: urlB + ' 👆🏻 Check it out!',
   linkPreview: {
      'matched-text': urlB,
      title: '🌱 @innovatorssoft/baileys',
      description: 'Modified Baileys Fork',
      previewType: 0,
      jpegThumbnail: fs.readFileSync('./path/to/image.jpg'),
      highQualityThumbnail: image,
      linkPreviewMetadata: {
         linkMediaDuration: 0, // --- Duration in seconds (for video/audio content)
         socialMediaPostType: 1, // --- Enum: 0 = NONE, 1 = REEL, 2 = LIVE_VIDEO, 3 = LONG_VIDEO, 4 = SINGLE_IMAGE, 5 = CAROUSEL
      } // --- Additional metadata for large link preview
   },
   favicon: {
      url: './path/to/tiny-image.ico'
   }
})
```

### Media Messages

Sending media (video, stickers, images) is easier & more efficient than ever.

> [!NOTE]
> In media messages, you can pass `{ stream: Stream }` or `{ url: Url }` or `Buffer` directly

- When specifying a media url, Baileys never loads the entire buffer into memory it even encrypts the media as a readable stream.

> [!TIP]
> It's recommended to use Stream or Url to save memory

#### Gif Message
- Whatsapp doesn't support `.gif` files, that's why we send gifs as common `.mp4` video with `gifPlayback` flag
```ts
await sock.sendMessage(
    jid, 
    { 
        video: fs.readFileSync('Media/ma_gif.mp4'),
        caption: 'hello word',
        gifPlayback: true
    }
)
```

#### Video Message
```ts
await sock.sendMessage(
    id, 
    { 
        video: {
            url: './Media/ma_gif.mp4'
        },
        caption: 'hello word',	    
    }
)
```

#### Video Ptv Message
```ts
await sock.sendMessage(
    id, 
    { 
        video: {
            url: './Media/ma_gif.mp4'
        },
        ptv: true	    
    }
)
```

#### Audio Message
- To audio message work in all devices you need to convert with some tool like `ffmpeg` with this flags:
    ```bash
        codec: libopus //ogg file
        ac: 1 //one channel
        avoid_negative_ts
        make_zero
    ```
    - Example:
    ```bash
    ffmpeg -i input.mp4 -avoid_negative_ts make_zero -ac 1 output.ogg
    ```
```ts
await sock.sendMessage(
    jid, 
    {
        audio: {
            url: './Media/audio.mp3'
        },
        mimetype: 'audio/mp4'
    }
)
```

#### Image Message
```ts
await sock.sendMessage(
    id, 
    { 
        image: {
            url: './Media/ma_img.png'
        },
        caption: 'hello word'
    }
)
```

#### HD Image Message
Send images at full, uncompressed quality. WhatsApp normally compresses images; passing `hd: true` skips compression and generates a higher-quality preview thumbnail (320 px wide, 85 % quality instead of the default 32 px / 50 %).

```ts
await sock.sendMessage(
    id,
    {
        image: {
            url: './Media/ma_img.png'
        },
        caption: 'High quality photo',
        hd: true   // send without compression
    }
)

// Works with Buffer and stream too
await sock.sendMessage(
    id,
    {
        image: fs.readFileSync('./Media/ma_img.png'),
        hd: true
    }
)
```

#### HD Video Message
```ts
await sock.sendMessage(
    id,
    {
        video: {
            url: './Media/ma_video.mp4'
        },
        caption: 'HD video',
        hd: true   // higher-quality 320×180 preview thumbnail
    }
)
```

### Album Message
```ts
await sock.sendMessage(
    id, 
    { 
        album: [{
        	image: {
        		url: 'https://example.com/innovatorssoft.jpg'
        	}, 
        	caption: 'Hay'
        }, {
        	image: Buffer, 
        	caption: 'Hay'
        }, {
        	video: {
        		url: 'https://example.com/innovatorssoft.mp4'
        	}, 
        	caption: 'Hay'
        }, {
        	video: Buffer, 
        	caption: 'Hay'
        }
    }
)
```

#### View Once Message

- You can send all messages above as `viewOnce`, you only need to pass `viewOnce: true` in content object

```ts
await sock.sendMessage(
    id, 
    { 
        image: {
            url: './Media/ma_img.png'
        },
        viewOnce: true, //works with video, audio too
        caption: 'hello word'
    }
)
```

## ✏️ Modify Messages

### Deleting Messages (for everyone)

```ts
const msg = await sock.sendMessage(jid, { text: 'hello word' })
await sock.sendMessage(jid, { delete: msg.key })
```

**Note:** deleting for oneself is supported via `chatModify`, see in [this section](#modifying-chats)

### Editing Messages

- You can pass all editable contents here
```ts
await sock.sendMessage(jid, {
      text: 'updated text goes here',
      edit: response.key,
    })
```

## 📥 Manipulating Media Messages

### Thumbnail in Media Messages
- For media messages, the thumbnail can be generated automatically for images & stickers provided you add `jimp` or `sharp` as a dependency in your project using `yarn add jimp` or `yarn add sharp`.
- Thumbnails for videos can also be generated automatically, though, you need to have `ffmpeg` installed on your system.

### Downloading Media Messages

If you want to save the media you received
```ts
import { createWriteStream } from 'fs'
import { downloadMediaMessage, getContentType } from '@innovatorssoft/baileys'

sock.ev.on('messages.upsert', async ({ [m] }) => {
    if (!m.message) return // if there is no text or media message
    const messageType = getContentType(m) // get what type of message it is (text, image, video...)

    // if the message is an image
    if (messageType === 'imageMessage') {
        // download the message
        const stream = await downloadMediaMessage(
            m,
            'stream', // can be 'buffer' too
            { },
            { 
                logger,
                // pass this so that baileys can request a reupload of media
                // that has been deleted
                reuploadRequest: sock.updateMediaMessage
            }
        )
        // save to file
        const writeStream = createWriteStream('./my-download.jpeg')
        stream.pipe(writeStream)
    }
}
```

### Re-upload Media Message to Whatsapp

- WhatsApp automatically removes old media from their servers. For the device to access said media -- a re-upload is required by another device that has it. This can be accomplished using: 
```ts
await sock.updateMediaMessage(msg)
```

## 📞 Initiate Voice & Video Call & Stream Audio (Single & Concurrent)

- Initiates single or **multiple simultaneous concurrent outgoing WhatsApp voice calls** with WebAssembly VoIP audio transport
- Streams audio files (MP3/WAV/etc.) via FFmpeg into isolated 16 kHz Float32 PCM audio pipelines
- Completely isolated per-call state machines, AudioFeeders, duration limits, and repeat cycles
- Seamless audio repetition (`repeatAudio: true`) with accurate duration limit (`durationMs`)
- Emits real-time call lifecycle events (`ringing`, `accepted`, `connected`, `audioReady`, `streaming`, `audio`, `ended`, `error`, `stateChange`)

### Single Call
```ts
// Place a voice call and stream an audio file:
const call = await sock.initiateCall(jid, {
    audioSource: './hello.mp3', // MP3/WAV file path or "silence"
    durationMs: 30000,         // Maximum playback duration in ms
    repeatAudio: true,         // Loop audio seamlessly until durationMs is reached
    preRingingTimeoutMs: 20000 // Timeout if recipient never reaches ringing
})

call.on('ringing', () => console.log(`[${call.callId}] Remote device is ringing...`))
call.on('accepted', () => console.log(`[${call.callId}] Call answered!`))
call.on('connected', () => console.log(`[${call.callId}] Media connection established!`))
call.on('audioReady', () => console.log(`[${call.callId}] Audio pipeline ready!`))
call.on('streaming', () => console.log(`[${call.callId}] Audio streaming started!`))
call.on('audio', (pcmChunk) => { /* Incoming 16 kHz Float32Array PCM */ })
call.on('ended', (reason) => console.log(`[${call.callId}] Call ended:`, reason))
call.on('error', (err) => console.error(`[${call.callId}] Call error:`, err))
```

### Concurrent Calls
```ts
// Option A: Initiate concurrent calls via Promise.all
const calls = await Promise.all([
    sock.initiateCall('1234567890@s.whatsapp.net', { audioSource: './audio1.mp3', durationMs: 30000 }),
    sock.initiateCall('9876543210@s.whatsapp.net', { audioSource: './audio2.mp3', durationMs: 45000, repeatAudio: true }),
    sock.initiateCall('1122334455@s.whatsapp.net', { audioSource: './audio3.mp3', durationMs: 60000 })
])

// Option B: Initiate batch concurrent calls
const batchCalls = await sock.initiateCalls([
    { jid: '1234567890@s.whatsapp.net', options: { audioSource: './audio1.mp3', durationMs: 30000 } },
    { jid: '9876543210@s.whatsapp.net', options: { audioSource: './audio2.mp3', durationMs: 45000 } }
])

// Manage Active Calls:
const activeSummaries = await sock.getActiveCalls()
console.log(`Active calls count: ${await sock.getActiveCallCount()}`)

// Terminate a single specific call:
await sock.endCall(calls[0].callId)

// Terminate all active calls:
await sock.endAllCalls()

// Configure Socket-Level VoIP limits:
await sock.setVoipOptions({
    maxConcurrentCalls: 10
})

// Or standalone VoipClient:
import { VoipClient } from '@innovatorssoft/baileys/lib/Voip/index.mjs'
const voip = new VoipClient({ authDir: './auth_info', maxConcurrentCalls: 10 })
await voip.connect()
const activeCall = await voip.call('1234567890', {
    audioSource: './announcement.mp3',
    durationMs: 45000,
    repeatAudio: true
})
```

### Video Calls

```ts
// Initiate a video call
const videoCall = await sock.initiateCall('1234567890@s.whatsapp.net', {
    isVideo: true,
    videoSource: './video.mp4',
    audioSource: './audio.mp3', // or 'silence' or './video.mp4'
    videoWidth: 640,            // or width: 640
    videoHeight: 480,           // or height: 480
    videoFps: 15,               // or fps: 15 (default: 15)
    isHorizontal: false,        // true for horizontal (landscape), false for vertical (portrait)
    durationMs: 30000,
    repeatAudio: true,
    videoLoop: true
})

// Listen for events
videoCall.on('ringing', () => console.log(`[${videoCall.callId}] Video Call is ringing...`))
videoCall.on('accepted', () => console.log(`[${videoCall.callId}] Video Call accepted by recipient`))
videoCall.on('connected', () => console.log(`[${videoCall.callId}] Video Call connected!`))
videoCall.on('videoStarted', () => console.log(`[${videoCall.callId}] Video stream started`))
videoCall.on('videoEnded', () => console.log(`[${videoCall.callId}] Video stream ended`))
videoCall.on('audioReady', () => console.log(`[${videoCall.callId}] Audio pipeline ready!`))
videoCall.on('streaming', () => console.log(`[${videoCall.callId}] Streaming media`))
videoCall.on('ended', (reason) => console.log(`[${videoCall.callId}] Video Call ended:`, reason))
videoCall.on('error', (err) => console.error(`[${videoCall.callId}] Video Call error:`, err))

// End the call
await sock.endCall(videoCall.callId)
```

### Incoming Calls & Auto-Accept

- Listen for incoming WhatsApp voice and video calls via `sock.ev.on('call.incoming', async (session) => { ... })`
- Answer incoming calls automatically or manually with `session.accept({ audioSource, repeatAudio })` or `sock.acceptCall(callId, options)`
- Streams audio files (MP3/WAV/etc.) directly into the call upon answering via WebAssembly VoIP audio pipeline
- Access real-time call lifecycle events (`stateChange`, `accepted`, `connected`, `audioReady`, `streaming`, `audio`, `rejected`, `ended`)
- Automatic concurrency queue support (`session.isWaiting`) when max concurrent call limits are reached

```ts
// Track the latest incoming VoIP session for quick commands (!acceptcall, !rejectcall)
let lastIncomingSession = null
// Track per-call state context for idempotency and lifecycle management (Call ID -> IncomingCallContext)
const incomingCalls = new Map()

// Register VoIP Incoming Call Event Listener
sock.ev.on('call.incoming', async (session) => {
    lastIncomingSession = session
    const callId = session.callId

    // Deduplicate duplicate incoming_ringing events per Call ID
    let context = incomingCalls.get(callId)
    if (context) {
        console.log(`[VoIP] [${callId}] Duplicate incoming_ringing ignored`)
        return
    }

    context = {
        callId,
        state: session.status || 'incoming_ringing',
        accepting: false,
        accepted: false,
        streaming: false,
        createdAt: Date.now()
    }
    incomingCalls.set(callId, context)

    console.log(`\n📞 [VoIP] Incoming ${session.isVideo ? 'Video' : 'Voice'} Call!`)
    console.log(`   Call ID: ${callId}`)
    console.log(`   From: ${session.peerJid}`)
    console.log(`   Caller PN: ${session.callerPn || 'N/A'}`)
    console.log(`   Status: ${session.status} (waiting: ${session.isWaiting})`)

    // Register lifecycle event listeners BEFORE initiating acceptance
    session.on('stateChange', (state) => {
        if (context) context.state = state
        console.log(`[VoIP] [${callId}] State: ${state}`)
    })
    session.on('accepted', () => {
        if (context) context.accepted = true
        console.log(`[VoIP] [${callId}] accepted!`)
    })
    session.on('connected', () => console.log(`[VoIP] [${callId}] connected! 🟢`))
    session.on('audioReady', () => console.log(`[VoIP] [${callId}] audio ready! 🎵`))
    session.on('streaming', () => console.log(`[VoIP] [${callId}] audio streaming active! 📡`))
    session.on('rejected', (reason) => {
        if (context) context.state = 'rejected'
        console.log(`[VoIP] [${callId}] rejected: ${reason}`)
    })
    session.on('ended', (reason) => {
        if (context) context.state = 'ended'
        console.log(`[VoIP] [${callId}] Call ended: ${reason}`)
        if (lastIncomingSession?.callId === callId) {
            lastIncomingSession = null
        }
        incomingCalls.delete(callId)
        console.log(`[VoIP] [${callId}] Cleanup completed`)
    })
    session.on('audio', (pcmChunk) => {
        // Inbound decrypted 16 kHz Float32Array PCM audio chunk received from caller
    })

    // Automatically accept the incoming call and play audio.mp3
    const autoAcceptAndStream = async () => {
        if (session.ended || context.state === 'ended') return

        // Idempotent acceptance guard
        if (context.accepting || context.accepted) {
            console.log(`[VoIP] [${callId}] Acceptance already in progress; ignoring duplicate request`)
            return
        }
        context.accepting = true

        try {
            const audioPath = path.resolve(__dirname, 'audio.mp3')
            const audioSource = fs.existsSync(audioPath) ? audioPath : './audio.mp3'

            console.log(`[VoIP] [${callId}] Acceptance started`)
            console.log(`[VoIP] [${callId}] Accepting incoming call...`)

            await session.accept({
                audioSource,
                repeatAudio: false
            })

            if (session.ended || context.state === 'ended') return
            context.accepted = true
            context.accepting = false

            // Prevent duplicate audio streaming
            if (context.streaming) {
                console.log(`[VoIP] [${callId}] Audio streaming already active; ignoring duplicate request`)
                return
            }
            context.streaming = true
            console.log(`[VoIP] [${callId}] Audio initialization started`)
            console.log(`[VoIP] [${callId}] Streaming started`)

            // Optionally notify caller in chat
            await sock.sendMessage(session.peerJid, {
                text: `📞 *Incoming Call Automatically Accepted!*\n` +
                    `• Call ID: \`${callId}\`\n` +
                    `• Audio: Streaming \`audio.mp3\` 🎵`
            }).catch(() => {})

        } catch (err) {
            context.accepting = false
            if (!session.ended && context.state !== 'ended') {
                console.error(`[VoIP] [${callId}] Error auto-accepting call:`, err)
            }
        }
    }

    // Handle queued calls if maximum concurrent calls limit is reached
    if (session.isWaiting) {
        console.log(`[VoIP] [${callId}] Call is queued in waiting list, will auto-accept once unblocked.`)
        session.once('ringing', () => {
            void autoAcceptAndStream()
        })
    } else {
        void autoAcceptAndStream()
    }
})

// Control active session:
// Mute / Unmute microphone:
session.mute()
session.unmute()

// Hang up / end call:
await session.end('completed') // or await sock.endCall(session.callId)

// Reject incoming call:
await session.reject('declined') // or await sock.rejectCall(session.callId, session.peerJid)
```

## 🚫 Reject Call

- You can reject incoming calls directly on the session instance or via socket:

```ts
// Option A: Reject directly via incoming call session
await session.reject('declined')

// Option B: Reject via socket using callId and caller JID
await sock.rejectCall(callId, callFrom)
```

## 📊 VoIP Subsystem & Memory Stats

Monitor VoIP memory consumption, active call metrics, WebAssembly worker pools, and relay sockets in real-time using `sock.getVoipMemoryStats()`.

### Monitoring VoIP Memory & Subsystem Metrics

```ts
const stats = await sock.getVoipMemoryStats()

if (!stats) {
    console.log('VoIP subsystem is not initialized yet.')
} else {
    // Process & Memory Metrics (MB)
    console.log(`• Process RSS: ${stats.process.rssMb} MB`)
    console.log(`• Heap Used: ${stats.process.heapUsedMb} MB / ${stats.process.heapTotalMb} MB`)
    console.log(`• External Memory: ${stats.process.externalMb} MB`)

    // Call Metrics
    console.log(`• Active VoIP Calls: ${stats.calls.activeCalls}`)
    console.log(`• Waiting in Queue: ${stats.calls.waitingCalls}`)
    console.log(`• Total Managed Calls: ${stats.calls.totalManagedCalls}`)

    // Subsystem & Worker Resources
    console.log(`• Active Workers: ${stats.resourceManager.activeWorkers}`)
    console.log(`• Active Relays: ${stats.resourceManager.activeRelayConnections}`)
    console.log(`• FFmpeg Processes: ${stats.resourceManager.activeFfmpegProcesses}`)
    console.log(`• Cached WASM Modules: ${stats.resourceManager.compiledModulesCached}`)
}
```

### Metrics Overview

| Category | Metric | Description |
| :--- | :--- | :--- |
| **Process Memory** | `stats.process.rssMb` | Resident Set Size (total RAM occupied by the Node.js process) |
| | `stats.process.heapUsedMb` | Actual V8 heap memory in active use |
| | `stats.process.heapTotalMb` | Total allocated V8 heap |
| | `stats.process.externalMb` | Memory bound to C++ and WebAssembly objects outside V8 |
| **Call Management** | `stats.calls.activeCalls` | Number of currently active VoIP sessions (ringing, accepted, streaming) |
| | `stats.calls.waitingCalls` | Calls waiting in queue when concurrency limits are reached |
| | `stats.calls.totalManagedCalls` | Combined count of active and queued calls |
| **Worker & Relays** | `stats.resourceManager.activeWorkers` | Total active WASM pthread worker threads |
| | `stats.resourceManager.activeRelayConnections` | Open UDP/TCP media relay sockets communicating with WhatsApp servers |
| | `stats.resourceManager.activeFfmpegProcesses` | Active FFmpeg audio/video transcoders feeding audio to calls |
| | `stats.resourceManager.compiledModulesCached` | Number of compiled WebAssembly modules cached in memory (1 or 0) |

> [!NOTE]
> Backward compatibility: `getVoipMemoryStats()` also provides flat keys (`stats.rss`, `stats.heapUsed`, `stats.workerCount`, `stats.activeCallCount`, `stats.relayConnections`, `stats.ffmpegProcesses`).

### VoIP Configuration & Concurrency Limits

Configure socket-level VoIP options during socket creation or dynamically at runtime:

```ts
const sock = makeWASocket({
    auth: state,
    voip: {
        pthreadPoolSize: 4,      // Worker threads per call (memory optimization: saves ~270MB RAM/call)
        maxConcurrentCalls: 3,   // Maximum concurrent active calls
        onLimit: 'reject',       // Capacity policy: 'reject' (auto-reject busy) or 'queue' (enter waiting list)
    }
})

// Or update options dynamically at runtime:
await sock.setVoipOptions({
    maxConcurrentCalls: 5,
    onLimit: 'queue'
})

// Query active calls and count:
const activeCalls = await sock.getActiveCalls()
const activeCount = await sock.getActiveCallCount()
```

## ⌨️ Send States in Chat

### Reading Messages
- A set of message keys must be explicitly marked read now.
- You cannot mark an entire 'chat' read as it were with Baileys Web.
This means you have to keep track of unread messages.

```ts
const key: WAMessageKey
// can pass multiple keys to read multiple messages as well
await sock.readMessages([key])
```

The message ID is the unique identifier of the message that you are marking as read. 
On a `WAMessage`, the `messageID` can be accessed using ```messageID = message.key.id```.

### Update Presence

- ``` presence ```
- The presence expires after about 10 seconds.
- This lets the person/group with `jid` know whether you're online, offline, typing etc. 

```ts
await sock.sendPresenceUpdate('available', jid) 
```

> [!NOTE]
> If a desktop client is active, WA doesn't send push notifications to the device. If you would like to receive said notifications -- mark your Baileys client offline using `sock.sendPresenceUpdate('unavailable')`

### Typing Indicator

Use `createTypingIndicator` for manual or standalone typing/recording presence control — without needing the auto-reply system.

```ts
import { createTypingIndicator } from '@innovatorssoft/baileys'

const typing = createTypingIndicator(
    (jid, presence) => sock.sendPresenceUpdate(presence, jid)
)
```

```ts
// Show "typing..." for 2 s, then send the message — all in one call
const sent = await typing.simulateTyping(jid, 2000, () =>
    sock.sendMessage(jid, { text: 'Here is your answer! ✅' })
)

// Manual start (auto-pauses after 5 s)
await typing.startTyping(jid, { duration: 5000 })

// Manual stop
await typing.stopTyping(jid)

// Voice note recording indicator
await typing.startRecording(jid, { duration: 3000 })

// Stop all active indicators (e.g. on socket close)
await typing.stopAll()
```

> [!TIP]
> `simulateTyping(jid, duration, callback)` is the simplest way to fake a human delay before any action — just wrap your `sendMessage` call in the callback.

### Native `sendPresenceUpdate` Simulation

Alternatively, the socket's core `sendPresenceUpdate` function now natively supports blocking simulation:

```ts
// Block the script, sending 'composing' for 2.5s, then automatically sending 'paused'.
await sock.sendPresenceUpdate('composing', jid, {
    simulateTyping: true,
    typingDuration: 2500 // (default: 1500)
})

// Now send your message
await sock.sendMessage(jid, { text: 'Hello!' })
```

---

### Read Receipt Control

A centralized tracker for handling read receipts (blue ticks) programmatically. It allows you to configure automatic delays (simulating human reaction time), configure global enable/disable states, and completely block specific JIDs from receiving blue ticks.

```ts
import { createReadReceiptController } from '@innovatorssoft/baileys'

const readReceipts = createReadReceiptController(
    (jid, participant, messageIds) => sock.readMessages([{ remoteJid: jid, id: messageIds[0] }]),
    {
        enabled: true,
        readDelay: 1000, // 1 second artificial delay
        excludeJids: ['blocked@s.whatsapp.net']
    }
)

// Mark as read manually inside an event listener!
// This respects the disabled state, excluded JIDs, and the `readDelay`.
await readReceipts.markRead(jid, participant, ['messageId123'])

// Force read (bypasses all rules and config!)
await readReceipts.forceMarkRead(jid, participant, ['messageId123'])

// Global toggle 
readReceipts.disable() // Stop sending read receipts globally
readReceipts.enable()  

// Update config dynamically
readReceipts.setConfig({
    enabled: true,
    readDelay: 2000
})
```

---


## 📁 Modifying Chats

WA uses an encrypted form of communication to send chat/app updates. This has been implemented mostly and you can send the following updates:

> [!IMPORTANT]
> If you mess up one of your updates, WA can log you out of all your devices and you'll have to log in again.

### Archive a Chat
```ts
const lastMsgInChat = await getLastMessageInChat(jid) // implement this on your end
await sock.chatModify({ archive: true, lastMessages: [lastMsgInChat] }, jid)
```
### Mute/Unmute a Chat

- Supported times:

| Time  | Miliseconds     |
|-------|-----------------|
| Remove | null           |
| 8h     | 86.400.000     |
| 7d     | 604.800.000    |

```ts
// mute for 8 hours
await sock.chatModify({ mute: 8 * 60 * 60 * 1000 }, jid)
// unmute
await sock.chatModify({ mute: null }, jid)
```
### Mark a Chat Read/Unread
```ts
const lastMsgInChat = await getLastMessageInChat(jid) // implement this on your end
// mark it unread
await sock.chatModify({ markRead: false, lastMessages: [lastMsgInChat] }, jid)
```

### Delete a Message for Me
```ts
await sock.chatModify(
    {
        clear: {
            messages: [
                {
                    id: 'ATWYHDNNWU81732J',
                    fromMe: true, 
                    timestamp: '1654823909'
                }
            ]
        }
    }, 
    jid
)

```
### Delete a Chat
```ts
const lastMsgInChat = await getLastMessageInChat(jid) // implement this on your end
await sock.chatModify({
        delete: true,
        lastMessages: [
            {
                key: lastMsgInChat.key,
                messageTimestamp: lastMsgInChat.messageTimestamp
            }
        ]
    },
    jid
)
```
### Pin/Unpin a Chat
```ts
await sock.chatModify({
        pin: true // or `false` to unpin
    },
    jid
)
```
### Star/Unstar a Message
```ts
await sock.chatModify({
        star: {
            messages: [
                {
                    id: 'messageID',
                    fromMe: true // or `false`
                }
            ],
            star: true // - true: Star Message false: Unstar Message
        }
    },
    jid
)
```

### Disappearing Messages

- Ephemeral can be:

| Time  | Seconds        |
|-------|----------------|
| Remove | 0          |
| 24h    | 86.400     |
| 7d     | 604.800    |
| 90d    | 7.776.000  |

- You need to pass in **Seconds**, default is 7 days

```ts
// turn on disappearing messages
await sock.sendMessage(
    jid, 
    // this is 1 week in seconds -- how long you want messages to appear for
    { disappearingMessagesInChat: WA_DEFAULT_EPHEMERAL }
)

// will send as a disappearing message
await sock.sendMessage(jid, { text: 'hello' }, { ephemeralExpiration: WA_DEFAULT_EPHEMERAL })

// turn off disappearing messages
await sock.sendMessage(
    jid, 
    { disappearingMessagesInChat: false }
)
```

### Clear Messages
```ts
await sock.clearMessage(jid, key, timestamps) 
```

## 🔍 User Querys

### Check If ID Exists in Whatsapp

Use `sock.onWhatsApp(...)` to check whether targets are registered on WhatsApp. It supports **phone numbers**, **LID JIDs** (`@lid`), **WhatsApp usernames** (`@username` or `username`), and **target objects**:

```ts
// 1. Check phone numbers
const [res1] = await sock.onWhatsApp('+1234567890')
if (res1?.exists) {
  console.log(`${res1.jid} exists, LID: ${res1.lid || 'N/A'}`)
}

// 2. Check direct LID users (e.g. 169702865256530@lid)
// Verified via multi-device status without error; maps local PN if known
const [res2] = await sock.onWhatsApp('169702865256530@lid')
if (res2?.exists) {
  console.log(`LID exists! JID: ${res2.jid}, LID: ${res2.lid}, PN: ${res2.pn || 'N/A'}`)
}

// 3. Check WhatsApp usernames
const [res3] = await sock.onWhatsApp('@midsoune')
if (res3?.exists) {
  console.log(`Username: ${res3.username}, JID: ${res3.jid}, LID: ${res3.lid}, PN: ${res3.pn || 'N/A'}`)
}

// 4. Batch query mixed targets & object formats
const results = await sock.onWhatsApp(
  '+1234567890',
  '169702865256530@lid',
  '@midsoune',
  { type: 'username', username: 'another_user' },
  { type: 'lid', lid: '100000001@lid' }
)
```

**Result Object Structure:**
| Property | Type | Description |
| :--- | :--- | :--- |
| `jid` | `string` | Canonical messaging JID (mapped phone number if available, otherwise LID or user ID) |
| `exists` | `boolean` | `true` if the target is registered and active on WhatsApp |
| `lid` | `string?` | The Linked Identity (LID) JID (`...@lid`) |
| `pn` | `string?` | The Phone Number JID (`...@s.whatsapp.net`) if known/shared |
| `username` | `string?` | The resolved username string (for username queries) |

---

### Resolve WhatsApp Usernames

WhatsApp allows users to establish custom usernames. Use `sock.resolveUsername` or `sock.resolveUsernames` to resolve usernames to their canonical WhatsApp identities (`@lid` / `@s.whatsapp.net`):

```ts
// Resolve a single username (accepts '@username' or 'username')
const resolution = await sock.resolveUsername('midsoune')
if (resolution) {
  console.log(`Username: ${resolution.username}`)
  console.log(`Canonical Messaging JID: ${resolution.jid}`)
  console.log(`LID: ${resolution.lid}`)
  console.log(`Phone Number: ${resolution.pn || 'Hidden / Unavailable'}`)

  // You can now message them directly using their resolved JID
  await sock.sendMessage(resolution.jid, { text: 'Hello!' })
} else {
  console.log('User not found on WhatsApp')
}

// Bulk resolve multiple usernames efficiently
const resolutions = await sock.resolveUsernames(['midsoune', 'another_user'])
```

**Key Highlights:**
- **Automatic Caching:** Results are cached in memory (`usernameCache`). Positive resolutions cache for 24 hours, and negative/not-found results cache for 5 minutes.
- **Signal Store Integration:** Successfully resolved LID/PN pairs automatically populate `signalRepository.lidMapping` for persistent cryptographic routing.
- **Canonical JID Selection:** Prefers phone number (`@s.whatsapp.net`) when available, seamlessly falling back to LID (`@lid`) when phone numbers are hidden by WhatsApp privacy settings.
- **Error Handling:** Throws `UsernameInvalidError` on invalid username formats (3–30 characters, alphanumeric with `.` `_` `-`).

### Query Chat History (groups too)

- You need to have oldest message in chat
```ts
const msg = await getOldestMessageInChat(jid)
await sock.fetchMessageHistory(
    50, //quantity (max: 50 per query)
    msg.key,
    msg.messageTimestamp
)
```
- Messages will be received in `messaging.history-set` event

### Fetch Status
```ts
const status = await sock.fetchStatus(jid)
console.log('status: ' + status)
```

### Fetch Profile Picture
- To get the display picture of some person, group and channel
```ts
// for low res picture
const ppUrl = await sock.profilePictureUrl(jid)
console.log(ppUrl)
```

### Fetch Bussines Profile (such as description or category)
```ts
const profile = await sock.getBusinessProfile(jid)
console.log('business description: ' + profile.description + ', category: ' + profile.category)
```

### Fetch Someone's Presence (if they're typing or online)
```ts
// the presence update is fetched and called here
sock.ev.on('presence.update', console.log)

// request updates for a chat
await sock.presenceSubscribe(jid) 
```

### Message Search

Search and filter stored arrays of messages using a fast client-side indexing manager.

```ts
import { createMessageSearch, searchMessages } from '@innovatorssoft/baileys'

// Initialize the search manager
const search = createMessageSearch()

// Add bulk WAMessages to index
// Duplicate Message IDs are safely ignored.
search.addMessages(chatMessages)

// Search by text
const results = search.search('product price', {
    caseSensitive: false,
    limit: 20,
    messageTypes: ['text', 'image'], // Automatically searches inside image captions!
    fromDate: new Date('2024-01-01') // Filter by date securely
})

// Output is mapped and scored by Relevance
for (const result of results) {
    console.log(`Found snippet: "${result.matchedText}"`)
    console.log(`Relevance Score: ${result.relevanceScore}`)
    console.log(`Message Object:`, result.message)
}

// You can also search explicitly using Regex:
const regexResults = search.searchRegex(/order\s*#?\d+/i)

// Quick search via functional call, without keeping a manager:
const quickResults = searchMessages(
    rawMessagesArray, 
    'keyword', 
    { jid: '12345678@s.whatsapp.net', fromMe: false }
)
```

---


## 👤 Change Profile

### Change Profile Status
```ts
await sock.updateProfileStatus('Hello World!')
```
### Change Profile Name
```ts
await sock.updateProfileName('My name')
```
### Change Display Picture (groups too)
- To change your display picture or a group's

> [!NOTE]
> Like media messages, you can pass `{ stream: Stream }` or `{ url: Url }` or `Buffer` directly

```ts
await sock.updateProfilePicture(jid, { url: './new-profile-picture.jpeg' })
```

### Panoramic (Wide) Profile Picture
Set a full-width banner/panorama profile picture **without square cropping**. WhatsApp shows the full wide image for users with updated clients.

Two images are automatically generated from the same source:
- A **square crop** (640×640) for the circle avatar / thumbnail
- A **full-width panorama** (up to `maxWidth` px, aspect-ratio preserved) for the wide banner slot

```ts
// Basic usage — no cropping, displayed as a wide banner
await sock.updatePanoramaProfilePicture(myJid, { url: './panorama.jpg' })

// With custom options
await sock.updatePanoramaProfilePicture(myJid, { url: './wide-photo.jpg' }, {
    maxWidth: 1080,   // Maximum width in pixels (default: 720)
    quality: 90       // JPEG quality 1-100 (default: 80)
})

// Using a Buffer (e.g. downloaded or generated in memory)
await sock.updatePanoramaProfilePicture(myJid, fs.readFileSync('./banner.jpg'))

// Set a wide group profile banner
await sock.updatePanoramaProfilePicture(groupJid, { url: './group-banner.jpg' })

// Regular square profile picture still works unchanged
await sock.updateProfilePicture(myJid, { url: './square-photo.jpg' })
```

### Remove display picture (groups too)
```ts
await sock.removeProfilePicture(jid)
```

## Groups

- To change group properties you need to be admin

### Create a Group
```ts
// title & participants
const group = await sock.groupCreate('My Fab Group', ['1234@s.whatsapp.net', '4564@s.whatsapp.net'])
console.log('created group with id: ' + group.gid)
await sock.sendMessage(group.id, { text: 'hello there' }) // say hello to everyone on the group
```
### Add/Remove or Demote/Promote
```ts
// id & people to add to the group (will throw error if it fails)
await sock.groupParticipantsUpdate(
    jid, 
    ['abcd@s.whatsapp.net', 'efgh@s.whatsapp.net'],
    'add' // replace this parameter with 'remove' or 'demote' or 'promote'
)
```
### Change Subject (name)
```ts
await sock.groupUpdateSubject(jid, 'New Subject!')
```
### Change Description
```ts
await sock.groupUpdateDescription(jid, 'New Description!')
```
### Change Settings
```ts
// only allow admins to send messages
await sock.groupSettingUpdate(jid, 'announcement')
// allow everyone to send messages
await sock.groupSettingUpdate(jid, 'not_announcement')
// allow everyone to modify the group's settings -- like display picture etc.
await sock.groupSettingUpdate(jid, 'unlocked')
// only allow admins to modify the group's settings
await sock.groupSettingUpdate(jid, 'locked')
```
### Leave a Group
```ts
// will throw error if it fails
await sock.groupLeave(jid)
```
### Get Invite Code
- To create link with code use `'https://chat.whatsapp.com/' + code`
```ts
const code = await sock.groupInviteCode(jid)
console.log('group code: ' + code)
```
### Revoke Invite Code
```ts
const code = await sock.groupRevokeInvite(jid)
console.log('New group code: ' + code)
```
### Join Using Invitation Code
- Code can't have `https://chat.whatsapp.com/`, only code
```ts
const response = await sock.groupAcceptInvite(code)
console.log('joined to: ' + response)
```
### Get Group Info by Invite Code
```ts
const response = await sock.groupGetInviteInfo(code)
console.log('group information: ' + response)
```
### Query Metadata (participants, name, description...)
```ts
const metadata = await sock.groupMetadata(jid) 
console.log(metadata.id + ', title: ' + metadata.subject + ', description: ' + metadata.desc)
```
### Join using `groupInviteMessage`
```ts
const response = await sock.groupAcceptInviteV4(jid, groupInviteMessage)
console.log('joined to: ' + response)
```
### Get Request Join List
```ts
const response = await sock.groupRequestParticipantsList(jid)
console.log(response)
```
### Approve/Reject Request Join
```ts
const response = await sock.groupRequestParticipantsUpdate(
    jid, // group id
    ['abcd@s.whatsapp.net', 'efgh@s.whatsapp.net'],
    'approve' // or 'reject' 
)
console.log(response)
```
### Get All Participating Groups Metadata
```ts
const response = await sock.groupFetchAllParticipating()
console.log(response)
```
### Toggle Ephemeral

- Ephemeral can be:

| Time  | Seconds        |
|-------|----------------|
| Remove | 0          |
| 24h    | 86.400     |
| 7d     | 604.800    |
| 90d    | 7.776.000  |

```ts
await sock.groupToggleEphemeral(jid, 86400)
```

### Change Add Mode
```ts
await sock.groupMemberAddMode(
    jid,
    'all_member_add' // or 'admin_add'
)
```

### Update Member Label
- Updates a specific member's custom label/tag within a group.
```ts
await sock.updateMemberLabel(
    groupJid, // must be a group JID
    'VIP Member' // string label, maximum 30 characters
)
```

### Username-Based Participants in Group Messages

When sending a message to a WhatsApp group that contains participants represented by usernames or with hidden phone numbers (under LID addressing mode), Baileys automatically:
1. **Normalizes Identities:** Discovers and normalizes all group participants to canonical WhatsApp identities (`@lid` / `@s.whatsapp.net`).
2. **Resolves Usernames:** Resolves any username identities in batch via `sock.resolveUsernames` with multi-tier caching (`usernameCache`).
3. **Multi-Device Resolution:** Queries and maps active devices for all participants.
4. **Group Sender-Key Encryption:** Automatically distributes and encrypts Signal group sender-keys to ensure all members—including username participants—receive the message seamlessly without failure.

```ts
// Send a group message normally -- username participants are resolved and encrypted automatically
await sock.sendMessage(groupJid, {
    text: 'Hello everyone in the group!'
## 🧩 Raw Message (`raw`)
Use raw mode when you want to send a message built directly from WhatsApp proto message keys.

> [!IMPORTANT]
> - Raw mode is **explicit only**: set `raw: true`.
> - Do **not** mix helper fields (`text`, `image`, `buttons`, `interactiveButtons`, etc.) with raw mode.
> - Top-level keys must be valid `proto.Message` keys (for example `extendedTextMessage`, `imageMessage`, `videoMessage`).

```ts
await sock.sendMessage(jid, {
   extendedTextMessage: {
      text: '📃 Built manually from scratch using the raw WhatsApp proto structure',
      contextInfo: {
         externalAdReply: {
            title: 'InnovatorsSoft',
            thumbnail: fs.readFileSync('./Media/innovatorssoft.png'),
            sourceApp: 'whatsapp',
            showAdAttribution: true,
            mediaType: 1
         }
      }
   },
   raw: true
}, {
   quoted: message
})
```

## 👥 Group Status (`groupStatus`)
Post a message as a **group status update**. When `groupStatus: true` is set, the library:

1. Sets `contextInfo.isGroupStatus = true` on the inner message.
2. Wraps the entire message inside a `groupStatusMessageV2` envelope.

| Parameter      | Type      | Required | Description                        |
|---------------|-----------|----------|------------------------------------|
| `groupStatus` | `boolean` | No       | Set to `true` to post as a group status. |

**Returns:** The standard `WAMessage` object, with the content wrapped in `groupStatusMessageV2`.

**Text Status**
```ts
await sock.sendMessage(groupJid, {
    text: 'Hello World!',
    groupStatus: true
})
```

**Image Status**
```ts
await sock.sendMessage(groupJid, {
    image: { url: './photo.jpg' },
    caption: '👥 Group Status Update!',
    groupStatus: true
})
```

## 🔒 Privacy

### Block/Unblock User
```ts
await sock.updateBlockStatus(jid, 'block') // Block user
await sock.updateBlockStatus(jid, 'unblock') // Unblock user
```
### Get Privacy Settings
```ts
const privacySettings = await sock.fetchPrivacySettings(true)
console.log('privacy settings: ' + privacySettings)
```
### Get BlockList
```ts
const response = await sock.fetchBlocklist()
console.log(response)
```
### Update LastSeen Privacy
```ts
const value = 'all' // 'contacts' | 'contact_blacklist' | 'none'
await sock.updateLastSeenPrivacy(value)
```
### Update Online Privacy
```ts
const value = 'all' // 'match_last_seen'
await sock.updateOnlinePrivacy(value)
```
### Update Profile Picture Privacy
```ts
const value = 'all' // 'contacts' | 'contact_blacklist' | 'none'
await sock.updateProfilePicturePrivacy(value)
```
### Update Status Privacy
```ts
const value = 'all' // 'contacts' | 'contact_blacklist' | 'none'
await sock.updateStatusPrivacy(value)
```
### Update Read Receipts Privacy
```ts
const value = 'all' // 'none'
await sock.updateReadReceiptsPrivacy(value)
```
### Update Groups Add Privacy
```ts
const value = 'all' // 'contacts' | 'contact_blacklist'
await sock.updateGroupsAddPrivacy(value)
```
### Update Default Disappearing Mode

- Like [this](#disappearing-messages), ephemeral can be:

| Time  | Seconds        |
|-------|----------------|
| Remove | 0          |
| 24h    | 86.400     |
| 7d     | 604.800    |
| 90d    | 7.776.000  |

```ts
const ephemeral = 86400 
await sock.updateDefaultDisappearingMode(ephemeral)
```

## 📢 Broadcast Lists & Stories

### Send Broadcast & Stories
- Messages can be sent to broadcasts & stories. You need to add the following message options in sendMessage, like this:
```ts
await sock.sendMessage(
    jid,
    {
        image: {
            url: url
        },
        caption: caption
    },
    {
        backgroundColor: backgroundColor,
        font: font,
        statusJidList: statusJidList,
        broadcast: true
    }
)
```
- Message body can be a `extendedTextMessage` or `imageMessage` or `videoMessage` or `voiceMessage`
- You can add `backgroundColor` and other options in the message options
- `broadcast: true` enables broadcast mode
- `statusJidList`: a list of people that you can get which you need to provide, which are the people who will get this status message.

- You can send messages to broadcast lists the same way you send messages to groups & individual chats.
- Right now, WA Web does not support creating broadcast lists, but you can still delete them.
- Broadcast IDs are in the format `12345678@broadcast`
### Query a Broadcast List's Recipients & Name
```ts
const bList = await sock.getBroadcastListInfo('1234@broadcast')
console.log (`list name: ${bList.name}, recps: ${bList.recipients}`)
```

### Status / Story Posting

Post rich text, image, video, and audio statuses easily using `StatusHelper`.

> [!IMPORTANT]
> - **Multi-Device mode**: Statuses sent to `status@broadcast` are only visible to contacts included in the `statusJidList`.
> - **Groups**: You can now send statuses directly to group JIDs by including them in the `jidList`.
> `StatusHelper.send()` handles both cases automatically.

```ts
import { 
    StatusHelper, 
    STATUS_BACKGROUNDS,
    STATUS_FONTS
} from '@innovatorssoft/baileys'

// JIDs of contacts or groups who should see the status
const jidList = [
    '12345@s.whatsapp.net', // Individual contact
    '12036302@g.us'         // Group status! 🚀
]
```

### Text Status

You can use the built-in background colors and fonts.

```ts
// 1. A simple text status on a green background
const status = StatusHelper.text('Hello World! 🌍', STATUS_BACKGROUNDS.solid.purple)
await StatusHelper.send(sock, status, jidList)

// 2. A fully customized text status
import { createTextStatus } from '@innovatorssoft/baileys'

const customStatus = createTextStatus({
    text: 'Custom styled status!',
    backgroundColor: STATUS_BACKGROUNDS.gradient.sunset[0],
    font: STATUS_FONTS.DANCING,
    textColor: '#FFFFFF'
})
await StatusHelper.send(sock, customStatus, jidList)
```

### Media Status

Generate and send media statuses with captions.

```ts
// Image Status
const imageBuffer = fs.readFileSync('./my-photo.jpg')
await StatusHelper.send(sock, StatusHelper.image(imageBuffer, 'Beautiful day! ☀️'), jidList)

// Video Status
const videoBuffer = fs.readFileSync('./my-video.mp4')
await StatusHelper.send(sock, StatusHelper.video(videoBuffer, 'Check this out! 🎬'), jidList)

// GIF Status (Video played on loop without sound)
await StatusHelper.send(sock, StatusHelper.gif(gifBuffer, 'Animated! 🎭'), jidList)

// Voice Note / Audio Status
await StatusHelper.send(sock, StatusHelper.voiceNote(audioBuffer), jidList)
```

## 🟢 Presence Tracker (`monitorPresence`)

Monitor online/offline presence transitions for one or more WhatsApp contacts in real-time.
The tracker subscribes via `sock.presenceSubscribe`, listens to `presence.update` events, and
emits `online`, `offline`, and `session` events. It handles PN ↔ LID correlation, automatic
re-subscription on reconnect, and exposes last-seen when available from the protocol.

### Import

```ts
import { monitorPresence } from '@innovatorssoft/baileys'
```

### Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `logToConsole` | `boolean` | `true` | Log transitions to console automatically |
| `autoResubscribe` | `boolean` | `true` | Re-subscribe automatically when the socket reconnects |
| `resolveLid` | `boolean` | `true` | Automatically resolve LID via USync onWhatsApp if not known |
| `trackMessagesAsPresence` | `boolean` | `true` | Infer online presence when an incoming message is received from contact |
| `timezone` | `string \| number` | `'+05:00'` | Custom timezone offset or IANA zone (e.g. `'+05:00'`, `'+5'`, `5`, `'Asia/Karachi'`) |
| `logger` | `object` | `console` | Custom logger instance |

### Basic Usage

```ts
import { makeWASocket, useMultiFileAuthState, monitorPresence } from '@innovatorssoft/baileys'

const { state, saveCreds } = await useMultiFileAuthState('auth')
const sock = makeWASocket({ auth: state, logger: require('pino')({ level: 'silent' }) })

// Monitor a single contact
const pm = monitorPresence(sock, '923001234567@s.whatsapp.net', {
    logToConsole: true,
    autoResubscribe: true,
    timezone: '+05:00'
})

pm.on('online',  data => console.log(`🟢 ${data.jid} ONLINE at ${new Date(data.onlineAt).toLocaleTimeString()}`))
pm.on('offline', data => console.log(`🔴 ${data.jid} OFFLINE (was online for ${data.duration})`))
pm.on('session', data => console.log(`📋 Session: ${data.jid} — ${data.duration}`))
pm.on('error',   err  => console.error('[Presence] Error:', err.message))

// Later, stop monitoring:
// pm.stop()
```

### Monitoring Multiple Contacts

```ts
const pm = monitorPresence(sock, [
    '923001234567@s.whatsapp.net',
    '447498792682@s.whatsapp.net'
], { autoResubscribe: true })
```

### Event Payloads

**`online`** — emitted on transition from offline → online:

```ts
{
    jid: '923001234567@s.whatsapp.net',   // JID as originally requested
    status: 'online',
    onlineAt: 1731806400000,               // epoch ms
    lastSeen?: 1731806400                 // optional, if WhatsApp provides it (unix seconds)
}
```

**`offline`** — emitted on transition from online → offline:

```ts
{
    jid: '923001234567@s.whatsapp.net',
    status: 'offline',
    onlineAt: 1731806400000,
    offlineAt: 1731806500000,             // epoch ms
    durationMs: 100000,
    duration: '00:01:40',                 // HH:MM:SS (hours don't wrap at 24)
    lastSeen?: 1731806500
}
```

**`session`** — same shape as `offline`, emitted after the session is recorded.

### Querying State & Sessions

```ts
// Current state for one JID
// Current state for one JID
const status = pm.getStatus('923001234567@s.whatsapp.net') // or pm.getState(...)
// → { jid, lid, currentStatus, onlineAt, offlineAt, duration, lastSeen, sessions }

// All monitored contacts' statuses
const allStatuses = pm.getAllStatuses() // Map<string, ContactPresenceState>

// Most recent session for a JID
const lastSession = pm.getSession('923001234567@s.whatsapp.net')

// Dynamically add contacts to monitor
await pm.subscribe('923001234567@s.whatsapp.net')

// Dynamically change timezone
pm.setTimezone('Asia/Karachi') // or '+05:00'

// Format timestamps in configured timezone
pm.formatDateTime(new Date()) // 'YYYY-MM-DD HH:MM:SS'
pm.formatTime(new Date())     // 'HH:MM:SS'

// List of currently monitored JIDs
pm.getMonitoredJids() // → ['923001234567@s.whatsapp.net', '447498792682@s.whatsapp.net']
```

### Full Integration in `connection.update`

```ts
sock.ev.on('connection.update', async (update) => {
    const { connection } = update

    if (connection === 'open') {
        const targets = ['923001234567@s.whatsapp.net']

        const pm = monitorPresence(sock, targets, {
            logToConsole: false,
            autoResubscribe: true,
            timezone: '+05:00'
        })

        pm.on('online',  d => console.log(`[Presence] 🟢 ${d.jid} ONLINE at ${new Date(d.onlineAt).toLocaleTimeString()}`))
        pm.on('offline', d => console.log(`[Presence] 🔴 ${d.jid} OFFLINE (was online for ${d.duration})`))
        pm.on('session', d => console.log(`[Presence] 📋 Session ended: ${d.jid} — ${d.duration}`))
        pm.on('error',   e => console.error('[Presence] Error:', e.message))
    }
})
```

### PN / LID Handling

- The monitor first attempts a **PN subscription** (`@s.whatsapp.net`).
- If `signalRepository.lidMapping` is available, it resolves the corresponding **LID** and subscribes to both.
- When `lid-mapping.update` fires (asynchronous resolution), it re-subscribes to the newly discovered LID.
- Presence events are matched by both `participant` and `update.id` so LID-addressed events are still correlated to the original PN target.

### `formatDuration` Utility

```ts
import { formatDuration } from '@innovatorssoft/baileys'

formatDuration(0)            // '00:00:00'
formatDuration(90000)       // '00:01:30'
formatDuration(991504000)   // '27:32:30' (hours don't wrap)
```

## 💻 Writing Custom Functionality
Baileys is written with custom functionality in mind.
Instead of forking the project & re-writing the internals, you can simply write your own extensions.

### Enabling Debug Level in Baileys Logs
First, enable the logging of unhandled messages from WhatsApp by setting:
```ts
const sock = makeWASocket({
    logger: P({ level: 'debug' }),
})
```

## Acknowledgements

- [Original baileys](https://github.com/WhiskeySockets/baileys)
- [VoIP WebAssembly Call Stack by SheIITear (baileys-caller)](https://github.com/SheIITear/baileys-caller)
- [Special thanks to](https://github.com/Itsukichann/Baileys)
- [Follow Innovators Soft](https://facebook.com/innovatorssoft)

---
# Support the Project

> **NOTE**
>
> **This project is completely free and open-source. If it saved you time or helped your business, consider supporting us!**

[![Support on Patreon](https://img.shields.io/badge/Support-Patreon-FF424D?style=for-the-badge&logo=patreon&logoColor=white)](https://patreon.com/innovatorssoft7)


</details>

---

## 🙏 Acknowledgements

- [Original Baileys](https://github.com/WhiskeySockets/baileys)
- [Special thanks to](https://github.com/Itsukichann/Baileys)
- [Follow Innovators Soft](https://facebook.com/innovatorssoft)

---

# Support the Project

> **NOTE**
>
> **This project is completely free and open-source. If it saved you time or helped your business, consider supporting us!**

[![Support on Patreon](https://img.shields.io/badge/Support-Patreon-FF424D?style=for-the-badge&logo=patreon&logoColor=white)](https://patreon.com/innovatorssoft7)

---
