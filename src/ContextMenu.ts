import type { Graph, Node } from "./Graph";
interface ContextMenuOption {
  title: string;
  action: (event: MouseEvent) => void;
}
export class ContextMenu {
  currentContextMenuNode: Node | null = null;
  contextMenuOptions: ContextMenuOption[] = [
    {
      title: "Add Node",
      action: () => {
        const parent = this.currentContextMenuNode;
        if (parent) {
          // Spawn the new node next to the one that was right-clicked and connect them
          const newNode = this.graph.createNode(
            (parent.x ?? 0) + 40,
            (parent.y ?? 0) + 40
          );
          this.graph.addEdge(parent, newNode, Math.random() * 100, "white");
          this.onGraphChange();
        }
        this.hideContextMenu();
        if (this.updateGraphCallback) {
          this.updateGraphCallback();
        }
      },
    },
    {
      title: "Remove Node",
      action: () => {
        const node = this.currentContextMenuNode;
        if (node && this.graph.removeNode(node.id)) {
          this.onGraphChange();
        }
        this.hideContextMenu();
        if (this.updateGraphCallback) {
          this.updateGraphCallback();
        }
      },
    },
  ];
  graph: Graph;
  onGraphChange: () => void;

  /**
   * @param graph the graph the menu actions modify
   * @param onGraphChange called after an action changes the graph, so the UI can redraw
   */
  constructor(graph: Graph, onGraphChange: () => void) {
    this.graph = graph;
    this.onGraphChange = onGraphChange;
  }
  resetCurrentContextNode() {
    this.currentContextMenuNode = null;
  }
  setCurrentContextNode(node: Node | null) {
    this.currentContextMenuNode = node;
  }

  generateContextMenuHTMLList(): HTMLElement[] {
    return this.contextMenuOptions.map((contextMenuElement: ContextMenuOption) => {
      const listElement: HTMLElement = document.createElement("li");
      listElement.innerHTML = `<button class='w-full px-4 py-2 text-left hover:bg-gray-200' >${contextMenuElement.title}</button>`;
      listElement.addEventListener("click", contextMenuElement.action);
      return listElement;
    });
  }

  showContextMenu(event: MouseEvent) {
    const contextMenu = document.getElementById("context-menu");
    if (contextMenu) {
      contextMenu.style.left = `${event.clientX}px`;
      contextMenu.style.top = `${event.clientY}px`;
      contextMenu.style.display = "block";
    }
  }

  hideContextMenu() {
    const contextMenu = document.getElementById("context-menu");
    if (contextMenu) {
      contextMenu.style.display = "none";
      this.resetCurrentContextNode();
    }
  }


  updateGraphCallback: (() => void) | null = null;

  setUpdateGraphCallback(callback: () => void) {
    this.updateGraphCallback = callback;
  }

  init() {
    //TODO: add a fail safe check to see if the elements .context-menu or .context-menu-list have been added to html
    document
      .getElementById("context-menu-list")
      ?.append(...this.generateContextMenuHTMLList());
  }
}
