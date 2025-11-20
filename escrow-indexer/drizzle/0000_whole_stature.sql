CREATE TABLE "escrows" (
	"escrow_index" integer NOT NULL,
	"status" varchar(20) NOT NULL,
	"maker" varchar(44) NOT NULL,
	"escrow_address" varchar(44) PRIMARY KEY NOT NULL,
	"offering_amount" text NOT NULL,
	"offering_mint" varchar(44) NOT NULL,
	"requesting_amount" text NOT NULL,
	"requesting_mint" varchar(44) NOT NULL,
	"seed" text NOT NULL,
	"timestamp" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
