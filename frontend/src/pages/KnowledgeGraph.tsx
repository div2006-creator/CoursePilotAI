import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import cytoscape from 'cytoscape';
import dagre from 'cytoscape-dagre';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  GitBranch,
  Loader2,
  Maximize2,
  Pencil,
  RefreshCw,
  Sparkles,
  X,
} from 'lucide-react';
import {
  Course,
  TopicDetail,
  TopicGraphData,
  TopicGraphEdge,
  TopicGraphNode,
  TopicUpdatePayload,
} from '../types';
import { courseService } from '../services/courseService';
import {
  extractTopics,
  getCourseTopics,
  getTopicById,
  getTopicGraph,
  updateTopic,
} from '../services/topicService';
import { extractApiErrorMessage } from '../services/api';
import { EditTopicModal } from '../components/topic/EditTopicModal';

// Register dagre layout extension
try {
  cytoscape.use(dagre);
} catch {
  // Already registered
}

interface SelectedNodeInfo {
  id: string;
  label: string;
  difficulty: string;
  unit: string | null;
  description: string | null;
  source_type: string;
  mastery_status: string;
  mastery_score: number | null;
}

const STATUS_LABELS: Record<string, string> = {
  strong: 'Strong',
  learning: 'Learning',
  weak: 'Weak',
  not_assessed: 'Not Assessed',
};

export const KnowledgeGraph: React.FC = () => {
  const { courseId: routeCourseId } = useParams<{ courseId?: string }>();
  const [searchParams] = useSearchParams();
  const queryCourseId = searchParams.get('course_id') || '';
  const navigate = useNavigate();

  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    routeCourseId || queryCourseId || ''
  );

  const [graphData, setGraphData] = useState<TopicGraphData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRebuilding, setIsRebuilding] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [filterDifficulty, setFilterDifficulty] = useState<string>('all');
  const [filterUnit, setFilterUnit] = useState<string>('all');
  const [availableUnits, setAvailableUnits] = useState<string[]>([]);

  const [selectedNode, setSelectedNode] = useState<SelectedNodeInfo | null>(null);
  const [selectedTopicDetail, setSelectedTopicDetail] = useState<TopicDetail | null>(null);
  const [editingTopic, setEditingTopic] = useState<TopicDetail | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<cytoscape.Core | null>(null);

  // 1. Load courses on mount
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await courseService.getCourses();
        const courseList = res.data.courses;
        setCourses(courseList);
        if (!selectedCourseId && courseList.length > 0) {
          setSelectedCourseId(courseList[0].id);
        } else if (courseList.length === 0) {
          setIsLoading(false);
        }
      } catch (err) {
        console.error('Failed to load courses', err);
        setErrorMessage(extractApiErrorMessage(err, 'Failed to load courses.'));
        setIsLoading(false);
      }
    };
    void fetchCourses();
  }, [selectedCourseId]);

  // Sync route/query course id
  useEffect(() => {
    const targetId = routeCourseId || queryCourseId;
    if (targetId && targetId !== selectedCourseId) {
      setSelectedCourseId(targetId);
    }
  }, [routeCourseId, queryCourseId, selectedCourseId]);

  // 2. Fetch Graph Data
  const fetchGraph = useCallback(async (courseId: string) => {
    setIsLoading(true);
    setErrorMessage(null);
    setSelectedNode(null);
    setSelectedTopicDetail(null);

    try {
      const [graphRes, topicsRes] = await Promise.all([
        getTopicGraph(courseId),
        getCourseTopics(courseId),
      ]);

      setGraphData(graphRes.data);

      const units = topicsRes.data.units
        .map((u) => u.unit_name)
        .filter((name): name is string => Boolean(name));
      setAvailableUnits(Array.from(new Set(units)));
      setFilterUnit('all');
      setFilterDifficulty('all');
    } catch (err) {
      setErrorMessage(extractApiErrorMessage(err, 'Failed to load knowledge graph.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedCourseId) {
      void fetchGraph(selectedCourseId);
    }
  }, [selectedCourseId, fetchGraph]);

  const handleRebuildFromSyllabus = async () => {
    if (!selectedCourseId) return;
    setIsRebuilding(true);
    setErrorMessage(null);
    setActionNotice(null);
    try {
      const res = await extractTopics(selectedCourseId, true);
      setActionNotice(
        `Knowledge graph rebuilt from syllabus: ${res.data.units_extracted} units, ${res.data.topics_created} topics, and ${res.data.prerequisites_created} prerequisite links.`
      );
      await fetchGraph(selectedCourseId);
    } catch (err) {
      setErrorMessage(
        extractApiErrorMessage(
          err,
          'Could not rebuild knowledge graph. Ensure a syllabus PDF is uploaded and processed for this course.'
        )
      );
    } finally {
      setIsRebuilding(false);
    }
  };

  // 3. Initialize Cytoscape
  useEffect(() => {
    if (!containerRef.current || !graphData || graphData.nodes.length === 0) return;

    if (cyRef.current) {
      cyRef.current.destroy();
    }

    // Compute node degrees so genuine graph hubs can be emphasized visually
    const degreeCount = new Map<string, number>();
    graphData.edges.forEach((edge) => {
      degreeCount.set(edge.source, (degreeCount.get(edge.source) || 0) + 1);
      degreeCount.set(edge.target, (degreeCount.get(edge.target) || 0) + 1);
    });
    const maxDegree = Math.max(0, ...Array.from(degreeCount.values()));

    const elements = [
      ...graphData.nodes.map((node: TopicGraphNode) => {
        const status = (node.mastery_status || 'not_assessed').toLowerCase();
        const statusText = STATUS_LABELS[status] || 'Not Assessed';
        const degree = degreeCount.get(node.id) || 0;
        const isCentral = maxDegree >= 3 && degree === maxDegree;

        return {
          data: {
            id: node.id,
            label: `${node.label}\n(${statusText})`,
            rawName: node.label,
            difficulty: node.difficulty,
            status,
            isCentral,
            nodeRaw: node,
          },
        };
      }),
      ...graphData.edges.map((edge: TopicGraphEdge) => ({
        data: {
          id: `${edge.source}-${edge.target}`,
          source: edge.source,
          target: edge.target,
          confidence: `${Math.round(edge.confidence * 100)}%`,
          edgeRaw: edge,
        },
      })),
    ];

    const cy = cytoscape({
      container: containerRef.current,
      elements,
      boxSelectionEnabled: false,
      autounselectify: false,
      style: [
        {
          selector: 'node',
          style: {
            label: 'data(label)',
            'font-family': 'Inter, system-ui, sans-serif',
            'font-size': '11px',
            'font-weight': 600,
            color: '#334155',
            'text-valign': 'center',
            'text-halign': 'center',
            'text-wrap': 'wrap',
            'text-max-width': '115px',
            shape: 'ellipse',
            width: 92,
            height: 92,
            padding: '10px',
            'background-color': '#f1f5f9',
            'border-width': '2.5px',
            'border-color': '#94a3b8',
            'transition-property': 'background-color, border-color, transform',
            'transition-duration': 150,
          },
        },
        {
          selector: 'node[status = "not_assessed"]',
          style: {
            'background-color': '#f1f5f9',
            'border-color': '#94a3b8',
            color: '#334155',
          },
        },
        {
          selector: 'node[status = "strong"]',
          style: {
            'background-color': '#d1fae5',
            'border-color': '#10b981',
            color: '#065f46',
          },
        },
        {
          selector: 'node[status = "learning"]',
          style: {
            'background-color': '#fef3c7',
            'border-color': '#f59e0b',
            color: '#92400e',
          },
        },
        {
          selector: 'node[status = "weak"]',
          style: {
            'background-color': '#ffe4e6',
            'border-color': '#f43f5e',
            color: '#9f1239',
          },
        },
        {
          selector: 'node[?isCentral]',
          style: {
            width: 108,
            height: 108,
            'border-width': '4px',
            'font-weight': 700,
            'font-size': '12px',
          },
        },
        {
          selector: 'node:selected',
          style: {
            'border-width': '4px',
            'border-color': '#6366f1',
            'background-color': '#ede9fe',
            color: '#4c1d95',
          },
        },
        {
          selector: 'edge',
          style: {
            width: 2.2,
            'line-color': '#cbd5e1',
            'target-arrow-color': '#6366f1',
            'target-arrow-shape': 'triangle',
            'curve-style': 'bezier',
            'arrow-scale': 1.1,
            label: 'data(confidence)',
            'font-size': '8px',
            'font-weight': 600,
            color: '#64748b',
            'text-background-color': '#ffffff',
            'text-background-opacity': 0.85,
            'text-background-padding': '2px',
            'text-background-shape': 'roundrectangle',
          },
        },
        {
          selector: 'edge:selected',
          style: {
            width: 3,
            'line-color': '#6366f1',
            'target-arrow-color': '#6366f1',
          },
        },
      ],
    });

    const hasEdges = graphData.edges.length > 0;
    try {
      if (hasEdges) {
        (cy as any)
          .layout({
            name: 'dagre',
            rankDir: 'LR',
            nodeSep: 55,
            rankSep: 95,
            padding: 30,
            animate: true,
            animationDuration: 300,
          })
          .run();
      } else {
        cy.layout({
          name: 'grid',
          padding: 30,
          avoidOverlap: true,
          condense: true,
        }).run();
      }
    } catch {
      cy.layout({
        name: 'breadthfirst',
        directed: true,
        padding: 30,
        spacingFactor: 1.25,
      }).run();
    }

    cy.on('tap', 'node', (evt) => {
      const node = evt.target;
      const raw = node.data('nodeRaw') as TopicGraphNode;
      setSelectedNode({
        id: raw.id,
        label: raw.label,
        difficulty: raw.difficulty,
        unit: raw.unit || null,
        description: raw.description || null,
        source_type: raw.source_type,
        mastery_status: raw.mastery_status || 'not_assessed',
        mastery_score: raw.mastery_score ?? null,
      });
    });

    cy.on('tap', (evt) => {
      if (evt.target === cy) {
        setSelectedNode(null);
      }
    });

    cyRef.current = cy;

    return () => {
      cy.destroy();
      cyRef.current = null;
    };
  }, [graphData]);

  // 4. Fetch detail when node selected
  useEffect(() => {
    if (!selectedNode) {
      setSelectedTopicDetail(null);
      return;
    }
    const fetchDetail = async () => {
      try {
        const res = await getTopicById(selectedNode.id);
        setSelectedTopicDetail(res.data);
      } catch (err) {
        console.error('Failed to load topic details', err);
      }
    };
    void fetchDetail();
  }, [selectedNode]);

  // 5. Apply filters to both nodes and edges
  useEffect(() => {
    if (!cyRef.current || !graphData) return;
    const cy = cyRef.current;

    cy.batch(() => {
      const visibleIds = new Set<string>();
      cy.nodes().forEach((n) => {
        const raw = n.data('nodeRaw') as TopicGraphNode;
        let visible = true;
        if (filterDifficulty !== 'all' && raw.difficulty !== filterDifficulty) {
          visible = false;
        }
        if (filterUnit !== 'all' && raw.unit !== filterUnit) {
          visible = false;
        }
        if (visible) {
          n.style('display', 'element');
          visibleIds.add(raw.id);
        } else {
          n.style('display', 'none');
        }
      });

      cy.edges().forEach((e) => {
        const rawEdge = e.data('edgeRaw') as TopicGraphEdge;
        const showEdge = visibleIds.has(rawEdge.source) && visibleIds.has(rawEdge.target);
        e.style('display', showEdge ? 'element' : 'none');
      });
    });
  }, [filterDifficulty, filterUnit, graphData]);

  const handleUpdateTopic = async (payload: TopicUpdatePayload) => {
    if (!editingTopic || !selectedCourseId) return;
    try {
      await updateTopic(editingTopic.id, payload);
      setEditingTopic(null);
      await fetchGraph(selectedCourseId);
    } catch (err) {
      console.error('Failed to update topic', err);
    }
  };

  const performancePercent =
    selectedNode?.mastery_score !== null && selectedNode?.mastery_score !== undefined
      ? Math.round(selectedNode.mastery_score)
      : null;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center space-x-2 text-xs text-slate-500 font-medium">
            <Link
              to={selectedCourseId ? `/courses/${selectedCourseId}` : '/courses'}
              className="hover:text-indigo-600 transition-colors flex items-center space-x-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Course</span>
            </Link>
            <span>/</span>
            <span>Knowledge Graph</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex items-center space-x-2">
            <span>Topic Knowledge Graph</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Explore syllabus prerequisite dependencies and track mastery across course units.
          </p>
        </div>

        {/* Legend pills */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
            <span>Strong</span>
          </div>
          <div className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-xs font-semibold text-amber-700 dark:text-amber-300">
            <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
            <span>Learning</span>
          </div>
          <div className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs font-semibold text-rose-700 dark:text-rose-300">
            <span className="w-2 h-2 rounded-full bg-rose-500 inline-block" />
            <span>Weak</span>
          </div>
          <div className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <span className="w-2 h-2 rounded-full bg-slate-400 inline-block" />
            <span>Not Assessed</span>
          </div>
        </div>
      </div>

      {/* Filter and Course Picker Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto min-w-0">
          <select
            value={selectedCourseId}
            onChange={(e) => {
              setSelectedCourseId(e.target.value);
              setActionNotice(null);
            }}
            className="w-full sm:w-auto max-w-full min-w-0 truncate rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>

          {availableUnits.length > 0 && (
            <select
              value={filterUnit}
              onChange={(e) => setFilterUnit(e.target.value)}
              className="w-full sm:w-auto max-w-full min-w-0 truncate rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              <option value="all">All Syllabus Units ({availableUnits.length})</option>
              {availableUnits.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          )}

          <select
            value={filterDifficulty}
            onChange={(e) => setFilterDifficulty(e.target.value)}
            className="w-full sm:w-auto max-w-full min-w-0 truncate rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            <option value="all">All Difficulties</option>
            <option value="easy">Easy / Foundational</option>
            <option value="medium">Medium / Core</option>
            <option value="hard">Hard / Advanced</option>
          </select>

          {graphData && graphData.nodes.length > 0 && (
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {graphData.total_nodes} topics • {graphData.total_edges} links
            </span>
          )}
        </div>

        <div className="flex items-center space-x-2">
          {selectedCourseId && (
            <button
              type="button"
              onClick={() => void handleRebuildFromSyllabus()}
              disabled={isRebuilding || isLoading}
              className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors disabled:opacity-50"
              title="Re-extract topics and prerequisite edges directly from uploaded syllabus documents"
            >
              {isRebuilding ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span>{isRebuilding ? 'Rebuilding...' : 'Rebuild from Syllabus'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => cyRef.current?.fit(undefined, 30)}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            title="Fit to screen"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => selectedCourseId && void fetchGraph(selectedCourseId)}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            title="Refresh graph"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {actionNotice && (
        <div
          role="status"
          className="flex items-center justify-between rounded-2xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-xs font-medium text-emerald-800 dark:text-emerald-200"
        >
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{actionNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionNotice(null)}
            className="p-1 rounded hover:bg-emerald-100 dark:hover:bg-emerald-900/40"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Canvas and Side Drawer */}
      {isLoading || isRebuilding ? (
        <div className="h-[600px] bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-slate-500">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mb-2" />
          <p className="text-sm font-semibold">
            {isRebuilding
              ? 'Extracting full syllabus units and prerequisite links...'
              : 'Loading interactive Knowledge Graph...'}
          </p>
        </div>
      ) : errorMessage ? (
        <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-red-200 dark:border-red-900/50 text-center">
          <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{errorMessage}</p>
        </div>
      ) : !graphData || graphData.nodes.length === 0 ? (
        <div className="h-[460px] bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center p-8">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 flex items-center justify-center mb-3">
            <GitBranch className="w-6 h-6" />
          </div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            No topics in this course&apos;s knowledge graph yet
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mt-1">
            Upload your syllabus PDF in the course page and extract topics to map all units and prerequisite dependencies.
          </p>
          <div className="mt-5 flex items-center gap-3">
            {selectedCourseId && (
              <button
                type="button"
                onClick={() => void handleRebuildFromSyllabus()}
                className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                <span>Extract from Syllabus</span>
              </button>
            )}
            <Link
              to={selectedCourseId ? `/courses/${selectedCourseId}` : '/courses'}
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              <span>Open Course</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="relative w-full h-[460px] sm:h-[560px] lg:h-[620px] rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden flex">
          {/* Cytoscape Canvas */}
          <div
            ref={containerRef}
            className="flex-1 h-full w-full bg-[#f8fafc] dark:bg-[#0b1021] cursor-grab active:cursor-grabbing"
          />

          {/* Right Topic Details Drawer (Bottom Sheet on mobile, side panel on md+) */}
          {selectedNode && (
            <aside
              className="absolute inset-x-0 bottom-0 max-h-[75%] rounded-t-2xl md:rounded-t-none md:static md:max-h-none md:w-80 lg:w-96 border-t md:border-t-0 md:border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 overflow-y-auto shadow-xl z-10 flex flex-col justify-between"
              aria-label="Topic details"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider block">
                      Topic Details
                    </span>
                    <h2 className="text-lg font-black text-slate-900 dark:text-white leading-snug mt-0.5">
                      {selectedNode.label}
                    </h2>
                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                      {selectedNode.unit && (
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                          {selectedNode.unit}
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 capitalize">
                        {selectedNode.difficulty}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedNode(null)}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Description */}
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {selectedNode.description || 'No description provided for this syllabus topic.'}
                </p>

                {/* Prerequisites */}
                <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                    Prerequisites:
                  </span>
                  {selectedTopicDetail?.prerequisites &&
                  selectedTopicDetail.prerequisites.length > 0 ? (
                    <div className="space-y-1.5">
                      {selectedTopicDetail.prerequisites.map((p) => (
                        <div key={p.id} className="text-xs">
                          <div className="flex items-center space-x-1.5 text-emerald-600 dark:text-emerald-400 font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5 fill-emerald-500 text-white shrink-0" />
                            <span>{p.name}</span>
                          </div>
                          {p.reason && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 pl-5 mt-0.5">
                              {p.reason}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      None — foundational syllabus topic
                    </p>
                  )}
                </div>

                {/* Dependent / Unlocks */}
                {selectedTopicDetail?.dependents && selectedTopicDetail.dependents.length > 0 && (
                  <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                      Unlocks Next:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedTopicDetail.dependents.map((d) => (
                        <span
                          key={d.id}
                          className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300"
                        >
                          {d.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Subtopics */}
                {selectedTopicDetail?.subtopics && selectedTopicDetail.subtopics.length > 0 && (
                  <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                      Syllabus Subtopics ({selectedTopicDetail.subtopics.length}):
                    </span>
                    <ul className="space-y-1 list-disc list-inside text-[11px] text-slate-600 dark:text-slate-400">
                      {selectedTopicDetail.subtopics.map((sub) => (
                        <li key={sub.id}>{sub.name}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Performance Gauge */}
                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-500 dark:text-slate-400">Your Performance</span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {STATUS_LABELS[selectedNode.mastery_status] || 'Not Assessed'}
                    </span>
                  </div>
                  <div className="text-2xl font-black text-slate-900 dark:text-white">
                    {performancePercent !== null ? `${performancePercent}%` : 'Not Assessed'}
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-indigo-600 transition-all"
                      style={{ width: `${performancePercent ?? 0}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-6 mt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    navigate(
                      `/tutor?course_id=${selectedCourseId}&topic_id=${selectedNode.id}`
                    );
                  }}
                  className="w-full inline-flex items-center justify-center space-x-2 py-3 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-md shadow-indigo-500/20 active:scale-95 transition-all"
                >
                  <span>Start Learning</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (selectedTopicDetail) setEditingTopic(selectedTopicDetail);
                  }}
                  disabled={!selectedTopicDetail}
                  className="w-full inline-flex items-center justify-center space-x-1.5 py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit Topic Details</span>
                </button>
              </div>
            </aside>
          )}
        </div>
      )}

      {editingTopic && (
        <EditTopicModal
          isOpen={Boolean(editingTopic)}
          topic={editingTopic}
          onClose={() => setEditingTopic(null)}
          onSubmit={handleUpdateTopic}
        />
      )}
    </div>
  );
};

export default KnowledgeGraph;
