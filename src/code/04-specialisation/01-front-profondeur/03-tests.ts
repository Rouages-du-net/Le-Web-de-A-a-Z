// Code des exemples interactifs de la page `04-specialisation/01-front-profondeur/03-tests.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quel test est le plus utile ? */
export const quiz1 = `// Quel test est le meilleur ?
// A)
it('le state count vaut 1 après un clic', () => {
  const { result } = renderHook(() => useState(0));
  act(() => result.current[1](1));
  expect(result.current[0]).toBe(1);
});

// B)
it('affiche 1 après un clic sur le bouton +', () => {
  render(<Counter />);
  fireEvent.click(screen.getByRole('button', { name: '+' }));
  expect(screen.getByText('1')).toBeInTheDocument();
});`;
