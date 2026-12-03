// Botão de copiar, comum ao código (RF-06) e ao Copiar link (RF-23, T-130):
// grava no clipboard, troca o texto e o nome acessível, avisa o leitor de
// tela pela região `status` e volta ao estado inicial depois de 1,5 s. Um
// clique novo antes disso recomeça a contagem.

const COPY_RESET_MS = 1500;

export type CopyText = { text: string; label: string };

export type CopyOptions = {
  writeText: (text: string) => Promise<void>;
  read: () => string;
  status: HTMLElement;
  idle: CopyText;
  done: CopyText;
};

export function clipboardWriter():
  ((text: string) => Promise<void>) | undefined {
  return navigator.clipboard?.writeText?.bind(navigator.clipboard);
}

export function appendStatus(parent: Element | null): HTMLElement {
  const status = document.createElement("div");
  status.setAttribute("role", "status");
  status.className = "sr-only";
  parent?.append(status);
  return status;
}

function show(button: HTMLElement, copy: CopyText) {
  button.textContent = copy.text;
  button.setAttribute("aria-label", copy.label);
}

export function bindCopy(button: HTMLElement, options: CopyOptions): void {
  const { writeText, read, status, idle, done } = options;
  show(button, idle);
  let timer: number | undefined;
  button.addEventListener("click", () => {
    void writeText(read()).then(
      () => {
        show(button, done);
        status.textContent = done.label;
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          show(button, idle);
          status.textContent = "";
        }, COPY_RESET_MS);
      },
      () => {},
    );
  });
}
