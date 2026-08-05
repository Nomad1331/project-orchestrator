import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { User, ShieldCheck } from "lucide-react";
import { authority } from "@/config/authority";

export function AuthDialog({ trigger }: { trigger?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [role, setRole] = useState<"citizen" | "official">("citizen");
  const [phone, setPhone] = useState("");
  const [officialId, setOfficialId] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (role === "citizen" && !phone) {
      toast.error("Please enter a valid phone number");
      return;
    }
    if (role === "official" && !officialId) {
      toast.error("Please enter your official PMC employee code");
      return;
    }

    toast.success(
      role === "citizen"
        ? `Logged in as Citizen (${phone})`
        : `Authenticated as ${authority.authorityShortName} Official (${officialId})`
    );
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm">
            Sign in
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">Sign in to {authority.productName}</DialogTitle>
          <DialogDescription>
            Choose your portal role to report issues or access the municipal queue.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={role} onValueChange={(v) => setRole(v as "citizen" | "official")} className="mt-2">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="citizen" className="gap-2">
              <User className="size-4" /> Citizen
            </TabsTrigger>
            <TabsTrigger value="official" className="gap-2">
              <ShieldCheck className="size-4" /> Municipal Official
            </TabsTrigger>
          </TabsList>

          <TabsContent value="citizen">
            <form onSubmit={handleLogin} className="mt-4 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="citizen-phone">Mobile Phone Number</Label>
                <Input
                  id="citizen-phone"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  We'll send SMS notifications whenever your complaint status changes.
                </p>
              </div>
              <Button type="submit" className="w-full">
                Continue as Citizen
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="official">
            <form onSubmit={handleLogin} className="mt-4 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="official-code">Official Employee ID</Label>
                <Input
                  id="official-code"
                  placeholder="PMC-EMP-8842"
                  value={officialId}
                  onChange={(e) => setOfficialId(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Authorizes you to update complaint statuses & upload proof of resolution.
                </p>
              </div>
              <Button type="submit" className="w-full" variant="default">
                Access Department Portal
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
