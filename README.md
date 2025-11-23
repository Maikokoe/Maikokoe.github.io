# Koemi Link-in-Bio Website

Your custom link-in-bio website for Koemi Discord bot with audio player and video background.

## Setup

1. **Add your audio file:** Place your audio file at `website/audio.mp3`
   - Supported formats: MP3, WAV, OGG
   - File size recommended: under 10MB

2. **Add your video background:** Place your video file at `website/background.mp4`
   - Recommended: MP4 format, 1920x1080, muted
   - File size recommended: under 50MB
   - Can use any video hosting or local file

3. **Update Discord links:**
   - Replace `YOUR_BOT_ID` with your bot's client ID in the "add to discord" button
   - Replace `YOUR_SERVER_INVITE` with your server invite link

4. **Run locally:** 
   ```bash
   cd website
   python3 server.py
   ```
   Visit `http://localhost:5000`

## Customization

- **Colors:** Edit `:root` variables in `style.css`
- **Text:** Edit content in `index.html`
- **Features:** Add/remove feature cards in `index.html`

## Deployment

### Option 1: GitHub Pages
1. Create a new repo
2. Push this `website` folder to GitHub
3. Enable GitHub Pages in repo settings
4. Your site will be at `https://username.github.io/repo-name`

### Option 2: Replit
1. Deploy this folder to Replit
2. Website will be live at your Replit URL

### Option 3: Netlify/Vercel (Free)
1. Connect your GitHub repo
2. Deploy automatically

## Files

- `index.html` - Main page structure
- `style.css` - Styling and animations
- `script.js` - Audio player and interactivity
- `audio.mp3` - Your audio file (add this)
- `background.mp4` - Your background video (add this)
