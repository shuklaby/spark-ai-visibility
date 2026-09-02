import { AiVisibilityReport, WhiteLabelSettings } from "../types";

export function generateStandaloneReportHtml(
  report: AiVisibilityReport,
  whiteLabel?: WhiteLabelSettings
): string {
  const getScoreColor = (score: number) => {
    if (score >= 80) return "#10b981"; // green
    if (score >= 60) return "#f59e0b"; // amber
    return "#ef4444"; // red
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return "rgba(16, 185, 129, 0.1)";
    if (score >= 60) return "rgba(245, 158, 11, 0.1)";
    return "rgba(239, 68, 68, 0.1)";
  };

  const primaryColor = whiteLabel?.brandColor || "#4f46e5";
  const brandName = whiteLabel?.agencyName || "Spark AI Visibility";
  const tagline = whiteLabel?.brandTagline || "Generative Engine Optimization & AI Search Readiness";
  const footerDisclaimer = whiteLabel?.customFooterText || "This diagnostic report is generated based on verified stored audit data, crawler signals, and generative search observations.";
  const hideSparkAttribution = whiteLabel?.hidePoweredBy || false;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AI Visibility Executive Report - ${report.domain} (${report.monthLabel})</title>
  <style>
    :root {
      --primary: ${primaryColor};
      --primary-dark: #3730a3;
      --text-main: #0f172a;
      --text-muted: #64748b;
      --bg-page: #f8fafc;
      --bg-card: #ffffff;
      --border: #e2e8f0;
      --success: #10b981;
      --warning: #f59e0b;
      --danger: #ef4444;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      background-color: var(--bg-page);
      color: var(--text-main);
      line-height: 1.5;
      padding: 40px 20px;
    }

    .report-container {
      max-width: 1000px;
      margin: 0 auto;
      background: var(--bg-card);
      border-radius: 12px;
      border: 1px solid var(--border);
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
      padding: 40px;
    }

    .report-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid var(--border);
      padding-bottom: 24px;
      margin-bottom: 32px;
    }

    .brand-wrap {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .brand-logo-img {
      height: 48px;
      max-width: 160px;
      object-fit: contain;
      border-radius: 6px;
    }

    .brand-title {
      font-size: 24px;
      font-weight: 800;
      color: var(--primary);
      letter-spacing: -0.5px;
    }

    .report-subtitle {
      font-size: 14px;
      color: var(--text-muted);
      margin-top: 4px;
    }

    .agency-contact-meta {
      font-size: 12px;
      color: var(--text-muted);
      margin-top: 2px;
    }

    .overall-badge {
      text-align: right;
      background: var(--bg-page);
      padding: 12px 20px;
      border-radius: 8px;
      border: 1px solid var(--border);
    }

    .overall-number {
      font-size: 32px;
      font-weight: 900;
      color: ${getScoreColor(report.overallScore)};
      line-height: 1;
    }

    .overall-label {
      font-size: 11px;
      text-transform: uppercase;
      font-weight: 700;
      color: var(--text-muted);
      margin-top: 4px;
    }

    .section-title {
      font-size: 18px;
      font-weight: 800;
      color: var(--text-main);
      margin: 32px 0 16px 0;
      display: flex;
      align-items: center;
      gap: 8px;
      border-left: 4px solid var(--primary);
      padding-left: 12px;
    }

    .exec-summary-box {
      background: #f1f5f9;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      padding: 20px;
      font-size: 14px;
      color: #334155;
      line-height: 1.6;
    }

    .scores-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
      margin-top: 16px;
    }

    .score-card {
      background: var(--bg-page);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 16px;
      text-align: center;
    }

    .score-title {
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      color: var(--text-muted);
      margin-bottom: 8px;
    }

    .score-val {
      font-size: 28px;
      font-weight: 800;
      line-height: 1;
      margin-bottom: 8px;
    }

    .progress-bar-bg {
      background: #e2e8f0;
      height: 6px;
      border-radius: 3px;
      overflow: hidden;
    }

    .progress-bar-fill {
      height: 100%;
      border-radius: 3px;
    }

    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      gap: 12px;
      margin-top: 16px;
    }

    .metric-pill {
      background: #ffffff;
      border: 1px solid var(--border);
      padding: 12px;
      border-radius: 8px;
      text-align: center;
    }

    .metric-pill-val {
      font-size: 18px;
      font-weight: 700;
      color: var(--text-main);
    }

    .metric-pill-lbl {
      font-size: 11px;
      color: var(--text-muted);
      margin-top: 2px;
    }

    .data-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 16px;
      font-size: 13px;
    }

    .data-table th {
      background: #f1f5f9;
      color: #475569;
      text-align: left;
      padding: 10px 14px;
      font-weight: 700;
      border-bottom: 2px solid var(--border);
    }

    .data-table td {
      padding: 12px 14px;
      border-bottom: 1px solid var(--border);
      vertical-align: top;
    }

    .badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
    }

    .badge-critical { background: #fee2e2; color: #991b1b; }
    .badge-high { background: #fef3c7; color: #92400e; }
    .badge-medium { background: #e0e7ff; color: #3730a3; }
    .badge-success { background: #dcfce7; color: #166534; }

    .step-card {
      background: #ffffff;
      border: 1px solid var(--border);
      border-left: 4px solid var(--primary);
      border-radius: 6px;
      padding: 16px;
      margin-bottom: 12px;
    }

    .step-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }

    .step-title {
      font-weight: 700;
      font-size: 14px;
    }

    .step-list {
      margin-left: 20px;
      margin-top: 8px;
      font-size: 13px;
      color: #334155;
    }

    .footer-note {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid var(--border);
      font-size: 11px;
      color: var(--text-muted);
      text-align: center;
    }

    @media print {
      body {
        background: #ffffff;
        padding: 0;
      }
      .report-container {
        border: none;
        box-shadow: none;
        padding: 0;
        max-width: 100%;
      }
      .section-title {
        break-after: avoid;
      }
      .step-card, .data-table tr {
        break-inside: avoid;
      }
    }
  </style>
</head>
<body>

  <div class="report-container">
    <!-- Header -->
    <div class="report-header">
      <div class="brand-wrap">
        ${whiteLabel?.logoUrl ? `<img src="${whiteLabel.logoUrl}" alt="${brandName}" class="brand-logo-img" />` : ""}
        <div>
          <div class="brand-title">${brandName}</div>
          <div class="report-subtitle">${tagline}</div>
          ${whiteLabel ? `<div class="agency-contact-meta">${whiteLabel.website} &bull; ${whiteLabel.email}</div>` : ""}
          <div class="report-subtitle" style="margin-top: 6px;">Client Domain: <strong>${report.domain}</strong> &bull; Period: <strong>${report.monthLabel}</strong> &bull; Generated: ${new Date(report.createdAt).toLocaleDateString()}</div>
        </div>
      </div>
      <div class="overall-badge">
        <div class="overall-number">${report.overallScore}/100</div>
        <div class="overall-label">Overall AI Visibility</div>
      </div>
    </div>

    <!-- Executive Summary -->
    <div class="section-title">Executive Summary</div>
    <div class="exec-summary-box">
      ${report.executiveSummary}
    </div>

    <!-- AI Crawler Access & Key Metrics -->
    <div class="section-title">AI Crawler Bot Indexing & Grounded Signals</div>
    <div class="metrics-grid">
      <div class="metric-pill">
        <div class="metric-pill-val" style="color: ${report.aiCrawlerAccess.gptBot ? '#10b981' : '#ef4444'}">${report.aiCrawlerAccess.gptBot ? 'Allowed' : 'Blocked'}</div>
        <div class="metric-pill-lbl">OpenAI GPTBot</div>
      </div>
      <div class="metric-pill">
        <div class="metric-pill-val" style="color: ${report.aiCrawlerAccess.claudeBot ? '#10b981' : '#ef4444'}">${report.aiCrawlerAccess.claudeBot ? 'Allowed' : 'Blocked'}</div>
        <div class="metric-pill-lbl">Anthropic ClaudeBot</div>
      </div>
      <div class="metric-pill">
        <div class="metric-pill-val" style="color: ${report.aiCrawlerAccess.perplexityBot ? '#10b981' : '#ef4444'}">${report.aiCrawlerAccess.perplexityBot ? 'Allowed' : 'Blocked'}</div>
        <div class="metric-pill-lbl">PerplexityBot</div>
      </div>
      <div class="metric-pill">
        <div class="metric-pill-val" style="color: ${report.aiCrawlerAccess.googleExtended ? '#10b981' : '#ef4444'}">${report.aiCrawlerAccess.googleExtended ? 'Allowed' : 'Blocked'}</div>
        <div class="metric-pill-lbl">Google Extended</div>
      </div>
      <div class="metric-pill">
        <div class="metric-pill-val">${report.keyMetrics.observedMentionsRate !== null ? report.keyMetrics.observedMentionsRate + '%' : 'N/A'}</div>
        <div class="metric-pill-lbl">Brand Mention Rate</div>
      </div>
      <div class="metric-pill">
        <div class="metric-pill-val">${report.keyMetrics.observedCitationRate !== null ? report.keyMetrics.observedCitationRate + '%' : 'N/A'}</div>
        <div class="metric-pill-lbl">Domain Citation Rate</div>
      </div>
    </div>

    <!-- 8 Core Scores Matrix -->
    <div class="section-title">Core AI Optimization Score Matrix</div>
    <div class="scores-grid">
      <div class="score-card">
        <div class="score-title">AEO (Answer Engine)</div>
        <div class="score-val" style="color: ${getScoreColor(report.aeoScore)}">${report.aeoScore}</div>
        <div class="progress-bar-bg">
          <div class="progress-bar-fill" style="width: ${report.aeoScore}%; background: ${getScoreColor(report.aeoScore)};"></div>
        </div>
      </div>
      <div class="score-card">
        <div class="score-title">GEO (Generative Engine)</div>
        <div class="score-val" style="color: ${getScoreColor(report.geoScore)}">${report.geoScore}</div>
        <div class="progress-bar-bg">
          <div class="progress-bar-fill" style="width: ${report.geoScore}%; background: ${getScoreColor(report.geoScore)};"></div>
        </div>
      </div>
      <div class="score-card">
        <div class="score-title">SEO & Technical</div>
        <div class="score-val" style="color: ${getScoreColor(report.seoScore)}">${report.seoScore}</div>
        <div class="progress-bar-bg">
          <div class="progress-bar-fill" style="width: ${report.seoScore}%; background: ${getScoreColor(report.seoScore)};"></div>
        </div>
      </div>
      <div class="score-card">
        <div class="score-title">Content & Readability</div>
        <div class="score-val" style="color: ${getScoreColor(report.contentScore)}">${report.contentScore}</div>
        <div class="progress-bar-bg">
          <div class="progress-bar-fill" style="width: ${report.contentScore}%; background: ${getScoreColor(report.contentScore)};"></div>
        </div>
      </div>
      <div class="score-card">
        <div class="score-title">Entity & Brand Clarity</div>
        <div class="score-val" style="color: ${getScoreColor(report.entityScore)}">${report.entityScore}</div>
        <div class="progress-bar-bg">
          <div class="progress-bar-fill" style="width: ${report.entityScore}%; background: ${getScoreColor(report.entityScore)};"></div>
        </div>
      </div>
      <div class="score-card">
        <div class="score-title">Structured Schema</div>
        <div class="score-val" style="color: ${getScoreColor(report.schemaScore)}">${report.schemaScore}</div>
        <div class="progress-bar-bg">
          <div class="progress-bar-fill" style="width: ${report.schemaScore}%; background: ${getScoreColor(report.schemaScore)};"></div>
        </div>
      </div>
      <div class="score-card">
        <div class="score-title">Local Presence</div>
        <div class="score-val" style="color: ${getScoreColor(report.localScore)}">${report.localScore}</div>
        <div class="progress-bar-bg">
          <div class="progress-bar-fill" style="width: ${report.localScore}%; background: ${getScoreColor(report.localScore)};"></div>
        </div>
      </div>
      <div class="score-card">
        <div class="score-title">Citation Readiness</div>
        <div class="score-val" style="color: ${getScoreColor(report.citationReadiness)}">${report.citationReadiness}</div>
        <div class="progress-bar-bg">
          <div class="progress-bar-fill" style="width: ${report.citationReadiness}%; background: ${getScoreColor(report.citationReadiness)};"></div>
        </div>
      </div>
    </div>

    <!-- Critical Issues -->
    <div class="section-title">Critical Issues & Bottlenecks (${report.criticalIssues.length})</div>
    ${report.criticalIssues.length === 0 ? '<p style="font-size: 13px; color: #64748b;">No high-severity issues detected in this period.</p>' : `
    <table class="data-table">
      <thead>
        <tr>
          <th>Category</th>
          <th>Issue Title</th>
          <th>Impact Description</th>
          <th>Remediation Fix</th>
        </tr>
      </thead>
      <tbody>
        ${report.criticalIssues.map((issue) => `
          <tr>
            <td><span class="badge badge-critical">${issue.category}</span></td>
            <td><strong>${issue.title}</strong><div style="font-size: 11px; color: #64748b; margin-top: 2px;">${issue.description}</div></td>
            <td style="color: #991b1b;">${issue.impact}</td>
            <td style="color: #0f172a;">${issue.recommendedFix}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>`}

    <!-- High Impact Opportunities -->
    <div class="section-title">High-Impact Growth Opportunities (${report.opportunities.length})</div>
    ${report.opportunities.length === 0 ? '<p style="font-size: 13px; color: #64748b;">All primary optimization recommendations completed.</p>' : `
    <table class="data-table">
      <thead>
        <tr>
          <th>Pillar</th>
          <th>Opportunity Title</th>
          <th>Potential Gain</th>
          <th>Action Steps</th>
        </tr>
      </thead>
      <tbody>
        ${report.opportunities.map((opp) => `
          <tr>
            <td><span class="badge badge-medium">${opp.category}</span></td>
            <td><strong>${opp.title}</strong><div style="font-size: 11px; color: #64748b; margin-top: 2px;">${opp.description}</div></td>
            <td style="color: #047857; font-weight: 600;">${opp.potentialGain}</td>
            <td>
              <ul style="margin-left: 16px; font-size: 12px;">
                ${opp.actionableSteps.map((s) => `<li>${s}</li>`).join("")}
              </ul>
            </td>
          </tr>
        `).join("")}
      </tbody>
    </table>`}

    <!-- Competitor Analysis -->
    <div class="section-title">Competitor Benchmarking & Share of Voice</div>
    <div class="exec-summary-box" style="margin-bottom: 16px;">
      ${report.competitorAnalysis.summary}
    </div>
    ${report.competitorAnalysis.trackedCompetitors.length > 0 ? `
    <table class="data-table">
      <thead>
        <tr>
          <th>Competitor</th>
          <th>Domain</th>
          <th>AI Visibility Score</th>
          <th>Observed Share of Voice</th>
        </tr>
      </thead>
      <tbody>
        ${report.competitorAnalysis.trackedCompetitors.map((c) => `
          <tr>
            <td><strong>${c.name}</strong></td>
            <td>${c.domain}</td>
            <td>${c.aiVisibilityScore !== undefined ? c.aiVisibilityScore + '/100' : 'Tracking'}</td>
            <td>${c.shareOfVoice !== undefined ? c.shareOfVoice + '%' : 'Observed in queries'}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>` : '<p style="font-size: 12px; color: #64748b;">No competitor domains tracked yet.</p>'}

    <!-- Completed Actions -->
    <div class="section-title">Completed Actions in Reporting Period (${report.completedActions.length})</div>
    ${report.completedActions.length === 0 ? '<p style="font-size: 13px; color: #64748b;">No actions marked completed in this period yet.</p>' : `
    <table class="data-table">
      <thead>
        <tr>
          <th>Category</th>
          <th>Action Executed</th>
          <th>Impact Achieved</th>
          <th>Date</th>
        </tr>
      </thead>
      <tbody>
        ${report.completedActions.map((act) => `
          <tr>
            <td><span class="badge badge-success">${act.category}</span></td>
            <td><strong>${act.title}</strong>${act.description ? `<div style="font-size: 11px; color: #64748b;">${act.description}</div>` : ''}</td>
            <td>${act.impactAchieved || 'Completed'}</td>
            <td style="font-size: 12px; color: #64748b;">${new Date(act.completedDate).toLocaleDateString()}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>`}

    <!-- Recommended Next Steps -->
    <div class="section-title">Recommended Execution Roadmap</div>
    ${report.recommendedNextSteps.map((step, idx) => `
      <div class="step-card">
        <div class="step-header">
          <span class="step-title">${idx + 1}. ${step.title}</span>
          <div>
            <span class="badge ${step.priority === 'Urgent' ? 'badge-critical' : 'badge-high'}">${step.priority} Priority</span>
            <span class="badge badge-medium" style="margin-left: 4px;">${step.estimatedEffort}</span>
          </div>
        </div>
        <p style="font-size: 13px; color: #475569;">${step.description}</p>
        <ol class="step-list">
          ${step.stepByStep.map((s) => `<li>${s}</li>`).join("")}
        </ol>
      </div>
    `).join("")}

    <div class="footer-note">
      ${footerDisclaimer}
      ${!hideSparkAttribution ? `<div style="margin-top: 4px; font-size: 10px; color: #94a3b8;">Powered by Spark AI Visibility SaaS Platform</div>` : ""}
    </div>
  </div>

</body>
</html>`;
}
