import path from 'path';
import fs from 'fs/promises';
import Link from 'next/link';
import { PresentationSection } from '@/components/presentation-section';
import { TeamSection } from '@/components/team-section';
import { QaSection } from '@/components/qa-section';
import { Presentation, TeamMember, QAConfig } from '@/lib/types';
import { Code2, User } from 'lucide-react';
import { Button } from '@/components/ui/button';

async function getData() {
  const dataDirectory = path.join(process.cwd(), 'public/data');

  const presentationFilePath = path.join(dataDirectory, 'presentation.json');
  const teamFilePath = path.join(dataDirectory, 'team.json');
  const qaFilePath = path.join(dataDirectory, 'qa.json');
  
  const presentationFileContents = await fs.readFile(presentationFilePath, 'utf8');
  const teamFileContents = await fs.readFile(teamFilePath, 'utf8');
  const qaFileContents = await fs.readFile(qaFilePath, 'utf8');
  
  const presentationData: Presentation = JSON.parse(presentationFileContents);
  const teamData: TeamMember[] = JSON.parse(teamFileContents);
  const qaData: QAConfig = JSON.parse(qaFileContents);

  return { presentationData, teamData, qaData };
}

export default async function Home() {
  const { presentationData, teamData, qaData } = await getData();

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
                <User className="mr-2" />
                Presenter Login
              </Button>
            </Link>
        </div>
      </header>
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8 md:py-12">
          <div className="grid grid-cols-1 gap-8">
            <div className="space-y-8">
              <PresentationSection data={presentationData} />
              <QaSection data={qaData} />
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
