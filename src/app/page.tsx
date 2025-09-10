import Link from 'next/link';
import { Suspense, use } from 'react';
import { PresentationSection } from '@/components/presentation-section';
import { TeamSection, TeamSectionSkeleton } from '@/components/team-section';
import { QaSection, QaSectionSkeleton } from '@/components/qa-section';
import { FeedbackSection } from '@/components/feedback-section';
import type { Presentation, QAConfig } from '@/lib/types';
import { Code2, QrCode, Zap, Users, MessageCircleQuestion, Linkedin, Mail, ExternalLink, Star, Coffee } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { QRCode } from '@/components/qr-code';
import { ThemeSwitcher } from '@/components/theme-switcher';

interface HomeProps {
  searchParams: { [key: string]: string | string[] | undefined };
}

async function getPresentationData(presentationId: string): Promise<Presentation | null> {
  const presentationRef = doc(db, 'presentations', presentationId);
  const presentationSnap = await getDoc(presentationRef);
  if (!presentationSnap.exists()) {
    return null;
  }
  return { id: presentationSnap.id, ...presentationSnap.data() } as Presentation;
}

export default function Home({ searchParams }: HomeProps) {
  const resolvedSearchParams = use(Promise.resolve(searchParams));
  const presentationId = resolvedSearchParams.presentation as string;

  if (!presentationId) {
    return <MarketingPage />;
  }

  return <Content presentationId={presentationId} />;
}

async function Content({ presentationId }: { presentationId: string }) {
  const presentationData = await getPresentationData(presentationId);

  if (!presentationData) {
    return <MarketingPage />;
  }

  const qaConfig: QAConfig = {
    title: 'Q&A',
    description: 'Ask a question and engage with the presentation.',
  };

  return (
    <div className="flex flex-col min-h-dvh bg-background">
       <header className="py-3 px-4 sm:px-6 bg-card border-b sticky top-0 z-10">
        <div className="container mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Code2 className="h-6 w-6 text-primary" />
              <h1 className="text-lg font-bold text-foreground truncate">
                {presentationData.title}
              </h1>
            </div>
             <div className="flex items-center gap-2">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" size="icon">
                    <QrCode className="h-5 w-5" />
                  </Button>
                </DialogTrigger>
                <DialogContent className="w-auto max-w-[250px] bg-transparent border-none shadow-none">
                   <DialogHeader>
                      <DialogTitle className="text-center text-lg mb-2 text-white font-semibold">Scan to Join!</DialogTitle>
                    </DialogHeader>
                    <div className="bg-white p-4 rounded-lg">
                      <QRCode />
                    </div>
                </DialogContent>
              </Dialog>
              <ThemeSwitcher />
            </div>
        </div>
      </header>
      <main className="flex-1">
        <div className="container mx-auto px-4 py-6 sm:py-8">
          <div className="grid grid-cols-1 gap-6 sm:gap-8">
            <PresentationSection data={presentationData} />
             <Suspense fallback={<TeamSectionSkeleton />}>
                <TeamSection presentationId={presentationId} />
             </Suspense>
            <Suspense fallback={<QaSectionSkeleton />}>
                <QaSection data={qaConfig} presentationId={presentationId} />
            </Suspense>
          </div>
        </div>
      </main>
      <footer className="py-4 px-4 sm:px-6 bg-card border-t">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          <p className="mb-2">&copy; {new Date().getFullYear()} Qnext</p>
          <div className="flex justify-center items-center gap-4">
            <Link href="/legal" className="text-xs hover:text-primary transition-colors">
                Terms of Service
            </Link>
             <span className='text-xs'>&bull;</span>
            <Link href="/legal" className="text-xs hover:text-primary transition-colors">
                Privacy Policy
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function MarketingPage() {
  return (
    <div className="flex flex-col min-h-dvh bg-background text-foreground">
      <header className="py-4 px-4 sm:px-6 bg-card/80 backdrop-blur-sm border-b sticky top-0 z-20">
        <div className="container mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Code2 className="h-7 w-7 text-primary" />
            <h1 className="text-xl font-bold">Qnext</h1>
          </Link>
          <div className="flex items-center gap-2">
            <ThemeSwitcher />
            <Button asChild>
                <Link href="/presenter">Presenter Login</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-20 sm:py-32 text-center bg-gradient-to-b from-background to-card/50">
          <div className="container mx-auto px-4">
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight mb-4 font-headline">Engage Your Audience, Instantly.</h2>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-3xl mx-auto mb-8">The ultimate real-time Q&A and team showcase platform for live presentations. Boost interaction, share resources, and connect with your audience like never before.</p>
            <Button size="lg" asChild>
                <Link href="/presenter">Get Started For Free <Star className="ml-2 h-4 w-4 fill-yellow-400 text-yellow-400"/> </Link>
            </Button>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-20 sm:py-24">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h3 className="text-3xl sm:text-4xl font-bold tracking-tight">Powerful Features, Simple Interface</h3>
              <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">Everything you need to create an interactive and memorable presentation experience.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
              <div className="p-6 border rounded-lg hover:shadow-lg transition-shadow">
                <div className="inline-block p-3 bg-primary/10 rounded-full mb-4">
                    <MessageCircleQuestion className="h-8 w-8 text-primary"/>
                </div>
                <h4 className="text-xl font-semibold mb-2">Real-Time Q&A</h4>
                <p className="text-muted-foreground">Collect questions from your audience in real-time. No more waiting or missed opportunities.</p>
              </div>
              <div className="p-6 border rounded-lg hover:shadow-lg transition-shadow">
                <div className="inline-block p-3 bg-primary/10 rounded-full mb-4">
                    <Users className="h-8 w-8 text-primary"/>
                </div>
                <h4 className="text-xl font-semibold mb-2">Team Showcase</h4>
                <p className="text-muted-foreground">Introduce your team with profiles, roles, and contact information, connecting them with the audience.</p>
              </div>
              <div className="p-6 border rounded-lg hover:shadow-lg transition-shadow">
                <div className="inline-block p-3 bg-primary/10 rounded-full mb-4">
                    <Zap className="h-8 w-8 text-primary"/>
                </div>
                <h4 className="text-xl font-semibold mb-2">Instant Updates</h4>
                <p className="text-muted-foreground">Live updates for questions and content. Keep your audience engaged without refreshing the page.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="py-20 sm:py-24 bg-card/50">
            <div className="container mx-auto px-4">
                 <div className="text-center max-w-2xl mx-auto">
                    <h3 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">Free, For Now.</h3>
                    <p className="text-lg text-muted-foreground mb-8">Qnext is currently available for free as it is in active development. We are focused on building the best audience engagement tool. In the future, we may introduce paid plans for advanced features and larger audiences, but our core features will always remain accessible.</p>
                    <Button size="lg" asChild className="bg-yellow-400 hover:bg-yellow-500 text-black">
                        <Link href="https://buymeacoffee.com/akshunchauhan" target="_blank">
                            <Coffee className="mr-2 h-4 w-4" />
                            Buy Me a Coffee
                        </Link>
                    </Button>
                </div>
            </div>
        </section>

        {/* About the Developer Section */}
        <section id="about" className="py-20 sm:py-24">
            <div className="container mx-auto px-4">
                <div className="text-center mb-12">
                    <h3 className="text-3xl sm:text-4xl font-bold tracking-tight">Meet the Developer</h3>
                </div>
                <div className="flex flex-col items-center text-center">
                    <Avatar className="w-24 h-24 mb-4">
                        <AvatarImage src="https://media.licdn.com/dms/image/v2/D5603AQH8tEG9DjQj7w/profile-displayphoto-shrink_200_200/profile-displayphoto-shrink_200_200/0/1722655106694?e=1760572800&v=beta&t=Wqh93AtmXbAR0Fk2z6fw1RXBSZW8qgNlspw8_ZKb7q0" alt="Akshun Chauhan" />
                        <AvatarFallback>AC</AvatarFallback>
                    </Avatar>
                    <h4 className="text-2xl font-semibold">Akshun Chauhan</h4>
                    <p className="text-muted-foreground mt-2 max-w-xl mx-auto">I’m a scientific data analyst who enjoys building fun side projects on anything software-related - especially the kind I can finish in a weekend (otherwise I’ll probably forget about it 😅). I’ve picked up a little knowledge from many different fields, though I wouldn’t call myself an expert in any of them, and I love learning new things, experimenting, and connecting ideas. And yes, I’m never afraid to ask an AI for a little help along the way. 🚀</p>
                    <div className="flex items-center gap-4 mt-6">
                        <Button variant="outline" asChild>
                            <Link href="https://akshunchauhan.vercel.app/" target="_blank">Portfolio <ExternalLink className="ml-2 h-4 w-4"/></Link>
                        </Button>
                        <Button variant="outline" size="icon" asChild>
                            <Link href="https://www.linkedin.com/in/akshunchauhan/" target="_blank"><Linkedin className="h-5 w-5"/></Link>
                        </Button>
                         <Button variant="outline" size="icon" asChild>
                            <Link href="mailto:akshunchauhan099@gmail.com"><Mail className="h-5 w-5"/></Link>
                        </Button>
                    </div>
                </div>
            </div>
        </section>

        <FeedbackSection />
      </main>

      <footer className="py-6 bg-card border-t">
        <div className="container mx-auto text-center text-sm text-muted-foreground flex flex-col sm:flex-row justify-between items-center gap-4 px-4">
          <p>&copy; {new Date().getFullYear()} Qnext by Akshun Chauhan</p>
          <div className="flex justify-center items-center gap-4">
            <Link href="/legal" className="text-xs hover:text-primary transition-colors">Terms of Service</Link>
            <span className="text-xs">&bull;</span>
            <Link href="/legal" className="text-xs hover:text-primary transition-colors">Privacy Policy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
