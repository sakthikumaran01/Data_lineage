const ExcelJS = require("exceljs");
const {
  Document,
  Packer,
  Paragraph,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  TextRun
} = require("docx");

const lineageService = require("../lineage/lineage.service");

// Shared: get the full lineage graph
async function buildLineageGraph({ nodeId, viewMode }) {
  // reuse your existing lineage service (full expansion)
  return lineageService.getLineageGraph({ nodeId, viewMode });
}

// ---------- Excel export ----------

async function buildLineageExcel({ nodeId, viewMode }) {
  const graph = await buildLineageGraph({ nodeId, viewMode });

  const workbook = new ExcelJS.Workbook();
  const nodesSheet = workbook.addWorksheet("Nodes");
  const edgesSheet = workbook.addWorksheet("Edges");

  // Nodes sheet
  nodesSheet.columns = [
    { header: "Node ID", key: "id", width: 28 },
    { header: "Ref Type", key: "refType", width: 12 },
    { header: "Label / Name", key: "label", width: 32 },
    { header: "Domain", key: "domain", width: 16 },
    { header: "Environment", key: "env", width: 12 },
    { header: "Technology", key: "tech", width: 16 }
  ];

  graph.nodes.forEach((n) => {
    nodesSheet.addRow({
      id: n._id.toString(),
      refType: n.refType,
      label: n.label,
      domain: n.domain || "",
      env: n.environment || "",
      tech: n.technology || ""
    });
  });

  // Edges sheet
  edgesSheet.columns = [
    { header: "Edge ID", key: "id", width: 28 },
    { header: "Source Node", key: "source", width: 28 },
    { header: "Target Node", key: "target", width: 28 },
    { header: "Relation", key: "relation", width: 12 },
    { header: "View Mode", key: "viewMode", width: 12 },
    { header: "Run ID", key: "runId", width: 20 }
  ];

  graph.edges.forEach((e) => {
    edgesSheet.addRow({
      id: e._id.toString(),
      source: e.sourceNode.toString(),
      target: e.targetNode.toString(),
      relation: e.relation,
      viewMode: e.viewMode || "",
      runId: e.runId || ""
    });
  });

  const buffer = await workbook.xlsx.writeBuffer();
  return buffer;
}

// ---------- Word export ----------

function nodeParagraph(node) {
  return new Paragraph({
    children: [
      new TextRun({ text: `• ${node.label}`, bold: true }),
      new TextRun({ text: `  (${node.refType || "node"})`, italics: true })
    ]
  });
}

async function buildLineageWord({ nodeId, viewMode }) {
  const graph = await buildLineageGraph({ nodeId, viewMode });

  const center = graph.nodes.find(
    (n) => n._id.toString() === graph.centerNodeId.toString()
  );

  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            text: "Data Lineage Export",
            heading: HeadingLevel.TITLE
          }),
          new Paragraph({
            text: center
              ? `Center Node: ${center.label} (${center.refType})`
              : `Center Node ID: ${graph.centerNodeId}`,
            heading: HeadingLevel.HEADING_2
          }),
          new Paragraph({
            text: ""
          }),
          new Paragraph({
            text: "Nodes",
            heading: HeadingLevel.HEADING_3
          }),

          // Nodes table
          new Table({
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    children: [new Paragraph("Label")],
                  }),
                  new TableCell({
                    children: [new Paragraph("Type")],
                  }),
                  new TableCell({
                    children: [new Paragraph("Domain")],
                  }),
                  new TableCell({
                    children: [new Paragraph("Env")],
                  }),
                  new TableCell({
                    children: [new Paragraph("Tech")],
                  })
                ]
              }),
              ...graph.nodes.map((n) =>
                new TableRow({
                  children: [
                    new TableCell({
                      children: [new Paragraph(n.label || "")],
                    }),
                    new TableCell({
                      children: [new Paragraph(n.refType || "")],
                    }),
                    new TableCell({
                      children: [new Paragraph(n.domain || "")],
                    }),
                    new TableCell({
                      children: [new Paragraph(n.environment || "")],
                    }),
                    new TableCell({
                      children: [new Paragraph(n.technology || "")],
                    })
                  ]
                })
              )
            ]
          }),

          new Paragraph({ text: "" }),
          new Paragraph({
            text: "Edges (Flows)",
            heading: HeadingLevel.HEADING_3
          }),

          new Table({
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    children: [new Paragraph("Source Node ID")],
                  }),
                  new TableCell({
                    children: [new Paragraph("Target Node ID")],
                  }),
                  new TableCell({
                    children: [new Paragraph("Relation")],
                  }),
                  new TableCell({
                    children: [new Paragraph("Run ID")],
                  })
                ]
              }),
              ...graph.edges.map((e) =>
                new TableRow({
                  children: [
                    new TableCell({
                      children: [new Paragraph(e.sourceNode.toString())],
                    }),
                    new TableCell({
                      children: [new Paragraph(e.targetNode.toString())],
                    }),
                    new TableCell({
                      children: [new Paragraph(e.relation || "")],
                    }),
                    new TableCell({
                      children: [new Paragraph(e.runId || "")],
                    })
                  ]
                })
              )
            ]
          })
        ]
      }
    ]
  });

  const buffer = await Packer.toBuffer(doc);
  return buffer;
}

module.exports = {
  buildLineageGraph,
  buildLineageExcel,
  buildLineageWord
};
