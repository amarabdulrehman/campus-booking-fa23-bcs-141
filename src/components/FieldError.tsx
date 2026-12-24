/** Message under a form field. Point the field's aria-describedby at the same id. */
export function FieldError({ id, children }: { id: string; children?: React.ReactNode }) {
  return (
    <p id={id} className="text-danger mt-1 text-sm font-medium empty:hidden">
      {children}
    </p>
  );
}
