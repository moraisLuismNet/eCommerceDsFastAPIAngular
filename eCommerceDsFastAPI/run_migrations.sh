#!/bin/bash
# Wait for PostgreSQL to be ready
until pg_isready -h postgres -U postgres -p 5432; do
  echo "PostgreSQL is unavailable - sleeping"
  sleep 2
done

echo "PostgreSQL is up - running migrations"
alembic upgrade head
echo "Migrations completed"

echo "Running database seeding..."
python seed_database.py
echo "Seeding completed"
