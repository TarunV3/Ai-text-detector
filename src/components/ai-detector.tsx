"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';

import {
  BrainCircuit,
  ClipboardPaste,
  Loader2,
  Percent,
  Sparkles,
  User,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { runAiDetection } from '@/app/actions';
import { type DetectAIGenerationOutput } from '@/ai/flows/detect-ai-generation';

const formSchema = z.object({
  text: z.string().min(50, {
    message: "Please enter at least 50 characters for an accurate analysis.",
  }).max(5000, {
    message: "Text cannot exceed 5000 characters.",
  }),
});

export function AIDetector() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<DetectAIGenerationOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      text: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setResult(null);
    try {
      const detectionResult = await runAiDetection(values.text);
      setResult(detectionResult);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <Card className="shadow-lg border-2 border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <ClipboardPaste className="w-7 h-7 text-primary" />
            Analyze Your Text
          </CardTitle>
          <CardDescription>
            Paste the text or code you want to analyze below.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="text"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="sr-only">
                      Paste the text or code you want to analyze
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter text or code here..."
                        className="min-h-[200px] resize-y bg-card text-base"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading} className="w-full text-lg py-6">
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  "Detect AI Generation"
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="shadow-lg border-2 border-accent/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Sparkles className="w-7 h-7 text-accent" />
                  Analysis Result
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between p-4 rounded-lg bg-secondary/50">
                  <h3 className="text-lg font-medium">Result</h3>
                  <Badge
                    variant={
                      result.result === 'AI-generated'
                        ? 'destructive'
                        : 'default'
                    }
                    className="text-md px-4 py-2"
                  >
                    {result.result === 'AI-generated' ? (
                      <BrainCircuit className="mr-2 h-5 w-5" />
                    ) : (
                      <User className="mr-2 h-5 w-5" />
                    )}
                    {result.result}
                  </Badge>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-baseline">
                    <h3 className="text-lg font-medium">Confidence Score</h3>
                    <p className="text-3xl font-bold text-primary flex items-center">
                      {result.confidenceScore}
                      <Percent className="w-6 h-6 ml-1" />
                    </p>
                  </div>
                  <Progress value={result.confidenceScore} className="h-4" />
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-medium">Reasoning</h3>
                  <div className="text-muted-foreground p-4 rounded-lg border bg-secondary/50">
                    <p>{result.reasoning}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
