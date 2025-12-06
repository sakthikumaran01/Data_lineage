import type { LineageNode, LineageEdge } from './types';

export const allNodes: LineageNode[] = [
  // Tier 0 (Raw Sources)
  { id: 'raw_oracle_customers', name: 'raw.customers', type: 'Dataset', tech: 'Oracle', domain: 'Sales', environment: 'Prod', x: 50, y: 100, z: 200 },
  { id: 'raw_sforce_leads', name: 'raw.leads', type: 'Dataset', tech: 'Salesforce', domain: 'Sales', environment: 'Prod', x: 50, y: 250, z: 200 },
  { id: 'raw_mainframe_products', name: 'raw.products', type: 'Dataset', tech: 'Mainframe', domain: 'Purchase', environment: 'Prod', x: 50, y: 400, z: 200 },

  // Tier 1 (Staging / Prep)
  { id: 'job_ingest_customers', name: 'ingest_customers', type: 'Job', tech: 'PySpark', domain: 'Sales', environment: 'Prod', x: 200, y: 100, z: 220 },
  { id: 'job_ingest_leads', name: 'ingest_leads', type: 'Job', tech: 'Java', domain: 'Sales', environment: 'Prod', x: 200, y: 250, z: 220 },
  { id: 'job_ingest_products', name: 'ingest_products', type: 'Job', tech: 'COBOL', domain: 'Purchase', environment: 'Prod', x: 200, y: 400, z: 220 },
  { id: 'staging_customers_clean', name: 'staging.customers_clean', type: 'Dataset', tech: 'Snowflake', domain: 'Sales', environment: 'Prod', x: 350, y: 175, z: 200 },
  { id: 'staging_products_clean', name: 'staging.products_clean', type: 'Dataset', tech: 'Snowflake', domain: 'Purchase', environment: 'Prod', x: 350, y: 400, z: 200 },

  // Tier 2 (Core Logic)
  { id: 'job_enrich_customers', name: 'enrich_customer_data', type: 'Job', tech: 'SQL', domain: 'Sales', environment: 'Prod', x: 500, y: 287, z: 240 },
  { id: 'mart_customers', name: 'mart.customers', type: 'Dataset', tech: 'Snowflake', domain: 'Sales', environment: 'Prod', x: 650, y: 287, z: 260 },
  { id: 'job_calculate_revenue', name: 'calculate_revenue', type: 'Job', tech: 'SAS', domain: 'Revenue', environment: 'Prod', x: 800, y: 287, z: 220 },

  // Tier 3 (BI / Reporting)
  { id: 'bi_revenue_dashboard', name: 'bi.revenue_dashboard', type: 'Dataset', tech: 'MongoDB', domain: 'Revenue', environment: 'Prod', x: 950, y: 287, z: 180 },
];

export const allEdges: LineageEdge[] = [
  { from: 'raw_oracle_customers', to: 'job_ingest_customers' },
  { from: 'raw_sforce_leads', to: 'job_ingest_leads' },
  { from: 'raw_mainframe_products', to: 'job_ingest_products' },
  { from: 'job_ingest_customers', to: 'staging_customers_clean' },
  { from: 'job_ingest_leads', to: 'staging_customers_clean' },
  { from: 'job_ingest_products', to: 'staging_products_clean' },
  { from: 'staging_customers_clean', to: 'job_enrich_customers' },
  { from: 'staging_products_clean', to: 'job_enrich_customers' },
  { from: 'job_enrich_customers', to: 'mart_customers' },
  { from: 'mart_customers', to: 'job_calculate_revenue' },
  { from: 'job_calculate_revenue', to: 'bi_revenue_dashboard' },
];


export const businessNodes: LineageNode[] = [
    { id: 'biz_source_systems', name: 'Source Systems', type: 'Business Process', tech: 'Business Process', x: 100, y: 250, z: 200 },
    { id: 'biz_data_ingestion', name: 'Data Ingestion', type: 'Business Process', tech: 'Business Process', x: 350, y: 250, z: 220 },
    { id: 'biz_analytics_mart', name: 'Analytics Data Mart', type: 'Business Process', tech: 'Business Process', x: 650, y: 250, z: 240 },
    { id: 'biz_final_reports', name: 'Final Reports', type: 'Business Process', tech: 'Business Process', x: 950, y: 250, z: 180 },
];

export const businessEdges: LineageEdge[] = [
    { from: 'biz_source_systems', to: 'biz_data_ingestion' },
    { from: 'biz_data_ingestion', to: 'biz_analytics_mart' },
    { from: 'biz_analytics_mart', to: 'biz_final_reports' },
];
