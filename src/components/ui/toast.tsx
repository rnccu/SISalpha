import { Toast } from "@animate-ui/react/primitives/base-ui/toast";

export const toastManager = Toast.createToastManager();
export const notify = (title: string) => toastManager.add({ title, timeout: 2600 });

export function Toaster() {
  return (
    <Toast.Provider toastManager={toastManager}>
      <Toast.Portal>
        <Toast.Viewport className="fixed inset-x-0 bottom-[calc(20px+env(safe-area-inset-bottom))] z-50 mx-auto flex w-[calc(100%-40px)] max-w-[480px] flex-col gap-2">
          <ToastList />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  );
}

function ToastList() {
  const { toasts } = Toast.useToastManager();
  return toasts.map((t) => (
    <Toast.Root key={t.id} toast={t} className="rounded-lg border border-border bg-foreground px-4 py-3 text-background transition-opacity data-[ending-style]:opacity-0 data-[starting-style]:opacity-0">
      <Toast.Title className="text-[15px]" />
    </Toast.Root>
  ));
}
