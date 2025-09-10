import type { TeamMember } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Linkedin, Mail, Phone, UserPlus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { db } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";

interface TeamSectionProps {
  presentationId: string;
}

async function getTeamData(presentationId: string): Promise<TeamMember[]> {
  const teamRef = collection(db, 'presentations', presentationId, 'team');
  const teamSnap = await getDocs(teamRef);
  return teamSnap.docs.map(d => ({ id: d.id, ...d.data() } as TeamMember));
}

export async function TeamSection({ presentationId }: TeamSectionProps) {
  const data = await getTeamData(presentationId);

  if (!data || data.length === 0) {
    return (
       <Card>
        <CardHeader>
          <CardTitle className="font-headline">Meet the Team</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg">
            <UserPlus className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">No Team Members Added</h3>
            <p className="text-sm text-muted-foreground mt-1">The presenter hasn't added any team members yet.</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-3xl md:text-4xl">Meet the Team</CardTitle>
        <CardDescription className="text-base">Click on a team member to learn more about them.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {data.map((member) => (
          <Dialog key={member.id}>
            <DialogTrigger asChild>
              <div className="flex items-center gap-4 cursor-pointer group p-2 -m-2 rounded-lg hover:bg-accent transition-colors">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={member.photoUrl || `https://i.pravatar.cc/150?u=${member.id}`} alt={member.name} data-ai-hint="person portrait" />
                  <AvatarFallback>{member.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold text-lg group-hover:text-primary transition-colors">{member.name}</p>
                  <p className="text-sm text-muted-foreground">{member.title}</p>
                </div>
              </div>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                 {/* This title is visually hidden but good for accessibility */}
                <DialogTitle className="sr-only">{member.name}</DialogTitle>
              </DialogHeader>
              <div className="py-4">
                <div className="flex flex-col items-center gap-4">
                  <Avatar className="h-32 w-32 border-4 border-primary/20">
                    <AvatarImage src={member.photoUrl || `https://i.pravatar.cc/150?u=${member.id}`} alt={member.name} />
                    <AvatarFallback className="text-4xl">{member.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                  </Avatar>
                  <div className="text-center">
                    <p className="font-bold text-2xl">{member.name}</p>
                    <p className="text-muted-foreground text-lg">{member.title}</p>
                  </div>
                  {member.description && <p className="text-sm text-center text-muted-foreground mt-2">{member.description}</p>}
                  <div className="flex items-center gap-4 mt-4">
                    {member.linkedin && (
                      <a href={member.linkedin} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="icon" aria-label={`${member.name}'s LinkedIn`}>
                          <Linkedin className="h-5 w-5" />
                        </Button>
                      </a>
                    )}
                    {member.email && (
                       <a href={`mailto:${member.email}`}>
                        <Button variant="outline" size="icon" aria-label={`Email ${member.name}`}>
                          <Mail className="h-5 w-5" />
                        </Button>
                      </a>
                    )}
                    {member.phone && (
                       <a href={`tel:${member.phone}`}>
                         <Button variant="outline" size="icon" aria-label={`Call ${member.name}`}>
                          <Phone className="h-5 w-5" />
                        </Button>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        ))}
      </CardContent>
    </Card>
  );
}

export function TeamSectionSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-4 w-3/4" />
      </CardHeader>
      <CardContent className="space-y-6">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="flex items-center gap-4">
            <Skeleton className="h-16 w-16 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-[150px]" />
              <Skeleton className="h-4 w-[100px]" />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
