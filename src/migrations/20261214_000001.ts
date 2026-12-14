import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/drizzle/postgres'
import { sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "products"
      ADD COLUMN IF NOT EXISTS "showcase_banner_id" integer;

    ALTER TABLE "products_rels"
      ADD COLUMN IF NOT EXISTS "media_id" integer;

    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'products_showcase_banner_id_media_id_fk' AND conrelid = 'products'::regclass
      ) THEN
        ALTER TABLE "products" ADD CONSTRAINT "products_showcase_banner_id_media_id_fk"
          FOREIGN KEY ("showcase_banner_id") REFERENCES "public"."media"("id")
          ON DELETE set null ON UPDATE no action;
      END IF;

      IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'products_rels_media_fk' AND conrelid = 'products_rels'::regclass
      ) THEN
        ALTER TABLE "products_rels" ADD CONSTRAINT "products_rels_media_fk"
          FOREIGN KEY ("media_id") REFERENCES "public"."media"("id")
          ON DELETE cascade ON UPDATE no action;
      END IF;
    END $$;

    CREATE INDEX IF NOT EXISTS "products_showcase_banner_idx" ON "products" USING btree ("showcase_banner_id");
    CREATE INDEX IF NOT EXISTS "products_rels_media_id_idx" ON "products_rels" USING btree ("media_id");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DELETE FROM "products_rels" WHERE "path" = 'showcaseImages';
    ALTER TABLE "products_rels" DROP COLUMN IF EXISTS "media_id";
    ALTER TABLE "products" DROP COLUMN IF EXISTS "showcase_banner_id";
  `)
}
