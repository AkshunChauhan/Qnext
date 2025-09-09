"use client";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { auth } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, LogOut } from "lucide-react";

export default function PresenterPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  const handleLogout = async () => {
    await auth.signOut();
    router.push('/');
  };

  if (loading || !user) {
    return <div className="flex h-screen w-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  return (
    <div className="flex flex-col min-h-dvh bg-background">
      <header className="py-4 px-4 md:px-6 bg-card border-b">
        <div className="container mx-auto flex items-center justify-between">
          <h1 className="text-xl font-bold">Presenter Dashboard</h1>
          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="mr-2" />
            Logout
          </Button>
        </div>
      </header>
      <main className="flex-1 p-4 md:p-6">
        <div className="container mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Welcome, {user.displayName || user.email}!</CardTitle>
            </CardHeader>
            <CardContent>
              <p>This is your presenter dashboard. Here you will be able to manage your presentations, view audience questions, and more.</p>
              <p className="mt-4 text-sm text-muted-foreground">More features coming soon!</p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
