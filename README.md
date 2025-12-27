# Mysterium Board Game - Online Multiplayer

A fullstack Next.js implementation of the Mysterium board game with real-time multiplayer support.

## Features

- Real-time multiplayer gameplay using WebSockets
- Code-based game room joining
- Ghost player role (knows the solution, sends vision cards)
- Psychic player roles (receive visions, make guesses)
- Beautiful, modern UI

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Network Access (Local Network)

To access the game from other devices on your local network:

1. **Find your local IP address:**
   - Windows: Run `ipconfig` and look for "IPv4 Address" under your WiFi adapter
   - Mac/Linux: Run `ifconfig` or `ip addr`
   - Your IP will be something like `192.168.x.x`

2. **Access from other devices:**
   - On other devices (phones, tablets, other computers), open a browser
   - Navigate to `http://YOUR_IP_ADDRESS:3000`
   - Example: `http://192.168.29.247:3000`

3. **Windows Firewall (if connection fails):**
   - You may need to allow Node.js through Windows Firewall
   - Go to Windows Defender Firewall → Allow an app through firewall
   - Add Node.js or allow port 3000

**Note:** All devices must be on the same WiFi network.

## How to Play

1. One player creates a game and becomes the Ghost
2. Other players join using the generated game code
3. The Ghost sends vision cards to help psychics solve the mystery
4. Psychics make guesses about the suspect, location, and weapon
5. Work together to solve the mystery before time runs out!

