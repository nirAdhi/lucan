"use client";

/**
 * Removing someone takes their card and profile page off the public site at once and cannot
 * be undone, so it asks first.
 */
export function DeleteButton({ name, action }: { name: string; action: () => Promise<void> }) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm(`Remove ${name} from the website? Their profile page will be taken down. This cannot be undone.`)) {
          event.preventDefault();
        }
      }}
    >
      <button type="submit" className="text-sm font-semibold text-urgent-700 hover:underline">
        Remove
      </button>
    </form>
  );
}
