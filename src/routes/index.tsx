import { useServerFn } from "@tanstack/react-start";
import { createFileRoute } from "@tanstack/react-router";
import {
  Award,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  CircleHelp,
  ClipboardCheck,
  Code2,
  Copy,
  FileCheck2,
  FileText,
  Gauge,
  Layers3,
  Linkedin,
  LoaderCircle,
  Mail,
  MessageSquareText,
  ScanText,
  ShieldCheck,
  Sparkles,
  WandSparkles,
} from "lucide-react";
import { useMemo, useRef, useState, type CSSProperties, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { briefExamples } from "@/lib/brief-examples";
import { analyzeBrief } from "@/lib/brief.functions";
import { briefInputSchema } from "@/lib/brief-validation";
import type { BriefAnalysis, ChecklistItem } from "@/lib/brief.types";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BriefReady — Turn client requests into project briefs" },
      {
        name: "description",
        content:
          "Separate confirmed requirements from vague details, draft a fact-grounded project brief, and prepare clear questions for your client.",
      },
      { property: "og:title", content: "BriefReady — Turn client requests into project briefs" },
      {
        property: "og:description",
        content:
          "Separate confirmed requirements from vague details, draft a fact-grounded project brief, and prepare clear questions for your client.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function buildDraftBrief(request: string, analysis: BriefAnalysis): string {
  const projectOverview = analysis.summaryPhrases.length
    ? analysis.summaryPhrases.map((phrase) => `“${phrase}”`).join("\n")
    : "To be confirmed.";
  const scope = analysis.confirmedDeliverables.length
    ? analysis.confirmedDeliverables.map((item) => `• ${item.title}`).join("\n")
    : "To be confirmed.";
  const features = analysis.confirmedRequirements.filter((item) => item.category === "feature");
  const constraints = analysis.confirmedRequirements.filter((item) => item.category === "constraint");
  const unknownFields = [
    ...analysis.unclearRequirements.map((item) => item.requirement),
    ...analysis.missingInformation.map((item) => item.requirement),
  ];

  return [
    "PROJECT OVERVIEW",
    projectOverview,
    "",
    "SCOPE — CONFIRMED DELIVERABLES ONLY",
    scope,
    "",
    "FEATURES — CONFIRMED ONLY",
    features.length ? features.map((item) => `• ${item.sourcePhrase}`).join("\n") : "To be confirmed.",
    "",
    "CONSTRAINTS — KNOWN LIMITATIONS",
    constraints.length
      ? constraints.map((item) => `• ${item.sourcePhrase}`).join("\n")
      : "To be confirmed.",
    "",
    "UNKNOWN FIELDS",
    unknownFields.length
      ? unknownFields.map((field) => `• ${field} — To be confirmed.`).join("\n")
      : "To be confirmed.",
    "",
    "ORIGINAL CLIENT REQUEST",
    request,
  ].join("\n");
}

function buildChecklist(analysis: BriefAnalysis): ChecklistItem[] {
  return [
    ...analysis.confirmedDeliverables.map((item, index) => ({
      id: `deliverable-${index}`,
      label: item.title,
      status: "confirmed" as const,
      sourcePhrase: item.sourcePhrase,
    })),
    ...analysis.unclearRequirements.map((item, index) => ({
      id: `clarify-${index}`,
      label: `Clarify ${item.requirement.toLowerCase()}`,
      status: "to-confirm" as const,
    })),
    ...analysis.missingInformation.map((item, index) => ({
      id: `missing-${index}`,
      label: item.requirement,
      status: "to-confirm" as const,
    })),
  ];
}

function Index() {
  const analyzeBriefFn = useServerFn(analyzeBrief);
  const requestFieldRef = useRef<HTMLTextAreaElement>(null);
  const [request, setRequest] = useState("");
  const [analysis, setAnalysis] = useState<BriefAnalysis | null>(null);
  const [analysisRequest, setAnalysisRequest] = useState("");
  const [briefDraft, setBriefDraft] = useState("");
  const [notes, setNotes] = useState("");
  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>({});
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [copied, setCopied] = useState<"brief" | "questions" | null>(null);

  const checklistItems = useMemo(() => (analysis ? buildChecklist(analysis) : []), [analysis]);
  const completedCount = checklistItems.filter((item) => completedTasks[item.id]).length;

  function scrollToComposer() {
    document.getElementById("analyze")?.scrollIntoView({ behavior: "smooth", block: "center" });
    requestFieldRef.current?.focus({ preventScroll: true });
  }

  function loadExample(exampleRequest: string, shouldScroll = false) {
    setRequest(exampleRequest);
    setErrorMessage("");
    setCopied(null);
    if (shouldScroll) {
      window.requestAnimationFrame(scrollToComposer);
    }
  }

  async function handleGenerate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    const parsedRequest = briefInputSchema.safeParse({ request });
    if (!parsedRequest.success) {
      setErrorMessage(parsedRequest.error.issues[0]?.message ?? "Check the client request and try again.");
      return;
    }

    setIsAnalyzing(true);
    setCopied(null);
    try {
      const result = await analyzeBriefFn({ data: parsedRequest.data });
      setAnalysis(result);
      setAnalysisRequest(parsedRequest.data.request);
      setBriefDraft(buildDraftBrief(parsedRequest.data.request, result));
      setCompletedTasks({});
      window.requestAnimationFrame(() => {
        document.getElementById("results")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "BriefReady could not finish this analysis. Your request is still here to retry.",
      );
    } finally {
      setIsAnalyzing(false);
    }
  }

  async function copyText(kind: "brief" | "questions", text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      setErrorMessage("");
    } catch {
      setErrorMessage("Clipboard access is unavailable in this browser. Select the text to copy it instead.");
    }
  }

  function prepareNewAnalysis() {
    setAnalysis(null);
    setAnalysisRequest("");
    setBriefDraft("");
    setNotes("");
    setCompletedTasks({});
    setErrorMessage("");
    window.requestAnimationFrame(scrollToComposer);
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <a aria-label="BriefReady home" className="brand-lockup" href="#top">
          <span className="brand-mark" aria-hidden="true">
            <ScanText />
          </span>
          <span className="brand-name">BriefReady</span>
        </a>
        <nav aria-label="Main navigation" className="site-nav">
          <a href="#how-it-works">How it works</a>
          <a href="#features">Features</a>
          <a href="#responsible-ai">Responsible AI</a>
        </nav>
        <Button className="header-cta" onClick={scrollToComposer} size="sm">
          Try BriefReady <ArrowUpRight aria-hidden="true" />
        </Button>
      </header>

      <main>
        <section aria-labelledby="page-title" className="intro-section" id="top">
          <div className="intro-copy">
            <div className="eyebrow"><span className="eyebrow-sparkle"><Sparkles /></span> PROJECT SCOPING, WITHOUT THE GUESSWORK</div>
            <h1 id="page-title">
              Transform vague client requests into <span className="headline-accent">clear project briefs.</span>
            </h1>
            <p className="intro-description">
              BriefReady uses AI to identify confirmed requirements, unclear details, and missing information before development begins.
            </p>
            <div className="intro-actions">
              <Button className="primary-action" onClick={scrollToComposer} size="lg">
                Try BriefReady <ArrowRight aria-hidden="true" />
              </Button>
              <Button
                className="secondary-action"
                onClick={() => loadExample(briefExamples[0].request, true)}
                size="lg"
                variant="outline"
              >
                View demo <FileText aria-hidden="true" />
              </Button>
            </div>
            <div className="intro-trust-line">
              <span><Check aria-hidden="true" /> No sign-up</span>
              <span><Check aria-hidden="true" /> Nothing saved by default</span>
              <span><Check aria-hidden="true" /> Human-reviewed drafts</span>
            </div>
          </div>

          <form aria-label="Analyze a client request" className="composer-panel" id="analyze" onSubmit={handleGenerate}>
            <div className="composer-heading">
              <div>
                <p className="panel-kicker">01 / START WITH THE SOURCE</p>
                <h2>Paste the rough version.</h2>
              </div>
              <span className="secure-mark" title="Your request is processed for analysis and not saved by BriefReady.">
                <ShieldCheck aria-hidden="true" />
                <span>Private session</span>
              </span>
            </div>
            <label className="field-label" htmlFor="client-request">Original client request</label>
            <Textarea
              aria-describedby="request-hint request-error"
              className="request-textarea"
              id="client-request"
              maxLength={8_000}
              onChange={(event) => setRequest(event.target.value)}
              placeholder="Paste the request exactly as you received it..."
              ref={requestFieldRef}
              value={request}
            />
            <div className="composer-meta">
              <p id="request-hint">Keep the wording intact. BriefReady will separate what was said from what still needs an answer.</p>
              <span className={request.length >= 7_200 ? "character-count near-limit" : "character-count"}>
                {request.length.toLocaleString()} / 8,000
              </span>
            </div>
            <div className="sample-toolbar">
              <span className="sample-label">Load a sample</span>
              <div className="sample-list">
                {briefExamples.map((example) => (
                  <Button
                    aria-label={`Load ${example.label} sample`}
                    className="sample-chip"
                    key={example.id}
                    onClick={() => loadExample(example.request)}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    {example.label}
                  </Button>
                ))}
              </div>
            </div>
            {errorMessage ? (
              <p className="inline-error" id="request-error" role="alert">{errorMessage}</p>
            ) : null}
            <div className="composer-footer">
              <p><Sparkles aria-hidden="true" /> Fact-grounded analysis, ready for your review</p>
              <Button className="generate-action" disabled={isAnalyzing} type="submit">
                {isAnalyzing ? <LoaderCircle aria-hidden="true" className="spin-icon" /> : <WandSparkles aria-hidden="true" />}
                {isAnalyzing ? "Analyzing request…" : "Generate Brief"}
              </Button>
            </div>
          </form>
        </section>

        <section aria-label="Analysis principles" className="signal-strip">
          <div className="signal-item"><span className="signal-icon violet-signal"><ScanText /></span><span><strong>Source-linked facts</strong><small>Every confirmed item points back to the request.</small></span></div>
          <div className="signal-item"><span className="signal-icon cyan-signal"><CircleHelp /></span><span><strong>Unknowns stay visible</strong><small>Vague language is flagged, not filled in.</small></span></div>
          <div className="signal-item"><span className="signal-icon green-signal"><FileCheck2 /></span><span><strong>Human-approved output</strong><small>Keep control of the final scope.</small></span></div>
        </section>

        {analysis ? (
          <AnalysisDashboard
            analysis={analysis}
            analysisRequest={analysisRequest}
            briefDraft={briefDraft}
            checklistItems={checklistItems}
            completedCount={completedCount}
            completedTasks={completedTasks}
            copied={copied}
            notes={notes}
            onCopyBrief={() => copyText("brief", `${briefDraft}${notes.trim() ? `\n\nNOTES\n${notes.trim()}` : ""}`)}
            onCopyQuestions={() => copyText("questions", analysis.clientQuestions.map((question) => `• ${question}`).join("\n"))}
            onNewAnalysis={prepareNewAnalysis}
            onNotesChange={setNotes}
            onTaskChange={(id, complete) => setCompletedTasks((current) => ({ ...current, [id]: complete }))}
            onBriefChange={setBriefDraft}
          />
        ) : null}

        <section aria-labelledby="how-title" className="content-section workflow-section" id="how-it-works">
          <div className="section-heading">
            <p className="section-kicker">A CLEARER STARTING POINT</p>
            <h2 id="how-title">From vague to <span>ready.</span></h2>
            <p>Keep the original request in view while the open questions come into focus.</p>
          </div>
          <div className="step-grid">
            <article className="step-item">
              <div className="step-number">01</div>
              <span className="step-icon"><FileText aria-hidden="true" /></span>
              <h3>Bring the raw request</h3>
              <p>Start with the exact words your client used—not a cleaned-up interpretation.</p>
            </article>
            <article className="step-item">
              <div className="step-number">02</div>
              <span className="step-icon"><Layers3 aria-hidden="true" /></span>
              <h3>Separate facts from unknowns</h3>
              <p>See what is explicit, what needs clarification, and what was not mentioned.</p>
            </article>
            <article className="step-item">
              <div className="step-number">03</div>
              <span className="step-icon"><MessageSquareText aria-hidden="true" /></span>
              <h3>Review before you scope</h3>
              <p>Edit the brief, complete the checklist, and send thoughtful questions to your client.</p>
            </article>
          </div>
        </section>

        <section aria-labelledby="features-title" className="content-section features-section" id="features">
          <div className="section-heading section-heading-inline">
            <div>
              <p className="section-kicker">LESS GUESSWORK. BETTER KICKOFFS.</p>
              <h2 id="features-title">Built for the <span>in-between.</span></h2>
            </div>
            <p>For the moment after a promising client message—and before anyone commits to scope.</p>
          </div>
          <div className="feature-grid">
            <article className="feature-item">
              <ScanText aria-hidden="true" />
              <h3>Evidence, not assumptions</h3>
              <p>Confirmed details stay tied to exact source phrases, so the brief is easy to review.</p>
            </article>
            <article className="feature-item">
              <Gauge aria-hidden="true" />
              <h3>A useful completeness read</h3>
              <p>See which open questions are holding the project back from a confident estimate.</p>
            </article>
            <article className="feature-item">
              <ClipboardCheck aria-hidden="true" />
              <h3>An editable working brief</h3>
              <p>Shape the confirmed scope and track follow-ups without losing the original wording.</p>
            </article>
            <article className="feature-item">
              <Code2 aria-hidden="true" />
              <h3>Made for real project teams</h3>
              <p>Freelancers, developers, designers, agencies, and small teams can all start here.</p>
            </article>
          </div>
        </section>

        <section aria-labelledby="benefits-title" className="benefit-band">
          <div className="benefit-copy">
            <p className="section-kicker">BETTER QUESTIONS, EARLIER</p>
            <h2 id="benefits-title">Turn the first message into a better kickoff.</h2>
          </div>
          <div className="benefit-points">
            <p><CheckCircle2 aria-hidden="true" /> Reduce avoidable back-and-forth</p>
            <p><CheckCircle2 aria-hidden="true" /> Make project estimates more informed</p>
            <p><CheckCircle2 aria-hidden="true" /> Align the team before work begins</p>
          </div>
        </section>

        <section aria-labelledby="responsible-title" className="content-section responsible-section" id="responsible-ai">
          <div className="responsible-heading">
            <span className="responsible-icon"><ShieldCheck aria-hidden="true" /></span>
            <div>
              <p className="section-kicker">A TOOL, NOT A SOURCE OF TRUTH</p>
              <h2 id="responsible-title">Responsible AI, by design.</h2>
            </div>
          </div>
          <div className="responsible-grid">
            <p><span>01</span><strong>No invented requirements.</strong> Missing details stay marked “To be confirmed.”</p>
            <p><span>02</span><strong>You review every draft.</strong> Human approval comes before any brief is finalized.</p>
            <p><span>03</span><strong>Requests aren’t saved by BriefReady.</strong> They are sent to Gemini for analysis; share only client information you are authorized to process.</p>
            <p><span>04</span><strong>The Gemini key stays server-side.</strong> It is not included in the page or browser code.</p>
          </div>
        </section>

        <section aria-labelledby="developer-connect-title" className="developer-connect-section">
          <div className="developer-connect-panel">
            <div className="developer-attribution">
              <p className="developer-built-label">Built by</p>
              <p className="developer-name">Shaurya Jamsandekar</p>
              <p className="developer-for-label">For</p>
              <p className="developer-event">CodeAstra Hackathon '26</p>
              <a
                className="developer-org-link"
                href="https://wecodecoders.in/"
                rel="noopener noreferrer"
                target="_blank"
              >
                by WeCodeCoders
              </a>
              <div className="developer-milestone">
                <span className="developer-milestone-label">
                  <Award aria-hidden="true" /> Top 50 project
                </span>
                <p>Selected from 1,000+ participants for Round 3 · CodeAstra India 2026</p>
              </div>
            </div>
            <h2 id="developer-connect-title">Connect with the Developer</h2>
            <div aria-label="Developer contact links" className="developer-social-links">
              <a
                aria-label="Connect on LinkedIn"
                className="developer-social-link"
                href="https://www.linkedin.com/in/shaurya-jamsandekar-7b4287239/"
                rel="noopener noreferrer"
                target="_blank"
                title="Connect on LinkedIn"
              >
                <Linkedin aria-hidden="true" />
                <span className="developer-social-tooltip" role="tooltip">Connect on LinkedIn</span>
              </a>
              <a
                aria-label="Send an Email"
                className="developer-social-link"
                href="mailto:shauryajamsandekar34@gmail.com"
                title="Send an Email"
              >
                <Mail aria-hidden="true" />
                <span className="developer-social-tooltip" role="tooltip">Send an Email</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a aria-label="BriefReady home" className="brand-lockup footer-brand" href="#top">
          <span className="brand-mark" aria-hidden="true"><ScanText /></span>
          <span className="brand-name">BriefReady</span>
        </a>
        <p>Clearer briefs. Better beginnings.</p>
        <p className="creator-credit">Built by <strong>Shaurya Jamsandekar</strong></p>
      </footer>
    </div>
  );
}

type AnalysisDashboardProps = {
  analysis: BriefAnalysis;
  analysisRequest: string;
  briefDraft: string;
  checklistItems: ChecklistItem[];
  completedCount: number;
  completedTasks: Record<string, boolean>;
  copied: "brief" | "questions" | null;
  notes: string;
  onCopyBrief: () => void;
  onCopyQuestions: () => void;
  onNewAnalysis: () => void;
  onNotesChange: (notes: string) => void;
  onTaskChange: (id: string, complete: boolean) => void;
  onBriefChange: (brief: string) => void;
};

function AnalysisDashboard({
  analysis,
  analysisRequest,
  briefDraft,
  checklistItems,
  completedCount,
  completedTasks,
  copied,
  notes,
  onCopyBrief,
  onCopyQuestions,
  onNewAnalysis,
  onNotesChange,
  onTaskChange,
  onBriefChange,
}: AnalysisDashboardProps) {
  return (
    <section aria-labelledby="results-title" className="analysis-results" id="results">
      <div className="results-heading">
        <div>
          <p className="section-kicker">02 / REVIEW THE PROJECT</p>
          <h2 id="results-title">Your analysis, ready to refine.</h2>
          <p>Every confirmed item is grounded in the request below. Review before sharing or estimating.</p>
        </div>
        <Button className="new-analysis-action" onClick={onNewAnalysis} variant="outline">
          New analysis <ArrowRight aria-hidden="true" />
        </Button>
      </div>

      <article className="original-request">
        <div className="request-quote-icon"><FileText aria-hidden="true" /></div>
        <div>
          <p className="panel-kicker">ORIGINAL CLIENT REQUEST · UNCHANGED</p>
          <blockquote>{analysisRequest}</blockquote>
        </div>
      </article>

      <section aria-label="Project completeness" className="completeness-panel">
        <div className="completeness-score">
          <div
            className="score-gauge"
            style={{ "--score-progress": `${analysis.completenessScore}%` } as CSSProperties}
          >
            <div className="score-number"><span>{analysis.completenessScore}</span><small>%</small></div>
          </div>
          <p>Project completeness</p>
        </div>
        <div className="completeness-detail">
          <div className="progress-heading">
            <strong>Readiness snapshot</strong>
            <span>{analysis.completenessScore}% complete</span>
          </div>
          <progress aria-label={`Project completeness: ${analysis.completenessScore}%`} className="score-progress" max={100} value={analysis.completenessScore} />
          <div className="score-factors">
            {analysis.scoreFactors.length ? analysis.scoreFactors.map((factor, index) => (
              <span className={`factor-tag impact-${factor.impact}`} key={`${factor.title}-${index}`} title={factor.detail}>
                <span aria-hidden="true" /> {factor.title}
              </span>
            )) : <span className="factor-note">No major gaps identified.</span>}
          </div>
          <p className="score-caveat">AI-generated estimate. Confirm the open details with your client.</p>
        </div>
      </section>

      <div aria-label="Requirement analysis" className="analysis-grid">
        <section aria-labelledby="confirmed-title" className="analysis-group confirmed-group">
          <div className="group-heading">
            <span className="status-icon"><CheckCircle2 aria-hidden="true" /></span>
            <div><h3 id="confirmed-title">Confirmed</h3><span>{analysis.confirmedRequirements.length} source-linked details</span></div>
          </div>
          {analysis.confirmedRequirements.length ? (
            <ul className="requirement-list">
              {analysis.confirmedRequirements.map((item, index) => (
                <li className="requirement-row" key={`${item.sourcePhrase}-${index}`}>
                  <div className="requirement-line"><strong>{item.requirement}</strong><span className="status-label">Confirmed</span></div>
                  <p>Directly stated in the request.</p>
                  <span className="source-phrase">“{item.sourcePhrase}”</span>
                </li>
              ))}
            </ul>
          ) : <p className="empty-group">No confirmed details yet.</p>}
        </section>

        <section aria-labelledby="unclear-title" className="analysis-group unclear-group">
          <div className="group-heading">
            <span className="status-icon"><CircleHelp aria-hidden="true" /></span>
            <div><h3 id="unclear-title">Needs clarification</h3><span>{analysis.unclearRequirements.length} vague details</span></div>
          </div>
          {analysis.unclearRequirements.length ? (
            <ul className="requirement-list">
              {analysis.unclearRequirements.map((item, index) => (
                <li className="requirement-row" key={`${item.sourcePhrase}-${index}`}>
                  <div className="requirement-line"><strong>{item.requirement}</strong><span className="status-label">To be confirmed</span></div>
                  <p>{item.explanation}</p>
                  <span className="source-phrase">“{item.sourcePhrase}”</span>
                </li>
              ))}
            </ul>
          ) : <p className="empty-group">No unclear wording identified.</p>}
        </section>

        <section aria-labelledby="missing-title" className="analysis-group missing-group">
          <div className="group-heading">
            <span className="status-icon"><CircleHelp aria-hidden="true" /></span>
            <div><h3 id="missing-title">Missing information</h3><span>{analysis.missingInformation.length} unanswered areas</span></div>
          </div>
          {analysis.missingInformation.length ? (
            <ul className="requirement-list">
              {analysis.missingInformation.map((item, index) => (
                <li className="requirement-row" key={`${item.requirement}-${index}`}>
                  <div className="requirement-line"><strong>{item.requirement}</strong><span className="status-label">To be confirmed</span></div>
                  <p>{item.explanation}</p>
                </li>
              ))}
            </ul>
          ) : <p className="empty-group">No additional gaps identified.</p>}
        </section>
      </div>

      <section aria-labelledby="brief-title" className="editor-section">
        <div className="editor-heading">
          <div>
            <p className="section-kicker">03 / YOUR WORKING DOCUMENT</p>
            <h2 id="brief-title">Generated project brief</h2>
            <p>Only confirmed deliverables appear in scope. Edit anything before sharing.</p>
          </div>
          <Button className="copy-action" onClick={onCopyBrief} variant="outline">
            {copied === "brief" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
            {copied === "brief" ? "Copied brief" : "Copy final brief"}
          </Button>
        </div>
        <div className="editor-grid">
          <div className="editor-column">
            <label className="field-label" htmlFor="brief-draft">Editable brief</label>
            <Textarea className="brief-textarea" id="brief-draft" onChange={(event) => onBriefChange(event.target.value)} value={briefDraft} />
          </div>
          <div className="notes-column">
            <label className="field-label" htmlFor="project-notes">Your notes</label>
            <Textarea
              className="notes-textarea"
              id="project-notes"
              onChange={(event) => onNotesChange(event.target.value)}
              placeholder="Add context for your own review…"
              value={notes}
            />
            <p>Notes are only kept in this open session.</p>
          </div>
        </div>
      </section>

      <div className="work-products-grid">
        <section aria-labelledby="checklist-title" className="work-section checklist-section">
          <div className="work-section-heading">
            <div className="work-heading-icon"><ClipboardCheck aria-hidden="true" /></div>
            <div><p className="section-kicker">04 / KEEP THE THREAD</p><h2 id="checklist-title">Deliverables checklist</h2></div>
          </div>
          <p className="checklist-progress">{completedCount} of {checklistItems.length} checked off</p>
          {checklistItems.length ? (
            <ul className="checklist-items">
              {checklistItems.map((item) => (
                <li className={completedTasks[item.id] ? "checklist-row task-complete" : "checklist-row"} key={item.id}>
                  <Checkbox
                    aria-label={`Mark ${item.label} complete`}
                    checked={Boolean(completedTasks[item.id])}
                    onCheckedChange={(checked) => onTaskChange(item.id, checked === true)}
                  />
                  <div><strong>{item.label}</strong><span>{item.status === "confirmed" ? "Confirmed deliverable" : "To be confirmed"}</span></div>
                </li>
              ))}
            </ul>
          ) : <p className="empty-work-state">No checklist items were generated.</p>}
        </section>

        <section aria-labelledby="questions-title" className="work-section questions-section">
          <div className="work-section-heading">
            <div className="work-heading-icon"><MessageSquareText aria-hidden="true" /></div>
            <div><p className="section-kicker">05 / CLOSE THE GAPS</p><h2 id="questions-title">Questions for your client</h2></div>
          </div>
          {analysis.clientQuestions.length ? (
            <ol className="question-list">
              {analysis.clientQuestions.map((question, index) => (
                <li key={`${question}-${index}`}><span>{String(index + 1).padStart(2, "0")}</span><p>{question}</p></li>
              ))}
            </ol>
          ) : <p className="empty-work-state">No questions generated. Review the missing information above.</p>}
          <Button
            className="copy-action question-copy"
            disabled={!analysis.clientQuestions.length}
            onClick={onCopyQuestions}
            variant="outline"
          >
            {copied === "questions" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
            {copied === "questions" ? "Copied questions" : "Copy questions"}
          </Button>
        </section>
      </div>

      <div aria-label="Human review reminder" className="review-reminder">
        <ShieldCheck aria-hidden="true" />
        <p><strong>Review before you commit.</strong> This draft is a starting point for a client conversation—not approval to begin work.</p>
      </div>
    </section>
  );
}