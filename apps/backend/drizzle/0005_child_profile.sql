ALTER TABLE "children" ADD COLUMN "name" text NOT NULL;--> statement-breakpoint
ALTER TABLE "children" ADD COLUMN "date_of_birth" date NOT NULL;--> statement-breakpoint
ALTER TABLE "children" ADD COLUMN "gender" text NOT NULL;--> statement-breakpoint
ALTER TABLE "children" ADD COLUMN "is_first_child" boolean NOT NULL;--> statement-breakpoint
ALTER TABLE "children" ADD COLUMN "out_of_target_age" boolean DEFAULT false NOT NULL;