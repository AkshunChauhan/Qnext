"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Users, User } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  // Team Login State
  const [presentationId, setPresentationId] = useState('');
  const [teamUsername, setTeamUsername] = useState('');
  const [teamPassword, setTeamPassword] = useState('');

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      toast({ title: "Logged in with Google successfully!" });
      router.push('/presenter');
    } catch (error: any) {
       toast({
        variant: "destructive",
        title: "Google Sign-in Failed",
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleTeamLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!presentationId || !teamUsername || !teamPassword) {
        toast({ variant: 'destructive', title: 'Error', description: 'All fields are required.' });
        return;
    }
    setIsLoading(true);
    try {
        const teamLoginQuery = query(
            collection(db, 'presentations', presentationId, 'teamLogins'),
            where('username', '==', teamUsername),
            where('password', '==', teamPassword)
        );
        const querySnapshot = await getDocs(teamLoginQuery);

        if (querySnapshot.empty) {
            toast({ variant: 'destructive', title: 'Login Failed', description: 'Invalid credentials or Presentation ID.' });
        } else {
            localStorage.setItem('team-authed-presentation', presentationId);
            toast({ title: 'Team login successful!' });
            router.push(`/presenter/edit/${presentationId}`);
        }
    } catch (error: any) {
        toast({
            variant: "destructive",
            title: "Login Failed",
            description: "An error occurred during login. Check the Presentation ID and your connection.",
        });
    } finally {
        setIsLoading(false);
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Tabs defaultValue="presenter" className="w-full max-w-sm">
        <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="presenter"><User className="mr-2 h-4 w-4"/> Presenter</TabsTrigger>
            <TabsTrigger value="team"><Users className="mr-2 h-4 w-4"/> Team</TabsTrigger>
        </TabsList>
        <TabsContent value="presenter">
            <Card>
                <CardHeader>
                <CardTitle className="text-2xl">Presenter Login</CardTitle>
                <CardDescription>
                    Use your Google account to sign in to your dashboard.
                </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4">
                    <Button variant="outline" className="w-full" onClick={handleGoogleSignIn} disabled={isLoading}>
                        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <svg role="img" viewBox="0 0 24 24" className="mr-2 h-4 w-4"><path fill="currentColor" d="M12.48 10.92v3.28h7.84c-.24 1.84-.85 3.18-1.73 4.1-1.02 1.02-2.6 1.98-4.66 1.98-3.57 0-6.47-2.9-6.47-6.47s2.9-6.47 6.47-6.47c1.97 0 3.24.8 3.97 1.48l2.84-2.84C18.24 1.45 15.64 0 12.48 0 5.88 0 .02 5.88.02 12.48s5.86 12.48 12.46 12.48c6.96 0 11.28-4.82 11.28-11.58 0-.79-.07-1.42-.19-2.06h-11.2Z"></path></svg>}
                        Sign in with Google
                    </Button>
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="team">
             <Card>
                <CardHeader>
                    <CardTitle className="text-2xl">Team Login</CardTitle>
                    <CardDescription>
                        Enter your assigned credentials to edit a presentation.
                    </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4">
                    <form onSubmit={handleTeamLogin}>
                        <div className="grid gap-2">
                            <Label htmlFor="presentationId">Presentation ID</Label>
                            <Input
                                id="presentationId"
                                placeholder="Enter the presentation ID"
                                required
                                value={presentationId}
                                onChange={(e) => setPresentationId(e.target.value)}
                            />
                        </div>
                        <div className="grid gap-2 mt-4">
                            <Label htmlFor="team-username">Username</Label>
                            <Input
                                id="team-username"
                                placeholder="Enter your team username"
                                required
                                value={teamUsername}
                                onChange={(e) => setTeamUsername(e.target.value)}
                            />
                        </div>
                        <div className="grid gap-2 mt-4">
                            <Label htmlFor="team-password">Password</Label>
                            <Input 
                                id="team-password" 
                                type="password" 
                                required 
                                placeholder="Enter your password"
                                value={teamPassword}
                                onChange={(e) => setTeamPassword(e.target.value)}
                            />
                        </div>
                        <div className="flex flex-col gap-2 mt-6">
                            <Button type="submit" className="w-full" disabled={isLoading}>
                                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Sign In
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
