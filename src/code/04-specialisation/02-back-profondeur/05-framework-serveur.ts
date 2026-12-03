// Code des exemples interactifs de la page `04-specialisation/02-back-profondeur/05-framework-serveur.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : l'identifiant de salle est dans l'URL, mais aussi dans le DTO. */
export const quizDto = `// creer-reservation.dto.ts
export class CreerReservationDto {
  @IsInt() @IsPositive() salleId!: number;
  @IsDateString() debut!: string;
  @IsDateString() fin!: string;
  @IsString() @Length(3, 120) objet!: string;
}

// reservations.controller.ts
@Post()
creer(@Param('salleId', ParseIntPipe) salleId: number, @Body() corps: CreerReservationDto) {
  return this.reservations.creer({ ...corps, salleId }); // salleId vient de l'URL
}

// main.ts : app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

// Requête envoyée par le front :
// POST /salles/3/reservations
// { "debut": "2027-03-02T18:00:00Z", "fin": "2027-03-02T20:00:00Z", "objet": "Répétition chorale" }`;
