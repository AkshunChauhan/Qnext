"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { db } from "@/lib/firebase";
import {
  doc,
  getDoc,
  updateDoc,
  collection,
  getDocs,
  addDoc,
  setDoc,
  deleteDoc,
  query,
  orderBy,
  onSnapshot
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
  CardFooter
} from "@/components/ui/card";
import { Loader2, ArrowLeft, Save, PlusCircle, Trash2, ExternalLink, UserPlus, Pencil, Lock, LogOut } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Presentation, TeamMember, Question, TeamLogin } from "@/lib/types";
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
import { ThemeSwitcher } from "@/components/theme-switcher";

function formatQuestionTimestamp(timestamp: any): string {
  if (!timestamp) return 'Just now';
  const date = timestamp?.toDate ? timestamp.toDate() : new Date(timestamp);
  if (isNaN(date.getTime())) return 'Invalid date';

  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 10) return "Just now";
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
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
  const [teamLogin, setTeamLogin] = useState<TeamLogin | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isTeamDialogOpen, setIsTeamDialogOpen] = useState(false);
  const [editingTeamMember, setEditingTeamMember] = useState<Partial<TeamMember> | null>(null);
  const [newTeamUsername, setNewTeamUsername] = useState("");
  const [newTeamPassword, setNewTeamPassword] = useState("");
  const [isTeamMember, setIsTeamMember] = useState(false);

  useEffect(() => {
    const teamAuthId = localStorage.getItem('team-authed-presentation');
    const isTeamLogin = teamAuthId === presentationId;
    setIsTeamMember(isTeamLogin);

    const fetchPresentationData = async () => {
      setLoading(true);
      try {
        const presRef = doc(db, "presentations", presentationId);
        const presSnap = await getDoc(presRef);

        if (!presSnap.exists()) {
          toast({ variant: "destructive", title: "Error", description: "Presentation not found." });
          if (isTeamLogin) localStorage.removeItem('team-authed-presentation');
          router.push(isTeamLogin ? "/login" : "/presenter");
          return;
        }

        const hasAccess = isTeamLogin || (user && presSnap.data().userId === user.uid);

        if (hasAccess) {
          setPresentation({ id: presSnap.id, ...presSnap.data() } as Presentation);

          const teamLoginRef = doc(db, "presentations", presentationId, "teamLogins", "shared");
          const teamLoginSnap = await getDoc(teamLoginRef);
          if (teamLoginSnap.exists()) {
            const teamLoginData = teamLoginSnap.data() as TeamLogin;
            setTeamLogin(teamLoginData);
            setNewTeamUsername(teamLoginData.username);
          }

          const teamRef = collection(db, "presentations", presentationId, "team");
          const teamSnap = await getDocs(teamRef);
          setTeam(teamSnap.docs.map(d => ({ id: d.id, ...d.data() } as TeamMember)));
        } else {
          toast({ variant: "destructive", title: "Error", description: "You don't have permission to access this presentation." });
          router.push("/presenter");
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        toast({ variant: "destructive", title: "Error", description: "Failed to load presentation data." });
      } finally {
        setLoading(false);
      }
    };

    if (!authLoading) {
      if (isTeamLogin || user) {
        fetchPresentationData();
      } else {
        router.push("/login");
      }
    }
  }, [user, authLoading, presentationId, router, toast]);

  useEffect(() => {
    if (!presentationId) return;
    const questionsQuery = query(collection(db, "presentations", presentationId, "questions"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(questionsQuery, (snapshot) => {
      setQuestions(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Question)));
    });
    return () => unsubscribe();
  }, [presentationId]);

  const handleSave = async () => {
    if (!presentation) return;
    setIsSaving(true);
    try {
      const presRef = doc(db, "presentations", presentationId);
      await updateDoc(presRef, { title: presentation.title, description: presentation.description, fileUrl: presentation.fileUrl });
      toast({ title: "Success", description: "Presentation updated." });
    } catch (error) {
       toast({ variant: "destructive", title: "Error", description: "Failed to save." });
    } finally {
      setIsSaving(false);
    }
  };

  const handleTeamLogout = () => {
    localStorage.removeItem('team-authed-presentation');
    router.push('/login');
  };
  
  const handleTeamLoginSave = async () => {
    if (!newTeamUsername.trim()) {
      toast({ variant: "destructive", title: "Error", description: "Username is required." });
      return;
    }
    setIsSaving(true);
    try {
      const teamLoginRef = doc(db, "presentations", presentationId, "teamLogins", "shared");
      const dataToSave: {username: string, password?: string} = { username: newTeamUsername };
      if (newTeamPassword.trim()) {
        dataToSave.password = newTeamPassword.trim();
      }
      await setDoc(teamLoginRef, dataToSave, { merge: true });
      toast({ title: "Success", description: "Team login credentials updated." });
      setNewTeamPassword("");
    } catch (error) {
      console.error("Error saving team login:", error);
      toast({ variant: "destructive", title: "Error", description: "Failed to save team login credentials." });
    } finally {
      setIsSaving(false);
    }
  }

  const handleTeamMemberSave = async () => {
    if (!editingTeamMember || !editingTeamMember.name || !editingTeamMember.title) return;
    setIsSaving(true);
    try {
        const teamColRef = collection(db, "presentations", presentationId, "team");
        if (editingTeamMember.id) {
            await updateDoc(doc(teamColRef, editingTeamMember.id), editingTeamMember);
        } else {
            await addDoc(teamColRef, editingTeamMember);
        }
        const teamSnap = await getDocs(teamColRef); // Re-fetch to get the latest state
        setTeam(teamSnap.docs.map(d => ({ id: d.id, ...d.data() } as TeamMember)));
        toast({ title: "Success", description: `Team member ${editingTeamMember.id ? 'updated' : 'added'}.`});
    } catch(error) {
        toast({ variant: "destructive", title: "Error", description: "Failed to save team member." });
    } finally {
        setIsSaving(false);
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
        toast({ title: "Success", description: "Question deleted." });
    } catch (error) {
        toast({ variant: "destructive", title: "Error", description: "Failed to delete question." });
    }
  }
  
  const audienceLink = typeof window !== 'undefined' ? `${window.location.origin}/?presentation=${presentationId}` : '';

  if (loading || (!isTeamMember && authLoading)) {
    return <div className="flex h-screen w-full items-center justify-center bg-background"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;
  }

  if (!presentation) {
    return <div className="flex h-screen w-full items-center justify-center bg-background"><p>Loading or Presentation not found.</p></div>;
  }

  return (
    <div className="flex flex-col min-h-dvh bg-background">
       <header className="py-3 px-6 sm:px-8 bg-card border-b sticky top-0 z-20">
        <div className="container mx-auto flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2">
            {!isTeamMember && (
              <Button variant="outline" size="icon" asChild>
                 <Link href="/presenter"><ArrowLeft className="h-4 w-4"/></Link>
              </Button>
            )}
            <h1 className="text-lg font-bold truncate sm:block">{isTeamMember ? "Team Edit Mode" : "Edit Presentation"}</h1>
          </div>
          <div className="flex-1 min-w-0 flex justify-center">
             <p className="text-base font-medium truncate text-muted-foreground">{presentation.title}</p>
          </div>
          <div className="flex items-center gap-2">
            <ThemeSwitcher />
            <Button variant="outline" size="sm" asChild>
                <Link href={audienceLink} target="_blank"><ExternalLink className="h-4 w-4 sm:mr-2"/> <span className="hidden sm:inline">View</span></Link>
            </Button>
            {isTeamMember && (
                <Button variant="outline" size="sm" onClick={handleTeamLogout}>
                    <LogOut className="h-4 w-4 sm:mr-2" />
                    <span className="hidden sm:inline">Logout</span>
                </Button>
            )}
            <Button onClick={handleSave} disabled={isSaving} size="sm">
                {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                <span className="hidden sm:inline ml-2">Save Details</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 sm:p-6">
        <div className="container mx-auto grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Presentation Details</CardTitle>
              <CardDescription>Edit the title, description, and download link for your presentation.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2"><Label htmlFor="title">Title</Label>
                <Input id="title" value={presentation.title} onChange={(e) => setPresentation({ ...presentation, title: e.target.value })} />
                </div>
                <div className="space-y-2"><Label htmlFor="description">Description</Label>
                <Textarea id="description" value={presentation.description || ''} onChange={(e) => setPresentation({ ...presentation, description: e.target.value })} />

                </div>
                <div className="space-y-2"><Label htmlFor="fileUrl">Download URL</Label>
                <Input id="fileUrl" value={presentation.fileUrl || ''} onChange={(e) => setPresentation({ ...presentation, fileUrl: e.target.value })} placeholder="e.g., https://example.com/slides.pdf" />
                </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center"><Lock className="mr-2"/> Team Access</CardTitle>
              <CardDescription>Manage the shared username and password for your team.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2"><Label htmlFor="team-username">Username</Label><Input id="team-username" value={newTeamUsername} onChange={(e) => setNewTeamUsername(e.target.value)} placeholder="e.g., project-alpha-team" /></div>
              <div className="space-y-2"><Label htmlFor="team-password">New Password</Label><Input id="team-password" type="password" value={newTeamPassword} onChange={(e) => setNewTeamPassword(e.target.value)} placeholder="Leave blank to keep current password" /></div>
            </CardContent>
              <CardFooter className="flex justify-end">
                <Button onClick={handleTeamLoginSave} disabled={isSaving}>
                    {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}<span className="ml-2">Save Credentials</span>
                </Button>
            </CardFooter>
          </Card>

          <Dialog open={isTeamDialogOpen} onOpenChange={setIsTeamDialogOpen}>
            <Card>
                <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div><CardTitle>Team Members</CardTitle><CardDescription>Add, edit, or remove members of your presentation team.</CardDescription></div>
                    <DialogTrigger asChild><Button onClick={() => setEditingTeamMember({})} className="w-full sm:w-auto"><UserPlus className="mr-2 h-4 w-4"/> Add Member</Button></DialogTrigger>
                </CardHeader>
                <CardContent className="space-y-4">
                    {team.map(member => (
                        <div key={member.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-3 rounded-lg border">
                            <div className="flex items-center gap-4 flex-1 min-w-0">
                                <Avatar className="w-12 h-12"><AvatarImage src={member.photoUrl || undefined} alt={member.name} /><AvatarFallback>{member.name.split(' ').map(n => n[0]).join('').toUpperCase()}</AvatarFallback></Avatar>
                                <div className="truncate">
                                    <p className="font-semibold text-base truncate">{member.name}</p>
                                    <p className="text-sm text-muted-foreground truncate">{member.title}</p>
                                    {member.description && <p className="text-xs text-muted-foreground mt-1 break-words whitespace-normal">{member.description}</p>
                                  }
                                </div>
                            </div>
                            <div className="flex items-center gap-2 self-end sm:self-center flex-shrink-0">
                                <DialogTrigger asChild><Button variant="outline" size="sm" onClick={() => setEditingTeamMember(member)}><Pencil className="h-4 w-4 mr-2"/>Edit</Button></DialogTrigger>
                                <AlertDialog><AlertDialogTrigger asChild><Button variant="destructive" size="icon"><Trash2 className="h-4 w-4"/></Button></AlertDialogTrigger>
                                    <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Are you sure?</AlertDialogTitle><AlertDialogDescription>This will permanently remove this team member.</AlertDialogDescription></AlertDialogHeader>
                                        <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => handleTeamMemberDelete(member.id)}>Remove</AlertDialogAction></AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </div>
                        </div>
                    ))}
                    {team.length === 0 && <p className="text-muted-foreground text-center py-8">No team members have been added yet.</p>}
                </CardContent>
            </Card>
              <DialogContent className="sm:max-w-lg">
                <DialogHeader><DialogTitle>{editingTeamMember?.id ? "Edit Team Member" : "Add Team Member"}</DialogTitle><DialogDescription>Fill in the details for the team member. Click save when you're done.</DialogDescription></DialogHeader>
                <div className="grid gap-4 py-4 max-h-[70vh] overflow-y-auto px-2">
                    <div className="space-y-2"><Label htmlFor="name">Name <span className="text-destructive">*</span></Label><Input id="name" value={editingTeamMember?.name || ''} onChange={e => setEditingTeamMember({...editingTeamMember, name: e.target.value})} /></div>
                    <div className="space-y-2"><Label htmlFor="title">Title <span className="text-destructive">*</span></Label><Input id="title" value={editingTeamMember?.title || ''} onChange={e => setEditingTeamMember({...editingTeamMember, title: e.target.value})} /></div>
                    <div className="space-y-2"><Label htmlFor="description">Description</Label><Textarea id="description" value={editingTeamMember?.description || ''} onChange={e => setEditingTeamMember({...editingTeamMember, description: e.target.value})} placeholder="A short bio or role description"/></div>
                    <div className="space-y-2"><Label htmlFor="photoUrl">Photo URL</Label><Input id="photoUrl" value={editingTeamMember?.photoUrl || ''} onChange={e => setEditingTeamMember({...editingTeamMember, photoUrl: e.target.value})} placeholder="https://example.com/photo.jpg" /></div>
                    <div className="space-y-2"><Label htmlFor="linkedin">LinkedIn URL</Label><Input id="linkedin" value={editingTeamMember?.linkedin || ''} onChange={e => setEditingTeamMember({...editingTeamMember, linkedin: e.target.value})} /></div>
                </div>
                <DialogFooter>
                  <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
                  <Button onClick={handleTeamMemberSave} disabled={isSaving}>{isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : null} Save</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

          <Card>
             <CardHeader><CardTitle>Audience Questions</CardTitle><CardDescription>View and manage questions submitted by the audience in real-time.</CardDescription></CardHeader>
            <CardContent>
                <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                {questions.map((q) => (
                    <div key={q.id} className="p-4 rounded-lg border bg-card/50 flex flex-col sm:flex-row justify-between items-start gap-4">
                        <div className="flex-1">
                        <p className="font-medium text-foreground leading-snug">{q.question}</p>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-muted-foreground">
                            {q.email && <span>{q.email}</span>}
                            <span>{formatQuestionTimestamp(q.createdAt)}</span>
                        </div>
                        </div>
                        <AlertDialog>
                        <AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="flex-shrink-0"><Trash2 className="h-4 w-4 text-destructive" /></Button></AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader><AlertDialogTitle>Are you sure?</AlertDialogTitle><AlertDialogDescription>This action will permanently delete this question.</AlertDialogDescription></AlertDialogHeader>
                            <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => handleQuestionDelete(q.id)}>Delete</AlertDialogAction></AlertDialogFooter>
                        </AlertDialogContent>
                        </AlertDialog>
                    </div>
                ))}
                 {questions.length === 0 && <p className="text-muted-foreground text-center py-8">No questions have been submitted yet.</p>}
                </div>
            </CardContent>
          </Card>

        </div>
      </main>
    </div>
  );
}
