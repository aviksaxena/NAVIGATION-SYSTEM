'use client';

import { useEffect, useRef, useState } from 'react';

interface NodeState {
  isVisited: boolean;
  isExploring: boolean;
  isInPath: boolean;
}

interface AlgorithmResult {
  path: string[];
  distance: number;
  visitOrder: string[];
  visitedCount: number;
  algorithm: string;
  reasoning?: string[];
}

interface MSTEdge {
  from: string;
  to: string;
  weight: number;
}

interface MSTResult {
  edges: MSTEdge[];
  totalWeight: number;
  nodeCount: number;
  edgeCount: number;
  algorithm: string;
  reasoning?: string[];
}

const NODE_LABELS = {
  abstract: { A: 'A', B: 'B', C: 'C', D: 'D' },
  realworld: { A: 'Hostel', B: 'Library', C: 'Lab', D: 'Canteen' },
};

const GRAPH = {
  nodes: {
    A: { x: 100, y: 250, label: 'A', heuristic: 6 },
    B: { x: 300, y: 100, label: 'B', heuristic: 4 },
    C: { x: 300, y: 400, label: 'C', heuristic: 5 },
    D: { x: 500, y: 250, label: 'D', heuristic: 0 },
  },
  edges: [
    { from: 'A', to: 'B', weight: 4 },
    { from: 'A', to: 'C', weight: 2 },
    { from: 'B', to: 'D', weight: 5 },
    { from: 'C', to: 'D', weight: 8 },
  ],
};

const ADJACENCY_LIST: Record<string, Array<{ node: string; weight: number }>> = {
  A: [
    { node: 'B', weight: 4 },
    { node: 'C', weight: 2 },
  ],
  B: [
    { node: 'A', weight: 4 },
    { node: 'D', weight: 5 },
  ],
  C: [
    { node: 'A', weight: 2 },
    { node: 'D', weight: 8 },
  ],
  D: [
    { node: 'B', weight: 5 },
    { node: 'C', weight: 8 },
  ],
};

const COLORS = {
  unvisited: '#3B82F6',
  visited: '#FBBF24',
  exploring: '#EF4444',
  path: '#10B981',
  edge: '#64748B',
  nodeStroke: '#E2E8F0',
};

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const thinkingPanelRef = useRef<HTMLDivElement>(null);
  const reasoningPanelRef = useRef<HTMLDivElement>(null);
  const [nodeStates, setNodeStates] = useState<Record<string, NodeState>>({});
  const [isAnimating, setIsAnimating] = useState(false);
  const [result, setResult] = useState<AlgorithmResult | null>(null);
  const [comparisonResults, setComparisonResults] = useState<AlgorithmResult[]>([]);
  const [sourceNode, setSourceNode] = useState('A');
  const [destNode, setDestNode] = useState('D');
  const [thinkingLogs, setThinkingLogs] = useState<string[]>([]);
  const [reasoningLogs, setReasoningLogs] = useState<string[]>([]);
  const [newEdgeFrom, setNewEdgeFrom] = useState('A');
  const [newEdgeTo, setNewEdgeTo] = useState('B');
  const [newEdgeWeight, setNewEdgeWeight] = useState('5');
  const [mode, setMode] = useState<'abstract' | 'realworld'>('abstract');
  const [mstResults, setMSTResults] = useState<MSTResult[]>([]);
  const [algorithmCategory, setAlgorithmCategory] = useState<'pathfinding' | 'mst'>('pathfinding');
  const [failureWarnings, setFailureWarnings] = useState<string[]>([]);

  useEffect(() => {
    const initialStates: Record<string, NodeState> = {};
    Object.keys(GRAPH.nodes).forEach((node) => {
      initialStates[node] = { isVisited: false, isExploring: false, isInPath: false };
    });
    setNodeStates(initialStates);
  }, []);

  useEffect(() => {

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (rect) {
        canvas.width = rect.width;
        canvas.height = Math.max(500, rect.height);
      }
    };

    resizeCanvas();
    drawGraph(ctx);

    const handleResize = () => {
      resizeCanvas();
      drawGraph(ctx);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [nodeStates]);

  const drawGraph = (ctx: CanvasRenderingContext2D) => {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    drawEdges(ctx);
    drawNodes(ctx);
  };

  const drawEdges = (ctx: CanvasRenderingContext2D) => {
    ctx.strokeStyle = COLORS.edge;
    ctx.lineWidth = 2;
    ctx.fillStyle = '#94A3B8';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    GRAPH.edges.forEach((edge) => {
      const fromNode = GRAPH.nodes[edge.from as keyof typeof GRAPH.nodes];
      const toNode = GRAPH.nodes[edge.to as keyof typeof GRAPH.nodes];

      ctx.beginPath();
      ctx.moveTo(fromNode.x, fromNode.y);
      ctx.lineTo(toNode.x, toNode.y);
      ctx.stroke();

      const midX = (fromNode.x + toNode.x) / 2;
      const midY = (fromNode.y + toNode.y) / 2;

      ctx.fillStyle = '#1E293B';
      ctx.fillRect(midX - 12, midY - 10, 24, 20);

      ctx.fillStyle = '#94A3B8';
      ctx.fillText(String(edge.weight), midX, midY);
    });
  };

  const drawNodes = (ctx: CanvasRenderingContext2D) => {
    const nodeRadius = 35;

    Object.entries(GRAPH.nodes).forEach(([nodeId, pos]) => {
      const state = nodeStates[nodeId];

      ctx.beginPath();
      ctx.arc(pos.x, pos.y, nodeRadius, 0, Math.PI * 2);
      ctx.fillStyle = getNodeColor(nodeId, state);
      ctx.fill();

      ctx.strokeStyle = COLORS.nodeStroke;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 18px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(nodeId, pos.x, pos.y);
    });
  };

  const getNodeColor = (nodeId: string, state: NodeState | undefined) => {
    if (!state) return COLORS.unvisited;
    if (state.isExploring) return COLORS.exploring;
    if (state.isInPath) return COLORS.path;
    if (state.isVisited) return COLORS.visited;
    return COLORS.unvisited;
  };

  const dijkstra = (source: string, destination: string): AlgorithmResult => {
    const distances: Record<string, number> = {};
    const previous: Record<string, string | null> = {};
    const unvisited = new Set(Object.keys(GRAPH.nodes));
    const visited = new Set<string>();
    const visitOrder: string[] = [];

    Object.keys(GRAPH.nodes).forEach((node) => {
      distances[node] = Infinity;
      previous[node] = null;
    });
    distances[source] = 0;
    addThinkingLog(`Starting Dijkstra from ${source}`);
    addThinkingLog(`Initialize: ${source} = 0, others = ∞`);

    while (unvisited.size > 0) {
      let current: string | null = null;
      let minDistance = Infinity;

      unvisited.forEach((node) => {
        if (distances[node] < minDistance) {
          minDistance = distances[node];
          current = node;
        }
      });

      if (current === null) break;

      unvisited.delete(current);
      visited.add(current);
      visitOrder.push(current);
      addThinkingLog(`Current node: ${current} (distance: ${current === source ? 0 : distances[current]})`);

      if (current === destination) {
        addThinkingLog(`Destination reached: ${destination}`);
        break;
      }

      ADJACENCY_LIST[current].forEach((neighbor) => {
        if (!visited.has(neighbor.node)) {
          const newDistance = distances[current!] + neighbor.weight;
          if (newDistance < distances[neighbor.node]) {
            distances[neighbor.node] = newDistance;
            previous[neighbor.node] = current;
            addThinkingLog(`Update: ${neighbor.node} = ${newDistance} (via ${current})`);
          }
        }
      });
    }

    const path: string[] = [];
    let current: string | null = destination;
    while (current !== null) {
      path.unshift(current);
      current = previous[current];
    }

    return {
      path,
      distance: distances[destination],
      visitOrder,
      visitedCount: visited.size,
      algorithm: 'Dijkstra',
    };
  };

  const bfs = (source: string, destination: string): AlgorithmResult => {
    const visited = new Set([source]);
    const queue = [source];
    const previous: Record<string, string | null> = { [source]: null };
    const visitOrder = [source];
    addThinkingLog(`Starting BFS from ${source}`);
    addThinkingLog(`Queue: [${source}]`);

    while (queue.length > 0) {
      const current = queue.shift()!;
      addThinkingLog(`Exploring: ${current}`);

      if (current === destination) {
        addThinkingLog(`Destination reached: ${destination}`);
        break;
      }

      ADJACENCY_LIST[current].forEach((neighbor) => {
        if (!visited.has(neighbor.node)) {
          visited.add(neighbor.node);
          queue.push(neighbor.node);
          previous[neighbor.node] = current;
          visitOrder.push(neighbor.node);
          addThinkingLog(`Added to queue: ${neighbor.node} (from ${current})`);
        }
      });
    }

    const path: string[] = [];
    let current: string | null = destination;
    let totalDistance = 0;

    while (current !== null) {
      path.unshift(current);
      if (previous[current] !== null) {
        const edge = ADJACENCY_LIST[current].find((n) => n.node === previous[current]);
        if (edge) totalDistance += edge.weight;
      }
      current = previous[current];
    }

    return {
      path,
      distance: totalDistance,
      visitOrder,
      visitedCount: visited.size,
      algorithm: 'BFS',
    };
  };

  const dfs = (source: string, destination: string): AlgorithmResult => {
    const visited = new Set<string>();
    const previous: Record<string, string | null> = { [source]: null };
    const visitOrder: string[] = [];
    addThinkingLog(`Starting DFS from ${source}`);

    const dfsHelper = (node: string): boolean => {
      visited.add(node);
      visitOrder.push(node);
      addThinkingLog(`Visiting: ${node}`);

      if (node === destination) {
        addThinkingLog(`Destination reached: ${destination}`);
        return true;
      }

      for (const neighbor of ADJACENCY_LIST[node]) {
        if (!visited.has(neighbor.node)) {
          previous[neighbor.node] = node;
          addThinkingLog(`Exploring neighbor: ${neighbor.node} (from ${node})`);
          if (dfsHelper(neighbor.node)) return true;
        }
      }

      addThinkingLog(`Backtracking from ${node}`);
      return false;
    };

    dfsHelper(source);

    const path: string[] = [];
    let current: string | null = destination;
    let totalDistance = 0;

    while (current !== null && current !== undefined) {
      path.unshift(current);
      if (previous[current] !== null && previous[current] !== undefined) {
        const edge = ADJACENCY_LIST[current].find((n) => n.node === previous[current]);
        if (edge) totalDistance += edge.weight;
      }
      current = previous[current];
    }

    return {
      path,
      distance: totalDistance,
      visitOrder,
      visitedCount: visited.size,
      algorithm: 'DFS',
    };
  };

  const aStar = (source: string, destination: string): AlgorithmResult => {
    const openSet = new Set([source]);
    const closedSet = new Set<string>();
    const gScore: Record<string, number> = {};
    const fScore: Record<string, number> = {};
    const previous: Record<string, string | null> = {};
    const visitOrder: string[] = [];
    const reasoning: string[] = [];

    Object.keys(GRAPH.nodes).forEach((node) => {
      gScore[node] = Infinity;
      fScore[node] = Infinity;
      previous[node] = null;
    });

    gScore[source] = 0;
    fScore[source] = GRAPH.nodes[source as keyof typeof GRAPH.nodes].heuristic;
    addThinkingLog(`A* starting from ${source}`);
    reasoning.push(`Initialize: g(${source})=0, f(${source})=${fScore[source]}`);

    while (openSet.size > 0) {
      let current = source;
      let lowestF = Infinity;

      openSet.forEach((node) => {
        if (fScore[node] < lowestF) {
          lowestF = fScore[node];
          current = node;
        }
      });

      if (current === destination) {
        reasoning.push(`Destination reached: ${destination}`);
        break;
      }

      openSet.delete(current);
      closedSet.add(current);
      visitOrder.push(current);
      const nodeLabel = getNodeLabel(current);
      reasoning.push(`A* selected ${nodeLabel} (f(n)=${fScore[current].toFixed(1)})`);
      addThinkingLog(`A* selected ${current} (f(n)=${fScore[current].toFixed(1)})`);

      ADJACENCY_LIST[current].forEach((neighbor) => {
        if (closedSet.has(neighbor.node)) return;

        const tentativeG = gScore[current] + neighbor.weight;
        if (!openSet.has(neighbor.node)) {
          openSet.add(neighbor.node);
        } else if (tentativeG >= gScore[neighbor.node]) {
          return;
        }

        previous[neighbor.node] = current;
        gScore[neighbor.node] = tentativeG;
        const h = GRAPH.nodes[neighbor.node as keyof typeof GRAPH.nodes].heuristic;
        fScore[neighbor.node] = gScore[neighbor.node] + h;
        reasoning.push(`Update ${neighbor.node}: g=${tentativeG}, h=${h}, f=${fScore[neighbor.node]}`);
      });
    }

    const path: string[] = [];
    let current: string | null = destination;
    let totalDistance = 0;

    while (current !== null) {
      path.unshift(current);
      if (previous[current] !== null) {
        const edge = ADJACENCY_LIST[current].find((n) => n.node === previous[current]);
        if (edge) totalDistance += edge.weight;
      }
      current = previous[current];
    }

    return {
      path,
      distance: path.length > 1 ? totalDistance : Infinity,
      visitOrder,
      visitedCount: visitOrder.length,
      algorithm: 'A*',
      reasoning,
    };
  };

  const greedyBestFirst = (source: string, destination: string): AlgorithmResult => {
    const visited = new Set<string>();
    const previous: Record<string, string | null> = {};
    const visitOrder: string[] = [];
    const reasoning: string[] = [];

    Object.keys(GRAPH.nodes).forEach((node) => {
      previous[node] = null;
    });

    const openSet = [source];
    addThinkingLog(`Greedy Best-First starting from ${source}`);
    reasoning.push(`Initialize: start with ${getNodeLabel(source)}`);

    while (openSet.length > 0) {
      openSet.sort((a, b) => {
        const hA = GRAPH.nodes[a as keyof typeof GRAPH.nodes].heuristic;
        const hB = GRAPH.nodes[b as keyof typeof GRAPH.nodes].heuristic;
        return hA - hB;
      });

      const current = openSet.shift()!;

      if (visited.has(current)) continue;
      visited.add(current);
      visitOrder.push(current);

      const h = GRAPH.nodes[current as keyof typeof GRAPH.nodes].heuristic;
      reasoning.push(`Greedy selected ${getNodeLabel(current)} (h(n)=${h})`);
      addThinkingLog(`Greedy selected ${current} (h(n)=${h})`);

      if (current === destination) {
        reasoning.push(`Destination reached: ${getNodeLabel(destination)}`);
        break;
      }

      ADJACENCY_LIST[current].forEach((neighbor) => {
        if (!visited.has(neighbor.node)) {
          previous[neighbor.node] = current;
          openSet.push(neighbor.node);
        }
      });
    }

    const path: string[] = [];
    let current: string | null = destination;
    let totalDistance = 0;

    while (current !== null) {
      path.unshift(current);
      if (previous[current] !== null) {
        const edge = ADJACENCY_LIST[current].find((n) => n.node === previous[current]);
        if (edge) totalDistance += edge.weight;
      }
      current = previous[current];
    }

    return {
      path,
      distance: path.length > 1 ? totalDistance : Infinity,
      visitOrder,
      visitedCount: visited.size,
      algorithm: 'Greedy Best-First',
      reasoning,
    };
  };

  const prims = (): MSTResult => {
    const inMST = new Set<string>();
    const mstEdges: MSTEdge[] = [];
    const reasoning: string[] = [];
    let totalWeight = 0;

    const startNode = Object.keys(GRAPH.nodes)[0];
    inMST.add(startNode);
    addThinkingLog(`Prim's starting from ${startNode}`);
    reasoning.push(`Initialize MST with ${getNodeLabel(startNode)}`);

    while (inMST.size < Object.keys(GRAPH.nodes).length) {
      let minEdge: { from: string; to: string; weight: number } | null = null;
      let minWeight = Infinity;

      inMST.forEach((node) => {
        ADJACENCY_LIST[node].forEach((neighbor) => {
          if (!inMST.has(neighbor.node) && neighbor.weight < minWeight) {
            minWeight = neighbor.weight;
            minEdge = { from: node, to: neighbor.node, weight: neighbor.weight };
          }
        });
      });

      if (!minEdge) break;

      inMST.add(minEdge.to);
      mstEdges.push(minEdge);
      totalWeight += minEdge.weight;
      reasoning.push(`Prim added ${getNodeLabel(minEdge.from)}-${getNodeLabel(minEdge.to)} (weight: ${minEdge.weight})`);
      addThinkingLog(`Prim added ${minEdge.from}-${minEdge.to} (weight: ${minEdge.weight}), total: ${totalWeight}`);
    }

    return {
      edges: mstEdges,
      totalWeight,
      nodeCount: inMST.size,
      edgeCount: mstEdges.length,
      algorithm: 'Prim',
      reasoning,
    };
  };

  const kruskal = (): MSTResult => {
    const parent: Record<string, string> = {};
    const mstEdges: MSTEdge[] = [];
    const reasoning: string[] = [];
    let totalWeight = 0;

    Object.keys(GRAPH.nodes).forEach((node) => {
      parent[node] = node;
    });

    const find = (x: string): string => {
      if (parent[x] !== x) {
        parent[x] = find(parent[x]);
      }
      return parent[x];
    };

    const union = (x: string, y: string): boolean => {
      const rootX = find(x);
      const rootY = find(y);
      if (rootX === rootY) return false;
      parent[rootX] = rootY;
      return true;
    };

    const sortedEdges = [...GRAPH.edges].sort((a, b) => a.weight - b.weight);
    addThinkingLog(`Kruskal's starting with ${sortedEdges.length} edges`);
    reasoning.push(`Sort edges by weight: ${sortedEdges.map((e) => `${e.from}-${e.to}(${e.weight})`).join(', ')}`);

    sortedEdges.forEach((edge) => {
      if (union(edge.from, edge.to)) {
        mstEdges.push(edge);
        totalWeight += edge.weight;
        reasoning.push(`Kruskal selected ${getNodeLabel(edge.from)}-${getNodeLabel(edge.to)} (weight: ${edge.weight}, no cycle)`);
        addThinkingLog(`Kruskal selected ${edge.from}-${edge.to} (${edge.weight}), total: ${totalWeight}`);
      } else {
        reasoning.push(`Kruskal rejected ${edge.from}-${edge.to} (would create cycle)`);
        addThinkingLog(`Kruskal rejected ${edge.from}-${edge.to} (cycle)`);
      }
    });

    return {
      edges: mstEdges,
      totalWeight,
      nodeCount: Object.keys(GRAPH.nodes).length,
      edgeCount: mstEdges.length,
      algorithm: 'Kruskal',
      reasoning,
    };
  };

  const addThinkingLog = (log: string) => {
    setThinkingLogs((prev) => [...prev, log]);
    setTimeout(() => {
      if (thinkingPanelRef.current) {
        thinkingPanelRef.current.scrollTop = thinkingPanelRef.current.scrollHeight;
      }
    }, 0);
  };

  const addReasoningLog = (log: string) => {
    setReasoningLogs((prev) => [...prev, log]);
    setTimeout(() => {
      if (reasoningPanelRef.current) {
        reasoningPanelRef.current.scrollTop = reasoningPanelRef.current.scrollHeight;
      }
    }, 0);
  };

  const getNodeLabel = (nodeId: string): string => {
    return NODE_LABELS[mode][nodeId as keyof typeof NODE_LABELS['abstract']] || nodeId;
  };

  const detectFailureCases = (results: AlgorithmResult[]): string[] => {
    const warnings: string[] = [];
    const dijkstraResult = results.find((r) => r.algorithm === 'Dijkstra');
    const dfsResult = results.find((r) => r.algorithm === 'DFS');
    const greedyResult = results.find((r) => r.algorithm === 'Greedy Best-First');
    const bfsResult = results.find((r) => r.algorithm === 'BFS');

    if (dijkstraResult && dfsResult && dfsResult.distance !== dijkstraResult.distance && dfsResult.distance !== Infinity) {
      warnings.push(`DFS found non-optimal path: distance ${dfsResult.distance} vs optimal ${dijkstraResult.distance}`);
    }

    if (dijkstraResult && greedyResult && greedyResult.distance !== dijkstraResult.distance && greedyResult.distance !== Infinity) {
      warnings.push(`Greedy Best-First found non-optimal path: distance ${greedyResult.distance} vs optimal ${dijkstraResult.distance}`);
    }

    if (bfsResult && GRAPH.edges.some((e) => e.weight !== 1)) {
      warnings.push('BFS is not suitable for weighted graphs and does not account for edge weights');
    }

    return warnings;
  };

  const resetGraph = () => {
    const initialStates: Record<string, NodeState> = {};
    Object.keys(GRAPH.nodes).forEach((node) => {
      initialStates[node] = { isVisited: false, isExploring: false, isInPath: false };
    });
    setNodeStates(initialStates);
    setResult(null);
    setComparisonResults([]);
    setMSTResults([]);
    setThinkingLogs([]);
    setReasoningLogs([]);
    setFailureWarnings([]);
  };

  const addEdge = () => {
    const weight = parseInt(newEdgeWeight);
    if (isNaN(weight) || weight < 0) {
      alert('Please enter a valid weight');
      return;
    }

    const edge = { from: newEdgeFrom, to: newEdgeTo, weight };
    const reverseEdge = { from: newEdgeTo, to: newEdgeFrom, weight };

    if (!GRAPH.edges.some((e) => e.from === edge.from && e.to === edge.to)) {
      GRAPH.edges.push(edge);
      GRAPH.edges.push(reverseEdge);

      if (!ADJACENCY_LIST[newEdgeFrom]) ADJACENCY_LIST[newEdgeFrom] = [];
      if (!ADJACENCY_LIST[newEdgeTo]) ADJACENCY_LIST[newEdgeTo] = [];

      ADJACENCY_LIST[newEdgeFrom].push({ node: newEdgeTo, weight });
      ADJACENCY_LIST[newEdgeTo].push({ node: newEdgeFrom, weight });

      setNodeStates({ ...nodeStates });
      addThinkingLog(`Added edge: ${newEdgeFrom} → ${newEdgeTo} (weight: ${weight})`);
    } else {
      alert('Edge already exists!');
    }
  };

  const getBestAlgorithm = () => {
    if (comparisonResults.length === 0) return null;
    let best = comparisonResults[0];
    for (let i = 1; i < comparisonResults.length; i++) {
      if (comparisonResults[i].distance < best.distance) {
        best = comparisonResults[i];
      }
    }
    return best;
  };

  const getFastestAlgorithm = () => {
    if (comparisonResults.length === 0) return null;
    let fastest = comparisonResults[0];
    for (let i = 1; i < comparisonResults.length; i++) {
      if (comparisonResults[i].visitedCount < fastest.visitedCount) {
        fastest = comparisonResults[i];
      }
    }
    return fastest;
  };

  const animateTraversal = async (algorithmResult: AlgorithmResult) => {
    resetGraph();
    setIsAnimating(true);
    setThinkingLogs([]);

    const newStates = { ...nodeStates };

    for (const nodeId of algorithmResult.visitOrder) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      newStates[nodeId] = { ...newStates[nodeId], isVisited: true, isExploring: true };
      setNodeStates({ ...newStates });

      await new Promise((resolve) => setTimeout(resolve, 150));
      newStates[nodeId] = { ...newStates[nodeId], isExploring: false };
    }

    for (const nodeId of algorithmResult.path) {
      newStates[nodeId] = { ...newStates[nodeId], isInPath: true };
    }

    setNodeStates(newStates);
    setResult(algorithmResult);
    setIsAnimating(false);
  };

  const runAlgorithm = async (algorithmName: string) => {
    if (isAnimating) return;

    if (algorithmCategory === 'pathfinding') {
      if (sourceNode === destNode) {
        alert('Source and destination must be different!');
        return;
      }

      let result;
      if (algorithmName === 'dijkstra') {
        result = dijkstra(sourceNode, destNode);
      } else if (algorithmName === 'bfs') {
        result = bfs(sourceNode, destNode);
      } else if (algorithmName === 'dfs') {
        result = dfs(sourceNode, destNode);
      } else if (algorithmName === 'astar') {
        result = aStar(sourceNode, destNode);
      } else if (algorithmName === 'greedy') {
        result = greedyBestFirst(sourceNode, destNode);
      } else {
        return;
      }

      await animateTraversal(result);
    } else {
      if (algorithmName === 'prims') {
        const result = prims();
        setMSTResults([result]);
      } else if (algorithmName === 'kruskal') {
        const result = kruskal();
        setMSTResults([result]);
      }
    }
  };

  const compareAllAlgorithms = async () => {
    if (isAnimating) return;
    if (sourceNode === destNode) {
      alert('Source and destination must be different!');
      return;
    }

    setIsAnimating(true);
    resetGraph();

    if (algorithmCategory === 'pathfinding') {
      const dijkstraResult = dijkstra(sourceNode, destNode);
      const bfsResult = bfs(sourceNode, destNode);
      const dfsResult = dfs(sourceNode, destNode);
      const aStarResult = aStar(sourceNode, destNode);
      const greedyResult = greedyBestFirst(sourceNode, destNode);

      const results = [dijkstraResult, bfsResult, dfsResult, aStarResult, greedyResult];

      for (const result of results) {
        const newStates: Record<string, NodeState> = {};
        Object.keys(GRAPH.nodes).forEach((node) => {
          newStates[node] = { isVisited: false, isExploring: false, isInPath: false };
        });

        for (const nodeId of result.visitOrder) {
          newStates[nodeId] = { ...newStates[nodeId], isVisited: true, isExploring: true };
          setNodeStates({ ...newStates });
          await new Promise((resolve) => setTimeout(resolve, 100));
          newStates[nodeId] = { ...newStates[nodeId], isExploring: false };
        }

        for (const nodeId of result.path) {
          newStates[nodeId] = { ...newStates[nodeId], isInPath: true };
        }

        setNodeStates({ ...newStates });
        await new Promise((resolve) => setTimeout(resolve, 300));
      }

      setComparisonResults(results);
      const warnings = detectFailureCases(results);
      setFailureWarnings(warnings);
    } else {
      const primResult = prims();
      const kruskalResult = kruskal();
      setMSTResults([primResult, kruskalResult]);
    }

    setIsAnimating(false);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 to-blue-950 p-6 md:p-10">
      <div className="max-w-6xl mx-auto">
        <header className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent mb-3">
            AI & Graph Algorithm Visualizer
          </h1>
          <p className="text-lg text-slate-400">Pathfinding & Minimum Spanning Tree Algorithm Comparison</p>
          <div className="flex flex-wrap justify-center gap-4 mt-6">
            <button
              onClick={() => setMode(mode === 'abstract' ? 'realworld' : 'abstract')}
              className={`px-6 py-2 rounded-lg font-semibold transition-colors ${
                mode === 'abstract'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              {mode === 'abstract' ? 'Abstract Graph' : 'Real-World Map'} (Click to Toggle)
            </button>
            <div className="flex gap-2 bg-slate-800 border border-slate-700 rounded-lg p-1">
              <button
                onClick={() => setAlgorithmCategory('pathfinding')}
                className={`px-4 py-1 rounded font-semibold transition-colors ${
                  algorithmCategory === 'pathfinding'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-slate-300'
                }`}
              >
                Pathfinding
              </button>
              <button
                onClick={() => setAlgorithmCategory('mst')}
                className={`px-4 py-1 rounded font-semibold transition-colors ${
                  algorithmCategory === 'mst'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-slate-300'
                }`}
              >
                MST
              </button>
            </div>
          </div>
        </header>

        <div className="space-y-6">
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-xl">
            <canvas
              ref={canvasRef}
              className="w-full bg-gradient-to-br from-slate-900 to-slate-800 rounded-lg border border-slate-700"
              style={{ display: 'block', minHeight: '500px' }}
              suppressHydrationWarning
            />
            <div className="flex flex-wrap justify-center gap-8 mt-6">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full" style={{ backgroundColor: COLORS.unvisited }}></div>
                <span className="text-slate-300 text-sm">Unvisited</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full" style={{ backgroundColor: COLORS.visited }}></div>
                <span className="text-slate-300 text-sm">Visited</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full" style={{ backgroundColor: COLORS.exploring }}></div>
                <span className="text-slate-300 text-sm">Exploring</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full" style={{ backgroundColor: COLORS.path }}></div>
                <span className="text-slate-300 text-sm">Final Path</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-xl">
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-6">
              <div className="flex flex-col gap-2">
                <label htmlFor="source" className="text-slate-300 font-semibold">
                  Source Node:
                </label>
                <select
                  id="source"
                  value={sourceNode}
                  onChange={(e) => setSourceNode(e.target.value)}
                  className="px-4 py-2 bg-slate-900 text-white border border-slate-700 rounded-lg focus:outline-none focus:border-blue-500"
                >
                  {['A', 'B', 'C', 'D'].map((node) => (
                    <option key={node} value={node}>
                      Node {node}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="dest" className="text-slate-300 font-semibold">
                  Destination Node:
                </label>
                <select
                  id="dest"
                  value={destNode}
                  onChange={(e) => setDestNode(e.target.value)}
                  className="px-4 py-2 bg-slate-900 text-white border border-slate-700 rounded-lg focus:outline-none focus:border-blue-500"
                >
                  {['A', 'B', 'C', 'D'].map((node) => (
                    <option key={node} value={node}>
                      Node {node}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 justify-center">
              <button
                onClick={() => runAlgorithm('dijkstra')}
                disabled={isAnimating}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold rounded-lg transition-colors"
              >
                Run Dijkstra
              </button>
              <button
                onClick={() => runAlgorithm('bfs')}
                disabled={isAnimating}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold rounded-lg transition-colors"
              >
                Run BFS
              </button>
              <button
                onClick={() => runAlgorithm('dfs')}
                disabled={isAnimating}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold rounded-lg transition-colors"
              >
                Run DFS
              </button>
              {algorithmCategory === 'pathfinding' && (
                <>
                  <button
                    onClick={() => runAlgorithm('astar')}
                    disabled={isAnimating}
                    className="px-6 py-3 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-semibold rounded-lg transition-colors"
                  >
                    Run A*
                  </button>
                  <button
                    onClick={() => runAlgorithm('greedy')}
                    disabled={isAnimating}
                    className="px-6 py-3 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-semibold rounded-lg transition-colors"
                  >
                    Run Greedy
                  </button>
                </>
              )}
              {algorithmCategory === 'mst' && (
                <>
                  <button
                    onClick={() => runAlgorithm('prims')}
                    disabled={isAnimating}
                    className="px-6 py-3 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-semibold rounded-lg transition-colors"
                  >
                    Run Prim's
                  </button>
                  <button
                    onClick={() => runAlgorithm('kruskal')}
                    disabled={isAnimating}
                    className="px-6 py-3 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-semibold rounded-lg transition-colors"
                  >
                    Run Kruskal
                  </button>
                </>
              )}
              <button
                onClick={compareAllAlgorithms}
                disabled={isAnimating}
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold rounded-lg transition-colors"
              >
                Compare All
              </button>
              <button
                onClick={resetGraph}
                disabled={isAnimating}
                className="px-6 py-3 bg-slate-600 hover:bg-slate-700 disabled:opacity-50 text-white font-semibold rounded-lg transition-colors"
              >
                Reset
              </button>
            </div>
          </div>

          {failureWarnings.length > 0 && (
            <div className="bg-red-950 border border-red-700 rounded-xl p-4 shadow-xl">
              <h3 className="text-lg font-bold text-red-300 mb-2">Algorithm Failure Detection</h3>
              <ul className="space-y-1 text-red-200 text-sm">
                {failureWarnings.map((warning, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-red-400 font-bold">•</span>
                    <span>{warning}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {reasoningLogs.length > 0 && (
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-xl">
              <h2 className="text-2xl font-bold text-slate-100 mb-4">Algorithm Reasoning Panel</h2>
              <div
                ref={reasoningPanelRef}
                className="bg-slate-900 p-4 rounded-lg border border-slate-700 h-40 overflow-y-auto font-mono text-xs text-slate-300 space-y-1"
              >
                {reasoningLogs.map((log, idx) => (
                  <div key={idx} className="text-slate-400">
                    <span className="text-emerald-400">&gt;</span> {log}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className={`grid ${algorithmCategory === 'pathfinding' ? 'md:grid-cols-2' : 'md:grid-cols-1'} gap-6`}>
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-xl">
              <h2 className="text-2xl font-bold text-slate-100 mb-4">Algorithm Explanations</h2>
              <div className="space-y-4 text-slate-300 text-sm">
                {algorithmCategory === 'pathfinding' ? (
                  <>
                    <div className="p-3 bg-slate-900 rounded-lg border border-blue-500/30">
                      <h3 className="font-semibold text-blue-400 mb-1">Dijkstra's Algorithm</h3>
                      <p>Finds shortest total distance using g(n) values. Optimal for weighted graphs.</p>
                    </div>
                    <div className="p-3 bg-slate-900 rounded-lg border border-blue-500/30">
                      <h3 className="font-semibold text-blue-400 mb-1">BFS</h3>
                      <p>Explores level by level. Optimal by edge count, not weight.</p>
                    </div>
                    <div className="p-3 bg-slate-900 rounded-lg border border-blue-500/30">
                      <h3 className="font-semibold text-blue-400 mb-1">DFS</h3>
                      <p>Explores deeply before backtracking. No optimality guarantee.</p>
                    </div>
                    <div className="p-3 bg-slate-900 rounded-lg border border-purple-500/30">
                      <h3 className="font-semibold text-purple-400 mb-1">A* Search</h3>
                      <p>Uses f(n) = g(n) + h(n). Optimal with admissible heuristic.</p>
                    </div>
                    <div className="p-3 bg-slate-900 rounded-lg border border-purple-500/30">
                      <h3 className="font-semibold text-purple-400 mb-1">Greedy Best-First</h3>
                      <p>Uses f(n) = h(n) only. Fast but not guaranteed optimal.</p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="p-3 bg-slate-900 rounded-lg border border-teal-500/30">
                      <h3 className="font-semibold text-teal-400 mb-1">Prim's Algorithm</h3>
                      <p>Builds MST by adding minimum edge connected to tree. Greedy approach, always optimal.</p>
                    </div>
                    <div className="p-3 bg-slate-900 rounded-lg border border-teal-500/30">
                      <h3 className="font-semibold text-teal-400 mb-1">Kruskal's Algorithm</h3>
                      <p>Builds MST by sorting all edges and adding minimum weights without forming cycles. Uses Union-Find.</p>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-xl">
              <h2 className="text-2xl font-bold text-slate-100 mb-4">Add Custom Edge</h2>
              <div className="space-y-3">
                <div>
                  <label className="text-slate-300 text-sm font-semibold block mb-1">From Node</label>
                  <select
                    value={newEdgeFrom}
                    onChange={(e) => setNewEdgeFrom(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 text-white border border-slate-700 rounded-lg focus:outline-none focus:border-blue-500 text-sm"
                  >
                    {['A', 'B', 'C', 'D'].map((node) => (
                      <option key={node} value={node}>{node}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-slate-300 text-sm font-semibold block mb-1">To Node</label>
                  <select
                    value={newEdgeTo}
                    onChange={(e) => setNewEdgeTo(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 text-white border border-slate-700 rounded-lg focus:outline-none focus:border-blue-500 text-sm"
                  >
                    {['A', 'B', 'C', 'D'].map((node) => (
                      <option key={node} value={node}>{node}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-slate-300 text-sm font-semibold block mb-1">Weight</label>
                  <input
                    type="number"
                    value={newEdgeWeight}
                    onChange={(e) => setNewEdgeWeight(e.target.value)}
                    min="1"
                    className="w-full px-3 py-2 bg-slate-900 text-white border border-slate-700 rounded-lg focus:outline-none focus:border-blue-500 text-sm"
                  />
                </div>
                <button
                  onClick={addEdge}
                  disabled={isAnimating}
                  className="w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-semibold rounded-lg transition-colors text-sm"
                >
                  Add Edge
                </button>
              </div>
            </div>
          </div>

          {thinkingLogs.length > 0 && (
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-xl">
              <h2 className="text-2xl font-bold text-slate-100 mb-4">Algorithm Thinking Process</h2>
              <div
                ref={thinkingPanelRef}
                className="bg-slate-900 p-4 rounded-lg border border-slate-700 h-48 overflow-y-auto font-mono text-xs text-slate-300 space-y-1"
              >
                {thinkingLogs.map((log, idx) => (
                  <div key={idx} className="text-slate-400">
                    <span className="text-blue-400">&gt;</span> {log}
                  </div>
                ))}
              </div>
            </div>
          )}

          {result && (
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-xl">
              <h2 className="text-2xl font-bold text-slate-100 mb-4">{result.algorithm}</h2>
              <div className="bg-slate-900 p-4 rounded-lg border-l-4 border-blue-500 mb-4 font-mono text-slate-300">
                Path: {result.path.join(' → ')}
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-slate-900 p-4 rounded-lg text-center border border-slate-700">
                  <div className="text-slate-400 text-sm mb-2">Total Distance</div>
                  <div className="text-2xl font-bold text-blue-400">
                    {result.distance === Infinity ? 'No path' : result.distance}
                  </div>
                </div>
                <div className="bg-slate-900 p-4 rounded-lg text-center border border-slate-700">
                  <div className="text-slate-400 text-sm mb-2">Nodes Visited</div>
                  <div className="text-2xl font-bold text-blue-400">{result.visitedCount}</div>
                </div>
                <div className="bg-slate-900 p-4 rounded-lg text-center border border-slate-700">
                  <div className="text-slate-400 text-sm mb-2">Steps</div>
                  <div className="text-2xl font-bold text-blue-400">{result.visitOrder.length}</div>
                </div>
              </div>
            </div>
          )}

          {mstResults.length > 0 && (
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-xl overflow-x-auto">
              <h2 className="text-2xl font-bold text-slate-100 mb-4">Minimum Spanning Tree Results</h2>
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-700">
                    <th className="text-left px-4 py-3 text-slate-300 font-semibold">Algorithm</th>
                    <th className="text-left px-4 py-3 text-slate-300 font-semibold">MST Edges</th>
                    <th className="text-left px-4 py-3 text-slate-300 font-semibold">Total Weight</th>
                    <th className="text-left px-4 py-3 text-slate-300 font-semibold">Nodes</th>
                    <th className="text-left px-4 py-3 text-slate-300 font-semibold">Edge Count</th>
                  </tr>
                </thead>
                <tbody>
                  {mstResults.map((result) => (
                    <tr key={result.algorithm} className="border-b border-slate-700 hover:bg-slate-700/50">
                      <td className="px-4 py-3 text-teal-400 font-semibold">{result.algorithm}</td>
                      <td className="px-4 py-3 text-slate-300">{result.edges.map((e) => `${getNodeLabel(e.from)}-${getNodeLabel(e.to)}`).join(', ')}</td>
                      <td className="px-4 py-3 text-slate-300">{result.totalWeight}</td>
                      <td className="px-4 py-3 text-slate-300">{result.nodeCount}</td>
                      <td className="px-4 py-3 text-slate-300">{result.edgeCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {mstResults.length === 2 && mstResults[0].totalWeight === mstResults[1].totalWeight && (
                <div className="mt-4 p-4 bg-emerald-900/20 rounded-lg border border-emerald-600/50">
                  <div className="text-emerald-400 text-sm font-semibold">Verification</div>
                  <div className="text-slate-300 text-sm">Both Prim and Kruskal produced the same total weight, confirming the MST is correct.</div>
                </div>
              )}
            </div>
          )}

          {comparisonResults.length > 0 && (
            <>
              <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-xl">
                <h2 className="text-2xl font-bold text-slate-100 mb-4">Result Insights</h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {getBestAlgorithm() && (
                    <div className="p-4 bg-gradient-to-br from-emerald-900/30 to-slate-900 rounded-lg border border-emerald-500/50">
                      <div className="text-emerald-400 text-sm font-semibold mb-1">Best Path (Lowest Cost)</div>
                      <div className="text-2xl font-bold text-emerald-300">{getBestAlgorithm()?.algorithm}</div>
                      <div className="text-slate-400 text-sm mt-2">Distance: {getBestAlgorithm()?.distance}</div>
                    </div>
                  )}
                  {getFastestAlgorithm() && (
                    <div className="p-4 bg-gradient-to-br from-blue-900/30 to-slate-900 rounded-lg border border-blue-500/50">
                      <div className="text-blue-400 text-sm font-semibold mb-1">Fastest (Fewest Nodes)</div>
                      <div className="text-2xl font-bold text-blue-300">{getFastestAlgorithm()?.algorithm}</div>
                      <div className="text-slate-400 text-sm mt-2">Visited: {getFastestAlgorithm()?.visitedCount} nodes</div>
                    </div>
                  )}
                </div>
                {comparisonResults.some((r) => r.algorithm === 'DFS' && r.distance !== comparisonResults[0].distance) && (
                  <div className="mt-4 p-4 bg-yellow-900/20 rounded-lg border border-yellow-600/50">
                    <div className="text-yellow-500 text-sm font-semibold">Note</div>
                    <div className="text-slate-300 text-sm">DFS is not optimal for weighted graphs and may return a suboptimal path.</div>
                  </div>
                )}
              </div>

              <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-xl overflow-x-auto">
                <h2 className="text-2xl font-bold text-slate-100 mb-4">Algorithm Comparison Table</h2>
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-700">
                      <th className="text-left px-4 py-3 text-slate-300 font-semibold">Algorithm</th>
                      <th className="text-left px-4 py-3 text-slate-300 font-semibold">Path</th>
                      <th className="text-left px-4 py-3 text-slate-300 font-semibold">Distance</th>
                      <th className="text-left px-4 py-3 text-slate-300 font-semibold">Nodes Visited</th>
                      <th className="text-left px-4 py-3 text-slate-300 font-semibold">Steps</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparisonResults.map((res) => (
                      <tr key={res.algorithm} className="border-b border-slate-700 hover:bg-slate-700/50">
                        <td className="px-4 py-3 text-blue-400 font-semibold">{res.algorithm}</td>
                        <td className="px-4 py-3 text-slate-300">{res.path.join(' → ')}</td>
                        <td className="px-4 py-3 text-slate-300">{res.distance === Infinity ? 'No path' : res.distance}</td>
                        <td className="px-4 py-3 text-slate-300">{res.visitedCount}</td>
                        <td className="px-4 py-3 text-slate-300">{res.visitOrder.length}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        <footer className="text-center mt-12 pt-6 border-t border-slate-700 text-slate-400">
          <p>Built for academic AI/search algorithm visualization</p>
        </footer>
      </div>
    </main>
  );
}
