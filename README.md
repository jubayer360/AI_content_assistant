<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Content Assistant

This contains everything you need to run your app locally.

## Run Locally

**Prerequisites:** Node.js (v18 or higher)

**Important:** This project uses Vite and TypeScript. You must use `npm run dev` - it will NOT work with Live Server or by opening the HTML file directly.

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env.local` file in the root directory and set your API key:
   ```
   API_KEY=your_api_key_here
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open your browser to the URL shown in the terminal (usually `http://localhost:3000`)

## Dependencies

All dependencies are required for the project to function:
- **react** & **react-dom**: React framework
- **@google/genai**: Content generation service
- **lucide-react**: Icon library
- **vite**: Build tool and dev server
- **typescript**: TypeScript support
