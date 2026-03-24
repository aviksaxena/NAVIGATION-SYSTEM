# AI & Graph Algorithm Visualizer

A comprehensive educational platform visualizing 7 advanced algorithms across two categories: **Pathfinding** (Dijkstra, BFS, DFS, A*, Greedy) and **Minimum Spanning Trees** (Prim's, Kruskal's). Features live algorithm reasoning, dual-mode visualization (abstract/real-world), automatic failure detection, and detailed performance metrics.

## Features

### Dual Algorithm Categories
- **Pathfinding Mode**: Compare 5 shortest-path algorithms with live reasoning
- **MST Mode**: Visualize minimum spanning tree construction with Prim's and Kruskal's

### Visualization & Interactivity
- Interactive canvas graph with real-time animation
- **Mode Toggle**: Switch between abstract graph (A,B,C,D) and real-world labels (Hostel, Library, Lab, Canteen)
- Color-coded node states: blue=unvisited, yellow=visited, red=exploring, green=final path
- Smooth step-by-step algorithm exploration animations

### Advanced Educational Features
- **Live Reasoning Panel** - Real-time algorithm decision explanations (f(n) values, heuristics, edge selections)
- **Failure Detection** - Automatically identifies when algorithms produce suboptimal results with detailed warnings
- **Result Insights** - Highlights best-cost and fastest algorithms after comparison
- **Algorithm Explanations** - Built-in descriptions for all 7 algorithms
- **Comprehensive Metrics** - Path, distance, nodes visited, steps, and reasoning logs
- **Custom Graph Modification** - Add edges dynamically to test new scenarios
- **MST Verification** - Confirms Prim and Kruskal produce identical total weights

## Pathfinding Algorithms

**Dijkstra's** - g(n) greedy search. Optimal for weighted graphs.

**BFS** - Level-by-level exploration. Optimal by edge count, ignores weights.

**DFS** - Deep-first traversal. Fast but not guaranteed optimal.

**A*** - f(n) = g(n) + h(n) heuristic search. Optimal with admissible heuristic.

**Greedy Best-First** - f(n) = h(n) only. Fast but suboptimal (failure case detection enabled).

## MST Algorithms

**Prim's** - Greedy edge selection from connected nodes. Always produces optimal MST.

**Kruskal's** - Sort all edges by weight, add minimum without creating cycles (Union-Find). Always produces optimal MST.

## Algorithm Comparison

| Algorithm | Type | Optimal | Weight-Aware | Data Structure |
|-----------|------|---------|--------------|-----------------|
| Dijkstra | Pathfinding | ✓ | ✓ | Priority Queue |
| BFS | Pathfinding | ✓ (unweighted) | ✗ | Queue |
| DFS | Pathfinding | ✗ | ✗ | Stack |
| A* | Pathfinding | ✓ | ✓ | Priority Queue + Heuristic |
| Greedy | Pathfinding | ✗ | ✓ | Greedy + Heuristic |
| Prim's | MST | ✓ | ✓ | Priority Queue |
| Kruskal's | MST | ✓ | ✓ | Union-Find |

## How to Use

### Getting Started
1. **Select Mode**: Toggle between "Abstract Graph" and "Real-World Map" at the top
2. **Choose Category**: Select "Pathfinding" or "MST" algorithms
3. **For Pathfinding**: Select source and destination nodes, then click algorithm buttons
4. **For MST**: Click "Run Prim's" or "Run Kruskal's" to visualize minimum spanning tree construction

### Pathfinding Workflow
1. Select start and end nodes
2. Click any algorithm button (Dijkstra, BFS, DFS, A*, Greedy)
3. Watch the animation and read the reasoning panel
4. Click "Compare All" to run all 5 algorithms simultaneously
5. Review insights: which found the best path, which was fastest
6. Check failure warnings if algorithms produced suboptimal results

### Understanding the Panels
- **Algorithm Reasoning Panel** - Real-time decisions: node selections, f(n) calculations, heuristic evaluations
- **Failure Detection** - Red warnings when DFS/Greedy find non-optimal paths compared to Dijkstra
- **Result Insights** - Green highlight for best algorithm, blue for fastest
- **MST Verification** - Confirms both Prim and Kruskal found the same total weight

### Advanced Features
- **Custom Graph** - Add edges dynamically to test new graph structures
- **Real-World Mode** - See how abstract nodes map to real locations (Hostel, Library, Lab, Canteen)
- **Comparison Tables** - Detailed metrics for all algorithms

## Understanding Results

**Pathfinding Results:**
- **Path**: Sequence of nodes from source to destination
- **Distance**: Total cost (sum of edge weights)
- **Nodes Visited**: How many nodes the algorithm explored
- **Steps**: Number of iterations
- **Optimal**: Whether it found the shortest path

**MST Results:**
- **MST Edges**: Edges selected for the minimum spanning tree
- **Total Weight**: Sum of all edge weights in the MST
- **Node Count**: Nodes covered by the MST
- **Edge Count**: Number of edges in the MST

## Key Learning Outcomes

1. **Algorithm Strategies** - Understand how each algorithm makes decisions differently
2. **Heuristics Matter** - See how A* uses heuristics to outperform uniform-cost search
3. **Data Structures** - Learn why queues, stacks, and priority queues matter
4. **Optimality vs Speed** - Observe trade-offs between guaranteed optimal (Dijkstra, A*) and fast but potentially suboptimal (Greedy, DFS)
5. **Graph Properties** - Recognize which algorithms suit weighted vs unweighted graphs
6. **Real-World Applications** - GPS routing (Dijkstra), social networks (BFS), puzzle solving (DFS), AI pathfinding (A*)
7. **MST Construction** - See how different approaches (Prim greedy vs Kruskal sorting) reach the same optimal solution

## Key Insights

- **Dijkstra** guarantees optimal paths but explores many nodes
- **A*** is optimal and explores fewer nodes than Dijkstra with a good heuristic
- **Greedy** is fast but can fail (failure detection shows when!)
- **BFS** is optimal for unweighted graphs only
- **DFS** is fast but not optimal for weighted graphs
- **Prim's and Kruskal's** always produce identical MST weights despite different approaches
