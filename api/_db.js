import { neon } from '@neondatabase/serverless'

let ready

export async function query(text, params = []) {
  const sql = neon(process.env.DATABASE_URL)
  // creates the tables the first time, all in one trip to the database
  ready ??= sql.transaction([
    sql.query(`create table if not exists reviews (
      id bigint generated always as identity primary key,
      name text not null check (char_length(name) between 2 and 60),
      rating int check (rating between 1 and 5),
      message text not null check (char_length(message) between 10 and 600),
      approved boolean not null default false,
      created_at timestamptz not null default now()
    )`),
    sql.query(`create table if not exists site_content (
      id int primary key check (id = 1),
      data jsonb not null,
      updated_at timestamptz not null default now()
    )`),
    // ratings were dropped; this lets older tables accept reviews without one
    sql.query('alter table reviews alter column rating drop not null'),
    sql.query(`create table if not exists gallery (
      id bigint generated always as identity primary key,
      caption text not null default '' check (char_length(caption) <= 80),
      image text not null,
      created_at timestamptz not null default now()
    )`),
    sql.query('alter table gallery add column if not exists thumb text'),
    sql.query(`create table if not exists review_limits (
      visitor text primary key,
      hits int not null default 1,
      since timestamptz not null default now()
    )`)
  ]).catch((e) => { ready = undefined; throw e })
  await ready
  return sql.query(text, params)
}
