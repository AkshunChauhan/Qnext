# Qnexts 

**Engage Your Audience, Instantly.**

Qnexts is a powerful, real-time Q&A and team showcase platform designed to boost interaction during live presentations. Whether you're a speaker, a project team, or a workshop facilitator, Qnexts provides a seamless way for your audience to connect with you and your content.

![Qnexts Logo](/public/icon.svg)

## Key Features

### For Presenters & Teams
- **Instant Team Profiles:** Display your team members with their roles and direct links to their LinkedIn profiles.
- **Dynamic QR Code Generation:** Automatically generates a unique QR code for your presentation, allowing the audience to join instantly by scanning.
- **Presentation Downloads:** Share your slides or resources directly through the platform.
- **Multi-Tenant Support:** Create and manage multiple teams and presentations from a single dashboard.

### For the Audience
- **Real-Time Q&A:** Ask questions during the presentation via a live chat interface. Presenters can address them on the fly.
- **Interactive Team View:** Learn more about the people behind the presentation and connect with them professionally.
- **Seamless Access:** No app download required—just scan and engage.

## Tech Stack

Qnexts is built with a modern, high-performance stack:

- **Framework:** [Next.js 15+](https://nextjs.org/) (App Router)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **UI Components:** [Radix UI](https://www.radix-ui.com/) & [Shadcn UI](https://ui.shadcn.com/)
- **Backend/Database:** [Firebase](https://firebase.google.com/) (Firestore & Hosting)
- **AI Integration:** [Google Genkit](https://github.com/firebase/genkit)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Animations:** [Framer Motion](https://www.framer.com/motion/)

## Getting Started

### Prerequisites
- Node.js 20+
- A Firebase project

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/AkshunChauhan/Qnext.git
   cd Qnexts
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up Environment Variables:**
   Create a `.env.local` file in the root directory and add your Firebase configuration:
   ```env
   NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:9003](http://localhost:9003) with your browser to see the result.

## Project Structure

- `src/app`: Next.js App Router pages and layouts.
- `src/components`: Reusable UI components.
- `src/lib`: Utility functions and Firebase configuration.
- `src/ai`: Genkit AI implementation logic.
- `public`: Static assets (logos, icons).

## Contributing

Contributions are welcome! Feel free to open an issue or submit a pull request.

## License

This project is licensed under the MIT License.

---
