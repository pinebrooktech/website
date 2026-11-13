import { Fragment } from "react";
import { Button } from "@/components/Button";

export const metadata = { title: "Roles and access" };

const roles = [
  {
    name: "Owner",
    scope: "organisation",
  },
  {
    name: "Admin",
    scope: "organisation",
  },
  {
    name: "Project lead",
    scope: "project",
  },
  {
    name: "Member",
    scope: "project",
  },
  {
    name: "Customer viewer",
    scope: "portal",
  },
  {
    name: "Guest",
    scope: "project, timed",
  },
];

const groups = [
  {
    label: "Projects and issues",
    rows: [
      {
        label: "Create and archive projects",
        cells: [
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
        ],
      },
      {
        label: "Create, edit and move issues",
        cells: [
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Own",
            bg: "var(--surface-alt)",
            color: "var(--ink)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Own",
            bg: "var(--surface-alt)",
            color: "var(--ink)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
        ],
      },
      {
        label: "View board and issues",
        cells: [
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Own",
            bg: "var(--surface-alt)",
            color: "var(--ink)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Own",
            bg: "var(--surface-alt)",
            color: "var(--ink)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Read",
            bg: "var(--white)",
            color: "var(--ink)",
            edge: "var(--edge)",
            weight: 500,
          },
          {
            text: "Read",
            bg: "var(--white)",
            color: "var(--ink)",
            edge: "var(--edge)",
            weight: 500,
          },
        ],
      },
      {
        label: "Mark issue visible to customer",
        cells: [
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Own",
            bg: "var(--surface-alt)",
            color: "var(--ink)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
        ],
      },
    ],
  },
  {
    label: "GitHub sync and connectors",
    rows: [
      {
        label: "Connect or reconnect connectors",
        cells: [
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
        ],
      },
      {
        label: "Edit status mapping",
        cells: [
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Own",
            bg: "var(--surface-alt)",
            color: "var(--ink)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
        ],
      },
      {
        label: "See repository and pull request links",
        cells: [
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Own",
            bg: "var(--surface-alt)",
            color: "var(--ink)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Own",
            bg: "var(--surface-alt)",
            color: "var(--ink)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "Read",
            bg: "var(--white)",
            color: "var(--ink)",
            edge: "var(--edge)",
            weight: 500,
          },
        ],
      },
    ],
  },
  {
    label: "MCP and automations",
    rows: [
      {
        label: "Add and configure MCP servers",
        cells: [
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
        ],
      },
      {
        label: "Use MCP tools",
        cells: [
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Own",
            bg: "var(--surface-alt)",
            color: "var(--ink)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Own",
            bg: "var(--surface-alt)",
            color: "var(--ink)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
        ],
      },
      {
        label: "Create and edit automations",
        cells: [
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Own",
            bg: "var(--surface-alt)",
            color: "var(--ink)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
        ],
      },
    ],
  },
  {
    label: "Calendar and uptime",
    rows: [
      {
        label: "View team calendar",
        cells: [
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
        ],
      },
      {
        label: "Manage events, leave and on-call",
        cells: [
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Own",
            bg: "var(--surface-alt)",
            color: "var(--ink)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
        ],
      },
      {
        label: "View monitors and incidents",
        cells: [
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Read",
            bg: "var(--white)",
            color: "var(--ink)",
            edge: "var(--edge)",
            weight: 500,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
        ],
      },
      {
        label: "Manage monitors, post incident updates",
        cells: [
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
        ],
      },
    ],
  },
  {
    label: "People, customers and billing",
    rows: [
      {
        label: "Approve access requests",
        cells: [
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
        ],
      },
      {
        label: "Invite guests to a project",
        cells: [
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Own",
            bg: "var(--surface-alt)",
            color: "var(--ink)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
        ],
      },
      {
        label: "Change roles and security policy",
        cells: [
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
        ],
      },
      {
        label: "Customer organisations and billing",
        cells: [
          {
            text: "Full",
            bg: "var(--primary)",
            color: "var(--white)",
            edge: "var(--primary)",
            weight: 600,
          },
          {
            text: "Read",
            bg: "var(--white)",
            color: "var(--ink)",
            edge: "var(--edge)",
            weight: 500,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
          {
            text: "None",
            bg: "transparent",
            color: "var(--text-muted)",
            edge: "transparent",
            weight: 400,
          },
        ],
      },
    ],
  },
];

export default function RolesPage() {
  return (
    <main
      data-theme="light"
      style={{
        flex: "999 1 560px",
        minWidth: "0",
        boxSizing: "border-box",
        padding: "32px",
        background: "var(--surface)",
        color: "var(--text)",
        display: "flex",
        flexDirection: "column",
        gap: "24px",
      }}
    >
      <header style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "16px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "4px", minWidth: "0" }}>
          <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>Admin</span>
          <h1 style={{ margin: "0", font: "700 30px/36px var(--font-display)", color: "var(--ink)" }}>
            Roles and <span style={{ color: "var(--accent-text)" }}>access.</span>
          </h1>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px" }}>
          <Button variant="outline">Compare Roles</Button>
          <Button variant="primary">New Custom Role</Button>
        </div>
      </header>
      <section
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "16px",
          padding: "24px",
          background: "var(--surface-raised)",
          border: "1px solid var(--edge)",
          borderRadius: "var(--radius-2xl)",
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
          <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Permission matrix</h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            <span
              style={{
                display: "inline-block",
                padding: "4px 12px",
                borderRadius: "var(--radius-full)",
                border: "1px solid var(--edge)",
                font: "500 13px/20px var(--font-sans)",
                whiteSpace: "nowrap",
                background: "var(--primary)",
                borderColor: "var(--primary)",
                color: "var(--white)",
              }}
            >
              Full
            </span>
            <span
              style={{
                display: "inline-block",
                padding: "4px 12px",
                borderRadius: "var(--radius-full)",
                border: "1px solid var(--edge)",
                background: "var(--surface-alt)",
                font: "500 13px/20px var(--font-sans)",
                color: "var(--ink)",
                whiteSpace: "nowrap",
                borderColor: "var(--primary)",
              }}
            >
              Own projects
            </span>
            <span
              style={{
                display: "inline-block",
                padding: "4px 12px",
                borderRadius: "var(--radius-full)",
                border: "1px solid var(--edge)",
                font: "500 13px/20px var(--font-sans)",
                color: "var(--ink)",
                whiteSpace: "nowrap",
                background: "var(--white)",
              }}
            >
              Read
            </span>
            <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text-muted)", padding: "4px 0" }}>None</span>
          </div>
        </div>
        <div style={{ overflowX: "auto" }}>
          <div style={{ minWidth: "940px", display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "minmax(220px, 2fr) repeat(6, minmax(0, 1fr))",
                gap: "8px",
                padding: "8px 0 12px",
                alignItems: "end",
              }}
            >
              <span
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              >
                Permission
              </span>
              {roles.map((role, index) => (
                <Fragment key={index}>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{role.name}</div>
                    <div style={{ font: "400 12px/16px var(--font-mono)", color: "var(--text-muted)" }}>{role.scope}</div>
                  </div>
                </Fragment>
              ))}
            </div>
            {groups.map((g, index) => (
              <Fragment key={index}>
                <div
                  style={{
                    padding: "8px 12px",
                    background: "var(--surface-alt)",
                    borderRadius: "var(--radius-lg)",
                    font: "600 12px/16px var(--font-sans)",
                    letterSpacing: "0.05em",
                    textTransform: "uppercase",
                    color: "var(--ink)",
                  }}
                >
                  {g.label}
                </div>
                {g.rows.map((row, index) => (
                  <Fragment key={index}>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "minmax(220px, 2fr) repeat(6, minmax(0, 1fr))",
                        gap: "8px",
                        alignItems: "center",
                        padding: "8px 0",
                        borderBottom: "1px solid var(--rule)",
                      }}
                    >
                      <span style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>{row.label}</span>
                      {row.cells.map((cell, index) => (
                        <Fragment key={index}>
                          <span
                            style={{
                              justifySelf: "center",
                              minWidth: "52px",
                              boxSizing: "border-box",
                              padding: "4px 8px",
                              borderRadius: "var(--radius-full)",
                              border: `1px solid ${cell.edge}`,
                              background: cell.bg,
                              font: `${cell.weight} 13px/20px var(--font-sans)`,
                              color: cell.color,
                              textAlign: "center",
                            }}
                          >
                            {cell.text}
                          </span>
                        </Fragment>
                      ))}
                    </div>
                  </Fragment>
                ))}
              </Fragment>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
