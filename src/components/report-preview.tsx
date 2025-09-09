'use client';

import { useState } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { Wand2, CheckCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { refineReport } from '@/ai/flows/smart-report-refinement';
import type { ReportData } from '@/lib/types';
import FinalReportDialog from './final-report-dialog';

interface ReportPreviewProps {
  reportData: ReportData;
  form: UseFormReturn<ReportData>;
}

export default function ReportPreview({ reportData, form }: ReportPreviewProps) {
  const [isRefining, setIsRefining] = useState(false);
  const [isFinalDialogOpen, setIsFinalDialogOpen] = useState(false);
  const { toast } = useToast();

  const handleRefineClick = async () => {
    const { description, issueType, location } = form.getValues();
    if (!description || description.trim().length < 20) {
      toast({
        title: "Cannot Refine",
        description: "Please provide a more detailed description before using the AI refinement tool.",
        variant: "destructive",
      });
      return;
    }

    setIsRefining(true);
    try {
      const reportDraft = `Issue Type: ${issueType}\nLocation: ${location}\nDescription: ${description}`;
      const result = await refineReport({ reportDraft });
      
      // The AI returns the whole refined report, but we only want to update the description part.
      // A simple heuristic is to find the "Description:" part and take what's after.
      const refinedDescription = result.refinedReport.split('Description:')[1]?.trim() ?? result.refinedReport;

      form.setValue('description', refinedDescription, { shouldValidate: true });
      toast({
        title: "Report Refined",
        description: "The AI has suggested improvements to your report's description.",
      });
    } catch (error) {
      console.error("AI refinement failed:", error);
      toast({
        title: "Refinement Error",
        description: "Could not refine the report at this time. Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsRefining(false);
    }
  };

  const handleCreateDraft = async () => {
    const isValid = await form.trigger();
    if (isValid) {
      setIsFinalDialogOpen(true);
    } else {
       toast({
        title: "Incomplete Form",
        description: "Please fill out all required fields before creating the final draft.",
        variant: "destructive",
      });
    }
  };

  const isFormEmpty = !reportData.issueType && !reportData.location && !reportData.description;

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Live Preview</CardTitle>
          <CardDescription>This is how your report is structured.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm min-h-[200px]">
          {isFormEmpty ? (
            <div className="text-center text-muted-foreground flex items-center justify-center h-full min-h-[200px]">
              <p>Your report preview will appear here as you type.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-foreground">Issue Type</h4>
                <p className="text-muted-foreground">{reportData.issueType || "Not specified"}</p>
              </div>
              <Separator />
              <div>
                <h4 className="font-semibold text-foreground">Location</h4>
                <p className="text-muted-foreground whitespace-pre-wrap">{reportData.location || "Not specified"}</p>
              </div>
              <Separator />
              <div>
                <h4 className="font-semibold text-foreground">Description</h4>
                <p className="text-muted-foreground whitespace-pre-wrap">{reportData.description || "Not specified"}</p>
              </div>
              {(reportData.name || reportData.contact) && <Separator />}
              {reportData.name && (
                <div>
                  <h4 className="font-semibold text-foreground">Reported By</h4>
                  <p className="text-muted-foreground">{reportData.name}</p>
                </div>
              )}
              {reportData.contact && (
                <div>
                  <h4 className="font-semibold text-foreground">Contact Info</h4>
                  <p className="text-muted-foreground">{reportData.contact}</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row gap-2">
            <Button onClick={handleRefineClick} disabled={isRefining || isFormEmpty} className="w-full sm:w-auto flex-grow" variant="secondary">
              {isRefining ? <Loader2 className="animate-spin" /> : <Wand2 />}
              Refine with AI
            </Button>
            <Button onClick={handleCreateDraft} disabled={isFormEmpty} className="w-full sm:w-auto flex-grow bg-accent text-accent-foreground hover:bg-accent/90">
              <CheckCircle />
              Create Final Draft
            </Button>
        </CardFooter>
      </Card>
      <FinalReportDialog
        isOpen={isFinalDialogOpen}
        setIsOpen={setIsFinalDialogOpen}
        reportData={form.getValues()}
      />
    </>
  );
}
