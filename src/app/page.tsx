'use client';

import { useState, useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { DraftingCompass } from 'lucide-react';

import { reportSchema } from '@/lib/schemas';
import type { ReportData } from '@/lib/types';
import ReportForm from '@/components/report-form';
import ReportPreview from '@/components/report-preview';
import { useIsMobile } from '@/hooks/use-mobile';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';

const defaultValues: ReportData = {
  issueType: '',
  location: '',
  description: '',
  name: '',
  contact: '',
};

function LoadingState() {
 return (
    <div className="flex items-center justify-center min-h-screen flex-col gap-4">
      <DraftingCompass className="h-12 w-12 animate-spin text-primary" />
      <p className="text-muted-foreground">Loading Clarity Report...</p>
    </div>
  );
}


export default function Home() {
  const [isMounted, setIsMounted] = useState(false);
  const isMobile = useIsMobile();

  const form = useForm<ReportData>({
    resolver: zodResolver(reportSchema),
    defaultValues,
  });

  const watchedData = useWatch({ control: form.control });

  useEffect(() => {
    setIsMounted(true);
    try {
      const savedData = sessionStorage.getItem('clarity-report-draft');
      if (savedData) {
        const parsedData = JSON.parse(savedData);
        const result = reportSchema.safeParse(parsedData);
        if (result.success) {
          form.reset(result.data);
        } else {
          sessionStorage.removeItem('clarity-report-draft');
        }
      }
    } catch (error) {
      console.error("Failed to parse report draft from sessionStorage", error);
      sessionStorage.removeItem('clarity-report-draft');
    }
  }, [form]);

  useEffect(() => {
    if (isMounted) {
      const subscription = form.watch((value) => {
        try {
          sessionStorage.setItem('clarity-report-draft', JSON.stringify(value));
        } catch (error) {
          console.error("Failed to save report draft to sessionStorage", error);
        }
      });
      return () => subscription.unsubscribe();
    }
  }, [form, isMounted]);

  if (!isMounted) {
    return <LoadingState />;
  }

  return (
    <div className="flex flex-col min-h-screen">
      <header className="py-4 px-4 md:px-8 border-b sticky top-0 bg-background/80 backdrop-blur-sm z-10">
        <div className="container mx-auto flex items-center gap-3">
          <DraftingCompass className="h-8 w-8 text-primary" />
          <h1 className="text-2xl font-headline font-bold text-foreground">
            Clarity Report
          </h1>
        </div>
        <p className="text-muted-foreground container mx-auto mt-1 text-sm md:text-base">A simple, clear, and private way to draft a non-emergency issue report.</p>
      </header>
      <main className="container mx-auto p-4 md:p-8 flex-grow">
        {isMobile ? (
          <Tabs defaultValue="form" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="form">Form</TabsTrigger>
              <TabsTrigger value="preview">Preview</TabsTrigger>
            </TabsList>
            <TabsContent value="form" className="mt-4">
              <ReportForm form={form} />
            </TabsContent>
            <TabsContent value="preview" className="mt-4">
              <ReportPreview reportData={watchedData} form={form} />
            </TabsContent>
          </Tabs>
        ) : (
          <div className="grid md:grid-cols-2 gap-8 items-start">
            <div className="h-full">
              <ReportForm form={form} />
            </div>
            <div className="sticky top-28">
              <ReportPreview reportData={watchedData} form={form} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
