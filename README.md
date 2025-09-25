# Focus Group Simulator

AI-powered focus group simulator that generates realistic discussions between personas about marketing campaigns using Claude Sonnet 4.

## Features

- **Persona Input**: Add 2-6 personas with basic descriptions
- **Campaign Analysis**: Describe your marketing campaign or material
- **AI Discussion Generation**: Claude Sonnet 4 creates realistic focus group conversations
- **Transcript Export**: Download discussion transcripts for analysis
- **Clean UI**: Professional interface designed for marketers and entrepreneurs

## Quick Start

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up environment**:
   ```bash
   cp .env.local.example .env.local
   # Add your Anthropic API key to .env.local
   ```

3. **Run the development server**:
   ```bash
   npm run dev
   ```

4. **Open your browser**:
   Navigate to `http://localhost:3000`

## Usage

1. **Add Personas**: Enter 2-6 persona descriptions (e.g., "Sarah, 28, graphic designer, values creativity")
2. **Describe Campaign**: Provide details about your marketing material or campaign
3. **Generate Discussion**: Click "Start Focus Group Discussion" to generate the conversation
4. **Review Results**: Read the AI-generated focus group discussion
5. **Export**: Download the transcript for further analysis

## Environment Variables

- `ANTHROPIC_API_KEY`: Your Anthropic API key (required)

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **AI**: Claude Sonnet 4 via Anthropic API
- **Deployment**: Ready for Vercel, Netlify, or similar platforms

## API Endpoints

- `POST /api/generate-discussion`: Generate focus group discussion
- `POST /api/enhance-personas`: Enhance persona profiles (future feature)

## Development

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

## License

MIT