import type { TeamMember } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Linkedin, Mail, Phone } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";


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
        <TooltipProvider>
          {data.map((member, index) => (
            <div key={index} className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src={member.photoUrl} alt={member.name} data-ai-hint="person portrait" />
                <AvatarFallback>{member.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="font-semibold">{member.name}</p>
                <p className="text-sm text-muted-foreground">{member.title}</p>
                 <div className="flex items-center gap-2 mt-2">
                  {member.linkedin && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <a href={member.linkedin} target="_blank" rel="noopener noreferrer">
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Linkedin className="h-4 w-4" />
                          </Button>
                        </a>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>LinkedIn</p>
                      </TooltipContent>
                    </Tooltip>
                  )}
                  {member.email && (
                     <Tooltip>
                      <TooltipTrigger asChild>
                        <a href={`mailto:${member.email}`}>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Mail className="h-4 w-4" />
                          </Button>
                        </a>
                       </TooltipTrigger>
                       <TooltipContent>
                        <p>Email</p>
                      </TooltipContent>
                    </Tooltip>
                  )}
                  {member.phone && (
                     <Tooltip>
                      <TooltipTrigger asChild>
                        <a href={`tel:${member.phone}`}>
                           <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Phone className="h-4 w-4" />
                          </Button>
                        </a>
                       </TooltipTrigger>
                       <TooltipContent>
                        <p>Call</p>
                      </TooltipContent>
                    </Tooltip>
                  )}
                </div>
              </div>
            </div>
          ))}
        </TooltipProvider>
      </CardContent>
    </Card>
  );
}
