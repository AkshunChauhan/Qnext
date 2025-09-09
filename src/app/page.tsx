import Link from 'next/link';
import { PresentationSection } from '@/components/presentation-section';
import { TeamSection } from '@/components/team-section';
import { QaSection } from '@/components/qa-section';
import type { Presentation, TeamMember, QAConfig, Question } from '@/lib/types';
import { Code2, User, Home as HomeIcon, QrCode } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { db } from '@/lib/firebase';
import { collection, getDocs, doc, getDoc, query, orderBy } from 'firebase/firestore';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { QRCode } from '@/components/qr-code';


interface HomeProps {
  searchParams: { [key: string]: string | string[] | undefined };
}

async function getData(presentationId?: string) {
  if (!presentationId) {
    return { presentationData: null, teamData: [], qaData: null, questions: [] };
  }

  const presentationRef = doc(db, 'presentations', presentationId);
  const presentationSnap = await getDoc(presentationRef);

  if (!presentationSnap.exists()) {
    return { presentationData: null, teamData: [], qaData: null, questions: [] };
  }

  const presentation = { id: presentationSnap.id, ...presentationSnap.data() } as Presentation;

  const teamRef = collection(db, 'presentations', presentationId, 'team');
  const teamSnap = await getDocs(teamRef);
  const teamData = teamSnap.docs.map(d => ({ id: d.id, ...d.data() } as TeamMember));
  
  const questionsQuery = query(collection(db, 'presentations', presentationId, 'questions'), orderBy('createdAt', 'desc'));
  const questionsSnap = await getDocs(questionsQuery);
  const questions = questionsSnap.docs.map(d => ({ id: d.id, ...d.data() } as Question));


  const qaConfig: QAConfig = {
    title: 'Q&A',
    description: 'Ask a question and engage with the presentation.',
  };

  return { presentationData: presentation, teamData, qaData: qaConfig, questions };
}

export default async function Home({ searchParams }: HomeProps) {
  const presentationId = searchParams.presentation as string;
  const { presentationData, teamData, qaData, questions } = await getData(presentationId);

  const customThemeStyle = presentationData?.theme ? {
      "--background": presentationData.theme.background,
      "--primary": presentationData.theme.primary,
      "--accent": presentationData.theme.accent,
  } as React.CSSProperties : {};

  if (!presentationData || !qaData) {
    return (
      <div className="flex flex-col min-h-dvh bg-background">
        <header className="py-4 px-4 md:px-6 bg-card border-b">
          <div className="container mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Code2 className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-bold font-headline text-foreground">
                PresoConnect
              </h1>
            </div>
            <Link href="/login">
              <Button variant="outline">
                <User className="mr-2 h-4 w-4" />
                Presenter Login
              </Button>
            </Link>
          </div>
        </header>
        <main className="flex-1 flex items-center justify-center p-4">
            <div className="text-center p-8 bg-card rounded-lg shadow-lg max-w-md w-full">
                <h2 className="text-2xl font-bold mb-4">No Presentation Found</h2>
                <p className="text-muted-foreground mb-6">It seems you're not viewing a presentation. Please use a valid presentation link.</p>
                <Link href="/presenter">
                    <Button>
                        <HomeIcon className="mr-2 h-4 w-4" /> Go to Presenter Dashboard
                    </Button>
                </Link>
            </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-dvh bg-background" style={customThemeStyle}>
      <header className="py-4 px-4 md:px-6 bg-card border-b">
        <div className="container mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Code2 className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-bold font-headline text-foreground">
                PresoConnect
              </h1>
            </div>
             <div className="flex items-center gap-2 sm:gap-4">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <QrCode className="mr-0 sm:mr-2 h-4 w-4" />
                    <span className="hidden sm:inline">Show QR</span>
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[200px] bg-transparent border-none shadow-none">
                   <DialogHeader>
                      <DialogTitle className="text-center mb-2 text-white">Scan to Join!</DialogTitle>
                    </DialogHeader>
                    <div className="flex justify-center">
                      <QRCode />
                    </div>
                </DialogContent>
              </Dialog>
              <Link href="/login">
                <Button variant="outline" size="sm">
                  <User className="mr-0 sm:mr-2 h-4 w-4" />
                  <span className="hidden sm:inline">Presenter Login</span>
                </Button>
              </Link>
            </div>
        </div>
      </header>
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8 md:py-12">
          <div className="grid grid-cols-1 gap-8">
            <div className="space-y-8">
              <PresentationSection data={presentationData} />
              <QaSection data={qaData} submittedQuestions={questions} presentationId={presentationId} />
              <TeamSection data={teamData} />
            </div>
          </div>
        </div>
      </main>
      <footer className="py-4 px-4 md:px-6 bg-card border-t">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} PresoConnect. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
