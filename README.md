# Voice Tracker: web interface

A life tracker you talk to. Say or type what you did, and an LLM turns the phrase into entries grouped by day.

This repository is the frontend. The API, the prompts and the model evaluation live in [voice-tracker](https://github.com/SunKat1/voice-tracker). The interface is in English. Phrases and voice input work in English and Russian.

| Entries | Day summary |
|---|---|
| ![List of entries grouped by day](docs/home.png) | ![Day page with a summary written by the model](docs/day.png) |

![Weekly recap with minutes per day and by category](docs/week.png)

## Features

- **Voice input** with the Web Speech API: words appear while you speak, and you can fix them before sending. Switch between English and Russian next to the microphone.
- **Day pages** at `/day/2026-12-27` in the user's time zone.
- **Streaming summary** that appears word by word, with a stop button based on `AbortController`.
- **Weekly recap** with a Recharts bar chart and an animated D3 donut chart.
- **Clear states** for loading, empty days, wrong dates, an unavailable server and an overloaded model.

**Stack:** Next.js, React, TypeScript, Tailwind CSS, Recharts, D3.

## Quick start

1. Start the [API](https://github.com/SunKat1/voice-tracker#quick-start). It should be running at http://localhost:8000.
2. Install [Node.js](https://nodejs.org) 20.9 or newer.
3. Run:

```bash
git clone https://github.com/SunKat1/voice-tracker-web.git
cd voice-tracker-web
npm install
npm run dev
```

Open http://localhost:3000. Use port 3000: the API accepts browser requests only from this address by default.

If the API runs elsewhere, put its address in `.env.local` and restart:

```
NEXT_PUBLIC_API_URL=http://localhost:9000
```

Voice input works in Chrome, Edge and Safari. In other browsers, type the phrase instead. The browser may send audio to its speech recognition service.

## License

[MIT](LICENSE)
