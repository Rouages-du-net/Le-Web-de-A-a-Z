// Code des exemples interactifs de la page `05-autonomie-professionnelle/02-back-avance/04-mvc-et-patrons.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz `mvc-next-modele` : où est le modèle dans cette application Next.js ? */
export const quizModeleNext = `// app/seances/[id]/page.tsx : la page d'une séance du festival
import { prisma } from '@/lib/prisma';
import { reserver } from './actions';

export default async function Seance({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const seance = await prisma.seance.findUnique({ where: { id: Number(id) } });
  return (
    <form action={reserver}>
      <h1>{seance?.titre}</h1>
      <input type="hidden" name="seanceId" value={id} />
      <button>Réserver une place</button>
    </form>
  );
}

// app/seances/[id]/actions.ts
'use server';
import { prisma } from '@/lib/prisma';

export async function reserver(donnees: FormData) {
  const seanceId = Number(donnees.get('seanceId'));
  const prises = await prisma.billet.count({ where: { seanceId } });
  const seance = await prisma.seance.findUniqueOrThrow({ where: { id: seanceId } });
  if (prises >= seance.jauge) throw new Error('Séance complète');
  await prisma.billet.create({ data: { seanceId } });
}`;

/** Quiz `proxy-server-function` : la vérification faite dans proxy.ts protège-t-elle l'action ? */
export const quizProxy = `// proxy.ts : seules les pages d'administration demandent une session de modération
import { NextResponse, type NextRequest } from 'next/server';

export function proxy(requete: NextRequest) {
  if (!requete.cookies.get('session-moderation')) {
    return NextResponse.redirect(new URL('/connexion', requete.url));
  }
}

export const config = { matcher: '/admin/:path*' };

// app/avis/actions.ts : utilisée par le bouton « Supprimer » de la page publique /avis,
// que le composant n'affiche qu'aux modérateurs
'use server';
import { prisma } from '@/lib/prisma';

export async function supprimerAvis(id: number) {
  await prisma.avis.delete({ where: { id } });
}`;
