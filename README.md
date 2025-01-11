# AI Chat Platform

A modern, full-featured AI chat platform built with Next.js 14, featuring streaming responses, multiple AI providers, and a beautiful UI.

## Features

- 🤖 Multiple AI Provider Support
  - Anthropic (Claude)
  - OpenAI (GPT)
  - Google (Gemini)
- 🌊 Streaming Responses
  - Real-time message streaming
  - Typing indicators
  - Error handling
- 🎨 Modern UI/UX
  - Responsive design
  - Dark mode support
  - Beautiful animations
- 🛠 Advanced Features
  - PDF viewing capability
  - Canvas drawing support
  - Tool system integration
- 💼 Business Ready
  - Landing page
  - Pricing plans
  - Testimonials
  - Demo section

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **AI Integration**: Various AI Provider SDKs
- **UI Components**: Custom components with Tailwind

## Getting Started

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/ai-chat-platform.git
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env.local` file with your API keys:
   ```env
   ANTHROPIC_API_KEY=your_key_here
   OPENAI_API_KEY=your_key_here
   GOOGLE_API_KEY=your_key_here
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
├── app/
│   ├── page.tsx           # Landing page
│   ├── chat/
│   │   └── page.tsx      # Chat demo page
│   └── api/              # API routes
├── components/           # React components
├── lib/                 # Utility functions
├── types/               # TypeScript types
└── public/             # Static assets
```

## Environment Variables

Required environment variables:

- `ANTHROPIC_API_KEY`: Your Anthropic API key
- `OPENAI_API_KEY`: Your OpenAI API key
- `GOOGLE_API_KEY`: Your Google AI API key

Optional environment variables:

- `NEXT_PUBLIC_DEFAULT_PROVIDER`: Default AI provider
- `NEXT_PUBLIC_MAX_TOKENS`: Maximum tokens per response
- `NEXT_PUBLIC_TEMPERATURE`: Response temperature

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Next.js team for the amazing framework
- Vercel for the hosting platform
- AI providers for their powerful APIs
