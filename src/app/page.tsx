'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { PresentationSection } from '@/components/presentation-section';
import { TeamSection } from '@/components/team-section';
import { QaSection } from '@/components/qa-section';
import type { Presentation, TeamMember, QAConfig, Question } from '@/lib/types';
import { Code2, Home as HomeIcon, QrCode } from 'lucide-react';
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
import { ThemeSwitcher } from '@/components/theme-switcher';
import { useEffect, useState } from 'react';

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
  const questions = questionsSnap.docs.map(d => {
    const data = d.data();
    return {
      id: d.id,
      ...data,
      createdAt: data.createdAt.toDate().toISOString(),
    } as Question;
  });

  const qaConfig: QAConfig = {
    title: 'Q&A',
    description: 'Ask a question and engage with the presentation.',
  };

  return { presentationData: presentation, teamData, qaData: qaConfig, questions };
}

export default function Home() {
  const searchParams = useSearchParams();
  const presentationId = searchParams.get('presentation') as string;
  
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const result = await getData(presentationId);
      setData(result);
      setLoading(false);
    };
    fetchData();
  }, [presentationId]);
  
  if (loading) {
      return (
      <div className="flex flex-col min-h-dvh bg-background">
        <header className="py-4 px-4 sm:px-6 bg-card border-b">
          <div className="container mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Code2 className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-bold text-foreground">
                PresoConnect
              </h1>
            </div>
             <ThemeSwitcher />
          </div>
        </header>
        <main className="flex-1 flex items-center justify-center p-4">
            <div className="text-center p-6 sm:p-8 bg-card rounded-xl shadow-lg max-w-lg w-full">
                <h2 className="text-2xl sm:text-3xl font-bold mb-4">Loading Presentation...</h2>
            </div>
        </main>
      </div>
    );
  }

  if (!data?.presentationData || !data?.qaData) {
    return (
      <div className="flex flex-col min-h-dvh bg-background">
        <header className="py-4 px-4 sm:px-6 bg-card border-b">
          <div className="container mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Code2 className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-bold text-foreground">
                PresoConnect
              </h1>
            </div>
             <ThemeSwitcher />
          </div>
        </header>
        <main className="flex-1 flex items-center justify-center p-4">
            <div className="text-center p-6 sm:p-8 bg-card rounded-xl shadow-lg max-w-lg w-full">
                <h2 className="text-2xl sm:text-3xl font-bold mb-4">No Presentation Found</h2>
                <p className="text-muted-foreground mb-6">Please scan the QR code or use a valid presentation link to join.</p>
                <Link href="/presenter">
                    <Button size="lg">
                        <HomeIcon className="mr-2 h-5 w-5" /> Go to Presenter Dashboard
                    </Button>
                </Link>
            </div>
        </main>
        <footer className="py-4 px-4 sm:px-6 bg-card border-t">
            <div className="container mx-auto text-center text-sm text-muted-foreground">
            <p className="mb-2">&copy; {new Date().getFullYear()} PresoConnect</p>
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
  
  const { presentationData, teamData, qaData, questions } = data;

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
            <TeamSection data={teamData} />
            <QaSection data={qaData} submittedQuestions={questions} presentationId={presentationId} />
          </div>
        </div>
      </main>
      <footer className="py-4 px-4 sm:px-6 bg-card border-t">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          <p className="mb-2">&copy; {new Date().getFullYear()} PresoConnect</p>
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
