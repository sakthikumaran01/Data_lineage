
'use client';

import { useState } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { AlertCircle, BookOpen, CheckCircle, HelpCircle, Send } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';

const faqs = [
  {
    question: 'How do I search for a dataset?',
    answer: 'Use the global search bar at the top of the page. You can search by name, or use the filters on the Search page to narrow down by type, technology, and more.',
  },
  {
    question: 'How do I view lineage for a report?',
    answer: 'First, find the report using the search functionality. From the report\'s detail page, you can navigate to the full Lineage Explorer to see its upstream and downstream dependencies.',
  },
  {
    question: 'Who can access the Admin Console?',
    answer: 'Only users with the "Admin" role can access the Admin Console. If you believe you need access, please contact your system administrator.',
  },
];

const supportTicketSchema = z.object({
  subject: z.string().min(5, { message: "Subject must be at least 5 characters long." }),
  category: z.enum(['UI Issue', 'Data Issue', 'Access Issue', 'Other']),
  priority: z.enum(['Low', 'Medium', 'High']),
  description: z.string().min(20, { message: "Description must be at least 20 characters long." }),
});

type SupportTicketForm = z.infer<typeof supportTicketSchema>;

export default function SupportPage() {
  const { toast } = useToast();
  const form = useForm<SupportTicketForm>({
    resolver: zodResolver(supportTicketSchema),
    defaultValues: {
      subject: '',
      category: 'UI Issue',
      priority: 'Medium',
      description: '',
    }
  });

  const onSubmit: SubmitHandler<SupportTicketForm> = (data) => {
    console.log('Support Ticket Submitted:', data);
    toast({
      title: 'Support Request Submitted (Mock)',
      description: 'Your ticket has been received and will be reviewed shortly.',
    });
    form.reset();
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-headline font-bold tracking-tight">Support & Help Center</h1>
        <p className="text-muted-foreground">Find answers, get help, and check system status.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-headline"><HelpCircle className="h-5 w-5 text-primary" />Frequently Asked Questions</CardTitle>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                {faqs.map((faq, index) => (
                  <AccordionItem key={index} value={`item-${index}`}>
                    <AccordionTrigger>{faq.question}</AccordionTrigger>
                    <AccordionContent>{faq.answer}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2 font-headline"><Send className="h-5 w-5 text-primary"/>Contact Support</CardTitle>
                <CardDescription>Can&apos;t find an answer? Submit a support ticket.</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <FormField
                            control={form.control}
                            name="subject"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Subject</FormLabel>
                                    <FormControl>
                                        <Input placeholder="e.g., Lineage graph not loading" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="category"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Category</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl>
                                                <SelectTrigger><SelectValue placeholder="Select a category" /></SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value="UI Issue">UI Issue</SelectItem>
                                                <SelectItem value="Data Issue">Data Issue</SelectItem>
                                                <SelectItem value="Access Issue">Access Issue</SelectItem>
                                                <SelectItem value="Other">Other</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                             <FormField
                                control={form.control}
                                name="priority"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Priority</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl>
                                                <SelectTrigger><SelectValue placeholder="Select a priority" /></SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value="Low">Low</SelectItem>
                                                <SelectItem value="Medium">Medium</SelectItem>
                                                <SelectItem value="High">High</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Description</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="Please describe the issue in detail..." rows={5} {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <div className="flex justify-end">
                            <Button type="submit">Submit Ticket</Button>
                        </div>
                    </form>
                </Form>
            </CardContent>
          </Card>

        </div>

        {/* Right column */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2"><BookOpen className="h-5 w-5 text-primary"/>Documentation</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Button variant="outline" asChild><a href="#">User Guide</a></Button>
              <Button variant="outline" asChild><a href="#">API Documentation</a></Button>
              <Button variant="outline" asChild><a href="#">Release Notes</a></Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2">System Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span>Lineage API</span>
                <Badge variant="default" className="bg-green-600 flex gap-1 items-center"><CheckCircle className="h-3 w-3"/> Online</Badge>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span>MongoDB Connection</span>
                <Badge variant="default" className="bg-green-600 flex gap-1 items-center"><CheckCircle className="h-3 w-3"/> Connected</Badge>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span>Graph DB</span>
                <Badge variant="destructive" className="flex gap-1 items-center"><AlertCircle className="h-3 w-3"/> Degraded</Badge>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span>Report Exporter</span>
                 <Badge variant="default" className="bg-green-600 flex gap-1 items-center"><CheckCircle className="h-3 w-3"/> Online</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
