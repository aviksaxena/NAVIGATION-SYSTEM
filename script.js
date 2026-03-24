// ============================================
// Smart Route Finder - Algorithm Comparison
// ============================================

// Graph configuration with predefined nodes and edges
const GRAPH = {
    nodes: {
        'A': { x: 100, y: 250, label: 'A' },
        'B': { x: 300, y: 100, label: 'B' },
        'C': { x: 300, y: 400, label: 'C' },
        'D': { x: 500, y: 250, label: 'D' }
    },
    edges: [
        { from: 'A', to: 'B', weight: 4 },
        { from: 'A', to: 'C', weight: 2 },
        { from: 'B', to: 'D', weight: 5 },
        { from: 'C', to: 'D', weight: 8 }
    ]
};

// Adjacency list representation of the graph
const ADJACENCY_LIST = {
    'A': [{ node: 'B', weight: 4 }, { node: 'C', weight: 2 }],
    'B': [{ node: 'A', weight: 4 }, { node: 'D', weight: 5 }],
    'C': [{ node: 'A', weight: 2 }, { node: 'D', weight: 8 }],
    'D': [{ node: 'B', weight: 5 }, { node: 'C', weight: 8 }]
};

// Color definitions
const COLORS = {
    unvisited: '#3B82F6',    // Blue
    visited: '#FBBF24',      // Yellow
    exploring: '#EF4444',    // Red
    path: '#10B981',         // Green
    edge: '#64748B',
    nodeStroke: '#E2E8F0'
};

// State management
let state = {
    canvas: null,
    ctx: null,
    animationFrames: [],
    isAnimating: false,
    currentAlgorithm: null,
    nodeStates: {},
    visitOrder: [],
    results: {}
};

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    initializeCanvas();
    setupEventListeners();
    resetGraph();
    drawGraph();
});

/**
 * Initialize canvas and get context
 */
function initializeCanvas() {
    state.canvas = document.getElementById('graphCanvas');
    state.ctx = state.canvas.getContext('2d');
    
    // Set canvas size
    const wrapper = state.canvas.parentElement;
    state.canvas.width = wrapper.offsetWidth;
    state.canvas.height = wrapper.offsetHeight;
    
    window.addEventListener('resize', () => {
        state.canvas.width = wrapper.offsetWidth;
        state.canvas.height = wrapper.offsetHeight;
        drawGraph();
    });
}

/**
 * Setup button event listeners
 */
function setupEventListeners() {
    document.getElementById('dijkstraBtn').addEventListener('click', () => runAlgorithm('dijkstra'));
    document.getElementById('bfsBtn').addEventListener('click', () => runAlgorithm('bfs'));
    document.getElementById('dfsBtn').addEventListener('click', () => runAlgorithm('dfs'));
    document.getElementById('compareBtn').addEventListener('click', compareAllAlgorithms);
    document.getElementById('resetBtn').addEventListener('click', resetGraph);
}

// ============================================
// GRAPH VISUALIZATION
// ============================================

/**
 * Draw the entire graph
 */
function drawGraph() {
    const ctx = state.ctx;
    ctx.clearRect(0, 0, state.canvas.width, state.canvas.height);
    
    // Draw edges first (so they appear behind nodes)
    drawEdges();
    
    // Draw nodes on top
    drawNodes();
}

/**
 * Draw all edges of the graph
 */
function drawEdges() {
    const ctx = state.ctx;
    ctx.strokeStyle = COLORS.edge;
    ctx.lineWidth = 2;
    ctx.fillStyle = '#94A3B8';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    GRAPH.edges.forEach(edge => {
        const fromNode = GRAPH.nodes[edge.from];
        const toNode = GRAPH.nodes[edge.to];
        
        // Draw line
        ctx.beginPath();
        ctx.moveTo(fromNode.x, fromNode.y);
        ctx.lineTo(toNode.x, toNode.y);
        ctx.stroke();
        
        // Draw weight label
        const midX = (fromNode.x + toNode.x) / 2;
        const midY = (fromNode.y + toNode.y) / 2;
        
        // Background for weight
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(midX - 12, midY - 10, 24, 20);
        
        ctx.fillStyle = '#94A3B8';
        ctx.fillText(edge.weight, midX, midY);
    });
}

/**
 * Draw all nodes of the graph
 */
function drawNodes() {
    const ctx = state.ctx;
    const nodeRadius = 35;
    
    Object.entries(GRAPH.nodes).forEach(([nodeId, pos]) => {
        // Get node state
        const state_obj = state.nodeStates[nodeId];
        
        // Draw node circle
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, nodeRadius, 0, Math.PI * 2);
        ctx.fillStyle = getNodeColor(nodeId, state_obj);
        ctx.fill();
        
        // Draw border
        ctx.strokeStyle = COLORS.nodeStroke;
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // Draw label
        ctx.fillStyle = '#0F172A';
        ctx.font = 'bold 18px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(nodeId, pos.x, pos.y);
    });
}

/**
 * Get color for a node based on its state
 */
function getNodeColor(nodeId, nodeState) {
    if (!nodeState) return COLORS.unvisited;
    if (nodeState.isExploring) return COLORS.exploring;
    if (nodeState.isInPath) return COLORS.path;
    if (nodeState.isVisited) return COLORS.visited;
    return COLORS.unvisited;
}

/**
 * Reset graph to initial state
 */
function resetGraph() {
    if (state.isAnimating) return;
    
    state.nodeStates = {};
    state.visitOrder = [];
    state.results = {};
    state.currentAlgorithm = null;
    
    Object.keys(GRAPH.nodes).forEach(nodeId => {
        state.nodeStates[nodeId] = { isVisited: false, isExploring: false, isInPath: false };
    });
    
    drawGraph();
    updateResultPanel('Select an algorithm or compare all to see results.', null);
}

// ============================================
// ALGORITHM IMPLEMENTATIONS
// ============================================

/**
 * Dijkstra's Algorithm - Finds shortest weighted path
 * Time Complexity: O((V + E) log V) with binary heap
 * Use Case: GPS navigation, network routing
 */
function dijkstra(source, destination) {
    const distances = {};
    const previous = {};
    const unvisited = new Set();
    const visited = new Set();
    const visitOrder = [];
    
    // Initialize
    Object.keys(GRAPH.nodes).forEach(node => {
        distances[node] = Infinity;
        previous[node] = null;
        unvisited.add(node);
    });
    distances[source] = 0;
    
    while (unvisited.size > 0) {
        // Find unvisited node with minimum distance
        let current = null;
        let minDistance = Infinity;
        
        unvisited.forEach(node => {
            if (distances[node] < minDistance) {
                minDistance = distances[node];
                current = node;
            }
        });
        
        if (current === null) break;
        
        unvisited.delete(current);
        visited.add(current);
        visitOrder.push(current);
        
        if (current === destination) break;
        
        // Check all neighbors
        ADJACENCY_LIST[current].forEach(neighbor => {
            if (!visited.has(neighbor.node)) {
                const newDistance = distances[current] + neighbor.weight;
                if (newDistance < distances[neighbor.node]) {
                    distances[neighbor.node] = newDistance;
                    previous[neighbor.node] = current;
                }
            }
        });
    }
    
    // Reconstruct path
    const path = [];
    let current = destination;
    while (current !== null) {
        path.unshift(current);
        current = previous[current];
    }
    
    return {
        path: path,
        distance: distances[destination],
        visitOrder: visitOrder,
        visitedCount: visited.size,
        algorithm: 'Dijkstra'
    };
}

/**
 * BFS (Breadth-First Search) - Finds shortest path by edge count
 * Time Complexity: O(V + E)
 * Use Case: Social networks, shortest path in unweighted graphs
 */
function bfs(source, destination) {
    const visited = new Set([source]);
    const queue = [source];
    const previous = { [source]: null };
    const visitOrder = [source];
    
    while (queue.length > 0) {
        const current = queue.shift();
        
        if (current === destination) break;
        
        // Check all neighbors
        ADJACENCY_LIST[current].forEach(neighbor => {
            if (!visited.has(neighbor.node)) {
                visited.add(neighbor.node);
                queue.push(neighbor.node);
                previous[neighbor.node] = current;
                visitOrder.push(neighbor.node);
            }
        });
    }
    
    // Reconstruct path
    const path = [];
    let current = destination;
    let totalDistance = 0;
    
    while (current !== null) {
        path.unshift(current);
        if (previous[current] !== null) {
            // Find weight of edge
            const edge = ADJACENCY_LIST[current].find(n => n.node === previous[current]);
            if (edge) totalDistance += edge.weight;
        }
        current = previous[current];
    }
    
    return {
        path: path,
        distance: totalDistance,
        visitOrder: visitOrder,
        visitedCount: visited.size,
        algorithm: 'BFS'
    };
}

/**
 * DFS (Depth-First Search) - Traverses depth-first
 * Time Complexity: O(V + E)
 * Use Case: Topological sorting, detecting cycles
 */
function dfs(source, destination) {
    const visited = new Set();
    const previous = {};
    const visitOrder = [];
    
    function dfsHelper(node) {
        visited.add(node);
        visitOrder.push(node);
        
        if (node === destination) return true;
        
        for (const neighbor of ADJACENCY_LIST[node]) {
            if (!visited.has(neighbor.node)) {
                previous[neighbor.node] = node;
                if (dfsHelper(neighbor.node)) return true;
            }
        }
        
        return false;
    }
    
    previous[source] = null;
    dfsHelper(source);
    
    // Reconstruct path
    const path = [];
    let current = destination;
    let totalDistance = 0;
    
    while (current !== null && current !== undefined) {
        path.unshift(current);
        if (previous[current] !== null && previous[current] !== undefined) {
            const edge = ADJACENCY_LIST[current].find(n => n.node === previous[current]);
            if (edge) totalDistance += edge.weight;
        }
        current = previous[current];
    }
    
    return {
        path: path,
        distance: totalDistance,
        visitOrder: visitOrder,
        visitedCount: visited.size,
        algorithm: 'DFS'
    };
}

// ============================================
// ANIMATION SYSTEM
// ============================================

/**
 * Run selected algorithm with animation
 */
function runAlgorithm(algorithmName) {
    if (state.isAnimating) return;
    
    const source = document.getElementById('sourceNode').value;
    const destination = document.getElementById('destNode').value;
    
    if (source === destination) {
        updateResultPanel('Source and destination must be different!', null);
        return;
    }
    
    resetGraph();
    state.isAnimating = true;
    state.currentAlgorithm = algorithmName;
    
    // Run algorithm
    let result;
    if (algorithmName === 'dijkstra') {
        result = dijkstra(source, destination);
    } else if (algorithmName === 'bfs') {
        result = bfs(source, destination);
    } else if (algorithmName === 'dfs') {
        result = dfs(source, destination);
    }
    
    state.results = result;
    
    // Animate traversal
    animateTraversal(result, source, destination);
}

/**
 * Animate algorithm traversal step by step
 */
async function animateTraversal(result, source, destination) {
    const visitOrder = result.visitOrder;
    const finalPath = result.path;
    
    // Animate visit order
    for (const nodeId of visitOrder) {
        await new Promise(resolve => setTimeout(resolve, 300));
        
        state.nodeStates[nodeId].isVisited = true;
        state.nodeStates[nodeId].isExploring = true;
        drawGraph();
        
        await new Promise(resolve => setTimeout(resolve, 150));
        state.nodeStates[nodeId].isExploring = false;
    }
    
    // Highlight final path
    for (const nodeId of finalPath) {
        state.nodeStates[nodeId].isInPath = true;
    }
    
    drawGraph();
    
    // Display results
    displayResult(result);
    state.isAnimating = false;
}

/**
 * Compare all three algorithms
 */
async function compareAllAlgorithms() {
    if (state.isAnimating) return;
    
    const source = document.getElementById('sourceNode').value;
    const destination = document.getElementById('destNode').value;
    
    if (source === destination) {
        updateResultPanel('Source and destination must be different!', null);
        return;
    }
    
    resetGraph();
    state.isAnimating = true;
    
    // Run all algorithms
    const dijkstraResult = dijkstra(source, destination);
    const bfsResult = bfs(source, destination);
    const dfsResult = dfs(source, destination);
    
    const results = [dijkstraResult, bfsResult, dfsResult];
    
    // Animate each algorithm sequentially
    for (const result of results) {
        await animateTraversalQuick(result);
        await new Promise(resolve => setTimeout(resolve, 500));
        resetGraph();
    }
    
    // Display comparison table
    displayComparisonTable(dijkstraResult, bfsResult, dfsResult);
    state.isAnimating = false;
}

/**
 * Quick animation for comparison view
 */
async function animateTraversalQuick(result) {
    const visitOrder = result.visitOrder;
    const finalPath = result.path;
    
    for (const nodeId of visitOrder) {
        state.nodeStates[nodeId].isVisited = true;
        state.nodeStates[nodeId].isExploring = true;
        drawGraph();
        await new Promise(resolve => setTimeout(resolve, 100));
        state.nodeStates[nodeId].isExploring = false;
    }
    
    for (const nodeId of finalPath) {
        state.nodeStates[nodeId].isInPath = true;
    }
    
    drawGraph();
    await new Promise(resolve => setTimeout(resolve, 300));
}

// ============================================
// RESULT DISPLAY
// ============================================

/**
 * Display result of single algorithm
 */
function displayResult(result) {
    const pathStr = result.path.join(' → ');
    const distance = result.distance === Infinity ? 'No path' : result.distance;
    
    const html = `
        <div class="result-content">
            <strong>${result.algorithm}</strong>
            <div class="path-display">Path: ${pathStr}</div>
            <div class="stats">
                <div class="stat-box">
                    <div class="stat-label">Total Distance</div>
                    <div class="stat-value">${distance}</div>
                </div>
                <div class="stat-box">
                    <div class="stat-label">Nodes Visited</div>
                    <div class="stat-value">${result.visitedCount}</div>
                </div>
                <div class="stat-box">
                    <div class="stat-label">Steps</div>
                    <div class="stat-value">${result.visitOrder.length}</div>
                </div>
            </div>
        </div>
    `;
    
    updateResultPanel(html, null);
}

/**
 * Update result panel content
 */
function updateResultPanel(content, data) {
    const resultPanel = document.getElementById('resultPanel');
    
    if (typeof content === 'string') {
        resultPanel.innerHTML = content;
    } else {
        resultPanel.innerHTML = content;
    }
}

/**
 * Display comparison table
 */
function displayComparisonTable(dijkstraResult, bfsResult, dfsResult) {
    const results = [dijkstraResult, bfsResult, dfsResult];
    
    // Find best results
    const bestPath = Math.min(...results.map(r => r.distance === Infinity ? Infinity : r.distance));
    const fastestSteps = Math.min(...results.map(r => r.visitOrder.length));
    
    const tbody = document.getElementById('comparisonBody');
    tbody.innerHTML = '';
    
    results.forEach(result => {
        const pathStr = result.path.join(' → ');
        const distance = result.distance === Infinity ? 'No path' : result.distance;
        const isBestPath = result.distance === bestPath && result.distance !== Infinity;
        const isFastest = result.visitOrder.length === fastestSteps;
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="algo-name">${result.algorithm}</td>
            <td>${pathStr}</td>
            <td ${isBestPath ? 'class="best-path"' : ''}>${distance}</td>
            <td>${result.visitedCount}</td>
            <td ${isFastest ? 'class="fastest"' : ''}>${result.visitOrder.length}</td>
        `;
        tbody.appendChild(row);
    });
    
    document.getElementById('comparisonTable').style.display = 'table';
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Get shortest path from result
 * @param {Object} result - Algorithm result object
 * @returns {Array} Array of node IDs representing the path
 */
function getPath(result) {
    return result.path;
}

/**
 * Calculate total distance of a path
 * @param {Array} path - Array of node IDs
 * @returns {number} Total distance
 */
function calculateDistance(path) {
    let total = 0;
    for (let i = 0; i < path.length - 1; i++) {
        const from = path[i];
        const to = path[i + 1];
        const edge = ADJACENCY_LIST[from].find(e => e.node === to);
        if (edge) total += edge.weight;
    }
    return total;
}
