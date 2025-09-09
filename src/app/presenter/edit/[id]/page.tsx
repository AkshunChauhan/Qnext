"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { db, auth } from "@/lib/firebase";
import {
  doc,
  getDoc,
  updateDoc,
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  query,
  orderBy,
  Timestamp
} from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2, ArrowLeft, Save, PlusCircle, Trash2, ExternalLink, Check, UserPlus, Pencil } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Presentation, TeamMember, Question } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";


const themes = [
    { name: 'Default', primary: '180 100% 25.1%', background: '0 0% 96.1%', accent: '240 67% 97%' },
    { name: 'Forest', primary: '140 60% 30%', background: '140 10% 95%', accent: '140 20% 85%' },
    { name: 'Ocean', primary: '210 80% 45%', background: '210 30% 96%', accent: '210 50% 90%' },
    { name: 'Sunset', primary: '25 90% 50%', background: '35 50% 97%', accent: '30 90% 92%' },
    { name: 'Charcoal', primary: '220 15% 40%', background: '0 0% 98%', accent: '220 10% 93%' },
    { name: 'Sakura', primary: '340 80% 60%', background: '340 30% 97%', accent: '340 70% 94%' },
];


function formatQuestionTimestamp(timestamp: any) {
  if (!timestamp) return 'Just now';
  if (timestamp.toDate) {
    return timestamp.toDate().toLocaleString();
  }
  if (timestamp instanceof Date) {
    return timestamp.toLocaleString();
  }
  return 'Invalid date';
}


export default function EditPresentationPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const presentationId = params.id as string;

  const [presentation, setPresentation] = useState<Presentation | null>(null);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  // State for team member dialog
  const [isTeamDialogOpen, setIsTeamDialogOpen] = useState(false);
  const [editingTeamMember, setEditingTeamMember] = useState<Partial<TeamMember> | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/login");
      return;
    }
    if (presentationId) {
      fetchData();
    }
  }, [user, authLoading, presentationId, router]);

  const fetchData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const presRef = doc(db, "presentations", presentationId);
      const presSnap = await getDoc(presRef);
      if (presSnap.exists() && presSnap.data().userId === user.uid) {
        setPresentation({ id: presSnap.id, ...presSnap.data() } as Presentation);
      } else {
        toast({ variant: "destructive", title: "Error", description: "Presentation not found or access denied." });
        router.push("/presenter");
        return;
      }

      const teamRef = collection(db, "presentations", presentationId, "team");
      const teamSnap = await getDocs(teamRef);
      setTeam(teamSnap.docs.map(d => ({ id: d.id, ...d.data() } as TeamMember)));

      const questionsQuery = query(collection(db, "presentations", presentationId, "questions"), orderBy("createdAt", "desc"));
      const qSnap = await getDocs(questionsQuery);
      setQuestions(qSnap.docs.map(d => ({ id: d.id, ...d.data() } as Question)));

    } catch (error) {
      console.error("Error fetching data:", error);
      toast({ variant: "destructive", title: "Error", description: "Failed to load presentation data." });
    } finally {
      setLoading(false);
    }
  };
  
  const handleThemeSelect = (theme: typeof themes[0]) => {
    if (!presentation) return;
    setPresentation({ ...presentation, theme });
  };

  const handleSave = async () => {
    if (!presentation) return;
    setIsSaving(true);
    try {
      const presRef = doc(db, "presentations", presentationId);
      await updateDoc(presRef, {
        title: presentation.title,
        description: presentation.description,
        fileUrl: presentation.fileUrl,
        theme: presentation.theme || null,
      });
      toast({ title: "Success", description: "Presentation updated." });
    } catch (error) {
       toast({ variant: "destructive", title: "Error", description: "Failed to save presentation." });
    } finally {
      setIsSaving(false);
    }
  };
  
    const handleTeamMemberSave = async () => {
    if (!editingTeamMember || !editingTeamMember.name || !editingTeamMember.title) {
        toast({ variant: "destructive", title: "Validation Error", description: "Name and title are required." });
        return;
    }

    try {
        const teamColRef = collection(db, "presentations", presentationId, "team");
        if (editingTeamMember.id) {
            // Update existing
            const teamDocRef = doc(db, "presentations", presentationId, "team", editingTeamMember.id);
            await updateDoc(teamDocRef, editingTeamMember);
            setTeam(team.map(m => m.id === editingTeamMember.id ? editingTeamMember as TeamMember : m));
            toast({ title: "Success", description: "Team member updated." });
        } else {
            // Add new
            const docRef = await addDoc(teamColRef, editingTeamMember);
            setTeam([...team, { id: docRef.id, ...editingTeamMember } as TeamMember]);
            toast({ title: "Success", description: "Team member added." });
        }
    } catch (error) {
        toast({ variant: "destructive", title: "Error", description: "Failed to save team member." });
    } finally {
        setIsTeamDialogOpen(false);
        setEditingTeamMember(null);
    }
  };
  
    const handleTeamMemberDelete = async (memberId: string) => {
    try {
        await deleteDoc(doc(db, "presentations", presentationId, "team", memberId));
        setTeam(team.filter(m => m.id !== memberId));
        toast({ title: "Success", description: "Team member removed." });
    } catch (error) {
        toast({ variant: "destructive", title: "Error", description: "Failed to remove team member." });
    }
  };

  
  const handleQuestionDelete = async (questionId: string) => {
    try {
      await deleteDoc(doc(db, "presentations", presentationId, "questions", questionId));
      setQuestions(questions.filter(q => q.id !== questionId));
      toast({ title: "Success", description: "Question deleted." });
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Failed to delete question." });
    }
  }
  
  const audienceLink = typeof window !== 'undefined' ? `${window.location.origin}/?presentation=${presentationId}` : '';

  if (loading || authLoading) {
    return <div className="flex h-screen w-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  if (!presentation) {
    return null;
  }

  return (
    <div className="flex flex-col min-h-dvh bg-background">
       <header className="py-3 px-4 md:px-6 bg-card border-b sticky top-0 z-10">
        <div className="container mx-auto flex items-center justify-between gap-4">
          <Button variant="outline" size="icon" onClick={() => router.push("/presenter")}>
            <ArrowLeft className="h-4 w-4"/>
          </Button>
          <div className="flex-1 min-w-0">
             <h1 className="text-lg font-bold truncate">{presentation.title}</h1>
          </div>
          <div className="flex items-center gap-2">
            <Link href={audienceLink} target="_blank">
                <Button variant="outline" size="sm">
                    <ExternalLink className="mr-2 h-4 w-4" /> View
                </Button>
            </Link>
            <Button onClick={handleSave} disabled={isSaving} size="sm">
                {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                Save
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 md:p-6">
        <div className="container mx-auto grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Presentation Details</CardTitle>
              <CardDescription>Edit the title, description, and download link for your presentation.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={presentation.title}
                  onChange={(e) => setPresentation({ ...presentation, title: e.target.value })}
                  className="text-base"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={presentation.description}
                  onChange={(e) => setPresentation({ ...presentation, description: e.target.value })}
                  className="text-base"
                />
              </div>
               <div className="space-y-2">
                <Label htmlFor="fileUrl">Download URL</Label>
                <Input
                  id="fileUrl"
                  value={presentation.fileUrl}
                  onChange={(e) => setPresentation({ ...presentation, fileUrl: e.target.value })}
                  className="text-base"
                />
              </div>
            </CardContent>
          </Card>
          
           <Card>
            <CardHeader>
              <CardTitle>Theme Customization</CardTitle>
              <CardDescription>Select a color scheme for your presentation page.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {themes.map((theme) => (
                  <div key={theme.name} onClick={() => handleThemeSelect(theme)} className="cursor-pointer">
                    <div className="p-1 border-2 rounded-lg"
                         style={{ borderColor: presentation.theme?.name === theme.name ? `hsl(${theme.primary})` : 'transparent' }}>
                      <div className="flex items-center gap-2 rounded-md p-3" style={{ backgroundColor: `hsl(${theme.background})` }}>
                         <div className="w-6 h-6 rounded-full" style={{ backgroundColor: `hsl(${theme.primary})` }} />
                         <div className="flex-1">
                            <div className="w-full h-3 rounded-full" style={{ backgroundColor: `hsl(${theme.accent})` }}/>
                         </div>
                      </div>
                    </div>
                    <div className="mt-2 text-sm font-medium text-center flex items-center justify-center gap-2">
                        {theme.name}
                        {presentation.theme?.name === theme.name && <Check className="h-4 w-4 text-primary" />}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

           <Dialog open={isTeamDialogOpen} onOpenChange={setIsTeamDialogOpen}>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>Team Members</CardTitle>
                        <CardDescription>Add, edit, or remove team members.</CardDescription>
                    </div>
                    <DialogTrigger asChild>
                         <Button onClick={() => setEditingTeamMember({})}>
                            <UserPlus className="mr-2 h-4 w-4"/> Add Member
                        </Button>
                    </DialogTrigger>
                </CardHeader>
                <CardContent>
                    {team.length > 0 ? (
                        <div className="space-y-4">
                            {team.map(member => (
                                <div key={member.id} className="flex items-center justify-between p-2 rounded-lg border">
                                    <div className="flex items-center gap-4">
                                        <Avatar>
                                            <AvatarImage src={member.photoUrl || `https://i.pravatar.cc/150?u=${member.id}`} alt={member.name} />
                                            <AvatarFallback>{member.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <p className="font-semibold">{member.name}</p>
                                            <p className="text-sm text-muted-foreground">{member.title}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <DialogTrigger asChild>
                                             <Button variant="outline" size="icon" onClick={() => setEditingTeamMember(member)}>
                                                <Pencil className="h-4 w-4"/>
                                            </Button>
                                        </DialogTrigger>
                                        <AlertDialog>
                                            <AlertDialogTrigger asChild>
                                                <Button variant="ghost" size="icon">
                                                    <Trash2 className="h-4 w-4 text-destructive"/>
                                                </Button>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent>
                                                <AlertDialogHeader>
                                                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                    <AlertDialogDescription>
                                                        This will permanently remove this team member.
                                                    </AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                    <AlertDialogAction onClick={() => handleTeamMemberDelete(member.id)}>Remove</AlertDialogAction>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-muted-foreground text-center py-8">No team members added yet.</p>
                    )}
                </CardContent>
            </Card>
             <DialogContent className="sm:max-w-[480px]">
                <DialogHeader>
                  <DialogTitle>{editingTeamMember?.id ? "Edit Team Member" : "Add Team Member"}</DialogTitle>
                  <DialogDescription>
                    Fill in the details below. Click save when you're done.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto pr-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Name <span className="text-destructive">*</span></Label>
                        <Input id="name" value={editingTeamMember?.name || ''} onChange={e => setEditingTeamMember({...editingTeamMember, name: e.target.value})} />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="title">Title <span className="text-destructive">*</span></Label>
                        <Input id="title" value={editingTeamMember?.title || ''} onChange={e => setEditingTeamMember({...editingTeamMember, title: e.target.value})} />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="photoUrl">Photo URL</Label>
                        <Input id="photoUrl" value={editingTeamMember?.photoUrl || ''} onChange={e => setEditingTeamMember({...editingTeamMember, photoUrl: e.target.value})} placeholder="https://example.com/photo.jpg" />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea id="description" value={editingTeamMember?.description || ''} onChange={e => setEditingTeamMember({...editingTeamMember, description: e.target.value})} />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="linkedin">LinkedIn URL</Label>
                        <Input id="linkedin" value={editingTeamMember?.linkedin || ''} onChange={e => setEditingTeamMember({...editingTeamMember, linkedin: e.target.value})} />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" type="email" value={editingTeamMember?.email || ''} onChange={e => setEditingTeamMember({...editingTeamMember, email: e.target.value})} />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="phone">Phone</Label>
                        <Input id="phone" value={editingTeamMember?.phone || ''} onChange={e => setEditingTeamMember({...editingTeamMember, phone: e.target.value})} />
                    </div>
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline">Cancel</Button>
                  </DialogClose>
                  <Button onClick={handleTeamMemberSave}>Save Changes</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

          <Card>
             <CardHeader>
              <CardTitle>Audience Questions</CardTitle>
              <CardDescription>View and manage questions submitted by the audience in real-time.</CardDescription>
            </CardHeader>
            <CardContent>
                {questions.length > 0 ? (
                    <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                    {questions.map((q) => (
                        <div key={q.id} className="p-4 rounded-lg border bg-card flex justify-between items-start gap-4">
                           <div className="flex-1">
                             <p className="font-medium text-foreground">{q.question}</p>
                             <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2 text-sm text-muted-foreground">
                                <span>{q.email}</span>
                                <Badge variant="secondary">{q.category}</Badge>
                                <span>{formatQuestionTimestamp(q.createdAt)}</span>
                             </div>
                           </div>
                           <AlertDialog>
                              <AlertDialogTrigger asChild>
                                 <Button variant="ghost" size="icon">
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                 </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete the question.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleQuestionDelete(q.id)}>Delete</AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                        </div>
                    ))}
                    </div>
                ) : (
                    <p className="text-muted-foreground text-center py-8">No questions have been submitted yet.</p>
                )}
            </CardContent>
          </Card>

        </div>
      </main>
    </div>
  );
}
