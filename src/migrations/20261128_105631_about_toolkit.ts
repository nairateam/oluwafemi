import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_about_toolkit_icon" AS ENUM('design_services', 'palette', 'brush', 'web', 'code', 'smartphone', 'database', 'cloud', 'storefront', 'payments', 'campaign', 'query_stats');
  CREATE TYPE "public"."enum__about_v_version_toolkit_icon" AS ENUM('design_services', 'palette', 'brush', 'web', 'code', 'smartphone', 'database', 'cloud', 'storefront', 'payments', 'campaign', 'query_stats');
  CREATE TABLE "about_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"projects_id" integer
  );
  
  CREATE TABLE "_about_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"projects_id" integer
  );
  
  ALTER TABLE "about_toolkit" ADD COLUMN "caption" varchar;
  ALTER TABLE "about_toolkit" ADD COLUMN "icon" "enum_about_toolkit_icon" DEFAULT 'code';
  ALTER TABLE "about_toolkit" ADD COLUMN "core" varchar;
  ALTER TABLE "about" ADD COLUMN "toolkit_title" varchar DEFAULT 'What I reach for.';
  ALTER TABLE "about" ADD COLUMN "toolkit_intro" varchar;
  ALTER TABLE "_about_v_version_toolkit" ADD COLUMN "caption" varchar;
  ALTER TABLE "_about_v_version_toolkit" ADD COLUMN "icon" "enum__about_v_version_toolkit_icon" DEFAULT 'code';
  ALTER TABLE "_about_v_version_toolkit" ADD COLUMN "core" varchar;
  ALTER TABLE "_about_v" ADD COLUMN "version_toolkit_title" varchar DEFAULT 'What I reach for.';
  ALTER TABLE "_about_v" ADD COLUMN "version_toolkit_intro" varchar;
  ALTER TABLE "about_rels" ADD CONSTRAINT "about_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."about"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_rels" ADD CONSTRAINT "about_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_about_v_rels" ADD CONSTRAINT "_about_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_about_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_about_v_rels" ADD CONSTRAINT "_about_v_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "about_rels_order_idx" ON "about_rels" USING btree ("order");
  CREATE INDEX "about_rels_parent_idx" ON "about_rels" USING btree ("parent_id");
  CREATE INDEX "about_rels_path_idx" ON "about_rels" USING btree ("path");
  CREATE INDEX "about_rels_projects_id_idx" ON "about_rels" USING btree ("projects_id");
  CREATE INDEX "_about_v_rels_order_idx" ON "_about_v_rels" USING btree ("order");
  CREATE INDEX "_about_v_rels_parent_idx" ON "_about_v_rels" USING btree ("parent_id");
  CREATE INDEX "_about_v_rels_path_idx" ON "_about_v_rels" USING btree ("path");
  CREATE INDEX "_about_v_rels_projects_id_idx" ON "_about_v_rels" USING btree ("projects_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "about_rels" CASCADE;
  DROP TABLE "_about_v_rels" CASCADE;
  ALTER TABLE "about_toolkit" DROP COLUMN "caption";
  ALTER TABLE "about_toolkit" DROP COLUMN "icon";
  ALTER TABLE "about_toolkit" DROP COLUMN "core";
  ALTER TABLE "about" DROP COLUMN "toolkit_title";
  ALTER TABLE "about" DROP COLUMN "toolkit_intro";
  ALTER TABLE "_about_v_version_toolkit" DROP COLUMN "caption";
  ALTER TABLE "_about_v_version_toolkit" DROP COLUMN "icon";
  ALTER TABLE "_about_v_version_toolkit" DROP COLUMN "core";
  ALTER TABLE "_about_v" DROP COLUMN "version_toolkit_title";
  ALTER TABLE "_about_v" DROP COLUMN "version_toolkit_intro";
  DROP TYPE "public"."enum_about_toolkit_icon";
  DROP TYPE "public"."enum__about_v_version_toolkit_icon";`)
}
