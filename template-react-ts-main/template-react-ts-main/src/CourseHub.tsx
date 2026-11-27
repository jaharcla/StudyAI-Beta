import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { getCourseExamContext, getCourseOverview, searchWholeCourse } from "./domain/course-hub";
import type { ExamResult, Overview, SearchResult } from "./domain/course-hub";
import type { LearnTopic } from "./domain/live";

interface Props {
  courseId: string;
  courseName: string;
  topics: LearnTopic[];
  onOpenTopic: (topic: LearnTopic) => void;
}

const MIN_QUERY_LENGTH = 2;
const MAX_EXCERPT = 450;

function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string" && error) return error;
  return "The request failed. Please try again in a moment.";
}

function asDate(value: string): Date | null {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function dateLabel(date: string): string {
  const when = asDate(date);
  return when ? when.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "Date unavailable";
}

function timeLabel(date: string): string {
  const when = asDate(date);
  return when ? when.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "time unavailable";
}

function smallText(value: unknown): string {
  return typeof value === "string" ? value : typeof value === "number" ? String(value) : "";
}

function findTopic(item: Record<string, unknown>, topics: LearnTopic[]): LearnTopic | null {
  const id = smallText(item.topicId ?? item.topic_id ?? item.id);
  return topics.find(topic => topic.id === id) || null;
}

function excerptOf(item: Record<string, unknown>): string {
  const raw = smallText(item.excerpt ?? item.snippet ?? item.text ?? item.passage);
  const clean = raw.replace(/\s+/g, " ").trim();
  return clean.length > MAX_EXCERPT ? clean.slice(0, MAX_EXCERPT).trimEnd() + "…" : clean;
}

function plural(count: number, singular: string, pluralForm = singular + "s"): string {
  return count + " " + (count === 1 ? singular : pluralForm);
}

export function CourseHub({ courseId, courseName, topics, onOpenTopic }: Props) {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [overviewError, setOverviewError] = useState("");
  const [loading, setLoading] = useState(false);
  const [fullProfile, setFullProfile] = useState(false);
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState<SearchResult | null>(null);
  const [searchError, setSearchError] = useState("");
  const [searching, setSearching] = useState(false);
  const [exam, setExam] = useState<ExamResult | null>(null);
  const [examError, setExamError] = useState("");
  const [examLoading, setExamLoading] = useState(false);

  const headingId = useId();
  const upcomingId = useId();
  const examId = useId();
  const searchId = useId();
  const queryId = useId();
  const queryHintId = useId();
  const examResultsRef = useRef<HTMLHeadingElement>(null);
  const searchResultsRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    let live = true;
    setOverview(null);
    setOverviewError("");
    setSearch(null);
    setSearchError("");
    setExam(null);
    setExamError("");
    setQuery("");
    setFullProfile(false);
    setLoading(true);
    void getCourseOverview(courseId)
      .then(data => { if (live) setOverview(data); })
      .catch(error => { if (live) setOverviewError(errorMessage(error)); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [courseId]);

  // Move keyboard and screen-reader users to freshly loaded result summaries.
  useEffect(() => {
    if (exam && !examLoading) examResultsRef.current?.focus();
  }, [exam, examLoading]);
  useEffect(() => {
    if (search && !searching) searchResultsRef.current?.focus();
  }, [search, searching]);

  async function refresh() {
    setLoading(true);
    setOverviewError("");
    try {
      setOverview(await getCourseOverview(courseId, true, fullProfile));
    } catch (error) {
      setOverviewError(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  async function loadFullProfile() {
    setLoading(true);
    setOverviewError("");
    try {
      setOverview(await getCourseOverview(courseId, false, true));
      setFullProfile(true);
    } catch (error) {
      setOverviewError(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  async function prepareExam() {
    setExamLoading(true);
    setExamError("");
    try {
      setExam(await getCourseExamContext(courseId));
    } catch (error) {
      setExamError(errorMessage(error));
    } finally {
      setExamLoading(false);
    }
  }

  async function runSearchText(term: string) {
    if (term.length < MIN_QUERY_LENGTH || searching) return;
    setSearching(true);
    setSearchError("");
    setSearch(null);
    try {
      setSearch(await searchWholeCourse(courseId, term));
    } catch (error) {
      setSearchError(errorMessage(error));
    } finally {
      setSearching(false);
    }
  }

  function runSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void runSearchText(query.trim());
  }

  const sources = overview?.sources;
  const ready = sources ? Object.values(sources).filter(item => item.state === "available").length : 0;
  const materialResults = Array.isArray(search?.search?.results) ? search.search.results : [];
  const examMaterials = Array.isArray(exam?.context?.studyMaterials) ? exam.context.studyMaterials : [];
  const examWarnings = Array.isArray(exam?.context?.warnings) ? exam.context.warnings : [];
  const showSkeleton = loading && !overview && !overviewError;

  return (
    <article className="hub-card" aria-labelledby={headingId}>
      <header className="hub-head">
        <div className="hub-heading">
          <span className="eyebrow">Course intelligence</span>
          <h2 id={headingId}>{courseName || "Your course"} at a glance</h2>
          <p className="hub-lede">Deadlines, assessments and lecture material from your LEARN course in one place.</p>
        </div>
        <div className="hub-head-actions" role="group" aria-label="Course overview controls">
          {!fullProfile && (
            <button type="button" className="hub-btn hub-btn--primary" disabled={loading} aria-busy={loading} onClick={() => void loadFullProfile()}>
              Load full profile
            </button>
          )}
          {fullProfile && <span className="hub-tag"><span aria-hidden="true">✓</span> Full profile loaded</span>}
          <button type="button" className="hub-btn" disabled={loading} aria-busy={loading} onClick={() => void refresh()}>
            <span aria-hidden="true">↻</span> {loading ? "Updating…" : "Refresh"}
          </button>
        </div>
      </header>

      {showSkeleton && (
        <div className="hub-loading" role="status" aria-live="polite">
          <span className="hub-spinner" aria-hidden="true" />
          <div>
            <strong>Loading course intelligence…</strong>
            <p>Checking the available LEARN sources. This can take a few seconds.</p>
          </div>
        </div>
      )}
      {loading && overview && <p className="hub-updating" role="status" aria-live="polite">Refreshing LEARN information — some sources may take longer and can fail independently.</p>}

      {overviewError && (
        <div className="hub-alert" role="alert">
          <div>
            <strong>Could not load the course overview</strong>
            <p>{overviewError}</p>
          </div>
          <button type="button" className="hub-btn hub-btn--small" onClick={() => void refresh()}>Try again</button>
        </div>
      )}

      {showSkeleton && (
        <div className="hub-stats" aria-hidden="true">
          {[0, 1, 2].map(index => (
            <div className="hub-stat hub-stat--skeleton" key={index}>
              <span className="hub-skeleton-bar" />
              <span className="hub-skeleton-bar hub-skeleton-bar--short" />
            </div>
          ))}
        </div>
      )}

      {overview && (
        <>
          <dl className="hub-stats">
            <div className="hub-stat">
              <dt>Course materials</dt>
              <dd>{topics.length}</dd>
              <p>Lectures in your library</p>
            </div>
            <div className="hub-stat">
              <dt>Upcoming dates</dt>
              <dd>{overview.due.length}</dd>
              <p>Found in available sources</p>
            </div>
            <div className="hub-stat">
              <dt>LEARN sources</dt>
              <dd>{ready}<span className="hub-stat__total"> / 5</span></dd>
              <p>Reading successfully</p>
            </div>
          </dl>
          <div
            className="hub-progress"
            role="progressbar"
            aria-label="LEARN sources available"
            aria-valuemin={0}
            aria-valuemax={5}
            aria-valuenow={ready}
            aria-valuetext={`${ready} of 5 sources available`}
          >
            <span style={{ width: Math.min(100, Math.max(0, ready * 20)) + "%" }} />
          </div>
          {!fullProfile && (
            <p className="hub-hint hub-hint--prominent">
              Quick view checks the calendar and announcements. Choose <b>Load full profile</b> to include assignments, grades and the course outline.
            </p>
          )}

          <section className="hub-panel" aria-labelledby={upcomingId}>
            <div className="hub-panel-head">
              <div>
                <h3 id={upcomingId}>Next up</h3>
                <p>Dates reported by the available LEARN sources.</p>
              </div>
              <span className="hub-meta">
                {overview.cached ? "Cached snapshot" : "Updated " + timeLabel(overview.checkedAt)}
              </span>
            </div>
            {overview.due.length ? (
              <ol className="hub-due-list">
                {overview.due.slice(0, 5).map((item, index) => (
                  <li className="hub-due-item" key={item.title + item.dueAt + index}>
                    <time className="hub-due-date" dateTime={item.dueAt || undefined}>{dateLabel(item.dueAt)}</time>
                    <div className="hub-due-body">
                      <strong>{item.title || "Untitled item"}</strong>
                      {smallText(item.description) && <span className="hub-due-desc">{smallText(item.description).slice(0, 180)}</span>}
                      <small>{item.origin || "LEARN"}</small>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="hub-empty">
                <span className="hub-empty__icon" aria-hidden="true">✓</span>
                <div>
                  <strong>No upcoming dates found</strong>
                  <p>The available sources returned no due dates. This does not guarantee that nothing is due.</p>
                </div>
              </div>
            )}
          </section>

          {overview.warnings.length > 0 && (
            <details className="hub-disclosure hub-disclosure--warning">
              <summary><span aria-hidden="true">!</span> {plural(overview.warnings.length, "source")} need attention</summary>
              <ul className="hub-detail-list">
                {overview.warnings.map(item => (
                  <li key={item.source}><strong>{item.source}</strong><span>{item.message}</span></li>
                ))}
              </ul>
            </details>
          )}
          <details className="hub-disclosure">
            <summary>Announcements, grades and course outline</summary>
            <div className="hub-details">
              <h4>Recent announcements</h4>
              {sources?.announcements?.state === "available" && sources.announcements.items.length ? (
                <ul className="hub-detail-list">
                  {sources.announcements.items.slice(0, 4).map((item, index) => (
                    <li key={String(item.id ?? index)}>
                      <strong>{smallText(item.title) || "Announcement"}</strong>
                      <span>{smallText(item.body).slice(0, 250)}</span>
                    </li>
                  ))}
                </ul>
              ) : <p>Not available from LEARN.</p>}

              <h4>Gradebook</h4>
              {sources?.grades?.state === "available" ? (
                sources.grades.items.length ? (
                  <ul className="hub-detail-list">
                    {sources.grades.items.slice(0, 8).map((item, index) => (
                      <li key={String(item.item ?? index)}>
                        <strong>{smallText(item.item) || "Assessment"}</strong>
                        <span>{smallText(item.grade) || "Not graded"}{smallText(item.weight) ? " · weight " + smallText(item.weight) : ""}</span>
                      </li>
                    ))}
                  </ul>
                ) : <p>The gradebook returned no entries.</p>
              ) : <p>{sources?.grades?.state === "not-checked" ? "Not loaded yet. Choose Load full profile." : "Gradebook not available from LEARN."}</p>}

              <h4>Course outline</h4>
              {sources?.outline?.state === "available" ? (
                <p>
                  {smallText(sources.outline.title) || "Course outline available"}
                  {sources.outline.url && <> · <a href={sources.outline.url} target="_blank" rel="noreferrer">Open official outline<span className="visually-hidden"> (opens in a new tab)</span></a></>}
                </p>
              ) : <p>{sources?.outline?.state === "not-checked" ? "Not loaded yet. Choose Load full profile." : "Course outline not available from LEARN."}</p>}
            </div>
          </details>
        </>
      )}

      <div className="hub-tools">
        <section className="hub-tool" aria-labelledby={examId}>
          <div className="hub-panel-head">
            <div>
              <span className="hub-step" aria-hidden="true">01</span>
              <h3 id={examId}>Exam prep</h3>
            </div>
          </div>
          <p className="hub-lede hub-lede--muted">Identify the scope, relevant lectures and assessment signals for an upcoming exam.</p>
          <button type="button" className="hub-btn hub-btn--primary" disabled={examLoading} aria-busy={examLoading} onClick={() => void prepareExam()}>
            {examLoading ? "Preparing study context…" : exam ? "Refresh exam context" : "Prepare exam study context"}
          </button>
          {examLoading && <p className="hub-inline-status" role="status">Scanning course materials through your local connector…</p>}
          {examError && (
            <div className="hub-alert hub-alert--inline" role="alert">
              <div><strong>Exam context unavailable</strong><p>{examError}</p></div>
              <button type="button" className="hub-btn hub-btn--small" onClick={() => void prepareExam()}>Retry</button>
            </div>
          )}
          {exam && (
            <div className="hub-result">
              <div className="hub-result-head">
                <span className="hub-badge" aria-hidden="true">✓</span>
                <div>
                  <h4 className="hub-result-title" tabIndex={-1} ref={examResultsRef}>Exam study context ready</h4>
                  <p role="status">{plural(examMaterials.length, "potentially relevant material")} · Assessment: {smallText(exam.context.assessment) || "requested exam"}</p>
                </div>
              </div>
              {examMaterials.length ? (
                <ul className="hub-match-list">
                  {examMaterials.slice(0, 7).map((item, index) => {
                    const topic = findTopic(item, topics);
                    const title = smallText(item.title ?? item.name) || "Course material " + (index + 1);
                    return (
                      <li className="hub-match" key={index}>
                        <div className="hub-match-body"><strong>{title}</strong></div>
                        {topic ? (
                          <button type="button" className="hub-btn hub-btn--small" aria-label={`Open ${title}`} onClick={() => onOpenTopic(topic)}>Open</button>
                        ) : <span className="hub-hint">Not in library</span>}
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="hub-empty hub-empty--compact">
                  <div><strong>No materials matched</strong><p>Try refreshing the context after more lectures are added.</p></div>
                </div>
              )}
              {examWarnings.length > 0 && <p className="hub-result-note">{plural(examWarnings.length, "source warning")} — exam coverage may be incomplete.</p>}
            </div>
          )}
        </section>

        <section className="hub-tool" aria-labelledby={searchId}>
          <div className="hub-panel-head">
            <div>
              <span className="hub-step" aria-hidden="true">02</span>
              <h3 id={searchId}>Search the whole course</h3>
            </div>
          </div>
          <p className="hub-lede hub-lede--muted">Find cited passages across multiple files with the existing LEARN index.</p>
          <form className="hub-search" onSubmit={event => void runSearch(event)} aria-busy={searching}>
            <div className="hub-field">
              <label htmlFor={queryId}>Search concepts across course materials</label>
              <div className="hub-search-row">
                <input
                  id={queryId}
                  value={query}
                  onChange={event => setQuery(event.target.value)}
                  aria-describedby={queryHintId}
                  placeholder="e.g. oblique triangles, Law of Cosines"
                  minLength={MIN_QUERY_LENGTH}
                  maxLength={200}
                  autoComplete="off"
                />
                <button type="submit" className="hub-btn hub-btn--primary" disabled={searching || query.trim().length < MIN_QUERY_LENGTH} aria-busy={searching}>
                  {searching ? "Searching…" : "Search"}
                </button>
              </div>
              <p className="hub-hint" id={queryHintId}>At least {MIN_QUERY_LENGTH} characters. The first search may need to download files.</p>
            </div>
          </form>
          {searching && <p className="hub-inline-status" role="status">Searching up to 12 lecture files through your local connector…</p>}
          {searchError && (
            <div className="hub-alert hub-alert--inline" role="alert">
              <div><strong>Search failed</strong><p>{searchError}</p></div>
              <button type="button" className="hub-btn hub-btn--small" onClick={() => void runSearchText(query.trim())}>Retry</button>
            </div>
          )}
          {search && (
            <div className="hub-result">
              <div className="hub-result-head">
                <span className="hub-badge" aria-hidden="true">⌕</span>
                <div>
                  <h4 className="hub-result-title" tabIndex={-1} ref={searchResultsRef}>Search results</h4>
                  <p role="status">{plural(materialResults.length, "cited passage")} for “{search.query}” · {search.search.indexedFiles ?? "Unknown"} indexed files, {search.search.failedFiles ?? "unknown"} failed</p>
                </div>
              </div>
              {materialResults.length ? (
                <ul className="hub-match-list">
                  {materialResults.slice(0, 8).map((item, index) => {
                    const topic = findTopic(item, topics);
                    const heading = smallText(item.title ?? item.filename ?? item.materialTitle ?? item.topicTitle) || "Result " + (index + 1);
                    const excerpt = excerptOf(item);
                    const page = item.page ?? item.pageNumber;
                    return (
                      <li className="hub-match" key={index}>
                        <div className="hub-match-body">
                          <strong>{heading}{page ? " · p. " + String(page) : ""}</strong>
                          <p>{excerpt || "Passage returned by the course index."}</p>
                        </div>
                        {topic ? (
                          <button type="button" className="hub-btn hub-btn--small" aria-label={`Open lecture ${heading}`} onClick={() => onOpenTopic(topic)}>Open lecture</button>
                        ) : <span className="hub-hint">Not in library</span>}
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="hub-empty hub-empty--compact">
                  <div><strong>No passages found</strong><p>Try a different phrase or a shorter keyword.</p></div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </article>
  );
}
