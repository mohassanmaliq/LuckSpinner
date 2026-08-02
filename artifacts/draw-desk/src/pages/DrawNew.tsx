import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateDraw, useUploadLogo, DrawInputAnimationStyle } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cnTicketCutout, cnTicketEdge } from "@/lib/utils";
import { Loader2, MonitorPlay, Presentation, LayoutList, Zap } from "lucide-react";

const formSchema = z.object({
  title: z.string().min(1, "Draw title is required").max(100),
  prizeName: z.string().min(1, "Prize name is required").max(100),
  description: z.string().max(500).optional(),
  animationStyle: z.nativeEnum(DrawInputAnimationStyle),
  deadlineAt: z.string().optional().refine((val) => {
    if (!val) return true;
    const date = new Date(val);
    return !isNaN(date.getTime()) && date > new Date();
  }, "Deadline must be in the future"),
  logoUrl: z.string().optional(),
  accentColor: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function DrawNew() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createDraw = useCreateDraw();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      prizeName: "",
      description: "",
      animationStyle: "spinning-wheel",
      deadlineAt: "",
      logoUrl: "",
      accentColor: "#B8923F",
    },
  });

  const uploadLogo = useUploadLogo();

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const dataUrl = event.target?.result as string;
      try {
        const res = await uploadLogo.mutateAsync({
          data: { dataUrl, filename: file.name }
        });
        form.setValue("logoUrl", res.url);
        toast({ title: "Logo uploaded" });
      } catch (err) {
        toast({ title: "Failed to upload logo", variant: "destructive" });
      }
    };
    reader.readAsDataURL(file);
  };

  function onSubmit(data: FormValues) {
    createDraw.mutate(
      { 
        data: {
          title: data.title,
          prizeName: data.prizeName,
          description: data.description || undefined,
          animationStyle: data.animationStyle,
          deadlineAt: data.deadlineAt ? new Date(data.deadlineAt).toISOString() : undefined,
          logoUrl: data.logoUrl || undefined,
          accentColor: data.accentColor || undefined,
        }
      },
      {
        onSuccess: (draw) => {
          toast({
            title: "Draw created",
            description: "Your draw has been successfully created.",
          });
          setLocation(`/draws/${draw.id}`);
        },
        onError: (err: any) => {
          toast({
            title: "Error",
            description: err?.error || "Failed to create draw",
            variant: "destructive",
          });
        },
      }
    );
  }

  const animationOptions = [
    {
      id: "spinning-wheel",
      title: "Spinning Wheel",
      desc: "A classic prize wheel spins to select the winner.",
      icon: <MonitorPlay className="w-6 h-6" />
    },
    {
      id: "slot-machine",
      title: "Slot Machine",
      desc: "Names scroll vertically before landing on the winner.",
      icon: <LayoutList className="w-6 h-6" />
    },
    {
      id: "card-shuffle",
      title: "Card Shuffle",
      desc: "Cards fan out and flip to reveal the winner.",
      icon: <Presentation className="w-6 h-6" />
    },
    {
      id: "instant-reveal",
      title: "Instant Reveal",
      desc: "Dramatic countdown followed by confetti burst.",
      icon: <Zap className="w-6 h-6" />
    }
  ] as const;

  const PRESET_COLORS = [
    "#B8923F", // Gold
    "#1B1F2A", // Navy
    "#1F6F63", // Teal
    "#A83E32", // Brick Red
    "#8B5CF6", // Purple
    "#E11D48", // Rose
    "#0EA5E9", // Sky Blue
    "#10B981", // Light Blue
  ];

  return (
    <div className="max-w-2xl mx-auto py-8 animate-in fade-in duration-500 pb-20">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-display mb-2">Host a New Draw</h1>
        <p className="text-muted-foreground">Setup the details for your lucky draw. You can change these later before opening it.</p>
      </div>

      <div className={`p-6 sm:p-8 bg-white border border-border ${cnTicketCutout()}`}>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            
            <div className="space-y-6 pb-6 border-b-2 border-dashed border-border/50">
              <h2 className="text-lg font-bold font-display uppercase tracking-wider text-muted-foreground">Draw Details</h2>
              
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Event / Draw Title</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Summer Staff Party Raffle" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="prizeName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Prize Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Keychron K8 Pro" className="font-medium text-primary" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description (Optional)</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Add some details about the prize or the rules..." 
                        className="resize-none" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-2">
                <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Event Logo (Optional)</label>
                <div className="flex items-center gap-4">
                  {form.watch("logoUrl") && (
                    <img src={form.watch("logoUrl")} alt="Logo preview" className="h-12 w-12 object-contain border rounded" />
                  )}
                  <Input type="file" accept="image/*" onChange={handleLogoUpload} disabled={uploadLogo.isPending} />
                </div>
                {uploadLogo.isPending && <p className="text-sm text-muted-foreground">Uploading...</p>}
              </div>

              <FormField
                control={form.control}
                name="accentColor"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Accent Color</FormLabel>
                    <FormDescription>Choose a theme color for this draw's public pages.</FormDescription>
                    <div className="flex flex-col gap-3">
                      <div className="flex flex-wrap gap-2">
                        {PRESET_COLORS.map(color => (
                          <div 
                            key={color}
                            onClick={() => field.onChange(color)}
                            className={`w-8 h-8 rounded-full cursor-pointer border-2 transition-transform hover:scale-110 ${field.value === color ? 'border-foreground shadow-md' : 'border-transparent'}`}
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                      <FormControl>
                        <div className="flex items-center gap-2 max-w-[200px]">
                          <div 
                            className="w-8 h-8 rounded border border-border shrink-0" 
                            style={{ backgroundColor: field.value }}
                          />
                          <Input type="text" {...field} placeholder="#HEX" className="uppercase font-mono" />
                        </div>
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-6 pb-6 border-b-2 border-dashed border-border/50">
              <h2 className="text-lg font-bold font-display uppercase tracking-wider text-muted-foreground">Reveal Experience</h2>
              
              <FormField
                control={form.control}
                name="animationStyle"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel>Animation Style</FormLabel>
                    <FormDescription>How the winner will be revealed to the audience.</FormDescription>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                      {animationOptions.map((opt) => (
                        <div 
                          key={opt.id}
                          onClick={() => field.onChange(opt.id)}
                          className={`
                            relative cursor-pointer rounded-lg border-2 p-4 flex flex-col gap-3 items-start transition-all
                            ${field.value === opt.id 
                              ? "border-primary bg-primary/5 shadow-sm" 
                              : "border-border hover:border-border/80 hover:bg-muted/50"}
                          `}
                        >
                          <div className={`p-2 rounded-md ${field.value === opt.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                            {opt.icon}
                          </div>
                          <div>
                            <div className="font-semibold">{opt.title}</div>
                            <div className="text-sm text-muted-foreground leading-snug">{opt.desc}</div>
                          </div>
                          {field.value === opt.id && (
                            <div className="absolute top-4 right-4 w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                              <div className="w-1.5 h-1.5 rounded-full bg-white" />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-6 pb-6">
              <h2 className="text-lg font-bold font-display uppercase tracking-wider text-muted-foreground">Timing (Optional)</h2>
              
              <FormField
                control={form.control}
                name="deadlineAt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Draw Deadline</FormLabel>
                    <FormDescription>When set, a countdown timer will appear. When it hits zero, the draw will auto-run if you are on the management page.</FormDescription>
                    <FormControl>
                      <Input type="datetime-local" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="pt-4 flex justify-end gap-4">
              <Button type="button" variant="outline" onClick={() => setLocation("/dashboard")} disabled={createDraw.isPending}>
                Cancel
              </Button>
              <Button type="submit" className={cnTicketEdge()} disabled={createDraw.isPending}>
                {createDraw.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create Draw
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}