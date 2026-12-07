import { SimulationNodeDatum } from "d3";

export interface Node extends SimulationNodeDatum {
  id: string;
  x?: number;
  y?: number;
  color: string;
  size: number;
}

export interface Edge {
  nodeId: string;
  weight: number;
  color: string;
}

export interface Link {
  source: string;
  target: string;
  color?: string;
}

export class Graph {
  nodes: Map<string, Node>; //will contain information about the Node(xCoord yCoord, color, size)
  graph: Map<string, Edge[]>; //overall graph information, need to do quick look ups by node id
  constructor() {
    this.graph = new Map<string, Edge[]>();
    this.nodes = new Map<string, Node>();
  }
  /**
   * Adds node to the Graph
   * @param node
   */
  addNode(node: Node): void {
    if (!this.nodes.has(node.id)) {
      console.assert(
        !this.graph.has(node.id),
        `There might be something wrong. 'this.graph' should never have the node(${node.id}), since it doesn't exist in this.nodes. Both should be sync`
      ); //if there is a node within the graph for node.id then there is an issue with the bookeeping
      this.nodes.set(node.id, node);
      this.graph.set(node.id, []);
    }
  }

  /**
   * 
   * @param id 
   * @param color 
   * @param size 
   * @returns takes an ID and wraps it in a Node Type
   */
  nodeWrapper(id: string, color = "#FF2ECC", size = 3): Node {
    return {
      id, color, size,
     x: Math.random() * 200 - 100,
      y: Math.random() * 200 - 100,
      fx: null,
      fy: null
    };
  }
  /**
   * 
   * @returns Generates the a node with an id that size of nodes for next iteration
   */
  generateNextNode(): Node {
    const currentSize = this.nodes.size
    return this.nodeWrapper(`${currentSize + 1}`);
  }

  /**
   * Returns the smallest numeric id (as a string) not already used by a node
   */
  generateNodeId(): string {
    let id = this.nodes.size + 1;
    while (this.nodes.has(String(id))) {
      id++;
    }
    return String(id);
  }
  /**
   * Creates a node with a fresh id, adds it to the graph and returns it
   * @param x optional starting x position (D3 picks one if omitted)
   * @param y optional starting y position (D3 picks one if omitted)
   */
  createNode(x?: number, y?: number): Node {
    const node: Node = { id: this.generateNodeId(), color: "#FF2ECC", size: 3, x, y };
    this.addNode(node);
    return node;
  }
  /**
   * removes node from graph
   * @param nodeId
   * @returns
   */
  removeNode(nodeId: string): boolean {
    if (this.nodes.has(nodeId)) {
      this.nodes.delete(nodeId);
    }
    if (this.graph.has(nodeId)) {
      //Go through edges and see if it exists in their edge list, and remove it
      this.graph.forEach((edges: Edge[]) => {
        const indexOfNode = edges.findIndex(
          (edge: Edge) => edge.nodeId === nodeId
        );
        if (indexOfNode > -1) {
          edges.splice(indexOfNode, 1);
        }
      });
      console.log(`Successfully removed: ${nodeId}`); //DEL: Remove log

      return this.graph.delete(nodeId);
    }
    return false;
  }
  /**
   * Add's edge going from nodeA to nodeB with corresponding weight. nodeA & nodeB must exist in the graph, if not it will add them to the this.graph & this.node Maps
   * @param nodeA
   * @param nodeB
   * @param weight
   * @param color
   */
  addEdge(nodeA: Node, nodeB: Node, weight: number, color: string): void {
    if (!this.nodes.has(nodeA.id)) {
      this.addNode(nodeA);
    }
    if (!this.nodes.has(nodeB.id)) {
      this.addNode(nodeB);
    }
    this.graph.get(nodeA.id)?.push({ nodeId: nodeB.id, weight, color });
  }
  /**
   * 
   * @param nodeA 
   * @param nodeB 
   */
  removeEdge(nodeAId: string, nodeBId: string): boolean {
    const nodeAEdges: Edge[] | undefined = this.graph.get(nodeAId);
    if (nodeAEdges && nodeAEdges.length > 0) {
      const indexOfNode: number = nodeAEdges.findIndex((edge: Edge) => {
        return edge.nodeId === nodeBId;
      });
      if (indexOfNode > -1) {
        nodeAEdges.splice(indexOfNode, 1);
        return true
      }
    }
    return false
  }
  /**
   * Generates basic graph
   */
  generateBasicGraph(): void {
    if (this.isEmpty()) {
      const node1: Node = { id: "1", color: "#FF2ECC", size: 3 };
      const node2: Node = { id: "2", color: "#FF2ECC", size: 3 };
      const node3: Node = { id: "3", color: "#FF2ECC", size: 3 };
      const node4: Node = { id: "4", color: "#FF2ECC", size: 3 };
      const node5: Node = { id: "5", color: "#FF2ECC", size: 3 };
      this.addEdge(node1, node2, Math.random() * 100, "white");
      this.addEdge(node1, node3, Math.random() * 100, "white");
      this.addEdge(node3, node2, Math.random() * 100, "white");
      this.addEdge(node2, node3, Math.random() * 100, "white");
      this.addNode(node4);
      this.addEdge(node5, node4, Math.random() * 100, "white");
    }
  }
  /**
   *
   * @returns Link []: Edges converted to a links array for D3 use
   */
  convertEdgesToLinks(): Link[] {
    const links: Link[] = [];
    this.graph.forEach((edges: Edge[], source: string) => {
      edges.forEach((edge: Edge) => {
        links.push({ source, target: edge.nodeId, color: edge.color });
      });
    });
    return links;
  }
  /**
   *
   * @returns Node []: Nodes converted to nodes array for D3 use
   */
  getNodes(): Node[] {
    const nodes = new Array(this.nodes.size);
    let count = 0;
    this.nodes.forEach((node: Node) => {
      nodes[count] = node;
      count++;
    });
    return nodes;
  }
  /**
   *
   * @param nodeA
   * @param nodeB
   * @returns Boolean comparing two nodes on node.id
   */
  nodeCompare(nodeA: Node, nodeB: Node): boolean {
    return nodeA.id === nodeB.id;
  }
  /**
   *
   * @param edgeA
   * @param edgeB
   * @returns Boolean comparing two edges on edge.nodeId
   */
  edgeCompare(edgeA: Edge, edgeB: Edge): boolean {
    return edgeA.nodeId === edgeB.nodeId;
  }
  /**
   * Check if nodes have been added to the graph
   * @returns
   */
  isEmpty(): boolean {
    console.assert(
      this.graph.size == this.nodes.size,
      `Graph & Node Maps have to sync'd. For some reason they aren't...`
    );
    return this.nodes.size === 0;
  }
  /**
   * Returns string representation of graph
   */
  toString(): string {
    let strConcat = "";
    this.nodes.forEach((value: Node, key: string) => {
      const graphValue = this.graph.get(key)?.map((edge: Edge) => edge.nodeId);
      strConcat += `${key}: ${JSON.stringify(value)} \t->\t${JSON.stringify(
        graphValue
      )}\n`;
    });
    return strConcat;
  }
}
