/**
 * Script de seed : cree un admin, un user et quelques salles de demonstration.
 * Usage : npx ts-node src/seed.ts  (avec la base de donnees accessible)
 */
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { UsersService } from './users/users.service';
import { RoomsService } from './rooms/rooms.service';
import { Role } from './common/enums/role.enum';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const usersService = app.get(UsersService);
  const roomsService = app.get(RoomsService);

  try {
    await usersService.create({
      fullName: 'Administrateur',
      email: 'admin@salle.com',
      password: 'Admin1234',
      role: Role.ADMIN,
    });
    console.log('Admin cree : admin@salle.com / Admin1234');
  } catch {
    console.log('Admin deja existant');
  }

  try {
    await usersService.create({
      fullName: 'Utilisateur Test',
      email: 'user@salle.com',
      password: 'User1234',
      role: Role.USER,
    });
    console.log('User cree : user@salle.com / User1234');
  } catch {
    console.log('User deja existant');
  }

  const salles = [
    { name: 'Salle de conference A', location: 'Batiment principal, RDC', capacity: 50, hourlyPrice: 25000 },
    { name: 'Salle de reunion B', location: 'Batiment principal, 1er etage', capacity: 12, hourlyPrice: 10000 },
    { name: 'Salle informatique C', location: 'Batiment annexe', capacity: 30, hourlyPrice: 15000 },
  ];
  for (const salle of salles) {
    await roomsService.create(salle);
  }
  console.log(`${salles.length} salles creees`);

  await app.close();
  console.log('Seed termine');
}

seed();
