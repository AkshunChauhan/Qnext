"use client";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { auth, db } from "@/lib/firebase";
import { collection, query, where, getDocs, addDoc, serverTimestamp, deleteDoc, doc } from "firebase/firestore";
import type { Presentation } from "@/lib/types";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
} from "@/components/ui/alert-dialog"
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, LogOut, PlusCircle, Share2, Trash2, Edit } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeSwitcher } from "@/components/theme-switcher";

export default function PresenterPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [presentations, setPresentations] = useState<Presentation[]>([]);
  const [isLoadingPresentations, setIsLoadingPresentations] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [newPresentationTitle, setNewPresentationTitle] = useState("");
  const [newPresentationDesc, setNewPresentationDesc] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    } else if (user) {
      fetchPresentations(user.uid);
    }
  }, [user, loading, router]);

  const fetchPresentations = async (userId: string) => {
    setIsLoadingPresentations(true);
    try {
      const q = query(
        collection(db, "presentations"),
        where("userId", "==", userId)
      );
      const querySnapshot = await getDocs(q);
      const userPresentations = querySnapshot.docs.map(
        (doc) => ({ id: doc.id, ...doc.data() } as Presentation)
      );
      setPresentations(userPresentations);
    } catch (error) {
      console.error("Error fetching presentations: ", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch presentations.",
      });
    } finally {
      setIsLoadingPresentations(false);
    }
  };

  const handleCreatePresentation = async () => {
    if (!user || !newPresentationTitle.trim()) {
        toast({ variant: "destructive", title: "Error", description: "Title is required." });
        return;
    };
    setIsCreating(true);
    try {
      const docRef = await addDoc(collection(db, "presentations"), {
        userId: user.uid,
        title: newPresentationTitle,
        description: newPresentationDesc,
        fileUrl: "",
        createdAt: serverTimestamp(),
      });
      router.push(`/presenter/edit/${docRef.id}`);
      setNewPresentationTitle("");
      setNewPresentationDesc("");
      setIsDialogOpen(false);
      toast({ title: "Success", description: "New presentation created." });
    } catch (error) {
      console.error("Error creating presentation: ", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to create presentation.",
      });
    } finally {
      setIsCreating(false);
    }
  };
  
  const handleDeletePresentation = async (presentationId: string) => {
    try {
      await deleteDoc(doc(db, "presentations", presentationId));
      setPresentations(presentations.filter(p => p.id !== presentationId));
      toast({ title: "Success", description: "Presentation deleted." });
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Failed to delete presentation." });
    }
  };

  const handleShare = (presentationId: string) => {
    const url = `${window.location.origin}/?presentation=${presentationId}`;
    navigator.clipboard.writeText(url);
    toast({ title: "Copied to clipboard!", description: "Presentation link copied." });
  };
  
  const handleLogout = async () => {
    await auth.signOut();
    router.push("/");
  };

  if (loading || !user) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-dvh bg-background">
      <header className="py-3 px-4 sm:px-6 bg-card border-b sticky top-0 z-10">
        <div className="container mx-auto flex items-center justify-between">
          <h1 className="text-xl font-bold">Presenter Dashboard</h1>
          <div className="flex items-center gap-2">
            <ThemeSwitcher />
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>
      <main className="flex-1 p-4 sm:p-6">
        <div className="container mx-auto">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
            <h2 className="text-2xl font-bold">Your Presentations</h2>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="w-full sm:w-auto">
                  <PlusCircle className="mr-2 h-4 w-4" /> Create New
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                  <DialogTitle>Create New Presentation</DialogTitle>
                  <DialogDescription>
                    Fill in the details below. You can add more info after creation.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Title <span className="text-destructive">*</span></Label>
                    <Input
                      id="title"
                      value={newPresentationTitle}
                      onChange={(e) => setNewPresentationTitle(e.target.value)}
                      placeholder="e.g. Q4 Business Results"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={newPresentationDesc}
                      onChange={(e) => setNewPresentationDesc(e.target.value)}
                      placeholder="A brief summary of what this presentation is about."
                    />
                  </div>
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline">Cancel</Button>
                  </DialogClose>
                  <Button
                    type="submit"
                    onClick={handleCreatePresentation}
                    disabled={isCreating}
                  >
                    {isCreating && (<Loader2 className="mr-2 h-4 w-4 animate-spin" />)}
                    Create and Edit
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {isLoadingPresentations ? (
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                 {[...Array(3)].map((_, i) => (
                    <Card key={i}>
                        <CardHeader>
                            <Skeleton className="h-6 w-3/4 mb-2" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-1/2" />
                        </CardHeader>
                        <CardFooter className="flex justify-end gap-2">
                           <Skeleton className="h-9 w-20" />
                           <Skeleton className="h-9 w-20" />
                        </CardFooter>
                    </Card>
                ))}
            </div>
          ) : presentations.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {presentations.map((p) => (
                <Card key={p.id} className="flex flex-col">
                  <CardHeader className="flex-grow pb-4">
                    <CardTitle className="text-lg font-semibold truncate">{p.title}</CardTitle>
                    <CardDescription className="text-sm text-muted-foreground line-clamp-2 h-[40px]">{p.description || 'No description.'}</CardDescription>
                  </CardHeader>
                  <CardFooter className="flex justify-end items-center gap-2 pt-4 border-t">
                     <Button variant="outline" size="sm" onClick={() => handleShare(p.id)}>
                        <Share2 className="mr-2 h-4 w-4" /> Share
                    </Button>
                     <Link href={`/presenter/edit/${p.id}`} passHref>
                        <Button size="sm"><Edit className="mr-2 h-4 w-4"/>Edit</Button>
                    </Link>
                     <AlertDialog>
                        <AlertDialogTrigger asChild>
                           <Button variant="destructive" size="icon">
                              <Trash2 className="h-4 w-4" />
                           </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will permanently delete your presentation and all associated data. This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeletePresentation(p.id)}>Delete Forever</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                  </CardFooter>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center p-8 sm:py-16 bg-card rounded-lg border-2 border-dashed">
              <h3 className="text-xl font-semibold">No presentations yet!</h3>
              <p className="text-muted-foreground mt-2 mb-4 max-w-sm mx-auto">
                Click the "Create New" button to get started and build your first presentation.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
