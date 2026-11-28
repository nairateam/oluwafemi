import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_projects_mockup_layout" AS ENUM('image', 'devices', 'phones');
  CREATE TYPE "public"."enum_projects_mockup_callout_icon" AS ENUM('search', 'sparkles', 'zap', 'check', 'heart', 'globe', 'message', 'receipt', 'package', 'shield');
  CREATE TYPE "public"."enum__projects_v_version_mockup_layout" AS ENUM('image', 'devices', 'phones');
  CREATE TYPE "public"."enum__projects_v_version_mockup_callout_icon" AS ENUM('search', 'sparkles', 'zap', 'check', 'heart', 'globe', 'message', 'receipt', 'package', 'shield');
  ALTER TABLE "projects_highlights" ADD COLUMN "lines" varchar;
  ALTER TABLE "projects_highlights" ADD COLUMN "video_id" integer;
  ALTER TABLE "projects" ADD COLUMN "logo_id" integer;
  ALTER TABLE "projects" ADD COLUMN "mockup_layout" "enum_projects_mockup_layout" DEFAULT 'image';
  ALTER TABLE "projects" ADD COLUMN "mockup_shape" varchar;
  ALTER TABLE "projects" ADD COLUMN "mockup_backdrop_id" integer;
  ALTER TABLE "projects" ADD COLUMN "mockup_callout" varchar;
  ALTER TABLE "projects" ADD COLUMN "mockup_callout_icon" "enum_projects_mockup_callout_icon" DEFAULT 'search';
  ALTER TABLE "_projects_v_version_highlights" ADD COLUMN "lines" varchar;
  ALTER TABLE "_projects_v_version_highlights" ADD COLUMN "video_id" integer;
  ALTER TABLE "_projects_v" ADD COLUMN "version_logo_id" integer;
  ALTER TABLE "_projects_v" ADD COLUMN "version_mockup_layout" "enum__projects_v_version_mockup_layout" DEFAULT 'image';
  ALTER TABLE "_projects_v" ADD COLUMN "version_mockup_shape" varchar;
  ALTER TABLE "_projects_v" ADD COLUMN "version_mockup_backdrop_id" integer;
  ALTER TABLE "_projects_v" ADD COLUMN "version_mockup_callout" varchar;
  ALTER TABLE "_projects_v" ADD COLUMN "version_mockup_callout_icon" "enum__projects_v_version_mockup_callout_icon" DEFAULT 'search';
  ALTER TABLE "projects_highlights" ADD CONSTRAINT "projects_highlights_video_id_media_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects" ADD CONSTRAINT "projects_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects" ADD CONSTRAINT "projects_mockup_backdrop_id_media_id_fk" FOREIGN KEY ("mockup_backdrop_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v_version_highlights" ADD CONSTRAINT "_projects_v_version_highlights_video_id_media_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v" ADD CONSTRAINT "_projects_v_version_logo_id_media_id_fk" FOREIGN KEY ("version_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v" ADD CONSTRAINT "_projects_v_version_mockup_backdrop_id_media_id_fk" FOREIGN KEY ("version_mockup_backdrop_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "projects_highlights_video_idx" ON "projects_highlights" USING btree ("video_id");
  CREATE INDEX "projects_logo_idx" ON "projects" USING btree ("logo_id");
  CREATE INDEX "projects_mockup_mockup_backdrop_idx" ON "projects" USING btree ("mockup_backdrop_id");
  CREATE INDEX "_projects_v_version_highlights_video_idx" ON "_projects_v_version_highlights" USING btree ("video_id");
  CREATE INDEX "_projects_v_version_version_logo_idx" ON "_projects_v" USING btree ("version_logo_id");
  CREATE INDEX "_projects_v_version_mockup_version_mockup_backdrop_idx" ON "_projects_v" USING btree ("version_mockup_backdrop_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "projects_highlights" DROP CONSTRAINT "projects_highlights_video_id_media_id_fk";
  
  ALTER TABLE "projects" DROP CONSTRAINT "projects_logo_id_media_id_fk";
  
  ALTER TABLE "projects" DROP CONSTRAINT "projects_mockup_backdrop_id_media_id_fk";
  
  ALTER TABLE "_projects_v_version_highlights" DROP CONSTRAINT "_projects_v_version_highlights_video_id_media_id_fk";
  
  ALTER TABLE "_projects_v" DROP CONSTRAINT "_projects_v_version_logo_id_media_id_fk";
  
  ALTER TABLE "_projects_v" DROP CONSTRAINT "_projects_v_version_mockup_backdrop_id_media_id_fk";
  
  DROP INDEX "projects_highlights_video_idx";
  DROP INDEX "projects_logo_idx";
  DROP INDEX "projects_mockup_mockup_backdrop_idx";
  DROP INDEX "_projects_v_version_highlights_video_idx";
  DROP INDEX "_projects_v_version_version_logo_idx";
  DROP INDEX "_projects_v_version_mockup_version_mockup_backdrop_idx";
  ALTER TABLE "projects_highlights" DROP COLUMN "lines";
  ALTER TABLE "projects_highlights" DROP COLUMN "video_id";
  ALTER TABLE "projects" DROP COLUMN "logo_id";
  ALTER TABLE "projects" DROP COLUMN "mockup_layout";
  ALTER TABLE "projects" DROP COLUMN "mockup_shape";
  ALTER TABLE "projects" DROP COLUMN "mockup_backdrop_id";
  ALTER TABLE "projects" DROP COLUMN "mockup_callout";
  ALTER TABLE "projects" DROP COLUMN "mockup_callout_icon";
  ALTER TABLE "_projects_v_version_highlights" DROP COLUMN "lines";
  ALTER TABLE "_projects_v_version_highlights" DROP COLUMN "video_id";
  ALTER TABLE "_projects_v" DROP COLUMN "version_logo_id";
  ALTER TABLE "_projects_v" DROP COLUMN "version_mockup_layout";
  ALTER TABLE "_projects_v" DROP COLUMN "version_mockup_shape";
  ALTER TABLE "_projects_v" DROP COLUMN "version_mockup_backdrop_id";
  ALTER TABLE "_projects_v" DROP COLUMN "version_mockup_callout";
  ALTER TABLE "_projects_v" DROP COLUMN "version_mockup_callout_icon";
  DROP TYPE "public"."enum_projects_mockup_layout";
  DROP TYPE "public"."enum_projects_mockup_callout_icon";
  DROP TYPE "public"."enum__projects_v_version_mockup_layout";
  DROP TYPE "public"."enum__projects_v_version_mockup_callout_icon";`)
}
