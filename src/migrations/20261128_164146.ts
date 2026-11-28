import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "main_navigation_items_children_subchildren" DROP CONSTRAINT "main_navigation_items_children_subchildren_page_navigation_id_page_navigations_id_fk";
  
  ALTER TABLE "main_navigation_items_children" DROP CONSTRAINT "main_navigation_items_children_page_navigation_id_page_navigations_id_fk";
  
  ALTER TABLE "_main_navigation_v_version_items_children_subchildren" DROP CONSTRAINT "_main_navigation_v_version_items_children_subchildren_page_id_pages_id_fk";
  
  ALTER TABLE "_main_navigation_v_version_items_children_subchildren" DROP CONSTRAINT "_main_navigation_v_version_items_children_subchildren_page_navigation_id_page_navigations_id_fk";
  
  ALTER TABLE "_main_navigation_v_version_items_children_subchildren" DROP CONSTRAINT "_main_navigation_v_version_items_children_subchildren_parent_id_fk";
  
  ALTER TABLE "_main_navigation_v_version_items_children" DROP CONSTRAINT "_main_navigation_v_version_items_children_page_navigation_id_page_navigations_id_fk";
  
  ALTER TABLE "_main_navigation_v_version_items" DROP CONSTRAINT "_main_navigation_v_version_items_page_navigation_id_page_navigations_id_fk";
  
  DROP INDEX "_main_navigation_v_version_items_children_subchildren_parent_id_idx";
  ALTER TABLE "main_navigation_items_children_subchildren" ADD CONSTRAINT "main_navigation_items_children_subchildren_page_nav_eef09ca9_fk" FOREIGN KEY ("page_navigation_id") REFERENCES "public"."page_navigations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "main_navigation_items_children" ADD CONSTRAINT "main_navigation_items_children_page_navigation_id_p_da93adc7_fk" FOREIGN KEY ("page_navigation_id") REFERENCES "public"."page_navigations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_main_navigation_v_version_items_children_subchildren" ADD CONSTRAINT "_main_navigation_v_version_items_children_subchildr_b3755fdc_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_main_navigation_v_version_items_children"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_main_navigation_v_version_items_children_subchildren" ADD CONSTRAINT "_main_navigation_v_version_items_children_subchildr_92543e3a_fk" FOREIGN KEY ("page_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_main_navigation_v_version_items_children_subchildren" ADD CONSTRAINT "_main_navigation_v_version_items_children_subchildr_f7db423c_fk" FOREIGN KEY ("page_navigation_id") REFERENCES "public"."page_navigations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_main_navigation_v_version_items_children" ADD CONSTRAINT "_main_navigation_v_version_items_children_page_navi_1b8316ee_fk" FOREIGN KEY ("page_navigation_id") REFERENCES "public"."page_navigations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_main_navigation_v_version_items" ADD CONSTRAINT "_main_navigation_v_version_items_page_navigation_id_b98eb08e_fk" FOREIGN KEY ("page_navigation_id") REFERENCES "public"."page_navigations"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "_main_navigation_v_version_items_children_subchild_4af799e2_idx" ON "_main_navigation_v_version_items_children_subchildren" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "main_navigation_items_children_subchildren" DROP CONSTRAINT "main_navigation_items_children_subchildren_page_nav_eef09ca9_fk";
  
  ALTER TABLE "main_navigation_items_children" DROP CONSTRAINT "main_navigation_items_children_page_navigation_id_p_da93adc7_fk";
  
  ALTER TABLE "_main_navigation_v_version_items_children_subchildren" DROP CONSTRAINT "_main_navigation_v_version_items_children_subchildr_b3755fdc_fk";
  
  ALTER TABLE "_main_navigation_v_version_items_children_subchildren" DROP CONSTRAINT "_main_navigation_v_version_items_children_subchildr_92543e3a_fk";
  
  ALTER TABLE "_main_navigation_v_version_items_children_subchildren" DROP CONSTRAINT "_main_navigation_v_version_items_children_subchildr_f7db423c_fk";
  
  ALTER TABLE "_main_navigation_v_version_items_children" DROP CONSTRAINT "_main_navigation_v_version_items_children_page_navi_1b8316ee_fk";
  
  ALTER TABLE "_main_navigation_v_version_items" DROP CONSTRAINT "_main_navigation_v_version_items_page_navigation_id_b98eb08e_fk";
  
  DROP INDEX "_main_navigation_v_version_items_children_subchild_4af799e2_idx";
  ALTER TABLE "main_navigation_items_children_subchildren" ADD CONSTRAINT "main_navigation_items_children_subchildren_page_navigation_id_page_navigations_id_fk" FOREIGN KEY ("page_navigation_id") REFERENCES "public"."page_navigations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "main_navigation_items_children" ADD CONSTRAINT "main_navigation_items_children_page_navigation_id_page_navigations_id_fk" FOREIGN KEY ("page_navigation_id") REFERENCES "public"."page_navigations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_main_navigation_v_version_items_children_subchildren" ADD CONSTRAINT "_main_navigation_v_version_items_children_subchildren_page_id_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_main_navigation_v_version_items_children_subchildren" ADD CONSTRAINT "_main_navigation_v_version_items_children_subchildren_page_navigation_id_page_navigations_id_fk" FOREIGN KEY ("page_navigation_id") REFERENCES "public"."page_navigations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_main_navigation_v_version_items_children_subchildren" ADD CONSTRAINT "_main_navigation_v_version_items_children_subchildren_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_main_navigation_v_version_items_children"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_main_navigation_v_version_items_children" ADD CONSTRAINT "_main_navigation_v_version_items_children_page_navigation_id_page_navigations_id_fk" FOREIGN KEY ("page_navigation_id") REFERENCES "public"."page_navigations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_main_navigation_v_version_items" ADD CONSTRAINT "_main_navigation_v_version_items_page_navigation_id_page_navigations_id_fk" FOREIGN KEY ("page_navigation_id") REFERENCES "public"."page_navigations"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "_main_navigation_v_version_items_children_subchildren_parent_id_idx" ON "_main_navigation_v_version_items_children_subchildren" USING btree ("_parent_id");`)
}
