import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useGetDrawByCode, getGetDrawByCodeQueryKey } from "@workspace/api-client-react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Ticket, ArrowRight, Loader2 } from "lucide-react";
import { cnTicketCutout, cnTicketEdge } from "@/lib/utils";

const formSchema = z.object({
  code: z.string().length(6, "Code must be exactly 6 characters").toUpperCase(),
});

type FormValues = z.infer<typeof formSchema>;

export default function Join() {
  const [, setLocation] = useLocation();
  const [error, setError] = useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      code: "",
    },
  });

  const onSubmit = (data: FormValues) => {
    // Navigate straight to the join code route which handles fetching and displaying
    setLocation(`/join/${data.code}`);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] py-12 px-4">
      <div className={`w-full max-w-md p-8 md:p-10 bg-white border border-border shadow-md ${cnTicketCutout()}`}>
        <div className="text-center space-y-4 mb-8">
          <div className="mx-auto w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center">
            <Ticket className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold font-display">Join a Draw</h1>
          <p className="text-muted-foreground">Enter the 6-character code provided by the host to enter the draw.</p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input 
                      placeholder="e.g. WIN8X2" 
                      className="text-center text-4xl h-20 font-mono tracking-[0.25em] uppercase font-bold" 
                      {...field} 
                      onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                      maxLength={6}
                    />
                  </FormControl>
                  <FormMessage className="text-center" />
                </FormItem>
              )}
            />

            {error && <p className="text-destructive text-sm text-center font-medium">{error}</p>}

            <Button type="submit" size="lg" className={`w-full h-14 text-lg ${cnTicketEdge()}`}>
              Continue <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
}