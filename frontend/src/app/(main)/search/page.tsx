"use client";

import { useState, useEffect, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu";
import {
  Filter,
  X,
  Search as SearchIcon,
  GitGraph,
} from "lucide-react";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import {
  apiGlobalSearch,
  SearchResultType,
} from "../../../api";
import { useToast } from "@/hooks/use-toast";

type NormalizedItem = {
  id: string;
  type: SearchResultType;
  name: string;
  domain?: string;
  environment?: string;
  systemName?: string;
  applicationName?: string;
  technology?: string;
  owner?: string;
};

const allTypes = ["Dataset", "Job", "System", "Application"] as const;
const allTechnologies = [
  "SQL",
  "PySpark",
  "Scala",
  "SAS",
  "COBOL",
  "Java",
  "MongoDB",
  "Salesforce",
  "Mainframe",
  "Oracle",
];
const allEnvironments = ["Dev", "Test", "Prod"];

function FilterDropdown({
  title,
  items,
  selected,
  onSelectedChange,
  onSelectAll,
}: {
  title: string;
  items: string[];
  selected: string[];
  onSelectedChange: (item: string, checked: boolean) => void;
  onSelectAll: (checked: boolean) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="gap-2">
          {title}
          <Filter className="h-4 w-4" />
          {selected.length > 0 && (
            <Badge variant="secondary" className="px-1.5">
              {selected.length}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{title}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem
          checked={selected.length === items.length}
          onCheckedChange={(checked) => onSelectAll(!!checked)}
        >
          Select All
        </DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        {items.map((item) => (
          <DropdownMenuCheckboxItem
            key={item}
            checked={selected.includes(item)}
            onCheckedChange={(checked) => onSelectedChange(item, !!checked)}
          >
            {item}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function SearchPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toast } = useToast();

  const [query, setQuery] = useState("");
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedTechnologies, setSelectedTechnologies] = useState<string[]>(
    []
  );
  const [selectedEnvironments, setSelectedEnvironments] = useState<string[]>(
    []
  );
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<{
    datasets: NormalizedItem[];
    jobs: NormalizedItem[];
    systems: NormalizedItem[];
    applications: NormalizedItem[];
  }>({
    datasets: [],
    jobs: [],
    systems: [],
    applications: [],
  });

  // sync from URL
  useEffect(() => {
    setQuery(searchParams.get("q") || "");
    setSelectedTypes(
      (searchParams.get("type") || "")
        .split(",")
        .filter(Boolean)
        .map((t) => t.trim())
    );
    setSelectedTechnologies(
      searchParams.getAll("technology") || []
    );
    setSelectedEnvironments(searchParams.getAll("environment") || []);
  }, [searchParams]);

  // fetch from API when URL params change
  useEffect(() => {
    const controller = new AbortController();

    async function run() {
      try {
        setLoading(true);

        const urlQuery = searchParams.get("q") || "";
        const urlTypes = (searchParams.get("type") || "")
          .split(",")
          .filter(Boolean);
        const tech = searchParams.get("tech") || undefined;
        const env = searchParams.get("env") || undefined;

        const resp = await apiGlobalSearch({
          query: urlQuery,
          types: urlTypes,
          technology: tech ? [tech] : undefined,
          environment: env ? [env] : undefined,
        });

        // resp.results.datasets/jobs/systems/applications
        const normDatasets: NormalizedItem[] = (resp.results.datasets || []).map(
          (d: any) => ({
            id: d.id,
            type: "datasets",
            name: d.name,
            domain: d.domain,
            environment: d.environment,
            systemName: d.systemName,
            applicationName: d.applicationName,
          })
        );

        const normJobs: NormalizedItem[] = (resp.results.jobs || []).map(
          (j: any) => ({
            id: j.id,
            type: "jobs",
            name: j.name,
            technology: j.technology,
            applicationName: j.applicationName,
          })
        );

        const normSystems: NormalizedItem[] = (resp.results.systems || []).map(
          (s: any) => ({
            id: s.id,
            type: "systems",
            name: s.name,
            environment: s.environment,
          })
        );

        const normApps: NormalizedItem[] = (resp.results.applications ||
          []).map((a: any) => ({
          id: a.id,
          type: "applications",
          name: a.name,
          domain: a.domain,
          owner: a.owner,
        }));

        setResults({
          datasets: normDatasets,
          jobs: normJobs,
          systems: normSystems,
          applications: normApps,
        });
      } catch (e: any) {
        console.error(e);
        toast({
          title: "Search failed",
          description: e.message || "Unable to contact backend",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    }

    run();

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const updateUrl = (
    newQuery: string,
    newTypes: string[],
    newTechs: string[],
    newEnvs: string[]
  ) => {
    const params = new URLSearchParams();
    if (newQuery) params.set("q", newQuery);
    if (newTypes.length) params.set("type", newTypes.join(","));
    if (newTechs.length) params.set("tech", newTechs[0]);
    if (newEnvs.length) params.set("env", newEnvs[0]);
    router.push(`/search?${params.toString()}`);
  };

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    updateUrl(query, selectedTypes, selectedTechnologies, selectedEnvironments);
  };

  const handleFilterChange =
    (setter: React.Dispatch<React.SetStateAction<string[]>>) =>
    (item: string, checked: boolean) => {
      setter((prev) =>
        checked ? [...prev, item] : prev.filter((i) => i !== item)
      );
    };

  const handleSelectAll =
    (setter: React.Dispatch<React.SetStateAction<string[]>>, allItems: string[]) =>
    (checked: boolean) => {
      setter(checked ? allItems : []);
    };

  const handleApplyFilters = () => {
    updateUrl(query, selectedTypes, selectedTechnologies, selectedEnvironments);
  };

  const clearFiltersAndSearch = () => {
    setQuery("");
    setSelectedTypes([]);
    setSelectedTechnologies([]);
    setSelectedEnvironments([]);
    router.push("/search");
  };

  const hasActiveFilters =
    query ||
    selectedTypes.length > 0 ||
    selectedTechnologies.length > 0 ||
    selectedEnvironments.length > 0;

  const allItems = useMemo(
    () => [
      ...results.datasets,
      ...results.jobs,
      ...results.systems,
      ...results.applications,
    ],
    [results]
  );

  const filterByType = (type: SearchResultType) =>
    allItems.filter((i) => i.type === type);

  const createHref = (item: NormalizedItem) => {
    // pass node id + label to lineage explorer
    return `/lineage-explorer?nodeId=${encodeURIComponent(
      item.id
    )}&label=${encodeURIComponent(item.name)}`;
  };

  const ResultTable = ({ items }: { items: NormalizedItem[] }) => (
    <Card>
      <CardContent className="p-0">
        {items.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Domain / Env</TableHead>
                <TableHead>System / Tech</TableHead>
                <TableHead>Owner / App</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">
                    {item.name}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        item.type === "datasets" ? "secondary" : "outline"
                      }
                    >
                      {item.type}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {item.domain || "-"} / {item.environment || "-"}
                  </TableCell>
                  <TableCell>
                    {item.type === "jobs"
                      ? item.technology || "-"
                      : item.systemName || "-"}
                  </TableCell>
                  <TableCell>{item.owner || item.applicationName || "-"}</TableCell>
                  <TableCell>
                    <Link href={createHref(item)}>
                      <Button variant="ghost" size="sm" className="gap-2">
                        <GitGraph className="h-4 w-4" />
                        View Lineage
                      </Button>
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="p-6 text-center text-muted-foreground">
            {loading ? "Loading…" : "No results found."}
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-headline font-bold tracking-tight">
          Global Search
        </h1>
        <p className="text-muted-foreground">
          Search across the entire enterprise data landscape.
        </p>
      </div>

      <form onSubmit={handleSearchSubmit} className="relative w-full">
        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          type="search"
          name="search"
          placeholder="Search datasets, jobs, columns..."
          className="w-full rounded-lg bg-background pl-10 text-base h-12"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </form>

      <div className="flex items-center gap-2 flex-wrap">
        <FilterDropdown
          title="Type"
          items={allTypes as unknown as string[]}
          selected={selectedTypes}
          onSelectedChange={handleFilterChange(setSelectedTypes)}
          onSelectAll={handleSelectAll(
            setSelectedTypes,
            allTypes as unknown as string[]
          )}
        />
        <FilterDropdown
          title="Technology"
          items={allTechnologies}
          selected={selectedTechnologies}
          onSelectedChange={handleFilterChange(setSelectedTechnologies)}
          onSelectAll={handleSelectAll(
            setSelectedTechnologies,
            allTechnologies
          )}
        />
        <FilterDropdown
          title="Environment"
          items={allEnvironments}
          selected={selectedEnvironments}
          onSelectedChange={handleFilterChange(setSelectedEnvironments)}
          onSelectAll={handleSelectAll(
            setSelectedEnvironments,
            allEnvironments
          )}
        />
        <Button onClick={handleApplyFilters} disabled={loading}>
          {loading ? "Applying…" : "Apply Filters"}
        </Button>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            onClick={clearFiltersAndSearch}
            className="gap-2 text-muted-foreground"
          >
            <X className="h-4 w-4" />
            Clear
          </Button>
        )}
      </div>

      <Tabs
        defaultValue="all"
        className="w-full"
        value={searchParams.get("tab") || "all"}
        onValueChange={(tab) => {
          const params = new URLSearchParams(searchParams.toString());
          params.set("tab", tab);
          router.push(`/search?${params.toString()}`);
        }}
      >
        <TabsList>
          <TabsTrigger value="all">All ({allItems.length})</TabsTrigger>
          <TabsTrigger value="datasets">
            Datasets ({results.datasets.length})
          </TabsTrigger>
          <TabsTrigger value="jobs">
            Jobs ({results.jobs.length})
          </TabsTrigger>
          <TabsTrigger value="systems">
            Systems ({results.systems.length})
          </TabsTrigger>
          <TabsTrigger value="applications">
            Applications ({results.applications.length})
          </TabsTrigger>
        </TabsList>
        <TabsContent value="all">
          <ResultTable items={allItems} />
        </TabsContent>
        <TabsContent value="datasets">
          <ResultTable items={results.datasets} />
        </TabsContent>
        <TabsContent value="jobs">
          <ResultTable items={results.jobs} />
        </TabsContent>
        <TabsContent value="systems">
          <ResultTable items={results.systems} />
        </TabsContent>
        <TabsContent value="applications">
          <ResultTable items={results.applications} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
