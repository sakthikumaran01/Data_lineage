export type User = {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Developer' | 'Business User';
  status: 'Active' | 'Inactive';
};

export type Role = {
  id: string;
  name: 'Admin' | 'Developer' | 'Business User';
  permissions: string[];
};

export type LineageNode = {
  id: string;
  x: number;
  y: number;
  z: number;
  name: string;
  type: 'Dataset' | 'Job' | 'Business Process';
  tech: 'PySpark' | 'Oracle' | 'SAS' | 'Java' | 'MongoDB' | 'COBOL' | 'Snowflake' | 'Salesforce' | 'Mainframe' | 'SQL' | 'Business Process';
  domain?: 'Sales' | 'Purchase' | 'Revenue';
  environment?: 'Dev' | 'Test' | 'Prod';
};

export type LineageEdge = {
  from: string; // id of from node
  to: string; // id of to node
  label?: string; // transformation/job name or relation
};
