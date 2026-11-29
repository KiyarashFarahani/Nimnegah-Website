import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/drizzle/postgres'
import { sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "courses"
      ADD COLUMN IF NOT EXISTS "slider_one_title" varchar,
      ADD COLUMN IF NOT EXISTS "slider_two_title" varchar;

    CREATE TABLE IF NOT EXISTS "courses_rels" (
      "id" serial PRIMARY KEY NOT NULL,
      "order" integer,
      "parent_id" integer NOT NULL,
      "path" varchar NOT NULL,
      "media_id" integer,
      CONSTRAINT "courses_rels_parent_fk" FOREIGN KEY ("parent_id")
        REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action,
      CONSTRAINT "courses_rels_media_fk" FOREIGN KEY ("media_id")
        REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action
    );

    CREATE INDEX IF NOT EXISTS "courses_rels_order_idx" ON "courses_rels" USING btree ("order");
    CREATE INDEX IF NOT EXISTS "courses_rels_parent_idx" ON "courses_rels" USING btree ("parent_id");
    CREATE INDEX IF NOT EXISTS "courses_rels_path_idx" ON "courses_rels" USING btree ("path");
    CREATE INDEX IF NOT EXISTS "courses_rels_media_id_idx" ON "courses_rels" USING btree ("media_id");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DELETE FROM "courses_rels" WHERE "path" IN ('sliderOne.images', 'sliderTwo.images');
    ALTER TABLE "courses"
      DROP COLUMN IF EXISTS "slider_one_title",
      DROP COLUMN IF EXISTS "slider_two_title";
  `)
}
