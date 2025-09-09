"use client"
import type { TeamMember } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Linkedin, Mail, Phone } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import Image from "next/image";

interface TeamSectionProps {
  data: TeamMember[];
}

export function TeamSection({ data }: TeamSectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Meet the Team</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {data.map((member, index) => (
          <Dialog key={index}>
            <DialogTrigger asChild>
              <div className="flex items-center gap-4 cursor-pointer group">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={member.photoUrl} alt={member.name} data-ai-hint="person portrait" />
                  <AvatarFallback>{member.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold group-hover:text-primary transition-colors">{member.name}</p>
                  <p className="text-sm text-muted-foreground">{member.title}</p>
                </div>
              </div>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle className="text-2xl">{member.name}</DialogTitle>
              </DialogHeader>
              <div className="py-4">
                <div className="flex flex-col items-center gap-4">
                  <Avatar className="h-32 w-32">
                    <AvatarImage src={member.photoUrl} alt={member.name} />
                    <AvatarFallback>{member.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                  </Avatar>
                  <div className="text-center">
                    <p className="font-bold text-xl">{member.name}</p>
                    <p className="text-muted-foreground">{member.title}</p>
                  </div>
                  <p className="text-sm text-center text-muted-foreground mt-2">{member.description}</p>
                  <div className="flex items-center gap-4 mt-4">
                    {member.linkedin && (
                      <a href={member.linkedin} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="icon">
                          <Linkedin className="h-5 w-5" />
                        </Button>
                      </a>
                    )}
                    {member.email && (
                       <a href={`mailto:${member.email}`}>
                        <Button variant="outline" size="icon">
                          <Mail className="h-5 w-5" />
                        </Button>
                      </a>
                    )}
                    {member.phone && (
                       <a href={`tel:${member.phone}`}>
                         <Button variant="outline" size="icon">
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
