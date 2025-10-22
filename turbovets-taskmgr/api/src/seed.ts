import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import { SeedModule } from './app/seed/seed.module';
import { SeedService } from './app/seed/seed.service';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  
  // Import SeedModule separately
  const seedApp = await NestFactory.createApplicationContext(SeedModule);
  const seedService = seedApp.get(SeedService);
  
  try {
    await seedService.seed();
    console.log('Seeding completed successfully');
  } catch (error) {
    console.error('Seeding failed', error);
  } finally {
    await seedApp.close();
    await app.close();
  }
}

bootstrap();

