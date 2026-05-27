import {
  Plugin,
  TextFileView,
  WorkspaceLeaf,
  Notice,
  TFile,
} from "obsidian";
import mjml2html from "mjml-browser";

export const VIEW_TYPE_MJML = "mjml-reader-view";
const MJML_EXT = "mjml";

interface MjmlResult {
  html: string;
  errors: { line: number; message: string; tagName?: string }[];
}

export default class MjmlReaderPlugin extends Plugin {
  async onload() {
    this.registerView(
      VIEW_TYPE_MJML,
      (leaf) => new MjmlReaderView(leaf)
    );
    this.registerExtensions([MJML_EXT], VIEW_TYPE_MJML);
  }

  async onunload() {}
}

class MjmlReaderView extends TextFileView {
  private iframeEl: HTMLIFrameElement;
  private errorEl: HTMLElement;
  private compiledHtml = "";

  constructor(leaf: WorkspaceLeaf) {
    super(leaf);
  }

  getViewType(): string {
    return VIEW_TYPE_MJML;
  }

  getDisplayText(): string {
    return this.file?.basename ?? "MJML";
  }

  getIcon(): string {
    return "mail";
  }

  // TextFileView wiring — `data` holds the raw .mjml source.
  getViewData(): string {
    return this.data;
  }

  setViewData(data: string, _clear: boolean): void {
    this.data = data;
    this.render();
  }

  clear(): void {
    this.data = "";
    this.compiledHtml = "";
  }

  async onOpen() {
    this.addAction("clipboard-copy", "Copy compiled HTML", () => {
      if (!this.compiledHtml) {
        new Notice("Nothing compiled yet.");
        return;
      }
      navigator.clipboard.writeText(this.compiledHtml);
      new Notice("Compiled HTML copied to clipboard.");
    });
    this.addAction("refresh-cw", "Recompile", () => this.render());

    const container = this.contentEl;
    container.empty();
    container.addClass("mjml-reader-container");

    this.errorEl = container.createDiv({ cls: "mjml-reader-errors" });
    this.errorEl.hide();

    this.iframeEl = container.createEl("iframe", {
      cls: "mjml-reader-iframe",
    });
    this.iframeEl.setAttr("sandbox", "allow-same-origin");
  }

  private render(): void {
    if (!this.iframeEl) return;
    const source = this.data ?? "";

    if (!source.trim()) {
      this.iframeEl.srcdoc = "";
      this.errorEl.hide();
      return;
    }

    try {
      const result = mjml2html(source, {
        validationLevel: "soft",
      }) as MjmlResult;

      this.compiledHtml = result.html;
      this.iframeEl.srcdoc = result.html;

      if (result.errors && result.errors.length > 0) {
        this.errorEl.empty();
        this.errorEl.createEl("strong", {
          text: `${result.errors.length} MJML warning(s):`,
        });
        const list = this.errorEl.createEl("ul");
        for (const err of result.errors) {
          list.createEl("li", {
            text: `Line ${err.line}: ${err.message}`,
          });
        }
        this.errorEl.show();
      } else {
        this.errorEl.hide();
      }
    } catch (e) {
      this.compiledHtml = "";
      this.iframeEl.srcdoc = "";
      this.errorEl.empty();
      this.errorEl.createEl("strong", { text: "MJML compile error:" });
      this.errorEl.createEl("pre", { text: String(e) });
      this.errorEl.show();
    }
  }
}
