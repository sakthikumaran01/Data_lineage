
'use client';
import { useState, useEffect, useCallback } from 'react';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const domainItems = ['Sales', 'Purchase', 'Revenue'];
const environmentItems = ['Dev', 'Test', 'Prod'];
const technologyItems = ['PySpark', 'Oracle', 'SAS', 'Java', 'MongoDB', 'COBOL', 'SQL', 'Snowflake', 'Salesforce', 'Mainframe', 'Business Process'];

export type Filters = {
  domains: string[];
  environments: string[];
  technologies: string[];
};

type FilterPanelProps = {
  onFilterChange: (filters: Filters) => void;
};

export function FilterPanel({ onFilterChange }: FilterPanelProps) {
  const [domains, setDomains] = useState<string[]>([]);
  const [environments, setEnvironments] = useState<string[]>([]);
  const [technologies, setTechnologies] = useState<string[]>([]);

  useEffect(() => {
    onFilterChange({ domains, environments, technologies });
  }, [domains, environments, technologies, onFilterChange]);

  const handleCheckboxChange = useCallback((
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    item: string,
    checked: boolean
  ) => {
    setter((prev) =>
      checked ? [...prev, item] : prev.filter((i) => i !== item)
    );
  }, []);

  const FilterGroup = ({ title, items, selectedItems, setter }: { title: string, items: string[], selectedItems: string[], setter: React.Dispatch<React.SetStateAction<string[]>> }) => (
    <AccordionItem value={title.toLowerCase()}>
      <AccordionTrigger className="text-sm font-semibold">{title}</AccordionTrigger>
      <AccordionContent>
        <div className="space-y-2">
          {items.map(item => (
            <div key={item} className="flex items-center space-x-2">
              <Checkbox 
                id={`${title}-${item}`}
                checked={selectedItems.includes(item)}
                onCheckedChange={(checked) => handleCheckboxChange(setter, item, !!checked)}
              />
              <Label htmlFor={`${title}-${item}`} className="font-normal text-sm">{item}</Label>
            </div>
          ))}
        </div>
      </AccordionContent>
    </AccordionItem>
  );

  return (
    <aside className="w-full h-full bg-background p-4 flex flex-col gap-4">
      <h2 className="text-lg font-headline font-bold">Filters</h2>
      <Accordion type="multiple" defaultValue={['domain', 'environment', 'technology']} className="w-full">
        <FilterGroup title="Domain" items={domainItems} selectedItems={domains} setter={setDomains} />
        <FilterGroup title="Environment" items={environmentItems} selectedItems={environments} setter={setEnvironments} />
        <FilterGroup title="Technology" items={technologyItems} selectedItems={technologies} setter={setTechnologies} />
      </Accordion>
    </aside>
  );
}
